# AGENTS.md: instructions for coding agents

## Scope
A three-language personal website (EN default, RU, KK) for a KBTU student, built for TSIS #01. Static pages generated from JSON content, plus one PHP endpoint that reveals the hidden full name and student ID after a correct key. Must run unchanged on InfinityFree (shared Apache + PHP) and in Docker (`php:8.3-apache`).

Out of scope: accounts, databases, contact forms that send email, analytics, external scripts or fonts, any framework or npm dependency.

## Layout
- `content/{en,ru,kk}.json`: all visible text. The three files must keep **identical keys**. Never hard-code page text in templates.
- `build/build.mjs`: the only generator. Pages: index, education, projects, beyond, contact (+ 404).
- `src/`: copied as-is into `dist/` (CSS, JS, fonts, PHP, `.htaccess`).
- `src/api/reveal.php`: the only server code.

## Commands
| Command | Purpose |
|---|---|
| `npm run build` | build into `dist/` |
| `npm run build:release` | build, fail if any `TODO` text is left |
| `npm test` | output checks + API tests (needs `php`) |
| `npm run serve` | local server on 127.0.0.1:8080 |

## Conventions
- Semantic HTML, one `h1` per page, `lang` set per page, UTF-8.
- CSS only in `src/assets/css/site.css`, using the tokens in `:root`. No inline styles or scripts (the CSP forbids them).
- JavaScript is progressive enhancement: every page must work without it.
- Every external link opens with `rel="noopener noreferrer"` (the template does this).
- New text goes into all three JSON files in the same commit. Kazakh text must use proper letters (ә ғ қ ң ө ұ ү һ і) and be reviewed by the owner.

## Hard rules
- **Never put the full name, the student ID or the key email into the repository, content, pages, JS or logs.** They live only in `.env` / `src/api/config.php`, both git-ignored. Only the SHA-256 hash of the key may be committed.
- Do not publish private data: phone, birth date, address, grades, documents, personal email.
- Do not add dependencies, trackers, CDNs or third-party embeds.
- Do not weaken `.htaccess` headers or the rate limit to make something work.
- Do not deploy. The owner uploads to InfinityFree or runs Docker himself.

## Acceptance criteria (summary)
- AC: every page exists in EN, RU and KK and links to the other two.
- AC: the full name and student ID are not present in any served file; the API returns them only for the correct key, 401 for a wrong one, 429 after 5 failures in 15 minutes.
- AC: no horizontal scroll at 360 px; keyboard focus always visible; works without JS (except the name check).
- AC: `npm test` passes and `npm run build:release` reports no TODO before release.
