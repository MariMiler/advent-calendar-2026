
[build]
  publish = "site"

[functions]
  directory = "netlify/functions"
  included_files = ["netlify/creator/**"]

# Never cache the functions; keep the calendar page itself fresh as well
[[headers]]
  for = "/.netlify/functions/*"
  [headers.values]
    Cache-Control = "no-store"
    X-Robots-Tag = "noindex"

[[headers]]
  for = "/*"
  [headers.values]
    X-Content-Type-Options = "nosniff"
    Referrer-Policy = "same-origin"

# Kacperkowo Advent Calendar 2026

## Структура
- `site/` — публічний сайт (саме цю папку публікує Netlify).
  - `index.html`, `css/`, `js/` (по модулях: час `warsaw-time.js`, мови `i18n.js`, відлік `countdown.js`, село `village.js`, машинка `car.js`, сцени `scenes.js`, картка `card.js`, прогрес `progress.js`, налаштування `config.js`).
  - `locales/ui.*.json` — написи інтерфейсу; `locales/tasks.*.json` — 24 завдання (`day-01` … `day-24`) українською, польською, англійською.
  - `assets/` — оптимізовані картинки (будинки `house-01..24-off/on.webp`, машинка, ялинки, лампи, декор картки, вінок).
  - `_redirects` — таємна адреса Creator Mode.
- `netlify/functions/` — серверні функції входу в Creator Mode (`creator-login`, `creator-bundle`).
- `netlify/creator/creator.js` — код панелі Creator Mode. **Не публічний**: сервер віддає його лише після правильного пароля.
- `tools/dev-server.js` — локальний сервер, що імітує Netlify.

## Як редагувати тексти
Відкрийте `site/locales/tasks.uk.json` (або `.pl.json`, `.en.json`) і змініть `title` або `text` потрібного дня. Код чіпати не треба. Написи кнопок і підписів — у `ui.*.json`.

## Запуск на комп'ютері
1. Встановіть Node.js (nodejs.org).
2. У терміналі в папці проєкту: `node tools/dev-server.js`
3. Відкрийте http://localhost:8888
4. Creator Mode локально: http://localhost:8888/creator-change-this-8f3k2 , пароль за замовчуванням `dev-password` (лише для локальної перевірки).

## Публікація на Netlify
Потрібен деплой через **Git (GitHub)** або **Netlify CLI** (`netlify deploy --prod`), бо серверні функції не публікуються простим перетягуванням папки `site`.
1. Завантажте проєкт на GitHub → Netlify: *Add new site → Import from Git*. Налаштування підтягнуться з `netlify.toml` (publish = `site`).
2. *Site configuration → Environment variables*, додайте:
   - `CREATOR_PASSWORD` — ваш пароль (довгий, мінімум 8 символів, краще фраза з 4–5 слів);
   - `CREATOR_SECRET` — довгий випадковий рядок (мінімум 16 символів), наприклад результат `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`.
3. У `site/_redirects` замініть `creator-change-this-8f3k2` на власне секретне слово й задеплойте знову.
4. Creator Mode відкривається за адресою `https://ваш-сайт/ваше-секретне-слово`.

Якщо змінні не задані, вхід у Creator Mode неможливий (сервер відповідає «не налаштовано»).

## Як працюють дати й прогрес
- Усі дати рахуються за `Europe/Warsaw`. Поточний час береться із заголовка `Date` вашого сервера, а не з годинника пристрою. Якщо відвідувач відмотає годинник назад, збережений останній відомий час це не дасть використати.
- Прогрес відвідувача (відкриті й виконані дні, позиція машинки) лежить у localStorage під ключем `kacperkowo.progress.v1.visitor`. Creator Mode пише тільки у `…creator`.

## Обмеження (чесно)
- Тексти завдань лежать у публічних JSON-файлах, тож технічно підготовлений відвідувач може прочитати майбутні дні. Повний захист вимагає, щоб сервер віддавав текст лише розблокованого дня (це можна додати окремою функцією).
- Захист входу в Creator Mode не має ліміту спроб, його замінює затримка 0,7 с на спробу та довгий пароль. На Netlify за потреби можна ввімкнути rate limiting.
