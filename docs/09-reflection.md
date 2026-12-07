# Reflection

My first prompt was one long message in Russian: build a personal site without Bolt, in English, Russian and Kazakh with English as the default, packaged in Docker so I could run it on my own server, and with my name censored as `O***** D*****` until someone types my teacher's email. What I launched is quite different, mostly because of questions the AI asked and problems I hit while deploying.

The biggest design change was how the name is hidden. Hiding it with CSS would leave the name in the page source, and a cosmetic lock gets no credit. So the name lives only in a server-side config file that is not in git, and a small PHP script returns it after the right key. The name also had to stay out of places I had not thought about: the git commit author and my first subdomain, which contained my surname, so I replaced it.

The content changed because the AI asked for facts instead of inventing them. I have no awards or clubs, and the site says so honestly. It refused to use game logos because of copyright, so my favourite games are plain text. My Dota 2 clips were HEVC, longer than planned and over 10 MB, so they were re-encoded to H.264 rather than cut. A guessed project year was removed. At the end, the review found that my own Projects page claimed I wrote the requirements before the code, which the git history does not support, so I rewrote that sentence.

Deployment took longer than coding. InfinityFree's FTP server refused JPG and WebP images, Latin font files and CSS with embedded fonts. We changed the build three times: WebP, then images embedded in the HTML, then a separate font file. Then I uploaded everything to the wrong folder and saw the host's placeholder page. In the end Latin text on the hosted site uses the system font. It is a compromise.

What I verified myself:
- 11 automated tests: every page in three languages, links, Kazakh letters, no leaked secrets, and the API's 200, 400, 401, 405 and 429 answers.
- An accessibility scan with axe-core (0 violations).
- No sideways scrolling at 360 px.
- Keyboard use and behaviour without JavaScript.
- On the live site: all three languages, revealing the name, the "too many tries" lock, the 403 on the config file, the clips, and the mobile layout in Safari and Chrome.

The one check still missing is testing by another person. The protocol is ready in the report, but nobody else has used the site yet.

Several limitations remain. The key is guessable by design: anyone who knows my teacher's email can see my name. I accepted this because it was my own requirement and the hidden data is not very sensitive. The Docker version has not been run on my server yet; the image could not be built in the AI's sandbox. There is no HSTS header, because I could not test it on InfinityFree. Other players' nicknames are visible in the clips. I also finished after the 6 December deadline.

The next improvement is to run the Docker version on my own domain, loh.kz, behind Caddy. There I control the server, so I can serve all fonts and images normally, add HSTS and test it properly. That is also the DevOps work I want to do after university.
