# T1. Requirements baseline and Agile plan

## 1.1 Context, audience and goals

| Item | Baseline |
|---|---|
| Product | A personal website for a KBTU student, built for TSIS #01 by vibe coding with an AI coding assistant, without a hosted no-code builder. |
| Owner | The student (GitHub `OctoFort`). |
| Primary audience | The course teacher and teaching assistants, who grade the site and need to see the full name. |
| Secondary audience | Classmates, possible internship reviewers, friends from gaming. Readers of Kazakh, Russian or English. |
| User goals | Learn who the student is (education, projects, interests, plans) in one of three languages. Reach the student's code (GitHub/GitLab). The teacher can confirm identity. |
| Owner goals | Present truthful information without oversharing. Keep the full name, student ID and university email off the public page. Run the same site on InfinityFree and on the owner's own server (Docker, domain `loh.kz`). |

## 1.2 Scope, constraints, risks, exclusions

**In scope:** five pages (Home, Education, Projects, Beyond class, Contact) plus a 404 page, each in EN (default), RU and KK. A masked name `O***** D*****`. A server-side check that reveals the full name, student ID and university email after the correct key. The key is the teacher's email, and the page shows the hint "my teacher's email address". A UE5 screenshot gallery and four Dota 2 clips.

**Constraints:**
- Free InfinityFree hosting and a free HTTPS subdomain; no purchases.
- Shared Apache + PHP, upload over FTP or the File Manager.
- No database needed.
- The owner pushes to GitHub himself over SSH; the AI never pushes.
- Truthful content only.

**Exclusions:**
- Accounts and passwords.
- A contact form that sends email.
- Analytics, trackers, CDNs and third-party embeds.
- Grades, documents, phone, address, birth date and nationality.
- Logos of games (copyright).

**Risks identified before coding:**

| ID | Risk | Response |
|---|---|---|
| R-01 | The full name leaks through page source, the repository, commit metadata or the subdomain name. | Name only in git-ignored config; tests check served files; git author set to `OctoFort`; subdomain changed from a surname-based one to `octofort-endterm`. |
| R-02 | The "key" is guessable: the teacher's email is public. | Accepted by design (owner's requirement). Documented threat model; rate limit 5 failures / 15 min. |
| R-03 | The hosting provider rejects some files or features. | Static output plus one small PHP file; fallback build mode (see T8). |
| R-04 | AI-generated text contains false claims or bad Kazakh. | Owner supplies facts; every claim checked against owner's answers; Kazakh reviewed by owner. |
| R-05 | Copyrighted media (logos, game assets). | Text chips instead of logos; only the owner's own screenshots and clips. |
| R-06 | Deadline. | The site was built after the 6 Dec deadline (see the reflection in T8). |

## 1.3 Functional requirements

| ID | Requirement |
|---|---|
| FR-01 | The Home page shows a short introduction, the masked name and a language selector. |
| FR-02 | The Education page shows KBTU, the programme (major) and the previous school. |
| FR-03 | The Education page lists completed subjects and a learning portfolio with accurate descriptions. |
| FR-04 | The Beyond class page shows hobbies, favourite games, achievements, extracurricular activities and future plans. Empty categories are stated honestly, not left blank. |
| FR-05 | The Projects page lists projects with description, stack and links that are safe to publish. The UE5 game has a screenshot gallery. |
| FR-06 | The Beyond class page has a Dota 2 clips section with inline video players. |
| FR-07 | Every page links to the same page in the other two languages. English is the default at `/`; Russian is at `/ru/` and Kazakh at `/kk/`. |
| FR-08 | The owner's name is shown masked as `O***** D*****` on every page. |
| FR-09 | Entering the teacher's email (any letter case, surrounding spaces ignored) reveals the full name, student ID and university email. A hint says "my teacher's email address". |
| FR-10 | A wrong key shows an error. After 5 wrong keys in 15 minutes from one client, further tries are refused with a "wait 15 minutes" message. |
| FR-11 | The visitor can hide the name again. The revealed state lasts only for the browser tab session. |
| FR-12 | The Contact page gives professional links (GitHub, GitLab) and a privacy statement. The university email appears only after the key check. |
| FR-13 | Unknown URLs show a 404 page in all three languages with a link home. |

## 1.4 Non-functional requirements

| ID | Category | Requirement (measurable) |
|---|---|---|
| NFR-01 | Responsiveness | No horizontal scrolling from 360 px to 1920 px. Below 960 px the side rail becomes a top bar with a collapsible menu. |
| NFR-02 | Usability | Any main page is one click from any other page. Navigation, labels and order are identical in the three languages. |
| NFR-03 | Accessibility | Semantic landmarks, one `h1` per page, skip link, alt text for every image, visible keyboard focus, and a keyboard-operable dialog (Esc closes it, focus returns to the opener). Errors are announced with `role="alert"`. Motion respects `prefers-reduced-motion`. Zero axe-core WCAG 2.1 AA violations. |
| NFR-04 | Privacy | The full name, student ID and university email are absent from every served file and from the repository. No analytics or cookies set by the site. Visitor IPs are stored only as salted hashes for at most 15 minutes. |
| NFR-05 | Security | HTTPS only. Security headers: CSP without inline script, nosniff, frame-ancestors none, Referrer-Policy. Server-side validation and constant-time comparison of a SHA-256 hash. Secrets git-ignored, and `config.php` and the data folder denied by `.htaccess`. |
| NFR-06 | Performance | No JS framework (site.js is about 7 KB). Fonts are self-hosted. Text pages are about 6 KB of HTML. Each clip is ≤ 10 MB (H.264 720p, faststart) with `preload="metadata"`. |
| NFR-07 | Maintainability | All visible text lives in `content/{en,ru,kk}.json` with identical keys, separate from the templates. Zero npm dependencies. Automated tests. AGENTS.md describes scope, commands and rules. |
| NFR-08 | Portability | The same `dist/` runs on InfinityFree (shared Apache) and in Docker (`php:8.3-apache`, optional Caddy TLS) with one `.htaccess`. |
| NFR-09 | Internationalisation | UTF-8 everywhere, correct `lang` per page, `hreflang` alternates, and Kazakh-specific letters (ә ғ қ ң ө ұ ү һ і) render on the deployed site. |

## 1.5 User stories and acceptance criteria

| Story | Acceptance criteria (Given / When / Then) |
|---|---|
| **US-01** As the teacher, I want to see the student's education quickly, so that I can check the required content. | **AC-01** Given the Home page, when I click Education, then I see KBTU, the programme and School No. 59, Astana. **AC-02** Given the Education page, then completed subjects and the learning portfolio are listed with one-line descriptions. |
| **US-02** As a Kazakh- or Russian-speaking visitor, I want to switch language on any page, so that I can read everything in my language. | **AC-03** Given any page in English, when I choose Қазақша, then the same page opens in Kazakh with `lang="kk"` and the Kazakh option marked current. **AC-04** Given any of the 15 pages, then links to the other two languages are present. |
| **US-03** As the teacher, I want to reveal the hidden name with a key I know, so that I can confirm whose site it is. | **AC-05** Given the masked name, when I open "Show my name", then the dialog shows the hint "my teacher's email address". **AC-06** Given the dialog, when I enter the teacher's email in any letter case, then the full name, student ID and university email appear. |
| **US-04** As the owner, I want strangers not to get my name, so that my identity is not public. | **AC-07** Given the dialog, when a wrong email is entered, then an error appears and the name stays masked. **AC-08** Given 5 wrong tries within 15 minutes, when any key is sent, then the server answers 429 and the page says to wait 15 minutes. **AC-09** Given any served page, script or style file, then the full name and student ID are not in it. |
| **US-05** As a phone user, I want the site to fit my screen, so that I don't have to zoom or scroll sideways. | **AC-10** Given a 360–440 px wide screen, when any page opens, then there is no horizontal scroll and the menu is collapsed behind a "Menu" button. |
| **US-06** As a keyboard or screen-reader user, I want to use every feature without a mouse. | **AC-11** Given keyboard only, then the first Tab reaches "Skip to content", focus is always visible, Enter opens the dialog, Esc closes it, focus returns to the opener, and errors are announced. **AC-12** Given JavaScript is off, then content and navigation still work and no dead "Show my name" button is shown. |
| **US-07** As a reviewer, I want to see what the student built, so that I can judge skills. | **AC-13** Given the Projects page, then each project shows a summary, "My part", stack and a source link that opens in a new tab with `rel="noopener noreferrer"`. **AC-14** Given the UE5 project, then 4 screenshots with descriptive alt text are shown. |
| **US-08** As a friend, I want to watch the Dota 2 clips on the site. | **AC-15** Given Beyond class, when I press play on any of the 4 clips, then it plays inline (also on iPhone, `playsinline`). |
| **US-09** As a privacy-conscious visitor, I want to know what the site does with my data. | **AC-16** Given the Contact page, then the privacy statement lists what is public, hidden, not published and what the name check stores. **AC-17** Given an unknown URL, then a 404 page in all three languages is shown. |

## 1.6 Backlog and iterations

Priority uses MoSCoW: M = must, S = should, C = could, W = won't.

| ID | Item | Priority | Iteration | Status |
|---|---|---|---|---|
| B-01 | Content model in 3 languages + static generator | M | 1 | Done (`2fe47dd`) |
| B-02 | Layout, design tokens, masked-name hero, self-hosted fonts | M | 1 | Done (`697cd6d`) |
| B-03 | `reveal.php` with hash check, rate limit, security headers | M | 1 | Done (`f68340c`) |
| B-04 | Docker image + compose (+ optional Caddy TLS) | S | 1 | Done (`b1d87b5`) |
| B-05 | Automated tests, README, AGENTS.md | M | 1 | Done (`20cf035`) |
| B-06 | Real content from the owner: school, programme, UE5, plans, games | M | 2 | Done (`23eac8a`, `dd383fd`, `9da314f`) |
| B-07 | Local preview that loads `.env` safely | S | 2 | Done (`81d4ff4`) |
| B-08 | Dota 2 clips (transcode to H.264 ≤ 10 MB) | S | 2 | Done (`6979ecb`) |
| B-09 | InfinityFree deployment fixes (WebP, inline media, font split) | M | 3 | Done (`e72acda`, `8de4dd6`, `081f208`) |
| B-10 | Agentic review fixes, documentation, diagrams | M | 4 | Done (this release) |
| B-11 | Docker deployment on `loh.kz` | C | Later | Not done |
| B-12 | Game logos | W | – | Rejected (copyright) |
| B-13 | Fourth language (Japanese) | C | Later | Not done |

**What changed after each iteration and checkpoint:** No supervision meeting with the teacher or a teaching assistant took place for this TSIS: the work was done in one long session on 7 December 2026, after the deadline. The five official checkpoints were used as self-review gates instead:

| Checkpoint | Gate passed | What changed after it |
|---|---|---|
| #01 Requirements | The owner's constraints and the assignment brief turned into scope, privacy classes and acceptance criteria (in `AGENTS.md`) before the first commit | The email moved behind the lock (owner: "only behind the lock"); honest "none yet" achievements |
| #02 Design | Architecture chosen (pre-rendered languages + server-side check), design tokens, rail layout | Logos dropped (copyright); the boss screenshot excluded |
| #03 Prototype | First local version running (`npm run serve`), repository on GitHub | `.env` loading fixed (D-04); clips re-encoded (D-05) |
| #04 Quality | Tests, axe-core, agentic review (T6, T7) | F-01 to F-06 fixed; R-1 and R-2 rejected with reasons |
| #05 Launch | Public HTTPS URL checked in two browsers; evidence and reflection written | Upload folder fixed (D-07); hosting fallback build (D-06) |
