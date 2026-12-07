# T4. Vibe-coded implementation

## 4.1 Workflow

| Step | What happened |
|---|---|
| Tool | Claude (claude.ai, agent mode), model Claude Opus 5.5. No Bolt.new or other builder was used for this site. |
| Context given | The assignment PDF and the owner's constraints (hidden name with the teacher's email as the key and a hint; EN default + RU + KK; Docker for his own server). Then his answers, screenshots and clips. |
| Exact initial prompt | Saved verbatim in `03_AI_Evidence.pdf`, exchange 1. It is not copied into this public repository because it contains the owner's full name and student ID. |
| First usable output | Commits `2fe47dd`–`20cf035`: generator, design, name check, Docker, tests, README, AGENTS.md. The screenshot is in the evidence file. Unknown facts were left as visible `TODO` marks rather than invented. |
| Iterations | Real content from the owner → local debugging → clips → hosting fixes → agentic review (see the backlog in T1). |
| Who commits | The AI produced patches; the owner applied them with `git am` and pushed over SSH. The AI never had push access. |

## 4.2 Code structure

```
content/en.json, ru.json, kk.json   all visible text, identical keys per language
content/clips.json                  the four Dota 2 clips (file, poster, title in 3 languages)
build/build.mjs                     generator: layout + 5 page templates x 3 languages + 404
src/.htaccess                       charset, security headers, HTTPS redirect, 404, caching
src/api/reveal.php                  the name check (the only server code)
src/api/.htaccess, .data/.htaccess  deny config.php and rate-limit data
src/assets/css/site.css             design tokens, layout, components, dark mode, print
src/assets/js/site.js               menu toggle + name-check dialog (progressive enhancement)
src/assets/{fonts,img,clips}/       self-hosted fonts (OFL), screenshots, clips
tests/site.test.mjs                 node:test suite (11 tests)
scripts/serve.mjs                   local preview with .env
Dockerfile, compose.yaml, docker/   php:8.3-apache image, optional Caddy TLS
deploy/config.example.php           template of the git-ignored InfinityFree config
docs/                               this documentation and the Mermaid diagram sources
README.md, AGENTS.md, LICENSE       usage, agent instructions, MIT
```

**Semantic HTML:**
- landmarks `header`, `nav`, `main` and `footer`;
- one `h1` per page and sections labelled by their `h2`;
- a native `<dialog>` with `<form>`, `<label>` and `<input type="email">`;
- `<figure>`, `<video controls playsinline>`;
- lists for navigation and content.

**Maintainable CSS:**
- one file with custom properties for colour, type and spacing;
- no inline styles, which the CSP forbids anyway.

**Appropriate JS and PHP:**
- 7.5 KB of plain JS, only for what HTML cannot do;
- 150 lines of PHP with `declare(strict_types=1)`.

**Content is separate from presentation:** templates contain no visible text.

## 4.3 Commit history (meaningful commits)

| Commit | Message |
|---|---|
| `2fe47dd` | feat: content model in three languages and static page generator |
| `697cd6d` | feat: design: redacted-name hero, side rail, self-hosted fonts |
| `f68340c` | feat: server-side name check with rate limit, security headers |
| `b1d87b5` | feat: Docker image (php:8.3-apache) and compose with optional Caddy HTTPS |
| `20cf035` | test+docs: node:test suite (pages, languages, links, secrets, API); README, AGENTS.md |
| `23eac8a` | content: school, programme, UE5 project, plans, games; Dota 2 clips section; email behind the key |
| `dd383fd` | content: honest achievements and activities sections (no awards or clubs yet) |
| `9da314f` | content: UE5 platformer description and screenshot gallery; site repository link |
| `81d4ff4` | fix: npm run serve loads .env itself (quoted values, no shell sourcing) |
| `6979ecb` | content: four Dota 2 clips (H.264 720p, each under 10 MB) with posters |
| `e72acda` | fix: WebP images and WOFF font fallbacks (InfinityFree FTP rejected JPGs and Latin WOFF2) |
| `8de4dd6` | build: --inline-media mode for InfinityFree (images and Latin fonts as data: URIs) |
| `081f208` | build: InfinityFree build keeps site.css plain; Latin fonts in fonts-latin.css |
| `25991a1` | fix: agent review findings (rate limit behind proxy, no-JS button, PassEnv) |
| next | docs: TSIS #01 engineering documentation and diagrams; honest "My part" text |

## 4.4 Inspection and clean-up of generated code

| Check | Result |
|---|---|
| Dependencies | `package.json` has **no** dependencies or devDependencies. The build and tests use only Node built-ins. Nothing to remove. |
| Placeholder text | `npm run build:release` fails while any `TODO` remains; all were replaced with the owner's facts or with honest "none yet" text. |
| Fabricated claims | Removed: a guessed project year "2025"; the "up to 30 seconds" clip text (no longer true after re-encoding); the "requirements and design first" claim on the Projects page (F-05). The "fights a boss" claim was kept only after a screenshot confirmed it. |
| Exposed secrets | None in git: the name, ID and email live only in git-ignored files. A test scans `dist/`, `content/`, `docs/`, README and AGENTS.md for them. A docs line that would have contained the name was caught and removed before the first docs commit. |
| Unused code / files | `git ls-files` lists 55 files, each part of the build, deployment, tests or docs. The boss screenshot was excluded. |
| Generated media | Clips re-encoded (HEVC → H.264); images converted to WebP. |
