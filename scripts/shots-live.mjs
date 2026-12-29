// Знімає ключові стани прототипу: node scripts/shots.mjs (dev-сервер на :5188)
import { chromium } from 'playwright'

const BASE = 'https://alexdd-product.github.io/promo-banner-prototype/'
const OUT = new URL('../screens/live/', import.meta.url).pathname
const browser = await chromium.launch({ channel: 'chrome' })
const ctx = await browser.newContext({
  viewport: { width: 860, height: 900 },
  deviceScaleFactor: 2,
  permissions: ['clipboard-read', 'clipboard-write'],
})
const page = await ctx.newPage()
const phone = () => page.locator('.phone')
const shot = async (name) => {
  await page.waitForTimeout(450)
  await phone().screenshot({ path: `${OUT}${name}.png` })
  console.log('shot', name)
}

// 1. Без промокоду — плашки немає
await page.goto(BASE)
await shot('01-no-promo')
if (await page.locator('.promo-bar').count()) throw new Error('promo bar without ?promo')

// 2. З промокодом
await page.goto(`${BASE}?promo=summer20`)
await shot('02-promo-bar')

// 3. Скопійовано + перевірка буфера
await page.click('.promo-copy')
const clip = await page.evaluate(() => navigator.clipboard.readText())
if (clip !== 'SUMMER20') throw new Error(`clipboard: ${clip}`)
await shot('03-copied')

// 4. Додали страву — обидві плашки
await page.locator('.add-btn').first().click()
await shot('04-promo-and-cart')
const [a, b] = await Promise.all([page.locator('.promo-bar').boundingBox(), page.locator('.cart-bar').boundingBox()])
if (a.y + a.height > b.y) throw new Error('bars overlap')

// 5. Чекаут з кодом із посилання: блок промо-коду підсвічено
const addJungle = () => page.locator('.dish', { hasText: 'Jungle Set' }).locator('.add-btn').click()
await page.goto(`${BASE}?promo=SUMMER20`)
await addJungle()
await page.click('.cart-bar')
if (!(await page.locator('.promo-block.has-code').count())) throw new Error('available code not highlighted')
await shot('05-checkout-available')

// 6. «Використати» — знижка в «До оплати»: 395 + 39.50 чайові + 419 + 5 − 79 = 779.50
await page.click('.promo-available .co-btn')
const total = await page.locator('.co-total-value').innerText()
if (!total.includes('779.50')) throw new Error(`total: ${total}`)
await shot('06-checkout-applied')

// 7. Інший шлях: прибрати й вставити скопійований код у поле
await page.click('.promo-block .co-x')
await page.click('.other-code')
await page.focus('.promo-form input')
await page.keyboard.press('Meta+V')
await page.waitForTimeout(150)
if ((await page.inputValue('.promo-form input')) !== 'SUMMER20') {
  await page.fill('.promo-form input', clip) // запасний шлях, якщо Cmd+V у headless не спрацював
}
await shot('07-checkout-pasted')
await page.click('.promo-form button[type=submit]')
if (!(await page.locator('.co-total-value').innerText()).includes('779.50')) throw new Error('paste apply failed')

// 8. Без коду: звичайний блок, помилковий код
await page.goto(BASE)
await addJungle()
await page.click('.cart-bar')
if (await page.locator('.promo-block.has-code').count()) throw new Error('highlight without ?promo')
await shot('08-checkout-no-code')
await page.click('.promo-block .co-btn')
await page.fill('.promo-form input', 'WRONG1')
await page.click('.promo-form button[type=submit]')
await shot('09-checkout-error')

// 10. Закрили плашку — не повертається після перезавантаження
await page.goto(`${BASE}?promo=SUMMER20`)
await page.click('.promo-close')
await page.reload()
if (await page.locator('.promo-bar').count()) throw new Error('promo bar came back after close')
await shot('10-closed')

await page.setViewportSize({ width: 1100, height: 900 })
await page.evaluate(() => sessionStorage.clear())
await page.goto(`${BASE}?promo=SUMMER20`)
await page.waitForTimeout(400)
await page.screenshot({ path: `${OUT}00-overview.png` })
console.log('shot 00-overview')
await browser.close()
