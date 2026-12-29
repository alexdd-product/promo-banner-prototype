import { useEffect, useMemo, useRef, useState } from 'react'
import { categories, dishes, formatPrice, knownPromos, pluralItems, type Dish } from './data'
import { BasketIcon, CheckIcon, ChevronIcon, CloseIcon, CopyIcon, MinusIcon, PlusIcon, TicketIcon, BackIcon, UserIcon, XCircleIcon } from './icons'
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

/** Відсоток знижки коду: відомі коди або код із посилання (−15%). 0 — код не діє. */
const promoPercent = (code: string, urlPromo: string | null) =>
  knownPromos[code] ?? (code === urlPromo ? 15 : 0)

/** Суми як на справжньому чекауті: 395 ₴, 858.50 ₴ */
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
              promo={promo && !promoDismissed ? promo : null}
              onDismissPromo={dismissPromo}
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
        Ресторан додає до посилання хвостик <code>?promo=КОД</code>. Меню показує плашку з кодом, а чекаут
        підсвічує, що код доступний.
      </p>
      <div className="demo-current">
        Зараз: {promo ? <b>з кодом {promo}</b> : <b>без промокоду</b>}
      </div>
      <button className="demo-link" onClick={() => open('?promo=SUMMER20')}>
        З промокодом <code>?promo=SUMMER20</code>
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
        Знижка рахується від вартості страв.
      </p>
    </aside>
  )
}

/* ---------------- Меню ---------------- */

function MenuScreen(props: {
  cart: Cart
  onChange: (id: string, delta: number) => void
  promo: string | null
  onDismissPromo: () => void
  onCheckout: () => void
}) {
  const { cart, onChange, promo, onDismissPromo, onCheckout } = props
  const count = Object.values(cart).reduce((a, b) => a + b, 0)
  const total = dishes.reduce((sum, d) => sum + (cart[d.id] ?? 0) * d.price, 0)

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

/* ---------------- Чекаут (як справжній «Підтвердити замовлення») ---------------- */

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

  // Код із посилання, який гість ще не застосував, — підсвічуємо в блоці промокоду
  const available = urlPromo && !applied && promoPercent(urlPromo, urlPromo) ? urlPromo : null

  const apply = (raw: string) => {
    const code = raw.trim().toUpperCase()
    if (!code) return setError('Введіть промо-код')
    const percent = promoPercent(code, urlPromo)
    if (!percent) return setError('Такого промо-коду немає або він уже не діє')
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
          <h2>Замовлення прийнято</h2>
          <p>До оплати {money(total)}{applied && ` · промо-код ${applied.code}`}</p>
          <button className="primary" onClick={onBack}>Повернутися до меню</button>
        </div>
      </div>
    )
  }

  return (
    <div className="co">
      <header className="co-header">
        <button className="co-back" onClick={onBack} aria-label="Назад"><BackIcon /></button>
        <h1>Підтвердити замовлення</h1>
        <button className="co-auth"><UserIcon /> Авторизуйтесь</button>
      </header>

      <div className="scroll co-body">
        <div className="co-card co-row">
          <span className="co-title">Страви</span>
          <span className="co-value">{money(dishesSum)}</span>
        </div>

        <div className="co-card">
          <div className="co-row">
            <span className="co-title">Бажаєте залишити чайові?</span>
            <span className="co-row-end">
              <span className="co-value">{money(tipSum)}</span>
              {tip !== null && (
                <button className="co-x" onClick={() => setTip(null)} aria-label="Без чайових"><XCircleIcon /></button>
              )}
            </span>
          </div>
          <div className="tips">
            {TIP_OPTIONS.map((p) => (
              <button key={p} className={`tip${tip === p ? ' active' : ''}`} onClick={() => setTip(p)}>{p}%</button>
            ))}
            <button className={`tip wide${tip === 'custom' ? ' active' : ''}`} onClick={() => setTip('custom')}>Ввести</button>
          </div>
          {tip === 'custom' && (
            <input
              className="co-input tip-input"
              inputMode="decimal"
              placeholder="Сума чайових, ₴"
              value={customTip}
              onChange={(e) => setCustomTip(e.target.value)}
            />
          )}
        </div>

        <div className={`co-card promo-block${available ? ' has-code' : ''}${applied ? ' applied' : ''}`}>
          {applied ? (
            <div className="co-row">
              <span className="co-title">
                Промо-код <span className="promo-applied-code">{applied.code}</span>
              </span>
              <span className="co-row-end">
                <span className="co-value discount">−{money(discount)}</span>
                <button className="co-x" onClick={() => setApplied(null)} aria-label="Прибрати промо-код"><XCircleIcon /></button>
              </span>
            </div>
          ) : (
            <>
              {!(available && !promoOpen) && (
                <div className="co-row">
                  <span className="co-title">Маєте промо-код?</span>
                  {!promoOpen && (
                    <button className="co-btn" onClick={() => setPromoOpen(true)}>
                      <span className="xxx">[xxx]</span> Використати
                    </button>
                  )}
                </div>
              )}

              {available && !promoOpen && (
                <div className="promo-available">
                  <div className="promo-available-text">
                    <TicketIcon />
                    <span>
                      Для вас доступний промо-код
                      <b>{available}</b>
                    </span>
                  </div>
                  <button className="co-btn primary-btn" onClick={() => apply(available)}>
                    Використати
                  </button>
                </div>
              )}

              {promoOpen && (
                <form className="promo-form" onSubmit={(e) => { e.preventDefault(); apply(input) }}>
                  <input
                    className={`co-input${error ? ' invalid' : ''}`}
                    value={input}
                    onChange={(e) => { setInput(e.target.value); setError('') }}
                    placeholder="Вставте промо-код"
                    autoCapitalize="characters"
                    autoFocus
                  />
                  <button type="submit" className="co-btn primary-btn">Застосувати</button>
                </form>
              )}
              {error && <div className="error">{error}</div>}
              {available && !promoOpen && (
                <button className="link other-code" onClick={() => setPromoOpen(true)}>Ввести інший код</button>
              )}
            </>
          )}
        </div>

        <div className="co-card co-fees">
          <div className="co-row"><span className="co-title">Прибори <span className="muted">(x1)</span></span><span className="free">Безкоштовно</span></div>
          <div className="co-row"><span className="co-title">Доставка (до дверей)</span><span className="co-value">{money(DELIVERY)}</span></div>
          <div className="co-row"><span className="co-title">Сервісний збір <span className="info">i</span></span><span className="co-value">{money(SERVICE_FEE)}</span></div>
        </div>

        <div className="co-card co-row co-total">
          <span>До оплати</span>
          <span className="co-total-value">
            {applied && <s>{money(total + discount)}</s>}
            {money(total)}
          </span>
        </div>

        <div className="co-divider" />

        <label className="co-subscribe">
          <input type="checkbox" checked={subscribe} onChange={(e) => setSubscribe(e.target.checked)} />
          <span className="co-check"><CheckIcon /></span>
          <span>Отримувати знижки, пропозиції та інші оновлення поштою, SMS. <span className="orange">Більше</span></span>
        </label>

        <button className="co-next" disabled={!dishesSum} onClick={() => setDone(true)}>Далі</button>
      </div>
    </div>
  )
}
