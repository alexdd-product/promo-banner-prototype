import { useEffect, useMemo, useRef, useState } from 'react'
import { categories, dishes, formatPrice, knownPromos, pluralItems, type Dish } from './data'
import { BasketIcon, CheckIcon, ChevronIcon, CloseIcon, CopyIcon, MinusIcon, PlusIcon, TicketIcon, BackIcon } from './icons'
import './App.css'

type Cart = Record<string, number>

/** Код з рекламного посилання: ?promo=SUMMER20. Лише літери/цифри/-/_ до 20 символів. */
function readPromoFromUrl(): string | null {
  const raw = new URLSearchParams(window.location.search).get('promo')
  if (!raw) return null
  const code = raw.trim().toUpperCase()
  return /^[A-Z0-9_-]{3,20}$/.test(code) ? code : null
}

const dismissKey = (code: string) => `choice.promo.dismissed.${code}`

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
  const focusDish = useMemo(() => new URLSearchParams(window.location.search).get('dish'), [])
  const [view, setView] = useState<'menu' | 'checkout'>(
    window.location.hash === '#checkout' ? 'checkout' : 'menu',
  )
  const [cart, setCart] = useState<Cart>({})
  const [promoDismissed, setPromoDismissed] = useState(
    () => !!promo && sessionStorage.getItem(dismissKey(promo)) === '1',
  )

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

  return (
    <div className="stage">
      <DemoPanel promo={promo} />
      <div className="phone">
        <div className="phone-screen">
          <div className="addressbar">🔒 chinazolotiy.pryvit.delivery</div>
          {view === 'menu' ? (
            <MenuScreen
              cart={cart}
              onChange={change}
              focusDish={focusDish}
              promo={promo && !promoDismissed ? promo : null}
              onDismissPromo={dismissPromo}
              onCheckout={() => go('checkout')}
            />
          ) : (
            <CheckoutScreen cart={cart} urlPromo={promo} onChange={change} onBack={() => go('menu')} />
          )}
        </div>
      </div>
    </div>
  )
}

/* ---------------- Демо-панель (поза телефоном) ---------------- */

function DemoPanel({ promo }: { promo: string | null }) {
  const [custom, setCustom] = useState('')
  const open = (query: string) => {
    Object.keys(sessionStorage)
      .filter((k) => k.startsWith('choice.promo.dismissed.'))
      .forEach((k) => sessionStorage.removeItem(k))
    window.location.href = `${window.location.pathname}${query}`
  }
  return (
    <aside className="demo">
      <div className="demo-title">Демо: рекламне посилання</div>
      <p className="demo-text">
        Ресторан додає до посилання хвостик <code>?promo=КОД</code>. Меню бачить код і показує плашку.
      </p>
      <div className="demo-current">
        Зараз: {promo ? <b>з кодом {promo}</b> : <b>без промокоду</b>}
      </div>
      <button className="demo-link" onClick={() => open('?promo=SUMMER20')}>
        З промокодом <code>?promo=SUMMER20</code>
      </button>
      <button className="demo-link" onClick={() => open('?promo=SUMMER20&dish=jungle')}>
        Реклама страви <code>?promo=SUMMER20&amp;dish=jungle</code>
      </button>
      <button className="demo-link" onClick={() => open('')}>
        Без промокоду
      </button>
      <form
        className="demo-custom"
        onSubmit={(e) => {
          e.preventDefault()
          if (custom.trim()) open(`?promo=${encodeURIComponent(custom.trim())}`)
        }}
      >
        <input value={custom} onChange={(e) => setCustom(e.target.value)} placeholder="Свій код, напр. FRIDAY15" />
        <button type="submit">Відкрити</button>
      </form>
      <p className="demo-hint">
        Діючі коди на чекауті: SUMMER20 (−20%), WELCOME10 (−10%), а також будь-який код із посилання (−15%).
      </p>
    </aside>
  )
}

/* ---------------- Меню ---------------- */

function MenuScreen(props: {
  cart: Cart
  onChange: (id: string, delta: number) => void
  focusDish: string | null
  promo: string | null
  onDismissPromo: () => void
  onCheckout: () => void
}) {
  const { cart, onChange, focusDish, promo, onDismissPromo, onCheckout } = props
  const count = Object.values(cart).reduce((a, b) => a + b, 0)
  const total = dishes.reduce((sum, d) => sum + (cart[d.id] ?? 0) * d.price, 0)
  const scrollRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!focusDish) return
    const el = document.getElementById(`dish-${focusDish}`)
    if (el && scrollRef.current) scrollRef.current.scrollTop = el.offsetTop - scrollRef.current.offsetTop - 8
  }, [focusDish])

  return (
    <>
      <header className="menu-header">
        <div className="tabs">
          <span className="tab">Меню Болтика</span>
          <span className="tab active">Китайська Кухня</span>
          <span className="tab">Напої</span>
          <span className="more">•••</span>
        </div>
        <div className="chips">
          <span className="chip active">Chef’s Special of the Month</span>
          {categories.slice(1).map((c) => (
            <span key={c} className="chip">{c}</span>
          ))}
        </div>
      </header>

      <div className="scroll" ref={scrollRef}>
        {categories.map((cat) => (
          <section key={cat}>
            <h2 className="section-title">{cat}</h2>
            {dishes
              .filter((d) => d.category === cat)
              .map((d) => (
                <DishCard
                  key={d.id}
                  dish={d}
                  qty={cart[d.id] ?? 0}
                  highlighted={d.id === focusDish}
                  onChange={(delta) => onChange(d.id, delta)}
                />
              ))}
          </section>
        ))}
        <div style={{ height: (promo ? 76 : 0) + (count ? 76 : 0) + 24 }} />
      </div>

      <div className="bottom-stack">
        {promo && <PromoBar code={promo} onClose={onDismissPromo} />}
        {count > 0 && (
          <button className="bar cart-bar" onClick={onCheckout}>
            <span className="bar-main">
              <BasketIcon />
              <span>{pluralItems(count)} за {formatPrice(total)}</span>
            </span>
            <span className="bar-action">
              Замовлення <ChevronIcon />
            </span>
          </button>
        )}
      </div>
    </>
  )
}

function DishCard({ dish, qty, highlighted, onChange }: {
  dish: Dish
  qty: number
  highlighted: boolean
  onChange: (delta: number) => void
}) {
  return (
    <article id={`dish-${dish.id}`} className={`dish${highlighted ? ' highlighted' : ''}`}>
      <div className="dish-info">
        <h3 className="dish-name">
          {qty > 0 && <span className="dish-qty">{qty}x </span>}
          {dish.name}
        </h3>
        <div className="dish-price-row">
          <span className="dish-price">{formatPrice(dish.price)}</span>
          <span className="bonus">Бонуси: +{+(dish.price * 0.05).toFixed(2)}</span>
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
            <PlusIcon /> Додати
          </button>
        ) : (
          <div className="qty">
            <button className="qty-btn" onClick={() => onChange(-1)} aria-label="Менше">
              <MinusIcon />
            </button>
            <span>{qty}</span>
            <button className="qty-btn" onClick={() => onChange(1)} aria-label="Більше">
              <PlusIcon />
            </button>
          </div>
        )}
      </div>
    </article>
  )
}

/* ---------------- Плашка промокоду ---------------- */

function PromoBar({ code, onClose }: { code: string; onClose: () => void }) {
  const [copied, setCopied] = useState(false)
  const timer = useRef<number | undefined>(undefined)

  useEffect(() => () => window.clearTimeout(timer.current), [])

  const copy = async () => {
    if (await copyText(code)) {
      setCopied(true)
      window.clearTimeout(timer.current)
      timer.current = window.setTimeout(() => setCopied(false), 2500)
    }
  }

  return (
    <div className="bar promo-bar" role="status">
      <button className="promo-close" onClick={onClose} aria-label="Закрити">
        <CloseIcon />
      </button>
      <span className="bar-main promo-main">
        <TicketIcon />
        <span className="promo-text">
          <span className="promo-label">Ваш промокод</span>
          <span className="promo-code">{code}</span>
        </span>
      </span>
      <button className={`bar-action promo-copy${copied ? ' copied' : ''}`} onClick={copy}>
        {copied ? (
          <>
            <CheckIcon /> Скопійовано
          </>
        ) : (
          <>
            <CopyIcon /> Скопіювати
          </>
        )}
      </button>
    </div>
  )
}

/* ---------------- Чекаут ---------------- */

function CheckoutScreen({ cart, urlPromo, onChange, onBack }: {
  cart: Cart
  urlPromo: string | null
  onChange: (id: string, delta: number) => void
  onBack: () => void
}) {
  const [input, setInput] = useState('')
  const [applied, setApplied] = useState<{ code: string; percent: number } | null>(null)
  const [error, setError] = useState('')
  const [done, setDone] = useState(false)

  const items = dishes.filter((d) => cart[d.id])
  const subtotal = items.reduce((s, d) => s + d.price * cart[d.id], 0)
  const discount = applied ? Math.round((subtotal * applied.percent) / 100) : 0

  const apply = (raw = input) => {
    const code = raw.trim().toUpperCase()
    if (!code) return setError('Введіть промокод')
    const percent = knownPromos[code] ?? (code === urlPromo ? 15 : 0)
    if (!percent) {
      setApplied(null)
      return setError('Такого промокоду немає або він уже не діє')
    }
    setError('')
    setApplied({ code, percent })
  }

  const pasteFromClipboard = async () => {
    try {
      const text = await navigator.clipboard.readText()
      setInput(text)
      apply(text)
    } catch {
      setError('Не вдалося прочитати буфер — вставте код вручну')
    }
  }

  if (done) {
    return (
      <div className="checkout">
        <div className="done">
          <div className="done-icon"><CheckIcon /></div>
          <h2>Замовлення прийнято</h2>
          <p>До сплати {formatPrice(subtotal - discount)}{applied && ` · промокод ${applied.code}`}</p>
          <button className="primary" onClick={onBack}>Повернутися до меню</button>
        </div>
      </div>
    )
  }

  return (
    <div className="checkout">
      <header className="checkout-header">
        <button className="icon-btn" onClick={onBack} aria-label="Назад"><BackIcon /></button>
        <h1>Оформлення замовлення</h1>
      </header>
      <div className="scroll checkout-body">
        {items.length === 0 ? (
          <p className="empty">Кошик порожній. Поверніться до меню й додайте страву.</p>
        ) : (
          <div className="card">
            {items.map((d) => (
              <div className="line" key={d.id}>
                <div className="line-plate" style={{ background: d.plate }}>{d.emoji}</div>
                <div className="line-info">
                  <div className="line-name">{d.name}</div>
                  <div className="line-price">{formatPrice(d.price * cart[d.id])}</div>
                </div>
                <div className="qty small">
                  <button className="qty-btn" onClick={() => onChange(d.id, -1)} aria-label="Менше"><MinusIcon /></button>
                  <span>{cart[d.id]}</span>
                  <button className="qty-btn" onClick={() => onChange(d.id, 1)} aria-label="Більше"><PlusIcon /></button>
                </div>
              </div>
            ))}
          </div>
        )}

        <div className="card">
          <div className="field-label">Промокод</div>
          {applied ? (
            <div className="promo-applied">
              <TicketIcon />
              <div>
                <b>{applied.code}</b>
                <span>Знижка {applied.percent}% застосована</span>
              </div>
              <button className="link" onClick={() => { setApplied(null); setInput('') }}>Прибрати</button>
            </div>
          ) : (
            <>
              <form className="promo-form" onSubmit={(e) => { e.preventDefault(); apply() }}>
                <input
                  value={input}
                  onChange={(e) => { setInput(e.target.value); setError('') }}
                  placeholder="Вставте промокод"
                  className={error ? 'invalid' : ''}
                  autoCapitalize="characters"
                />
                <button type="submit" className="secondary">Застосувати</button>
              </form>
              <button className="link paste" onClick={pasteFromClipboard}>Вставити з буфера</button>
              {error && <div className="error">{error}</div>}
            </>
          )}
        </div>

        <div className="card totals">
          <div className="total-row"><span>Сума замовлення</span><span>{formatPrice(subtotal)}</span></div>
          {applied && (
            <div className="total-row discount">
              <span>Знижка за промокодом</span><span>−{formatPrice(discount)}</span>
            </div>
          )}
          <div className="total-row grand"><span>До сплати</span><span>{formatPrice(subtotal - discount)}</span></div>
        </div>
      </div>
      <div className="bottom-stack">
        <button className="bar cart-bar" disabled={!items.length} onClick={() => setDone(true)}>
          <span className="bar-main">Оформити замовлення</span>
          <span className="bar-action">{formatPrice(subtotal - discount)} <ChevronIcon /></span>
        </button>
      </div>
    </div>
  )
}
