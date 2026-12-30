// Clicks through the prototype's key states and saves screens:
//   node scripts/shots.mjs                       (dev server on :5188 → screens/)
//   BASE=https://alexdd-product.github.io/promo-banner-prototype/ OUT=live node scripts/shots.mjs
import { chromium } from 'playwright'

const BASE = process.env.BASE ?? 'http://localhost:5188/'
const OUT = new URL(`../screens/${process.env.OUT ? `${process.env.OUT}/` : ''}`, import.meta.url).pathname
const browser = await chromium.launch({ channel: 'chrome' })
const ctx = await browser.newContext({
  viewport: { width: 860, height: 900 },
  deviceScaleFactor: 2,
  permissions: ['clipboard-read', 'clipboard-write'],
})
const page = await ctx.newPage()
const shot = async (name, wait = 450) => {
  await page.waitForTimeout(wait)
  await page.locator('.phone').screenshot({ path: `${OUT}${name}.png` })
  console.log('shot', name)
}
const fresh = async (query = '') => {
  await page.goto(BASE)
  await page.evaluate(() => sessionStorage.clear())
  await page.goto(`${BASE}${query}`)
}
const count = (sel) => page.locator(sel).count()
const expect = (ok, msg) => { if (!ok) throw new Error(msg) }
const addFirst = () => page.locator('.add-btn').first().click()
const addJungle = () => page.locator('.dish', { hasText: 'Jungle Set' }).locator('.add-btn').click()

// 1. No promo code — no notice
await fresh()
expect(!(await count('.promo-bar')), 'promo bar without ?promo')
await shot('01-no-promo')

// 2. With promo code
await fresh('?promo=summer20')
await shot('02-promo-bar')

// 3. Copy without the cart: «Copied», the notice stays
await page.click('.promo-copy')
const clip = await page.evaluate(() => navigator.clipboard.readText())
expect(clip === 'SUMMER20', `clipboard: ${clip}`)
await shot('03-copied', 200)
await page.waitForTimeout(1500)
expect(await count('.promo-bar'), 'promo bar hid after copy without cart')

// 4. Dish added — both notices, no overlap
await page.waitForTimeout(1200) // «Copied» goes back to «Copy»
await addFirst()
await shot('04-promo-and-cart')
const [a, b] = await Promise.all([page.locator('.promo-bar').boundingBox(), page.locator('.cart-bar').boundingBox()])
expect(a.y + a.height <= b.y, 'bars overlap')

// 5. Copy with the cart: «Copied» for ~1 s, then the promo notice goes away, the cart stays
await page.click('.promo-copy')
await shot('05-copied-with-cart', 200)
await page.waitForTimeout(1500)
expect(!(await count('.promo-bar')), 'promo bar still shown after copy with cart')
expect(await count('.cart-bar'), 'cart bar gone')
await shot('06-cart-after-copy', 100)
await page.reload()
expect(!(await count('.promo-bar')), 'promo bar came back after copy')

// 6. Close with the cart: the notice goes away and does not come back
await fresh('?promo=SUMMER20')
await addFirst()
await page.click('.promo-close')
await page.waitForTimeout(500)
expect(!(await count('.promo-bar')), 'promo bar still shown after close')
await page.reload()
expect(!(await count('.promo-bar')), 'promo bar came back after close')

// 7. Delivery unavailable: only that notice above the cart; the promo code after «Ok»
await fresh('?promo=SUMMER20&closed=1')
await addFirst()
expect(await count('.closed-bar'), 'no delivery unavailable notice')
expect(!(await count('.promo-bar')), 'promo bar shown together with delivery unavailable')
await shot('07-delivery-unavailable')
await page.click('.closed-ok')
expect(!(await count('.closed-bar')), 'delivery notice still shown after Ok')
expect(await count('.promo-bar'), 'promo bar did not appear after Ok')
await shot('08-promo-after-ok')

// 8. Checkout with the code from the link: the promo block is highlighted
await fresh('?promo=SUMMER20')
await addJungle()
await page.click('.cart-bar')
expect(await count('.promo-block.has-code'), 'available code not highlighted')
await shot('09-checkout-available')

// 9. «Use» — discount in «Total»: 395 + 39.50 tip + 419 + 5 − 79 = 779.50
await page.click('.promo-available .co-btn')
const total = await page.locator('.co-total-value').innerText()
expect(total.includes('779.50'), `total: ${total}`)
await shot('10-checkout-applied')

// 10. Other way: remove it and paste the copied code into the field
await page.click('.promo-block .co-x')
await page.click('.other-code')
await page.focus('.promo-form input')
await page.keyboard.press('Meta+V')
await page.waitForTimeout(150)
if ((await page.inputValue('.promo-form input')) !== 'SUMMER20') {
  await page.fill('.promo-form input', clip) // fallback when Cmd+V does nothing headless
}
await shot('11-checkout-pasted')
await page.click('.promo-form button[type=submit]')
expect((await page.locator('.co-total-value').innerText()).includes('779.50'), 'paste apply failed')

// 11. No code: the usual block, wrong code
await fresh()
await addJungle()
await page.click('.cart-bar')
expect(!(await count('.promo-block.has-code')), 'highlight without ?promo')
await shot('12-checkout-no-code')
await page.click('.promo-block .co-btn')
await page.fill('.promo-form input', 'WRONG1')
await page.click('.promo-form button[type=submit]')
expect((await page.locator('.error').innerText()).includes("doesn't exist"), 'no error text')
await shot('13-checkout-error')

await page.setViewportSize({ width: 1100, height: 900 })
await fresh('?promo=SUMMER20')
await page.waitForTimeout(400)
await page.screenshot({ path: `${OUT}00-overview.png` })
console.log('shot 00-overview')
await browser.close()
