# Choice — промокод з рекламного посилання (прототип)

```
npm install
npx vite --port 5188     # http://localhost:5188/?promo=SUMMER20
node scripts/shots.mjs   # проклікати стани й оновити screens/
```

- `?promo=КОД` — показує плашку промокоду над кошиком; без параметра плашки немає.
- Закриту плашку не показуємо знову до кінця сесії вкладки. Коли під нею є кошик, плашка зникає й після «Copy» (~1 с «Copied»).
- `&closed=1` — плашка «Delivery is currently unavailable». Над кошиком одна плашка за раз: спершу вона, промокод — після «Ok».
- Інтерфейс англійською. Скріни: `node scripts/shots.mjs`; живої сторінки — `BASE=https://alexdd-product.github.io/promo-banner-prototype/ OUT=live node scripts/shots.mjs`.
- Чекаут (як справжній «Підтвердити замовлення») підсвічує в блоці «Маєте промо-код?» код із посилання;
  «Використати» застосовує його, «Ввести інший код» відкриває поле для вставки.
- Чекаут приймає SUMMER20 (−20%), WELCOME10 (−10%) і код із посилання (−15%); знижка — від вартості страв.
- Публікація: `PAGES_BASE=/promo-banner-prototype/ npm run build`, вміст `dist/` — у гілку `gh-pages`.
