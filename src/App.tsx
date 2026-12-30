import { useEffect, useMemo, useRef, useState } from 'react'
import { categories, dishes, formatPrice, knownPromos, pluralItems, type Dish } from './data'
import {
  BasketIcon, CheckIcon, ChevronIcon, CloseIcon, CopyIcon, MinusIcon, PlusIcon, TicketIcon, BackIcon, UserIcon,
  XCircleIcon, ClockIcon, CalendarIcon,
} from './icons'
import './App.css'

type Cart = Record<string, number>

/** Code from the ad link: ?promo=SUMMER20. Letters/digits/-/_ only, up to 20 chars. */
function readPromoFromUrl(): string | null {
  const raw = new URLSearchParams(window.location.search).get('promo')
  if (!raw) return null
  const code = raw.trim().toUpperCase()
  return /^[A-Z0-9_-]{3,20}$/.test(code) ? code : null
}

/** Demo: ?closed=1 — the venue is closed now, the menu shows «Delivery is currently unavailable». */
const readClosedFromUrl = () => new URLSearchParams(window.location.search).get('closed') === '1'

const dismissKey = (code: string) => `choice.promo.dismissed.${code}`
const CLOSED_OK_KEY = 'choice.closed.ok'

/** Discount percent of a code: known codes or the code from the link (15%). 0 — not valid. */
const promoPercent = (code: string, urlPromo: string | null) =>
  knownPromos[code] ?? (code === urlPromo ? 15 : 0)

/** Amounts as on the real checkout: 395 ₴, 858.50 ₴ */
const money = (value: number) => {
  const rounded = Math.round(value * 100) / 100
  return `${Number.isInteger(rounded) ? rounded : rounded.toFixed(2)} ₴`
}

async function copyText(text: string) {
  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch {
    const area = document.createElement('textarea')
    area.value = text
    area.style.position = 'fixed'
    area.style.opacity = '0'
    document.body.appendChild(area)
    area.select()
    const ok = document.execCommand('copy')
    area.remove()
    return ok
  }
}

export default function App() {
  const promo = useMemo(readPromoFromUrl, [])
  const closed = useMemo(readClosedFromUrl, [])
  const [view, setView] = useState<'menu' | 'checkout'>(
    window.location.hash === '#checkout' ? 'checkout' : 'menu',
  )
  const [cart, setCart] = useState<Cart>({})
  const [promoDismissed, setPromoDismissed] = useState(
    () => !!promo && sessionStorage.getItem(dismissKey(promo)) === '1',
  )
  const [closedOk, setClosedOk] = useState(() => sessionStorage.getItem(CLOSED_OK_KEY) === '1')

  useEffect(() => {
    const onHash = () => setView(window.location.hash === '#checkout' ? 'checkout' : 'menu')
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [])

  const go = (next: 'menu' | 'checkout') => {
    window.location.hash = next === 'checkout' ? 'checkout' : ''
    setView(next)
  }

  const change = (id: string, delta: number) =>
    setCart((c) => {
      const qty = Math.max(0, (c[id] ?? 0) + delta)
      const next = { ...c, [id]: qty }
      if (!qty) delete next[id]
      return next
    })

  const dismissPromo = () => {
    if (promo) sessionStorage.setItem(dismissKey(promo), '1')
    setPromoDismissed(true)
  }

  const confirmClosed = () => {
    sessionStorage.setItem(CLOSED_OK_KEY, '1')
    setClosedOk(true)
  }

  // Above the cart only one notice at a time: «Delivery unavailable» first, the promo code after «Ok»
  const showClosed = closed && !closedOk
  const showPromo = !!promo && !promoDismissed && !showClosed

  return (
    <div className="stage">
      <DemoPanel promo={promo} closed={closed} />
      <div className="phone">
        <div className="phone-screen">
          <div className="addressbar">🔒 chinazolotiy.pryvit.delivery</div>
          {view === 'menu' ? (
            <MenuScreen
              cart={cart}
              onChange={change}
              promo={showPromo ? promo : null}
              onDismissPromo={dismissPromo}
              showClosed={showClosed}
              onClosedOk={confirmClosed}
              onCheckout={() => go('checkout')}
            />
          ) : (
            <CheckoutScreen cart={cart} urlPromo={promo} onBack={() => go('menu')} />
          )}
        </div>
      </div>
    </div>
  )
}

/* ---------------- Demo panel (outside the phone) ---------------- */

function DemoPanel({ promo, closed }: { promo: string | null; closed: boolean }) {
  const [custom, setCustom] = useState('')
  const open = (code: string | null, isClosed: boolean) => {
    Object.keys(sessionStorage)
      .filter((k) => k.startsWith('choice.'))
      .forEach((k) => sessionStorage.removeItem(k))
    const params = new URLSearchParams()
    if (code) params.set('promo', code)
    if (isClosed) params.set('closed', '1')
    const query = params.toString()
    window.location.href = `${window.location.pathname}${query ? `?${query}` : ''}`
  }
  return (
    <aside className="demo">
      <div className="demo-title">Demo: ad link</div>
      <p className="demo-text">
        The venue adds <code>?promo=CODE</code> to its ad link. The menu shows a notice with the code, and the
        checkout highlights that the code is available.
      </p>
      <div className="demo-current">
        Now: {promo ? <b>promo code {promo}</b> : <b>no promo code</b>}
        {closed && <b> · delivery unavailable</b>}
      </div>
      <button className="demo-link" onClick={() => open('SUMMER20', closed)}>
        With promo code <code>?promo=SUMMER20</code>
      </button>
      <button className="demo-link" onClick={() => open(null, closed)}>
        Without promo code
      </button>
      <form
        className="demo-custom"
        onSubmit={(e) => {
          e.preventDefault()
          if (custom.trim()) open(custom.trim(), closed)
        }}
      >
        <input value={custom} onChange={(e) => setCustom(e.target.value)} placeholder="Your code, e.g. FRIDAY15" />
        <button type="submit">Open</button>
      </form>
      <label className="demo-toggle">
        <input type="checkbox" checked={closed} onChange={(e) => open(promo, e.target.checked)} />
        <span className="demo-switch" />
        <span>
          <b>Delivery unavailable</b>
          <small>Shown first; the promo code appears after «Ok»</small>
        </span>
      </label>
      <p className="demo-hint">
        Valid codes at checkout: SUMMER20 (−20%), WELCOME10 (−10%), and any code from the link (−15%). The discount
        applies to the dishes.
      </p>
    </aside>
  )
}

/* ---------------- Menu ---------------- */

function MenuScreen(props: {
  cart: Cart
  onChange: (id: string, delta: number) => void
  promo: string | null
  onDismissPromo: () => void
  showClosed: boolean
  onClosedOk: () => void
  onCheckout: () => void
}) {
  const { cart, onChange, promo, onDismissPromo, showClosed, onClosedOk, onCheckout } = props
  const count = Object.values(cart).reduce((a, b) => a + b, 0)
  const total = dishes.reduce((sum, d) => sum + (cart[d.id] ?? 0) * d.price, 0)

  return (
    <>
      <header className="menu-header">
        <div className="tabs">
          <span className="tab">Boltyk Menu</span>
          <span className="tab active">Chinese Cuisine</span>
          <span className="tab">Drinks</span>
          <span className="more">•••</span>
        </div>
        <div className="chips">
          <span className="chip active">Chef’s Special of the Month</span>
          {categories.slice(1).map((c) => (
            <span key={c} className="chip">{c}</span>
          ))}
        </div>
      </header>

      <div className="scroll">
        {categories.map((cat) => (
          <section key={cat}>
            <h2 className="section-title">{cat}</h2>
            {dishes
              .filter((d) => d.category === cat)
              .map((d) => (
                <DishCard key={d.id} dish={d} qty={cart[d.id] ?? 0} onChange={(delta) => onChange(d.id, delta)} />
              ))}
          </section>
        ))}
        <div style={{ height: (promo ? 76 : 0) + (showClosed ? 110 : 0) + (count ? 76 : 0) + 24 }} />
      </div>

      <div className="bottom-stack">
        {showClosed && <ClosedBar onOk={onClosedOk} />}
        {promo && <PromoBar key={promo} code={promo} hideAfterCopy={count > 0} onClose={onDismissPromo} />}
        {count > 0 && (
          <button className="bar cart-bar" onClick={onCheckout}>
            <span className="bar-main">
              <BasketIcon />
              <span>{pluralItems(count)} for {formatPrice(total)}</span>
            </span>
            <span className="bar-action">
              Order <ChevronIcon />
            </span>
          </button>
        )}
      </div>
    </>
  )
}

function DishCard({ dish, qty, onChange }: { dish: Dish; qty: number; onChange: (delta: number) => void }) {
  return (
    <article className="dish">
      <div className="dish-info">
        <h3 className="dish-name">
          {qty > 0 && <span className="dish-qty">{qty}x </span>}
          {dish.name}
        </h3>
        <div className="dish-price-row">
          <span className="dish-price">{formatPrice(dish.price)}</span>
          <span className="bonus">Bonus: +{+(dish.price * 0.05).toFixed(2)}</span>
        </div>
        <p className="dish-desc">{dish.description}</p>
        <div className="dish-meta">
          <span>⚖ {dish.weight}</span>
          {dish.extra && <span>ⓐ {dish.extra}</span>}
        </div>
      </div>
      <div className="dish-side">
        <div className="plate" style={{ background: dish.plate }}>
          <span>{dish.emoji}</span>
        </div>
        {qty === 0 ? (
          <button className="add-btn" onClick={() => onChange(1)}>
            <PlusIcon /> Add
          </button>
        ) : (
          <div className="qty">
            <button className="qty-btn" onClick={() => onChange(-1)} aria-label="Less">
              <MinusIcon />
            </button>
            <span>{qty}</span>
            <button className="qty-btn" onClick={() => onChange(1)} aria-label="More">
              <PlusIcon />
            </button>
          </div>
        )}
      </div>
    </article>
  )
}

/* ---------------- «Delivery is currently unavailable» ---------------- */

function ClosedBar({ onOk }: { onOk: () => void }) {
  return (
    <div className="closed-bar" role="status">
      <div className="closed-text">
        <div className="closed-title">Delivery is currently unavailable</div>
        <div className="closed-line">
          <ClockIcon /> <span>We will start working <b>Today</b> at <b>09:00</b>.</span>
        </div>
        <div className="closed-line">
          <CalendarIcon /> <span>But you can pre-order.</span>
        </div>
      </div>
      <button className="closed-ok" onClick={onOk}>Ok</button>
    </div>
  )
}

/* ---------------- Promo code notice ---------------- */

const COPIED_VISIBLE_MS = 1000
const LEAVE_MS = 250

function PromoBar({ code, hideAfterCopy, onClose }: { code: string; hideAfterCopy: boolean; onClose: () => void }) {
  const [copied, setCopied] = useState(false)
  const [leaving, setLeaving] = useState(false)
  const timers = useRef<number[]>([])

  useEffect(() => () => timers.current.forEach((t) => window.clearTimeout(t)), [])

  const later = (fn: () => void, ms: number) => {
    timers.current.push(window.setTimeout(fn, ms))
  }

  const close = () => {
    if (leaving) return
    setLeaving(true)
    later(onClose, LEAVE_MS)
  }

  const copy = async () => {
    if (leaving || !(await copyText(code))) return
    setCopied(true)
    // With the cart bar below, the promo notice goes away once the code is copied
    if (hideAfterCopy) later(close, COPIED_VISIBLE_MS)
    else later(() => setCopied(false), 2500)
  }

  return (
    <div className={`bar promo-bar${leaving ? ' leaving' : ''}`} role="status">
      <button className="promo-close" onClick={close} aria-label="Close">
        <CloseIcon />
      </button>
      <span className="bar-main promo-main">
        <TicketIcon />
        <span className="promo-text">
          <span className="promo-label">Your promo code</span>
          <span className="promo-code">{code}</span>
        </span>
      </span>
      <button className={`bar-action promo-copy${copied ? ' copied' : ''}`} onClick={copy}>
        {copied ? (
          <>
            <CheckIcon /> Copied
          </>
        ) : (
          <>
            <CopyIcon /> Copy
          </>
        )}
      </button>
    </div>
  )
}

/* ---------------- Checkout (as the real «Confirm order») ---------------- */

const DELIVERY = 419
const SERVICE_FEE = 5
const TIP_OPTIONS = [20, 15, 10, 5]

function CheckoutScreen({ cart, urlPromo, onBack }: { cart: Cart; urlPromo: string | null; onBack: () => void }) {
  const [tip, setTip] = useState<number | 'custom' | null>(10)
  const [customTip, setCustomTip] = useState('')
  const [promoOpen, setPromoOpen] = useState(false)
  const [input, setInput] = useState('')
  const [applied, setApplied] = useState<{ code: string; percent: number } | null>(null)
  const [error, setError] = useState('')
  const [subscribe, setSubscribe] = useState(true)
  const [done, setDone] = useState(false)

  const dishesSum = dishes.reduce((s, d) => s + d.price * (cart[d.id] ?? 0), 0)
  const tipSum =
    tip === 'custom' ? Number(customTip.replace(',', '.')) || 0 : tip ? (dishesSum * tip) / 100 : 0
  const discount = applied ? (dishesSum * applied.percent) / 100 : 0
  const total = dishesSum + tipSum + DELIVERY + SERVICE_FEE - discount

  // The code from the link the guest has not applied yet — highlighted in the promo block
  const available = urlPromo && !applied && promoPercent(urlPromo, urlPromo) ? urlPromo : null

  const apply = (raw: string) => {
    const code = raw.trim().toUpperCase()
    if (!code) return setError('Enter a promo code')
    const percent = promoPercent(code, urlPromo)
    if (!percent) return setError("This promo code doesn't exist or is no longer valid")
    setError('')
    setApplied({ code, percent })
    setPromoOpen(false)
    setInput('')
  }

  if (done) {
    return (
      <div className="co">
        <div className="done">
          <div className="done-icon"><CheckIcon /></div>
          <h2>Order placed</h2>
          <p>Total {money(total)}{applied && ` · promo code ${applied.code}`}</p>
          <button className="primary" onClick={onBack}>Back to menu</button>
        </div>
      </div>
    )
  }

  return (
    <div className="co">
      <header className="co-header">
        <button className="co-back" onClick={onBack} aria-label="Back"><BackIcon /></button>
        <h1>Confirm order</h1>
        <button className="co-auth"><UserIcon /> Log in</button>
      </header>

      <div className="scroll co-body">
        <div className="co-card co-row">
          <span className="co-title">Dishes</span>
          <span className="co-value">{money(dishesSum)}</span>
        </div>

        <div className="co-card">
          <div className="co-row">
            <span className="co-title">Would you like to leave a tip?</span>
            <span className="co-row-end">
              <span className="co-value">{money(tipSum)}</span>
              {tip !== null && (
                <button className="co-x" onClick={() => setTip(null)} aria-label="No tip"><XCircleIcon /></button>
              )}
            </span>
          </div>
          <div className="tips">
            {TIP_OPTIONS.map((p) => (
              <button key={p} className={`tip${tip === p ? ' active' : ''}`} onClick={() => setTip(p)}>{p}%</button>
            ))}
            <button className={`tip wide${tip === 'custom' ? ' active' : ''}`} onClick={() => setTip('custom')}>Enter</button>
          </div>
          {tip === 'custom' && (
            <input
              className="co-input tip-input"
              inputMode="decimal"
              placeholder="Tip amount, ₴"
              value={customTip}
              onChange={(e) => setCustomTip(e.target.value)}
            />
          )}
        </div>

        <div className={`co-card promo-block${available ? ' has-code' : ''}${applied ? ' applied' : ''}`}>
          {applied ? (
            <div className="co-row">
              <span className="co-title">
                Promo code <span className="promo-applied-code">{applied.code}</span>
              </span>
              <span className="co-row-end">
                <span className="co-value discount">−{money(discount)}</span>
                <button className="co-x" onClick={() => setApplied(null)} aria-label="Remove promo code"><XCircleIcon /></button>
              </span>
            </div>
          ) : (
            <>
              {!available && (
                <div className="co-row">
                  <span className="co-title">Do you have a promo code?</span>
                  {!promoOpen && (
                    <button className="co-btn" onClick={() => setPromoOpen(true)}>
                      <span className="xxx">[xxx]</span> Use
                    </button>
                  )}
                </div>
              )}

              {available && !promoOpen && (
                <div className="promo-available">
                  <div className="promo-available-text">
                    <TicketIcon />
                    <span>
                      Promo code available for you
                      <b>{available}</b>
                    </span>
                  </div>
                  <button className="co-btn primary-btn" onClick={() => apply(available)}>
                    Use
                  </button>
                </div>
              )}

              {promoOpen && (
                <form className="promo-form" onSubmit={(e) => { e.preventDefault(); apply(input) }}>
                  <input
                    className={`co-input${error ? ' invalid' : ''}`}
                    value={input}
                    onChange={(e) => { setInput(e.target.value); setError('') }}
                    placeholder="Paste promo code"
                    autoCapitalize="characters"
                    autoFocus
                  />
                  <button type="submit" className="co-btn primary-btn">Apply</button>
                </form>
              )}
              {error && <div className="error">{error}</div>}
              {available && !promoOpen && (
                <button className="link other-code" onClick={() => setPromoOpen(true)}>Enter another code</button>
              )}
            </>
          )}
        </div>

        <div className="co-card co-fees">
          <div className="co-row"><span className="co-title">Cutlery <span className="muted">(x1)</span></span><span className="free">Free</span></div>
          <div className="co-row"><span className="co-title">Delivery (to the door)</span><span className="co-value">{money(DELIVERY)}</span></div>
          <div className="co-row"><span className="co-title">Service fee <span className="info">i</span></span><span className="co-value">{money(SERVICE_FEE)}</span></div>
        </div>

        <div className="co-card co-row co-total">
          <span>Total</span>
          <span className="co-total-value">
            {applied && <s>{money(total + discount)}</s>}
            {money(total)}
          </span>
        </div>

        <div className="co-divider" />

        <label className="co-subscribe">
          <input type="checkbox" checked={subscribe} onChange={(e) => setSubscribe(e.target.checked)} />
          <span className="co-check"><CheckIcon /></span>
          <span>Receive discounts, offers and other updates by email, SMS. <span className="orange">More</span></span>
        </label>

        <button className="co-next" disabled={!dishesSum} onClick={() => setDone(true)}>Next</button>
      </div>
    </div>
  )
}
