# T5. Three-language and accessible experience

## 5.1 Coverage

| Element | EN | RU | KK |
|---|---|---|---|
| All page content (5 pages + 404) | ✓ | ✓ | ✓ |
| Navigation labels, "Menu" / "Close menu", skip link | ✓ | ✓ | ✓ |
| Buttons: Show my name, Show name, Cancel, Hide name again | ✓ | ✓ | ✓ |
| Dialog title, explanation, field label, **hint** | ✓ | ✓ | ✓ |
| 5 validation and error messages | ✓ | ✓ | ✓ |
| Page `<title>`, meta description, `lang`, `hreflang` | ✓ | ✓ | ✓ |
| Image alt texts (UE5 gallery), clip titles | ✓ | ✓ | ✓ |
| Footer, privacy statement | ✓ | ✓ | ✓ |

Every key exists in all three JSON files; the generator would print `undefined` otherwise, and the link and page tests would fail.

Game titles and product names (Unreal Engine, Dota 2, GitHub) stay in their original form in every language.

## 5.2 Examples of matching terminology

| Key | EN | RU | KK |
|---|---|---|---|
| nav | Home · Education · Projects · Beyond class · Contact | Главная · Образование · Проекты · Вне учёбы · Контакты | Басты бет · Білім · Жобалар · Оқудан тыс · Байланыс |
| unlockOpen | Show my name | Показать имя | Атымды көрсету |
| unlockHint | Hint: my teacher's email address | Подсказка: почта моего преподавателя | Кеңес: менің оқытушымның поштасы |
| err.wrong | That email doesn't match. Check the spelling and try again. | Почта не совпадает. Проверьте написание и попробуйте снова. | Пошта сәйкес келмейді. Жазылуын тексеріп, қайталап көріңіз. |
| err.rate | Too many tries. Wait 15 minutes, then try again. | Слишком много попыток. Подождите 15 минут и попробуйте снова. | Әрекет тым көп. 15 минут күтіп, қайталап көріңіз. |

## 5.3 Switching without getting lost

Each of the 15 pages shows three language links in the same place: the rail on desktop, the menu on mobile. Each link points to the **same page** in the other language, so a visitor on `/kk/projects.html` who picks English lands on `/projects.html`. The current language is highlighted and marked `aria-current`. Every language link carries `lang` and `hreflang`, so screen readers pronounce "Қазақша" and "Русский" correctly. The 404 page shows its message in all three languages at once, because the visitor's language is unknown there.

## 5.4 Encoding and Kazakh characters

- All files are UTF-8, with `<meta charset="utf-8">`. `AddDefaultCharset UTF-8` in `.htaccess` adds `charset=utf-8` to the HTTP header.
- `lang="en" | "ru" | "kk"` is set on `<html>` for each page.
- The Commissioner font includes the *cyrillic-ext* subset, which covers ә ғ қ ң ө ұ ү һ і.
- Test AT-04 checks that the letters survive the build. On the deployed site the owner checked the Kazakh pages in Safari (screenshot in the appendix): "Қазақстан-Британ техникалық университетінің студенті", "Атымды көрсету", "Байланыс" all render correctly.

## 5.5 Translation review

The AI translated from the English text; no automatic translation service was used. The owner reviewed the Russian and Kazakh pages on the deployed site. Corrections made during review:
- a Kazakh phrase was rewritten;
- a Russian sentence about the boss fight was reworded so it does not claim more than the screenshots show.

## 5.6 Accessibility summary

- **Structure:** skip link, landmarks, one `h1`, headings in order, `aria-current` on navigation.
- **Images:** descriptive alt text in each language.
- **Interaction:** visible focus outline everywhere; the dialog uses the native `<dialog>`, so focus is trapped and Esc closes it, then focus returns to the button that opened it.
- **Feedback:** errors use `role="alert"` and `aria-invalid`, and a successful reveal is announced in a polite live region.
- **Motion:** the scramble animation is skipped under `prefers-reduced-motion`.
- **Theme:** dark mode follows the system setting, and both themes pass the axe-core AA colour-contrast checks.
- **Without JavaScript:** content and navigation work; the name check is hidden instead of broken.
- **Result:** axe-core reported 0 violations on all 15 pages (test BT-01).
