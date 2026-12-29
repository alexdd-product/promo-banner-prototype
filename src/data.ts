export type Dish = {
  id: string
  name: string
  price: number
  description: string
  weight: string
  extra?: string
  emoji: string
  plate: string
  category: string
}

export const categories = ['Китайська кухня', 'Jungle Bar', 'Салати', 'Закуски', 'Напої']

export const dishes: Dish[] = [
  {
    id: 'mala',
    name: 'Мала Сян Го',
    price: 520,
    description: 'Дуже ніжна телятина з деревними грибами, фучжу, стручковою квасолею та перцем чилі',
    weight: '330г',
    extra: '5, 6, 11',
    emoji: '🥘',
    plate: '#e8e2da',
    category: 'Китайська кухня',
  },
  {
    id: 'dumplings',
    name: 'Пельмені з креветкою',
    price: 360,
    description: 'Хакао з тигровою креветкою, бамбуком та соусом чилі-олія',
    weight: '6 шт',
    extra: '2, 4',
    emoji: '🥟',
    plate: '#efe9e1',
    category: 'Китайська кухня',
  },
  {
    id: 'jungle',
    name: 'Jungle Set',
    price: 395,
    description: 'Цвіркуни фрі, личинки зофобас та хрусткий мадагаскарський тарган у спеціях',
    weight: '10/30г',
    extra: '113 ккал',
    emoji: '🦗',
    plate: '#dedad5',
    category: 'Jungle Bar',
  },
  {
    id: 'salad',
    name: 'Салат з качкою',
    price: 410,
    description: 'Качина грудка, мікс салатів, манго, кеш’ю та кисло-солодкий соус',
    weight: '250г',
    extra: '8, 9',
    emoji: '🥗',
    plate: '#e6ecdf',
    category: 'Салати',
  },
  {
    id: 'rolls',
    name: 'Спрінг-роли',
    price: 240,
    description: 'Хрусткі роли з овочами та свинячим фаршем, подаються з соусом солодкий чилі',
    weight: '4 шт',
    extra: '1, 3',
    emoji: '🌯',
    plate: '#efe5d6',
    category: 'Закуски',
  },
  {
    id: 'tea',
    name: 'Чай улун',
    price: 140,
    description: 'Тайванський молочний улун, чайник 0,5 л',
    weight: '500 мл',
    emoji: '🍵',
    plate: '#e4ece3',
    category: 'Напої',
  },
]

/** Промокоди, які «знає бекенд» у прототипі. Код з URL теж приймається (знижка 15%). */
export const knownPromos: Record<string, number> = {
  SUMMER20: 20,
  WELCOME10: 10,
}

export const formatPrice = (value: number) =>
  `${Math.round(value).toLocaleString('uk-UA')} ₴`

export const pluralItems = (n: number) => {
  const mod10 = n % 10
  const mod100 = n % 100
  if (mod10 === 1 && mod100 !== 11) return `${n} позиція`
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return `${n} позиції`
  return `${n} позицій`
}
