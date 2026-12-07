# T7. AI workflow and agentic code review

## 7.1 Tools and context engineering

| Item | Value |
|---|---|
| AI coding assistant | **Claude**, model **Claude Opus 5.5** (`claude-opus-5-5`), in the claude.ai app in agent mode, with a private Linux workspace, shell, file tools and web search |
| Vibe coding platform | Claude (claude.ai). Bolt.new was **not** used for this site (it was used for Practice #06). No paid subscription was bought for this work. |
| Full conversation | Kept private by the owner. The key exchanges are quoted in `03_AI_Evidence.pdf`; the full chat can be shown on request at the defence. |
| Repository | https://github.com/OctoFort/personal-site. The owner pushed every commit himself over SSH. |

The context given to the agent:
- the full assignment PDF (`Lesson_14 … TSIS_01.pdf`);
- the owner's constraints in the first prompt: hidden name `O***** D*****`, teacher's email as the key with a hint, EN default plus RU and KK, Docker for his own server;
- the owner's answers about school, programme, links, project, plans, hobbies, achievements and contact preference;
- his screenshots (UE5 game, KBTU profile, hosting dashboard, FTP logs, browser results) and his 4 clips.

The agent kept a repository map and rules in `AGENTS.md` (scope, layout, commands, conventions, hard rules, acceptance criteria), and later prompts relied on it instead of re-explaining.

## 7.2 Review request

The owner asked the agent to carry out the remaining TSIS steps ("давай теперь следующие шаги"), which include T7. The agent reviewed the repository at commit `081f208` against:
- the requirements in `docs/01-requirements.md` and the hard rules in `AGENTS.md`;
- security: the reveal endpoint, `.htaccess`, secrets, Docker;
- accessibility: markup, dialog, no-JS behaviour;
- maintainability: config consistency, tests;
- truthfulness of the published content.

Files reviewed:
- `src/api/reveal.php`, `src/assets/js/site.js`, `src/assets/css/site.css`
- `src/.htaccess`, `docker/apache-site.conf`, `compose.yaml`, `.env.example`
- `build/build.mjs`, `content/*.json`, `tests/site.test.mjs`

Automated checks were run alongside the reading: axe-core, the overflow check, keyboard flows and the HTTP checks on local Apache (T6, BT-01 to BT-11).

## 7.3 Findings and decisions

Every finding was verified by running something, not just by reading the review text.

| ID | Finding (category) | Verification | Decision | Change |
|---|---|---|---|---|
| F-01 | **Security / dependability.** Behind the Caddy proxy in Docker, `REMOTE_ADDR` is always Caddy's address, so *all* visitors share one rate-limit bucket. One person's 5 wrong tries would lock everyone out for 15 minutes, including the teacher. | New test AT-11 **fails on the old code** (`not ok 11`, 10/11 pass) and passes after the fix. AT-10 shows a forged `X-Forwarded-For` is still ignored when no proxy is trusted. | **Accepted** | `reveal.php` uses the last `X-Forwarded-For` hop only when `REMOTE_ADDR` resolves from `REVEAL_TRUSTED_PROXY_HOST` (set to `caddy` in `compose.yaml`). Commit `25991a1`. |
| F-02 | **Dependability.** If the rate-limit folder is not writable, `attemptsFile()` returns `null` and the limit is silently off. The agent suggested **failing closed**: refuse all checks with 503. | Read the code path. On InfinityFree the limit works (DT-04), so the folder is writable there. | **Corrected** | Failing closed would block the teacher on a misconfigured host just to stop guessing of a low-value secret that is guessable anyway (E-02). Kept fail-open, but now an `error_log` line tells the owner the limit is off. Commit `25991a1`. |
| F-03 | **Accessibility / progressive enhancement.** Without JavaScript the "Show my name" buttons are still visible but do nothing (dead controls). | BT-06 with JS disabled: button visible before, hidden after. | **Accepted** | `html:not(.js) [data-unlock-open]{display:none}` in `site.css`. Commit `25991a1`. |
| F-04 | **Maintainability.** `docker/apache-site.conf` `PassEnv` listed the `REVEAL_*` variables but missed `REVEAL_EMAIL`. It worked only because mod_php falls back to the process environment; the config was inconsistent with `.env.example`. | Compared the list with `config()` in `reveal.php`. | **Accepted** | Added `REVEAL_EMAIL` and `REVEAL_TRUSTED_PROXY_HOST`. Commit `25991a1`. |
| F-05 | **Truthfulness.** The Projects page said "Wrote the requirements and design first, generated the code…". The repository shows the formal FR/NFR/US documents were written after the code; only the content and privacy rules came first, in the owner's initial prompt. | Compared with the git history and the initial prompt. | **Accepted** | "My part" rewritten in EN, RU and KK: "Set the content and privacy rules (hidden name, three languages), had an AI assistant generate the code, then reviewed, tested and trimmed it and wrote up the engineering evidence." |
| F-06 | **Requirements gap.** The repository had no diagram sources or design documents, which the submission package requires. | Checked `docs/`: empty. | **Accepted** | `docs/` with requirements, privacy, design, tests, this review, the launch record and Mermaid sources in `docs/diagrams/`. |
| R-1 | **Security.** Replace the teacher's-email key with a strong random password or add a CAPTCHA, because the key is guessable. | Considered against the owner's requirement and the threat model (T6.6). | **Rejected** | The owner explicitly wants the teacher's email with a hint. The protected data is low-sensitivity. Brute force is already limited (AT-09). A CAPTCHA would need a third-party script, which breaks the no-third-party/CSP rule (NFR-04/05). |
| R-2 | **Security.** Add an `HSTS` header in `.htaccess`. | No way to test InfinityFree's Apache directive support before submission. A syntax the host does not support turns the whole site into HTTP 500. HTTPS is already enforced by the redirect, and the host serves its own certificate. | **Rejected for this release** (noted as next improvement) | None. |

**Summary: 5 accepted** (F-01, F-03, F-04, F-05, F-06), **1 corrected** (F-02) and **2 rejected** (R-1, R-2), each with its reason and evidence.

After the fixes:
- `npm test`: 11/11 pass;
- axe-core: 0 violations on 15 pages;
- no horizontal overflow at 360 px.

## 7.4 Earlier AI suggestions accepted, corrected or rejected during development

| Suggestion | Decision | Reason / evidence |
|---|---|---|
| Hide the name server-side instead of with CSS | Accepted | Cosmetic locks get no credit; AT-05 and BT-07 prove the name is absent from the pages. |
| Use the owner's game logos (owner's request) | Rejected by the AI | Copyright; text chips used instead. |
| AI proposed attaching the GitHub repository to the agent with push access | Rejected by the owner | He wanted to keep control of the repository and pushed every commit himself over SSH (patches applied with `git am`). |
| AI's first FTP upload command used `/htdocs` | Corrected by the owner | His screenshot showed the host placeholder; the domain folder is `/octofort-endterm.infinityfreeapp.com/htdocs`. |
| AI filled the UE5 project year with "2025" | Corrected | No evidence for the year; removed. |
