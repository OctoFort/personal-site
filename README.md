# Personal website (TSIS #01)

A personal website of a KBTU student in **English (default), Russian and Kazakh**. The student's full name and student ID are hidden behind a server-side check: the page shows `O***** D*****`, and the real values come from the server only after the right key (a hint is shown).

- Static HTML/CSS/JS, generated from `content/*.json` by a dependency-free Node script.
- One PHP endpoint (`/api/reveal.php`) for the name check, with a rate limit.
- Runs on **InfinityFree** (upload `dist/`) or anywhere with **Docker** (`docker compose up`).
- No trackers, no cookies, no external requests; fonts are self-hosted.

## Quick start (local)

Requires Node 20+ and PHP 8.1+.

```bash
npm run build        # content/*.json + src/ -> dist/
npm test             # 11 checks: pages, languages, links, UTF-8, secrets, API, rate limit
cp .env.example .env # then edit REVEAL_NAME, REVEAL_STUDENT_ID, REVEAL_EMAIL, REVEAL_SALT
npm run serve        # reads .env, http://127.0.0.1:8080
```

`npm run build:release` refuses to build while any `TODO` text is left in `content/`.

## Project structure

```
content/en.json, ru.json, kk.json   all page text, one file per language (same keys)
build/build.mjs                     renders 5 pages x 3 languages + 404 into dist/
src/assets/css/site.css             design tokens, layout, components
src/assets/js/site.js               menu toggle + name check (progressive enhancement)
src/assets/fonts/                   Commissioner, JetBrains Mono (SIL OFL 1.1)
src/api/reveal.php                  name check: POST {"key": "..."} -> name + ID
src/.htaccess                       headers (CSP etc.), 404 page, HTTPS redirect
deploy/config.example.php           secrets template for InfinityFree
Dockerfile, compose.yaml, docker/   container: php:8.3-apache, optional Caddy for HTTPS
tests/site.test.mjs                 node:test suite
```

URLs: English at `/`, Russian at `/ru/`, Kazakh at `/kk/`. Every page links to its two translations.

## Adding Dota 2 clips

1. Convert each clip to H.264 (HEVC does not play in most browsers) and keep it under 10 MB for InfinityFree:
   ```bash
   ffmpeg -i input.mp4 -vf "scale=-2:720,fps=30" -c:v libx264 -preset slow -crf 27 -pix_fmt yuv420p -c:a aac -b:a 96k -movflags +faststart rampage-01.mp4
   # still over 10 MB? use a two-pass target bitrate instead of -crf (see docs/ for the exact commands used)
   ffmpeg -i rampage-01.mp4 -ss 1 -frames:v 1 -vf "scale=-2:720" rampage-01.jpg   # poster image
   ```
2. Put the `.mp4` and `.jpg` into `src/assets/clips/`.
3. List them in `content/clips.json` (shared by all three languages):
   ```json
   [
     { "file": "rampage-01.mp4", "poster": "rampage-01.jpg",
       "title": { "en": "Rampage as Juggernaut", "ru": "Рампага на Джаггернауте", "kk": "Джаггернаутпен рампага" } }
   ]
   ```
4. `npm run build` and upload again.

Dota 2 footage belongs to Valve; short non-commercial clips of your own matches are fine under Valve's video policy. InfinityFree limits single files to 10 MB.

## Deploy to InfinityFree (required for the course)

1. `SITE_URL=https://your-subdomain npm run build:infinityfree` (release build with images and Latin fonts embedded: InfinityFree's FTP refuses some .jpg/.webp/.woff files with error 451).
2. In the InfinityFree control panel create the account and a free subdomain, then turn on HTTPS (free SSL) for it.
3. Upload **the contents of `dist/`** into `htdocs/` with the File Manager or FTP. Hidden files `.htaccess` must be uploaded too.
4. Copy `deploy/config.example.php` to `htdocs/api/config.php` and fill in the name, student ID and a random salt. Do not commit this file.
5. Open the HTTPS address and check every language, page and the name check.

Hosting notes: InfinityFree shows a short anti-bot check on the first visit, and it does not send email from PHP. The site needs neither.

## Run with Docker (your own server)

```bash
cp .env.example .env          # fill in REVEAL_NAME, REVEAL_STUDENT_ID, REVEAL_SALT
docker compose up -d --build  # http://SERVER:8080
```

With your own domain and automatic HTTPS (Let's Encrypt via Caddy): point the domain's DNS `A` record at the server, set `DOMAIN=` and `SITE_URL=https://your.domain` in `.env`, then:

```bash
docker compose --profile https up -d --build
```

Ports 80 and 443 must be free. Rate-limit data is kept in the `site-data` volume.

## How the name check works

The key is the teacher's email address. Only its SHA-256 hash is configured; the real name and ID live only in `.env` (Docker) or `api/config.php` (InfinityFree), never in the repository or in the pages. The server compares the hash with `hash_equals`, allows 5 failed tries per 15 minutes per client (IPs are stored only as salted hashes) and answers in JSON. Threat model and limits: see `docs/` (the key is guessable on purpose; this protects against casual visitors and search engines, not against someone who knows the teacher).

## License

Code: MIT (`LICENSE`). Fonts: SIL Open Font License 1.1 (`src/assets/fonts/OFL-*.txt`).

## Engineering documentation (TSIS #01)

| File | Contents |
|---|---|
| [docs/01-requirements.md](docs/01-requirements.md) | Audience, scope, risks, FR/NFR, user stories with acceptance criteria, backlog and iterations |
| [docs/02-content-privacy.md](docs/02-content-privacy.md) | Content inventory, media sources and licences, data classification, privacy and ethics risks |
| [docs/03-design.md](docs/03-design.md) | Sitemap, wireframes, architecture, language switching, storage, design decisions |
| [docs/04-implementation.md](docs/04-implementation.md) | Vibe-coded implementation: workflow, structure, commits, clean-up |
| [docs/05-multilingual.md](docs/05-multilingual.md) | Three-language experience and accessibility |
| [docs/06-testing.md](docs/06-testing.md) | Test cases and results, traceability, user testing, defects, security review, threat model |
| [docs/07-agentic-review.md](docs/07-agentic-review.md) | AI workflow and the agentic code review (accepted / corrected / rejected) |
| [docs/08-launch.md](docs/08-launch.md) | Deployment record and hosting limitations |
| [docs/09-reflection.md](docs/09-reflection.md) | Reflection |
| [docs/diagrams/](docs/diagrams/) | Mermaid sources: sitemap, sequence (name check), components, deployment |

Licences: code MIT (`LICENSE`); fonts SIL OFL 1.1 (`src/assets/fonts/OFL-*.txt`); screenshots and clips are the owner's own.
