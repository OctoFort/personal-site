// Run: npm test   (builds the site, then checks the output and the name-check API)
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { execFileSync, spawn } from "node:child_process";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const dist = path.join(root, "dist");
const LANGS = { en: "", ru: "ru/", kk: "kk/" };
const PAGES = ["index.html", "education.html", "projects.html", "beyond.html", "contact.html"];
const read = (p) => fs.readFileSync(path.join(dist, p), "utf8");

before(() => execFileSync(process.execPath, [path.join(root, "build/build.mjs")], { stdio: "ignore" }));

test("every page exists in all three languages with the right lang attribute", () => {
  for (const [lang, dir] of Object.entries(LANGS)) {
    for (const p of PAGES) {
      const html = read(dir + p);
      assert.match(html, new RegExp(`<html lang="${lang}">`), `${dir}${p}`);
      assert.match(html, /<meta charset="utf-8">/);
      assert.match(html, /<title>[^<]+<\/title>/);
      assert.match(html, /<meta name="description" content="[^"]+">/);
    }
  }
});

test("every page links to the same page in the other two languages", () => {
  for (const dir of Object.values(LANGS)) {
    for (const p of PAGES) {
      const html = read(dir + p);
      for (const l of Object.keys(LANGS)) assert.match(html, new RegExp(`hreflang="${l}"`), `${dir}${p} -> ${l}`);
    }
  }
});

test("all internal links and assets resolve to files", () => {
  for (const dir of Object.values(LANGS)) {
    for (const p of PAGES) {
      const html = read(dir + p);
      for (const [, href] of html.matchAll(/(?:href|src)="([^"#]+)/g)) {
        if (/^(https?:|mailto:|tel:|data:)/.test(href)) continue;
        let target = path.normalize(path.join(dist, dir, href));
        if (href.endsWith("/")) target = path.join(target, "index.html");
        assert.ok(fs.existsSync(target), `${dir}${p}: broken link ${href}`);
      }
    }
  }
});

test("Kazakh pages contain Kazakh-specific letters (UTF-8 intact)", () => {
  assert.match(read("kk/index.html"), /[әғқңөұүһі]/);
});

test("full name and student ID never appear in the built site, content or docs", () => {
  const secrets = [process.env.REVEAL_NAME, process.env.REVEAL_STUDENT_ID, process.env.REVEAL_EMAIL].filter(Boolean);
  const files = [];
  const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).forEach((e) => (e.isDirectory() ? walk(path.join(d, e.name)) : files.push(path.join(d, e.name))));
  walk(dist);
  walk(path.join(root, "content"));
  walk(path.join(root, "docs"));
  files.push(path.join(root, "README.md"), path.join(root, "AGENTS.md"));
  for (const f of files.filter((f) => /\.(html|js|css|json|txt|xml|php|md|mmd)$/.test(f))) {
    const s = fs.readFileSync(f, "utf8");
    for (const secret of secrets) assert.ok(!s.includes(secret), `${f} leaks a hidden value`);
  }
});

// ---------- API (needs php on PATH) ----------
const hasPhp = (() => { try { execFileSync("php", ["-v"], { stdio: "ignore" }); return true; } catch { return false; } })();
let server;
const port = 8765;
const dataDir = fs.mkdtempSync(path.join(process.env.TMPDIR || "/tmp", "reveal-"));
const post = (body) =>
  fetch(`http://127.0.0.1:${port}/api/reveal.php`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });

before(async () => {
  if (!hasPhp) return;
  server = spawn("php", ["-S", `127.0.0.1:${port}`, "-t", dist], {
    env: {
      ...process.env,
      REVEAL_KEY_SHA256: "973dfe463ec85785f5f95af5ba3906eedb2d931c24e69824a89ea65dba4e813b", // sha256("test@example.com")
      REVEAL_NAME: "Test Person",
      REVEAL_STUDENT_ID: "00B000000",
      REVEAL_EMAIL: "test@uni.kz",
      REVEAL_SALT: "test",
      REVEAL_DATA_DIR: dataDir,
    },
    stdio: "ignore",
  });
  for (let i = 0; i < 40; i++) {
    try { await fetch(`http://127.0.0.1:${port}/`); return; } catch { await new Promise((r) => setTimeout(r, 100)); }
  }
});
after(() => server && server.kill());

test("API: GET is refused", { skip: !hasPhp }, async () => {
  const r = await fetch(`http://127.0.0.1:${port}/api/reveal.php`);
  assert.equal(r.status, 405);
});
test("API: malformed key is 400", { skip: !hasPhp }, async () => {
  assert.equal((await post({ key: "not-an-email" })).status, 400);
  assert.equal((await post({})).status, 400);
});
test("API: correct key (any case, spaces) returns name and ID", { skip: !hasPhp }, async () => {
  const r = await post({ key: "  Test@Example.com " });
  assert.equal(r.status, 200);
  assert.deepEqual(await r.json(), { ok: true, name: "Test Person", studentId: "00B000000", email: "test@uni.kz" });
});
test("API: wrong key is 401, then 429 after 5 failures", { skip: !hasPhp }, async () => {
  for (let i = 0; i < 5; i++) assert.equal((await post({ key: "wrong@example.com" })).status, 401);
  assert.equal((await post({ key: "wrong@example.com" })).status, 429);
  assert.equal((await post({ key: "test@example.com" })).status, 429, "locked out even with the right key");
});
test("API: a forged X-Forwarded-For does not escape the limit", { skip: !hasPhp }, async () => {
  const r = await fetch(`http://127.0.0.1:${port}/api/reveal.php`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "X-Forwarded-For": "9.9.9.9" },
    body: JSON.stringify({ key: "wrong@example.com" }),
  });
  assert.equal(r.status, 429, "no trusted proxy configured, so the header is ignored");
});

// Behind the Docker reverse proxy, each visitor gets their own bucket.
test("API: behind the trusted proxy, visitors are limited separately", { skip: !hasPhp }, async () => {
  const pport = 8766;
  const proxied = spawn("php", ["-S", `127.0.0.1:${pport}`, "-t", dist], {
    env: {
      ...process.env,
      REVEAL_KEY_SHA256: "973dfe463ec85785f5f95af5ba3906eedb2d931c24e69824a89ea65dba4e813b",
      REVEAL_NAME: "Test Person",
      REVEAL_SALT: "test",
      REVEAL_DATA_DIR: fs.mkdtempSync(path.join(process.env.TMPDIR || "/tmp", "reveal-p-")),
      REVEAL_TRUSTED_PROXY_HOST: "localhost", // requests come from 127.0.0.1, like Caddy in compose
    },
    stdio: "ignore",
  });
  try {
    for (let i = 0; i < 40; i++) {
      try { await fetch(`http://127.0.0.1:${pport}/`); break; } catch { await new Promise((r) => setTimeout(r, 100)); }
    }
    const as = (ip) => fetch(`http://127.0.0.1:${pport}/api/reveal.php`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "X-Forwarded-For": ip },
      body: JSON.stringify({ key: "wrong@example.com" }),
    }).then((r) => r.status);
    for (let i = 0; i < 5; i++) assert.equal(await as("203.0.113.1"), 401);
    assert.equal(await as("203.0.113.1"), 429);
    assert.equal(await as("203.0.113.2"), 401, "another visitor is not locked out");
  } finally {
    proxied.kill();
  }
});
