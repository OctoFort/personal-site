# T3. Software design and UML

## 3.1 Sitemap

Five pages × three languages, plus a 404 page, give 16 HTML files. The English pages are at the root and are the default; Russian is under `/ru/` and Kazakh under `/kk/`. Each page has the same file name in every language, so switching language only changes the folder.

```
/                 index.html  education.html  projects.html  beyond.html  contact.html  404.html
/ru/              index.html  education.html  projects.html  beyond.html  contact.html
/kk/              index.html  education.html  projects.html  beyond.html  contact.html
/api/reveal.php   POST only (name check)
/assets/          css/site.css  js/site.js  fonts/  img/  clips/
```

Diagram source: `docs/diagrams/sitemap.mmd`.

## 3.2 Wireframes

Low-fidelity desktop and mobile wireframes are in `docs/img/wireframes.png`.

- **Desktop (≥ 960 px):** a fixed left rail holds the masked name, university, "Show my name", navigation and language pills; content sits in one readable column on the right.
- **Mobile (< 960 px):** the rail becomes a top bar. Navigation and language pills collapse behind a "Menu" button, and everything stacks in one column.

## 3.3 UML (Mermaid, editable sources in `docs/diagrams/`)

| Diagram | File | Shows |
|---|---|---|
| Sequence diagram | `sequence-reveal.mmd` | Revealing the name: validation, rate limit, hash check, the 200 / 401 / 429 paths |
| Component diagram | `component.mmd` | Build-time pieces (JSON content, generator, tests) and run-time pieces (Apache, `.htaccess`, `reveal.php`, config, rate-limit store, `site.js`) |
| Deployment diagram | `deployment.mmd` | Laptop → GitHub and InfinityFree (FTPS); optional Docker + Caddy on the owner's server |
| Sitemap | `sitemap.mmd` | Pages and the API |

## 3.4 Architecture

**Pre-rendered static site plus one PHP endpoint.**

1. **Content layer:** `content/{en,ru,kk}.json` holds every visible string and `content/clips.json` lists the clips. There is no text in the templates.
2. **Generator:** `build/build.mjs` (plain Node 22, no dependencies) renders the layout and five page templates for each language into `dist/`. It adds `lang`, `hreflang` alternates, meta descriptions, canonical URLs and `sitemap.xml` (when `SITE_URL` is set). `--release` fails if any `TODO` text is left. `--inline-media` is the InfinityFree fallback (T8).
3. **Presentation:** one stylesheet `site.css` with design tokens in `:root`, light and dark themes, print styles and a reduced-motion variant. Fonts are self-hosted.
4. **Behaviour:** `site.js` (about 7 KB, no framework) is progressive enhancement. It runs the mobile menu toggle and the `<dialog>` with client-side validation. It calls `fetch` with a 10-second timeout, plays the scramble reveal animation and keeps the revealed identity in `sessionStorage`. Every page works without it.
5. **Server:** `api/reveal.php` handles only POST requests. It validates the key as an email, compares SHA-256 hashes with `hash_equals`, applies a file-based rate limit and returns JSON.
6. **Server config:** `.htaccess` sets UTF-8, CSP and other headers, the HTTPS redirect, the 404 page and caching, and denies `config.php` and `.data/`. The same file is used on InfinityFree and in Docker (`AllowOverride All`).

**Navigation.** The rail or top bar has five links on every page, and `aria-current="page"` marks the current one. A skip link comes first. The Home page also has an "On this site" list linking to each section.

**Language switching.** Each page renders three links (`English`, `Русский`, `Қазақша`). Each points to the *same* page in the other language: `projects.html` → `ru/projects.html`. The links carry `hreflang` and `lang` attributes, and `aria-current` marks the current language. Because the pages are pre-rendered, switching is a normal link: it needs no JavaScript and no cookies, keeps the visitor on the same page, and search engines see every language.

**Storage.**

| Data | Where |
|---|---|
| Content | JSON in git |
| Secrets (name, ID, email, key hash, salt) | Git-ignored `src/api/config.php` on InfinityFree, `.env` in Docker |
| Rate-limit state | One small JSON file per salted IP hash in `api/.data/` (denied to the web), or in a Docker volume. Entries expire after 15 minutes. |
| Revealed identity in the browser | `sessionStorage`: one tab only, gone when the tab closes |

There is no database and no cookie set by the site.

## 3.5 Design decisions and trade-offs

| # | Decision | Alternatives | Why | Trade-off accepted |
|---|---|---|---|---|
| D-1 | **Pre-rendered pages per language** (`/`, `/ru/`, `/kk/`) generated from JSON | Client-side i18n with JS (one page, swaps strings); PHP templates rendering per request | Works without JS. Every language has its own URL, title and `lang` (better for search engines, screen readers and sharing). Fastest on free hosting, and it runs on any static host. | A build step is needed: content changes require `npm run build` and a re-upload. Output is 3× the pages. |
| D-2 | **Server-side name check** (PHP + hash + rate limit) instead of hiding the name in the page | Name in the HTML, hidden by CSS or JS (cosmetic, it would be in the source); encrypting the name client-side with the key (offline guessing possible); a real login with passwords | The name must never be in any served file (FR-08, NFR-04). The assignment gives no credit for cosmetic locks. The owner wanted the teacher's email as the key. | The key is guessable by design, so the protection is "not public", not "secret". Needs PHP (available on InfinityFree). Rate-limit state needs a writable folder. |
| D-3 | **No framework, no npm dependencies** (plain HTML/CSS/JS, Node only for the build) | React/Vite, Tailwind, Bootstrap | Tiny attack surface and nothing to audit or update. The strict CSP is easy to keep. Simple to explain in the demo. | More hand-written CSS, and no component library. |
| D-4 | **Same `.htaccess` for InfinityFree and Docker** | nginx config for Docker; separate configs | One source of truth for headers and access rules. Local Apache tests match production. | Docker uses Apache (heavier than nginx). Caddy adds TLS in front. |
| D-5 | **Self-hosted OFL fonts** (Commissioner with Cyrillic Extended for Kazakh, JetBrains Mono for the masked name) | Google Fonts; system fonts only | No third-party requests (privacy, CSP). Commissioner covers ә ғ қ ң ө ұ ү һ і. | On InfinityFree the Latin font files were rejected by the FTP server, so Latin text falls back to system fonts there (T8). |

## 3.6 Reuse and licences

The project reuses no third-party code; all code is original and generated for this project (MIT). The only reused components are the font files, listed in T2: Commissioner and JetBrains Mono under OFL 1.1, from `@fontsource`, with licence texts included. Infrastructure images (`node:22-alpine`, `php:8.3-apache`, `caddy:2.8-alpine`) are used only to build and run, and are not redistributed.
