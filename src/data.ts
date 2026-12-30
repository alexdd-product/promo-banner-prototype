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

export const categories = ['Chinese Cuisine', 'Jungle Bar', 'Salads', 'Starters', 'Drinks']

export const dishes: Dish[] = [
  {
    id: 'mala',
    name: 'Mala Xiang Guo',
    price: 520,
    description: 'Very tender veal with wood ear mushrooms, fuzhu, green beans and chili pepper',
    weight: '330g',
    extra: '5, 6, 11',
    emoji: '🥘',
    plate: '#e8e2da',
    category: 'Chinese Cuisine',
  },
  {
    id: 'dumplings',
    name: 'Shrimp Dumplings',
    price: 360,
    description: 'Har gow with tiger prawn, bamboo shoots and chili oil sauce',
    weight: '6 pcs',
    extra: '2, 4',
    emoji: '🥟',
    plate: '#efe9e1',
    category: 'Chinese Cuisine',
  },
  {
    id: 'jungle',
    name: 'Jungle Set',
    price: 395,
    description: 'Fried crickets, zophobas larvae and crispy Madagascar cockroach in spices',
    weight: '10/30g',
    extra: '113 kcal',
    emoji: '🦗',
    plate: '#dedad5',
    category: 'Jungle Bar',
  },
  {
    id: 'salad',
    name: 'Duck Salad',
    price: 410,
    description: 'Duck breast, mixed greens, mango, cashews and sweet and sour sauce',
    weight: '250g',
    extra: '8, 9',
    emoji: '🥗',
    plate: '#e6ecdf',
    category: 'Salads',
  },
  {
    id: 'rolls',
    name: 'Spring Rolls',
    price: 240,
    description: 'Crispy rolls with vegetables and minced pork, served with sweet chili sauce',
    weight: '4 pcs',
    extra: '1, 3',
    emoji: '🌯',
    plate: '#efe5d6',
    category: 'Starters',
  },
  {
    id: 'tea',
    name: 'Oolong Tea',
    price: 140,
    description: 'Taiwanese milk oolong, 0.5 l teapot',
    weight: '500 ml',
    emoji: '🍵',
    plate: '#e4ece3',
    category: 'Drinks',
  },
]

/** Promo codes the prototype "backend" knows. A code from the link is accepted too (15% off). */
export const knownPromos: Record<string, number> = {
  SUMMER20: 20,
  WELCOME10: 10,
}

export const formatPrice = (value: number) => `${Math.round(value).toLocaleString('en-US')} ₴`

export const pluralItems = (n: number) => `${n} ${n === 1 ? 'item' : 'items'}`
