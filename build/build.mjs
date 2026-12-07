// Static site generator: content/*.json + src/ -> dist/
// Usage: node build/build.mjs [--release]
//   --release  fail if any "TODO" text is left in the content
// Env: SITE_URL (optional, e.g. https://example.freedev.app) for canonical links and sitemap.xml
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const out = path.join(root, "dist");
const release = process.argv.includes("--release");
// --inline-media: embed images and Latin fonts as data: URIs. InfinityFree's FTP refuses
// some binary files (451), while HTML/CSS upload fine; this build needs no such files.
const inlineMedia = process.argv.includes("--inline-media");
const MIME = { webp: "image/webp", jpg: "image/jpeg", png: "image/png", woff2: "font/woff2", woff: "font/woff" };
const dataUri = (file) =>
  `data:${MIME[path.extname(file).slice(1)]};base64,${fs.readFileSync(file).toString("base64")}`;
const siteUrl = (process.env.SITE_URL || "").replace(/\/+$/, "");

// Language order in the switcher; English is the default and lives at the site root.
const LANGS = ["en", "ru", "kk"];
const DEFAULT = "en";
const PAGES = [
  { key: "home", file: "index.html" },
  { key: "education", file: "education.html" },
  { key: "projects", file: "projects.html" },
  { key: "beyond", file: "beyond.html" },
  { key: "contact", file: "contact.html" },
];
const MASK = { first: "O", firstRest: 5, last: "D", lastRest: 5 }; // "O***** D*****"

const clipsFile = path.join(root, "content", "clips.json");
const sharedClips = fs.existsSync(clipsFile) ? JSON.parse(fs.readFileSync(clipsFile, "utf8")) : [];
const up = (lang) => (lang === DEFAULT ? "" : "../");
// URL of a file under src/assets/ as seen from a page in `lang`, or its data: URI.
const media = (lang, rel) => (inlineMedia ? dataUri(path.join(root, "src/assets", rel)) : `${up(lang)}assets/${rel}`);
const content = Object.fromEntries(
  LANGS.map((l) => [l, JSON.parse(fs.readFileSync(path.join(root, "content", `${l}.json`), "utf8"))])
);

// ---------- helpers ----------
const todos = [];
const esc = (s) =>
  String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
function t(value, where) {
  // Text with a visible marker for unfinished content.
  if (typeof value === "string" && value.startsWith("TODO")) {
    todos.push(where);
    return `<mark class="todo">${esc(value)}</mark>`;
  }
  return esc(value);
}
const dirOf = (lang) => (lang === DEFAULT ? "" : `${lang}/`);
const hrefTo = (fromLang, toLang, file) => {
  // relative link from a page in fromLang's folder to file in toLang's folder
  const up = fromLang === DEFAULT ? "" : "../";
  const f = file === "index.html" ? "" : file;
  return `${up}${dirOf(toLang)}${f}` || "./";
};
const assets = (lang) => (lang === DEFAULT ? "assets/" : "../assets/");
const isExternal = (href) => /^https?:\/\//.test(href);

function link(href, label, lang, where) {
  if (typeof href !== "string" || href.startsWith("TODO")) {
    todos.push(where);
    return `<mark class="todo">${esc(label)}: ${esc(href)}</mark>`;
  }
  const ui = content[lang].ui;
  const ext = isExternal(href);
  return `<a href="${esc(href)}"${ext ? ` target="_blank" rel="noopener noreferrer"` : ""}>${t(label, where)}${
    ext ? `<span class="visually-hidden"> (${esc(ui.newTab)})</span>` : ""
  }</a>`;
}

function maskedName(ui, cls) {
  const bar = (n) => `<span class="who-bar">${"*".repeat(n)}</span>`;
  return `<span class="who ${cls}" data-name><span class="visually-hidden">${esc(ui.nameHidden)}</span><span class="who-part" aria-hidden="true">${MASK.first}${bar(
    MASK.firstRest
  )}</span> <span class="who-part" aria-hidden="true">${MASK.last}${bar(MASK.lastRest)}</span></span>`;
}

// ---------- page bodies ----------
const bodies = {
  home(c, lang) {
    const p = c.pages.home;
    const explore = PAGES.filter((x) => x.key !== "home")
      .map(
        (x) =>
          `<li><a href="${hrefTo(lang, lang, x.file)}">${esc(c.ui.nav[x.key])}</a><span>${t(
            p.explore[x.key],
            `${lang}.home.explore.${x.key}`
          )}</span></li>`
      )
      .join("\n");
    return `
<section class="hero" aria-labelledby="hero-name">
  <h1 id="hero-name">${maskedName(c.ui, "who-hero")}</h1>
  <p class="role">${t(p.role, `${lang}.home.role`)}</p>
  <p class="student-id" data-student-id hidden><span>${esc(c.ui.studentIdLabel)}:</span> <span data-student-id-value></span></p>
  <p class="lede">${t(p.intro, `${lang}.home.intro`)}</p>
  <div class="hero-actions">
    <button type="button" class="btn-key" data-unlock-open>${esc(c.ui.unlockOpen)}</button>
    <button type="button" class="btn-quiet" data-unlock-hide hidden>${esc(c.ui.hide)}</button>
  </div>
</section>
<section aria-labelledby="now">
  <h2 id="now">${esc(p.nowTitle)}</h2>
  <p>${t(p.now, `${lang}.home.now`)}</p>
</section>
<section aria-labelledby="explore">
  <h2 id="explore">${esc(p.exploreTitle)}</h2>
  <ul class="explore">${explore}</ul>
</section>`;
  },

  education(c, lang) {
    const p = c.pages.education;
    const pathItems = p.path
      .map(
        (s, i) => `<li>
    <p class="when">${t(s.when, `${lang}.education.path[${i}].when`)}</p>
    <div><h3>${t(s.what, `${lang}.education.path[${i}].what`)}</h3>${
          s.detail ? `<p>${t(s.detail, `${lang}.education.path[${i}].detail`)}</p>` : ""
        }</div>
  </li>`
      )
      .join("\n");
    const list = (arr, k) =>
      arr
        .map(
          (s, i) =>
            `<li><h3>${t(s.name, `${lang}.education.${k}[${i}].name`)}</h3><p>${t(s.note, `${lang}.education.${k}[${i}].note`)}</p></li>`
        )
        .join("\n");
    return `
<h1>${esc(p.title)}</h1>
<section aria-labelledby="path">
  <h2 id="path">${esc(p.pathTitle)}</h2>
  <ol class="timeline">${pathItems}</ol>
</section>
<section aria-labelledby="subjects">
  <h2 id="subjects">${esc(p.subjectsTitle)}</h2>
  <ul class="entries">${list(p.subjects, "subjects")}</ul>
</section>
<section aria-labelledby="portfolio">
  <h2 id="portfolio">${esc(p.portfolioTitle)}</h2>
  <p>${t(p.portfolioIntro, `${lang}.education.portfolioIntro`)}</p>
  <ul class="entries">${list(p.portfolio, "portfolio")}</ul>
</section>`;
  },

  projects(c, lang) {
    const p = c.pages.projects;
    const items = p.items
      .map((it, i) => {
        const w = `${lang}.projects.items[${i}]`;
        const links = it.links.map((l, j) => `<li>${link(l.href, l.label, lang, `${w}.links[${j}]`)}</li>`).join("");
        return `<article class="project" aria-labelledby="project-${i}">
  <p class="when">${t(it.year, `${w}.year`)}</p>
  <div>
    <h2 id="project-${i}">${t(it.name, `${w}.name`)}</h2>
    <p>${t(it.summary, `${w}.summary`)}</p>
    <dl>
      <dt>${esc(p.didLabel)}</dt><dd>${t(it.did, `${w}.did`)}</dd>
      <dt>${esc(p.stackLabel)}</dt><dd>${t(it.stack, `${w}.stack`)}</dd>
    </dl>
    <ul class="links">${links}</ul>
    ${
      it.gallery
        ? `<ul class="gallery">${it.gallery
            .map(
              (g) =>
                inlineMedia
                  ? `<li><img src="${media(lang, `img/${g.file}`)}" alt="${esc(g.alt)}" width="1280" height="799" decoding="async"></li>`
                  : `<li><a href="${up(lang)}assets/img/${esc(g.file)}"><img src="${up(lang)}assets/img/${esc(g.file)}" alt="${esc(
                      g.alt
                    )}" width="1280" height="799" loading="lazy" decoding="async"></a></li>`
            )
            .join("")}</ul>`
        : ""
    }
  </div>
</article>`;
      })
      .join("\n");
    return `<h1>${esc(p.title)}</h1>\n${items}`;
  },

  beyond(c, lang) {
    const p = { ...c.pages.beyond, clips: sharedClips };
    const ul = (arr, k) => `<ul class="plain">${arr.map((s, i) => `<li>${t(s, `${lang}.beyond.${k}[${i}]`)}</li>`).join("")}</ul>`;
    return `
<h1>${esc(p.title)}</h1>
<section aria-labelledby="hobbies"><h2 id="hobbies">${esc(p.hobbiesTitle)}</h2>${ul(p.hobbies, "hobbies")}
  <h3 class="sub">${esc(p.gamesTitle)}</h3>
  <ul class="games">${p.games.map((g) => `<li lang="en">${esc(g)}</li>`).join("")}</ul>
</section>
<section aria-labelledby="clips"><h2 id="clips">${esc(p.clipsTitle)}</h2>
  <p>${t(p.clipsIntro, `${lang}.beyond.clipsIntro`)}</p>
  ${
    p.clips.length
      ? `<div class="clips">${p.clips
          .map(
            (c) => `<figure class="clip"><video controls preload="metadata" playsinline width="1280" height="720" src="${up(lang)}assets/clips/${esc(
              c.file
            )}"${c.poster ? ` poster="${media(lang, `clips/${c.poster}`)}"` : ""}></video><figcaption>${esc(c.title[lang] || c.title.en)}</figcaption></figure>`
          )
          .join("")}</div>`
      : `<p class="empty">${esc(p.clipsEmpty)}</p>`
  }
</section>
<section aria-labelledby="achievements"><h2 id="achievements">${esc(p.achievementsTitle)}</h2>${ul(p.achievements, "achievements")}</section>
<section aria-labelledby="activities"><h2 id="activities">${esc(p.activitiesTitle)}</h2>${ul(p.activities, "activities")}</section>
<section aria-labelledby="plans"><h2 id="plans">${esc(p.plansTitle)}</h2><p>${t(p.plans, `${lang}.beyond.plans`)}</p></section>`;
  },

  contact(c, lang) {
    const p = c.pages.contact;
    const links = p.links.map((l, i) => `<li>${link(l.href, l.label, lang, `${lang}.contact.links[${i}]`)}</li>`).join("");
    const priv = p.privacy.map((s, i) => `<li>${t(s, `${lang}.contact.privacy[${i}]`)}</li>`).join("");
    return `
<h1>${esc(p.title)}</h1>
<section aria-labelledby="reach">
  <h2 id="reach" class="visually-hidden">${esc(p.title)}</h2>
  <p>${t(p.intro, `${lang}.contact.intro`)}</p>
  <ul class="links links-big">${links}</ul>
  <p class="private-email" data-email hidden><span>${esc(c.ui.emailLabel)}:</span> <a data-email-link href="#"></a></p>
</section>
<section aria-labelledby="privacy">
  <h2 id="privacy">${esc(p.privacyTitle)}</h2>
  <ul class="plain">${priv}</ul>
</section>`;
  },
};

// ---------- layout ----------
function layout(lang, page, body, { notFound = false } = {}) {
  const c = content[lang];
  const ui = c.ui;
  const meta = notFound ? c.pages.notFound : c.pages[page.key];
  const title = page.key === "home" && !notFound ? meta.title : `${meta.title} | ${content[lang].pages.home.title}`;
  const nav = PAGES.map(
    (x) =>
      `<li><a href="${hrefTo(lang, lang, x.file)}"${x.key === page.key && !notFound ? ` aria-current="page"` : ""}>${esc(ui.nav[x.key])}</a></li>`
  ).join("");
  const langs = LANGS.map((l) => {
    const target = notFound ? "index.html" : page.file;
    const cur = l === lang;
    return `<li><a href="${hrefTo(lang, l, target)}" hreflang="${l}" lang="${l}"${cur ? ` aria-current="true"` : ""}>${esc(
      content[l].name
    )}</a></li>`;
  }).join("");
  const alternates =
    siteUrl && !notFound
      ? LANGS.map(
          (l) => `<link rel="alternate" hreflang="${l}" href="${siteUrl}/${dirOf(l)}${page.file === "index.html" ? "" : page.file}">`
        ).join("\n") +
        `\n<link rel="alternate" hreflang="x-default" href="${siteUrl}/${page.file === "index.html" ? "" : page.file}">` +
        `\n<link rel="canonical" href="${siteUrl}/${dirOf(lang)}${page.file === "index.html" ? "" : page.file}">`
      : "";
  const a = notFound ? "/assets/" : assets(lang);
  return `<!doctype html>
<html lang="${lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(meta.description)}">
<meta name="color-scheme" content="light dark">
<meta name="robots" content="index, follow">
${alternates}
<link rel="icon" href="${a}img/favicon.svg" type="image/svg+xml">
${inlineMedia ? "" : `<link rel="preload" href="${a}fonts/commissioner-latin-400-normal.woff2" as="font" type="font/woff2" crossorigin>\n`}${inlineMedia ? `<link rel="stylesheet" href="${a}css/fonts-latin.css">\n` : ""}<link rel="stylesheet" href="${a}css/site.css">
<script src="${a}js/site.js" defer></script>
</head>
<body data-lang="${lang}">
<a class="skip" href="#main">${esc(ui.skip)}</a>
<div class="shell">
<header class="rail">
  <div class="rail-top">
    <a class="brand" href="${notFound ? "/" : hrefTo(lang, lang, "index.html")}">${maskedName(ui, "who-small")}<span class="brand-uni">${esc(ui.university)}</span></a>
    <button type="button" class="menu-toggle" aria-expanded="false" aria-controls="site-menu" data-label-open="${esc(ui.menu)}" data-label-close="${esc(
    ui.menuClose
  )}">${esc(ui.menu)}</button>
  </div>
  <div class="rail-key">
    <button type="button" class="link-btn" data-unlock-open>${esc(ui.unlockOpen)}</button>
    <button type="button" class="link-btn" data-unlock-hide hidden>${esc(ui.hide)}</button>
  </div>
  <div class="menu" id="site-menu">
    <nav aria-label="${esc(ui.navLabel)}"><ul class="nav">${nav}</ul></nav>
    <nav aria-label="${esc(ui.langLabel)}" class="langs"><ul>${langs}</ul></nav>
  </div>
</header>
<main id="main" tabindex="-1">
${body}
</main>
<footer class="foot">
  <p>${esc(ui.footerNote)}</p>
  <p><a href="${notFound ? "/contact.html" : hrefTo(lang, lang, "contact.html")}#privacy">${esc(ui.footerPrivacy)}</a></p>
</footer>
</div>
<dialog class="unlock" aria-labelledby="unlock-title" data-unlock
  data-msg-empty="${esc(ui.err.empty)}" data-msg-format="${esc(ui.err.format)}" data-msg-wrong="${esc(ui.err.wrong)}"
  data-msg-rate="${esc(ui.err.rate)}" data-msg-server="${esc(ui.err.server)}" data-msg-checking="${esc(ui.unlockChecking)}"
  data-msg-done="${esc(ui.unlockDone)}">
  <form method="dialog" novalidate>
    <h2 id="unlock-title">${esc(ui.unlockTitle)}</h2>
    <p>${esc(ui.unlockIntro)}</p>
    <label for="unlock-key">${esc(ui.unlockLabel)}</label>
    <p class="hint" id="unlock-hint">${esc(ui.unlockHint)}</p>
    <input id="unlock-key" name="key" type="email" inputmode="email" autocomplete="off" spellcheck="false" maxlength="254" required aria-describedby="unlock-hint unlock-error">
    <p class="error" id="unlock-error" role="alert" aria-live="assertive"></p>
    <div class="dialog-actions">
      <button type="submit" class="btn-key" value="check">${esc(ui.unlockSubmit)}</button>
      <button type="button" class="btn-quiet" data-unlock-cancel>${esc(ui.unlockCancel)}</button>
    </div>
  </form>
</dialog>
<p class="visually-hidden" role="status" aria-live="polite" data-announce></p>
</body>
</html>
`;
}

// ---------- write ----------
fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(out, { recursive: true });
fs.cpSync(path.join(root, "src"), out, { recursive: true });

if (inlineMedia) {
  // Latin fonts go into their own stylesheet (fonts-latin.css) as data: URIs, so site.css stays
  // small and plain. If the host refuses fonts-latin.css too, the page still works with system fonts.
  const cssFile = path.join(out, "assets/css/site.css");
  let css = fs.readFileSync(cssFile, "utf8");
  const latin = [];
  css = css.replace(/@font-face \{[^}]*-latin-[^}]*\}\n?/g, (rule) => {
    latin.push(
      rule
        .replace(/, url\(\.\.\/fonts\/[^)]+\.woff\) format\("woff"\)/, "")
        .replace(/url\(\.\.\/fonts\/([^)]+\.woff2)\)/, (_, f) => `url(${dataUri(path.join(root, "src/assets/fonts", f))})`)
    );
    return "";
  });
  fs.writeFileSync(cssFile, css);
  fs.writeFileSync(path.join(out, "assets/css/fonts-latin.css"), latin.join(""));
  for (const f of fs.readdirSync(path.join(out, "assets/fonts"))) if (/-latin-.*\.woff2?$/.test(f)) fs.rmSync(path.join(out, "assets/fonts", f));
  for (const d of ["assets/img/ue5"]) fs.rmSync(path.join(out, d), { recursive: true, force: true });
  for (const f of fs.readdirSync(path.join(out, "assets/clips"))) if (f.endsWith(".webp")) fs.rmSync(path.join(out, "assets/clips", f));
}

for (const lang of LANGS) {
  const dir = path.join(out, dirOf(lang));
  fs.mkdirSync(dir, { recursive: true });
  for (const page of PAGES) {
    fs.writeFileSync(path.join(dir, page.file), layout(lang, page, bodies[page.key](content[lang], lang)));
  }
}
// One 404 page with all three languages (absolute asset paths so it works at any depth)
const nf = LANGS.map((l) => {
  const p = content[l].pages.notFound;
  return `<section lang="${l}" class="nf"><h1>${esc(p.title)}</h1><p>${esc(p.body)}</p><p><a href="/${dirOf(l)}">${esc(p.back)}</a></p></section>`;
}).join("\n");
fs.writeFileSync(path.join(out, "404.html"), layout(DEFAULT, { key: "home", file: "index.html" }, nf, { notFound: true }));

if (siteUrl) {
  const urls = LANGS.flatMap((l) => PAGES.map((p) => `${siteUrl}/${dirOf(l)}${p.file === "index.html" ? "" : p.file}`));
  fs.writeFileSync(
    path.join(out, "sitemap.xml"),
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls
      .map((u) => `  <url><loc>${u}</loc></url>`)
      .join("\n")}\n</urlset>\n`
  );
  fs.appendFileSync(path.join(out, "robots.txt"), `Sitemap: ${siteUrl}/sitemap.xml\n`);
}

const unique = [...new Set(todos)];
console.log(`Built ${LANGS.length * PAGES.length + 1} pages into dist/ (${LANGS.join(", ")})${inlineMedia ? ", media inlined" : ""}`);
if (unique.length) {
  console.log(`\n${unique.length} unfinished content item(s) marked TODO:`);
  for (const w of unique) console.log(`  - ${w}`);
  if (release) {
    console.error("\nRelease build refused: replace every TODO in content/*.json first.");
    process.exit(1);
  }
}
