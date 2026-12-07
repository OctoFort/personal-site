# T2. Content, privacy and ethics

## 2.1 Content inventory (all three languages)

All visible text is in `content/en.json`, `content/ru.json` and `content/kk.json`. The three files have identical keys, which the build relies on, and every page uses the same sections in every language.

| Page | Sections (EN / RU / KK) | Source of facts | Text written by |
|---|---|---|---|
| Home | Intro, This semester / В этом семестре / Осы семестрде, On this site | Owner | AI draft, owner approved |
| Education | Path: KBTU, programme, School No. 59 Astana. Completed subjects: Unreal Engine 1. Learning portfolio: Practice #06, Assignment #05, TSIS #01 | Owner's answers, course assignments | AI draft, owner approved |
| Projects | Smart Campus Room Availability Checker, Unreal Engine 5 game (4 screenshots), This website | Owner's repositories | AI draft, owner approved |
| Beyond class | Interests and hobbies, Favourite games (9 titles as text), Dota 2 clips (4), Achievements (honest "none yet"), Extracurricular activities (honest "none right now"), Plans (DevOps) | Owner's answers | AI draft, owner approved |
| Contact | GitHub, GitLab, privacy statement (6 points) | Owner | AI draft, owner approved |
| UI | Navigation, buttons, dialog, hint, 5 validation messages, page titles and meta descriptions | – | AI, all three languages |
| 404 | Message and home link (EN, RU, KK on one page) | – | AI |

The RU and KK texts were translated by the AI from the English text and checked by the owner on the deployed site. No machine translation service was used.

### Media and external items: source, owner and licence

| Item | Source | Owner / licence | Notes |
|---|---|---|---|
| 4 UE5 screenshots (`ue5-*.webp`) | Owner's own captures of his course game | Owner. The character is Epic's UE5 mannequin, used under the Unreal Engine EULA. | A 5th screenshot showing the boss was excluded because the model is likely a third-party asset. |
| 4 Dota 2 clips + posters | Owner's own gameplay recordings | Game assets © Valve. Personal, non-commercial clips. | Other players' in-game nicknames are visible in the kill feed; see risk E-06. |
| Fonts: Commissioner, JetBrains Mono | `@fontsource` packages, self-hosted | SIL Open Font License 1.1; licence texts shipped in `assets/fonts/OFL-*.txt` | Not loaded from Google. |
| Favicon (`favicon.svg`) | Written for this site (SVG code by AI) | Project, MIT | – |
| Game titles (9) | Text only | Trademarks of their publishers, used only to name the games | Logos were requested by the owner and **not used** (copyright). |
| Links | GitHub, GitLab, bolt.host demo, own repositories | Third-party sites | Open in a new tab with `noopener noreferrer`. |
| Code | AI-generated, reviewed by owner | MIT (`LICENSE`) | No third-party code or npm packages at runtime or build time. |

There are no photographs of the owner or of other people on the site, and no certificates.

## 2.2 Classification of personal details

| Detail | Class | Where |
|---|---|---|
| Initials "O. D.", university (KBTU), programme, city | Public | All pages |
| Previous school (School No. 59, Astana) | Public | Education |
| GitHub / GitLab handle `OctoFort` | Public | Contact, Projects |
| Hobbies, favourite games, plans, own projects, own gameplay clips | Public | Beyond class, Projects |
| Full name | Private, revealed only after the key check | Server config only |
| Student ID | Private, revealed only after the key check | Server config only |
| University email (`…@kbtu.kz`) | Private, revealed only after the key check (the contact method) | Server config only |
| Birth date, phone, home address, nationality, marital status, grant type | Omitted | – |
| Grades, GPA, transcripts, documents, photo, personal email | Omitted | – |
| Exact admission year | Omitted (sources disagreed) | Shown as "Now / Before" instead |

During the conversation the owner shared screenshots of his KBTU profile with the AI. They contained birth date, phone, nationality and other private fields. The AI used only the programme name and school from them and told the owner not to publish the rest.

**Other people.** The teacher's email is used as the key. It is not displayed on the site; the page shows only the hint "my teacher's email address", and the repository holds only its SHA-256 hash in the example config. The teacher's address is an institutional one he gives to students. Other players' nicknames appear in the Dota 2 clips. They are public in-game names, not real names; no permission was asked (risk E-06).

## 2.3 Privacy and ethical risk assessment

| ID | Risk | Likelihood / impact | Mitigation | Residual |
|---|---|---|---|---|
| E-01 | **Oversharing**: the name or ID leaks via page source, JS, repository, commit author or URL | Medium / High | Name, ID and email only in git-ignored `config.php` / `.env`. A test fails if they appear in `dist/` or `content/`. Commit author `OctoFort`. The first subdomain (it contained the surname) was replaced by `octofort-endterm`. | Low |
| E-02 | **Weak access control**: the key is a public address and the hint gives it away | High / Low | Owner's explicit choice: the lock stops casual visitors and search engines, not a determined person. Server-side check with a constant-time hash comparison, 5 failures per 15 minutes per client, and only low-sensitivity data behind it. | Accepted |
| E-03 | **Copyright**: game logos, third-party models, fonts | Medium / Medium | No logos. The boss screenshot was excluded. OFL fonts with licence files. Own clips only. | Low |
| E-04 | **False claims** in AI-written text (invented awards, dates, features) | High / Medium | Facts come only from the owner's answers. A guessed project year ("2025") was removed. Achievements say "none yet". "Fights a boss" was kept only after the owner's screenshot confirmed it. The site's own "My part" text was rewritten when the review found it claimed requirements were written before coding (T7). | Low |
| E-05 | **Bias / tone in generated text**: AI tends to inflate ("passionate", "expert") and can produce unnatural Kazakh | Medium / Low | Plain, factual wording. A Kazakh phrase was corrected during review. The owner read all three languages on the deployed site. | Low |
| E-06 | **Third parties in media**: other players' nicknames in clips | Low / Low | Public gaming names, short personal clips. They can be blurred if anyone objects. | Low |
| E-07 | **Account security**: GitHub, InfinityFree, FTP | Medium / High | FTP password never given to the AI: typed with `read -s` and unset after upload. FTP over TLS (`--ssl-reqd`). GitHub over SSH; the owner refused to connect the AI to GitHub with push rights. No credentials in the repository or in `04_Demo.txt`. | Low |
| E-08 | **Visitor data** | Low / Low | No analytics or cookies by the site. The typed key is compared and discarded. A salted IP hash with failure times is kept for at most 15 minutes. | Low |

## 2.4 Contact method

The public contact routes are GitHub and GitLab, both professional and handle-based. The university email is the direct contact, and it is shown only together with the name after the key check. There is no contact form (no spam, no stored messages) and no phone number.
