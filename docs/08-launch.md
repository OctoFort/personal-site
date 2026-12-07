# T8. Deployment and launch

## 8.1 Release record

| Item | Value |
|---|---|
| Public URL | **https://octofort-endterm.infinityfreeapp.com** (free InfinityFree subdomain, free HTTPS certificate) |
| Languages | `/` English (default), `/ru/` Russian, `/kk/` Kazakh |
| Hosting | InfinityFree free plan, account created by the owner; nothing purchased |
| Upload method | FTP over TLS with `curl --ssl-reqd` to `ftpupload.net`, folder `/octofort-endterm.infinityfreeapp.com/htdocs/` |
| Build used | `SITE_URL=https://octofort-endterm.infinityfreeapp.com npm run build:infinityfree` (release check + inline media) |
| Launch date | 7 December 2026 (first working deployment 06:20 UTC+5; review fixes re-uploaded the same day) |
| Release tag | `tsis01` (final commit identifier in `04_Demo.txt`) |
| Repository | https://github.com/OctoFort/personal-site |
| Optional second deployment | Docker on the owner's server with his domain `loh.kz`: `docker compose --profile https up -d --build`. Prepared, not yet run. |

## 8.2 Deployment steps

1. Created the InfinityFree account and the subdomain. The first choice contained the surname, so it was replaced with `octofort-endterm` (E-01).
2. Created `src/api/config.php` locally with the real name, ID, email, key hash and a random salt (git-ignored).
3. Built with `npm run build:infinityfree`, which fails if any `TODO` is left, then ran `npm test`.
4. Uploaded `dist/` over FTPS with a retry loop. The password was typed with `read -s` and never stored.
5. Fixed the folder: the first upload went to `/htdocs` at the FTP root, which is not the domain's folder (D-07).
6. Checked the public URL in Safari and Chrome (DT-01 to DT-08).

## 8.3 Hosting limitations found

| Limitation | Effect | Workaround |
|---|---|---|
| The InfinityFree FTP server refused some files with "451": `.jpg`, `.webp`, Latin `.woff`/`.woff2` fonts, and CSS files containing embedded fonts. Cyrillic font files and `.mp4` were accepted. | Images and Latin fonts could not be uploaded as files. | `--inline-media` build: screenshots and video posters are embedded as `data:` URIs in the HTML, and Latin fonts are moved to a separate `fonts-latin.css`. That file is also refused, so on InfinityFree Latin text uses the system font while Cyrillic and Kazakh text uses Commissioner. Projects and Beyond class pages are about 485 KB of HTML because of the embedded images. |
| The domain has its own folder | Uploading to the FTP root `htdocs/` shows the host's placeholder | Upload into `/<domain>/htdocs/` |
| The free plan's per-file size limit | Large videos cannot be hosted | Clips re-encoded to H.264 720p, 6.9–9.3 MB each |
| Anti-bot JavaScript challenge with a technical cookie | Non-browser tools (curl, link checkers, the AI's web fetch) cannot read the live site | Deployed checks done in real browsers. Mentioned in the privacy statement. |
| No SSH, no environment variables | Secrets cannot be set as env vars | `config.php` (git-ignored, web access denied) instead of `.env` |

## 8.4 Launch screenshots

See the report appendix: EN/RU/KK home pages, the revealed name, the rate-limit message, the 403 on `config.php`, the clips, and the mobile layout. All were captured on the deployed site by the owner.
