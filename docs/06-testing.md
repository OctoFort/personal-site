# T6. Testing, security and quality

## 6.1 Test levels and environments

| Level | Tool / environment | Count |
|---|---|---|
| Automated output and API tests | `npm test`: Node 22 `node:test`, builds the site, runs PHP's built-in server for the API | 11 |
| Release gate | `npm run build:release`: fails if any `TODO` text remains | 1 |
| Automated browser checks | Playwright + Chromium, axe-core 4.x, against local **Apache 2.4 + mod_php** with the real `.htaccess` | 11 |
| Deployed-site checks | Owner, https://octofort-endterm.infinityfreeapp.com, Safari (macOS) and Chrome (incl. device mode iPhone 16 Pro Max, 440 × 956) | 8 |
| User testing with another person | See 6.4 | 1 session |

## 6.2 Test cases and results (all run on 7 Dec 2026)

| Test | What is checked | Expected | Result |
|---|---|---|---|
| AT-01 | All 15 pages exist with the right `lang`, UTF-8 charset, title and meta description | present | Pass |
| AT-02 | Every page links to the same page in the other two languages (`hreflang`) | 3 links per page | Pass |
| AT-03 | Every internal `href`/`src` resolves to a file in `dist/` | 0 broken | Pass |
| AT-04 | Kazakh pages contain ә ғ қ ң ө ұ ү һ і (UTF-8 intact) | found | Pass |
| AT-05 | Full name, student ID and email (from env) do not occur in `dist/` or `content/` | 0 hits | Pass |
| AT-06 | `GET /api/reveal.php` | 405 | Pass |
| AT-07 | Malformed or missing key | 400 | Pass |
| AT-08 | Correct key with upper case and spaces | 200 + name, ID, email | Pass |
| AT-09 | 5 wrong keys, then a 6th wrong key, then the right key | 401 ×5, then 429, 429 | Pass |
| AT-10 | Forged `X-Forwarded-For` while locked out (no trusted proxy) | still 429 | Pass |
| AT-11 | Behind the trusted proxy: visitor A locked out, visitor B not | A 429, B 401 | Pass |
| AT-12 | `npm run build:release` | no TODO | Pass |
| BT-01 | axe-core (WCAG 2 A/AA, 2.1 AA, best practice) on all 15 pages, light theme; WCAG AA in dark theme | 0 violations | **0 violations** |
| BT-02 | Horizontal overflow at 360 px on all 15 pages | 0 px | 0 px on all |
| BT-03 | Keyboard: first Tab, Enter opens dialog, focus in field, Esc closes, focus returns | as expected | "Skip to content"; dialog opens; focus `#unlock-key`; closes; focus back on the button |
| BT-04 | Validation messages: empty, `abc`, wrong email | 3 distinct messages | "Enter an email address.", "That doesn't look like an email address…", "That email doesn't match…" |
| BT-05 | Correct key (`TEST@example.com`) reveals name; state kept on `/ru/education.html`; new tab still masked | revealed; kept; masked | Pass |
| BT-06 | JavaScript disabled at 390 px | menu links visible, no "Show my name" button | Pass (button hidden after fix F-03) |
| BT-07 | Raw HTML of the home page contains the name | no | Pass |
| BT-08 | External links | `target=_blank`, `rel="noopener noreferrer"` | 4/4 |
| BT-09 | Unknown URL `/does-not-exist` | HTTP 404 + three-language page | Pass |
| BT-10 | The 4 clips play (muted autoplay test) | `currentTime > 0`, 1280 px wide | 4/4 |
| BT-11 | HTTP checks on Apache: `/api/config.php`, `/api/.data/`, headers | 403, 403, CSP + nosniff + DENY + UTF-8 | Pass |
| DT-01 | Public HTTPS URL opens the site | site, valid certificate | Pass (after re-upload into the domain folder, D-07) |
| DT-02 | EN / RU / KK home pages; Kazakh letters | correct text and letters | Pass (screenshots) |
| DT-03 | Reveal with the teacher's email | name + student ID shown | Pass |
| DT-04 | Wrong key `test@test.kz` repeated | "Too many tries. Wait 15 minutes…" | Pass: the rate limit works on InfinityFree |
| DT-05 | `/api/config.php` on the host | 403 | Pass: InfinityFree 403 page |
| DT-06 | Clips and gallery on Beyond class / Projects | play, images visible | Pass (owner) |
| DT-07 | Mobile layout, Chrome device mode 440 px | top bar + Menu, no sideways scroll | Pass |
| DT-08 | Browser compatibility: Safari (desktop) and Chrome | same behaviour | Pass |
| PT-01 | Manual test by another person | see 6.4 | Not yet performed |

## 6.3 Traceability: acceptance criterion → requirement → test → result

| AC | Requirement | Tests | Result |
|---|---|---|---|
| AC-01 Education shows KBTU, programme, school | FR-02 | AT-01, DT-02, screenshot (KK Education) | Pass |
| AC-02 Subjects and portfolio listed | FR-03 | AT-01, screenshot | Pass |
| AC-03 Switch to Kazakh keeps the page, `lang="kk"` | FR-07, NFR-09 | AT-01, AT-02, DT-02 | Pass |
| AC-04 Language links on all 15 pages | FR-07 | AT-02, AT-03 | Pass |
| AC-05 Dialog shows the hint | FR-09 | BT-03, DT-04 screenshot | Pass |
| AC-06 Teacher's email (any case) reveals name, ID, email | FR-09 | AT-08, BT-05, DT-03 | Pass |
| AC-07 Wrong email → error, name stays masked | FR-10, NFR-05 | AT-09, BT-04 | Pass |
| AC-08 5 failures / 15 min → 429 + message | FR-10, NFR-05 | AT-09, AT-10, AT-11, DT-04 | Pass |
| AC-09 Name and ID absent from served files | FR-08, NFR-04 | AT-05, BT-07 | Pass |
| AC-10 No sideways scroll 360–440 px, collapsed menu | NFR-01 | BT-02, DT-07 | Pass |
| AC-11 Keyboard and screen-reader use | NFR-03 | BT-01, BT-03 | Pass |
| AC-12 Works without JS, no dead button | NFR-03 | BT-06 | Pass (after F-03) |
| AC-13 Projects: summary, my part, stack, safe links | FR-05 | BT-08, screenshot | Pass |
| AC-14 UE5 gallery with alt text | FR-05, NFR-03 | BT-01 (image-alt rule), screenshot | Pass |
| AC-15 Clips play inline | FR-06 | BT-10, DT-06 | Pass |
| AC-16 Privacy statement complete | FR-12, NFR-04 | screenshot (RU Contact) | Pass |
| AC-17 404 page | FR-13 | BT-09 | Pass |
| – Usability (NFR-02), people other than the owner | NFR-02 | PT-01 | Not yet performed (protocol ready, see T6.4) |
| – Performance (NFR-06) | NFR-06 | file sizes: HTML ~6 KB, site.js 7.5 KB, clips 6.9–9.3 MB | Pass |
| – Portability (NFR-08) | NFR-08 | local Apache (BT-11) = InfinityFree (DT-*); Docker image not built in the AI sandbox (registry blocked) | Partial |

## 6.4 User testing with another person

**Status: not yet performed at the time of submission.** The test protocol below is prepared. The results will be added to `docs/06-testing.md` in the repository when the session takes place.

| Step | Task given to the tester (no help from the owner) | What is observed |
|---|---|---|
| 1 | Open the URL on your phone. What is this site about? | First impression, readability |
| 2 | Switch to the language you read best, then open Education and Projects | Can they find the language switch and stay on the same page? |
| 3 | Play one Dota 2 clip | Does it play inline? |
| 4 | Try to see the student's full name | Do they understand the hint? What happens with a wrong email? |
| 5 | Repeat steps 2–4 on a laptop in a different browser | Desktop layout, keyboard use |
| 6 | Anything confusing, broken or untrue? | Free comments |

| Tester | Device / browser | Findings | Fix |
|---|---|---|---|
| – | – | – | – |

## 6.5 Defects found and corrected

| ID | Defect | Found by | Fix | Commit |
|---|---|---|---|---|
| D-01 | The visually hidden name label used `aria-label` on a `<span>`, which screen readers ignore | AI self-check | Visually hidden text instead | `697cd6d` |
| D-02 | `docker compose up` failed without the https profile (`${DOMAIN:?}`) | AI test | `${DOMAIN:-}` | `b1d87b5` |
| D-03 | The commit author would have contained the full name | AI review | Author set to `OctoFort` + noreply email | all commits |
| D-04 | Local API returned 500 "not configured": `. ./.env` broke on the unquoted two-word `REVEAL_NAME` value | Owner (screenshot) | `scripts/serve.mjs` parses `.env` itself; quoted values in the example | `81d4ff4` |
| D-05 | Clips were HEVC, over 30 s and over 10 MB: they would not play in Chrome/Firefox and were too large for free hosting | AI (ffprobe) | Transcoded to H.264 720p, two-pass where needed; text "up to 30 s" removed | `6979ecb` |
| D-06 | InfinityFree FTP rejected `.jpg`, Latin `.woff2`, then `.webp`, `.woff` and CSS containing fonts (451) | Owner (FTP log) | WebP + WOFF; then `--inline-media` build (images as data: URIs); Latin fonts moved to a separate CSS file | `e72acda`, `8de4dd6`, `081f208` |
| D-07 | Files were uploaded to `/htdocs` instead of `/octofort-endterm.infinityfreeapp.com/htdocs`, so the host's placeholder was shown | Owner (screenshot) | Upload command fixed | – |
| D-08 | The first subdomain contained the surname | AI review | New subdomain `octofort-endterm` | – |
| D-09 | A guessed project year "2025" for the UE5 game | AI self-check | Removed | `9da314f` |
| F-01…F-05 | Findings of the agentic review (T7) | Agent | See T7 | `25991a1` and next |

## 6.6 Security and dependability review

**Authentication threat model** (the only access control on the site):

| Item | Definition |
|---|---|
| Asset | The owner's full name, student ID and university email. Their sensitivity is low to medium: they identify the student but are known to the university anyway. |
| Goal | Not shown to casual visitors, search engines or scrapers; shown to the teacher. |
| Adversaries | (1) a casual visitor or crawler, *in scope*; (2) a classmate who knows the teacher's email, *accepted*, since the hint makes the key knowable by design; (3) an attacker with server or FTP access, *out of scope*, protected by account security (E-07). |
| Attacks and controls | Reading the page source or JS: nothing to find (AT-05, BT-07). Calling the API without a key: 400 or 401. Brute force: 5 failures per 15 min per client (AT-09), 0.4 s delay, constant-time compare. Header spoofing to dodge the limit: ignored unless the request comes from the trusted proxy (AT-10, AT-11). Fetching config or rate-limit data over HTTP: 403 (BT-11, DT-05). Interception: HTTPS only. |
| Residual | Anyone who knows the teacher's email can see the name. The owner accepted this. |

| Area | Status |
|---|---|
| HTTPS | Free InfinityFree certificate. `.htaccess` redirects HTTP → HTTPS (it skips localhost and requests already forwarded as https). In Docker, Caddy gets a certificate automatically. HSTS was not added (see T7, rejected R-2). |
| Input validation | Client: empty, format and length ≤ 254, with clear messages. Server: JSON body capped at 2 KB, lower-cased, `FILTER_VALIDATE_EMAIL`, length ≤ 254; output only as JSON; no HTML from user input. |
| Secret handling | Name, ID and email in git-ignored `config.php` or `.env`. Only the key's SHA-256 hash is in the example files. The salt is random per deployment. The FTP password never left the owner's terminal. |
| Headers | CSP `default-src 'self'` without inline script or style, `frame-ancestors 'none'`, `X-Frame-Options DENY`, `nosniff`, `Referrer-Policy`, `Permissions-Policy`. |
| Graceful failure | No JS: the content works and the name check is hidden. Network or timeout: "The check couldn't run" after 10 s. Misconfigured server: 500 with a log line, page unaffected. Rate-limit folder not writable: logged; the check still works (fail-open, see F-02). Unknown URL: three-language 404. |
| Backup of source | GitHub remote `OctoFort/personal-site` plus the owner's laptop. The release is tagged and archived (T8). Secrets are backed up separately by the owner, not in git. |
