// Local preview: build, read .env (quotes allowed), start PHP's built-in server with those variables.
// Usage: npm run serve   ->  http://127.0.0.1:8080
import fs from "node:fs";
import path from "node:path";
import { spawn, execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
execFileSync(process.execPath, [path.join(root, "build/build.mjs")], { stdio: "inherit" });

const env = { ...process.env };
const file = path.join(root, ".env");
if (fs.existsSync(file)) {
  for (const line of fs.readFileSync(file, "utf8").split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$/i);
    if (!m || line.trim().startsWith("#")) continue;
    env[m[1]] = m[2].replace(/^(['"])(.*)\1$/, "$2");
  }
} else {
  console.warn("No .env file: the name check will answer 'not configured'. Run: cp .env.example .env");
}
for (const k of ["REVEAL_KEY_SHA256", "REVEAL_NAME"]) if (!env[k]) console.warn(`Missing ${k} in .env`);

const port = env.PORT || "8080";
console.log(`Serving dist/ on http://127.0.0.1:${port}`);
spawn("php", ["-S", `127.0.0.1:${port}`, "-t", path.join(root, "dist")], { env, stdio: "inherit" });
