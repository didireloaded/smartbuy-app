// Sample products, prices and dates. None of this comes from Woermann Brock.
export const photos = {
  tomatoes: require('../../assets/photos/tomatoes.webp'), bananas: require('../../assets/photos/bananas.webp'), apples: require('../../assets/photos/apples.webp'),
  avocados: require('../../assets/photos/avocados.webp'), bread: require('../../assets/photos/bread.webp'), boerewors: require('../../assets/photos/boerewors.webp'),
  eggs: require('../../assets/photos/eggs.webp'), rice: require('../../assets/photos/rice.webp'), coffee: require('../../assets/photos/coffee.webp'),
  'peanut-butter': require('../../assets/photos/peanut-butter.webp'), 'toilet-paper': require('../../assets/photos/toilet-paper.webp'),
  trolley: require('../../assets/photos/trolley.webp'), welcome: require('../../assets/photos/welcome.webp'),
};
export type ProductId = Exclude<keyof typeof photos, 'trolley' | 'welcome'>;
/** The same products on a square with their shadow baked in, for the grey tiles. */
export const tiles: Record<ProductId, number> = {
  tomatoes: require('../../assets/photos/tiles/tomatoes.webp'), bananas: require('../../assets/photos/tiles/bananas.webp'), apples: require('../../assets/photos/tiles/apples.webp'),
  avocados: require('../../assets/photos/tiles/avocados.webp'), bread: require('../../assets/photos/tiles/bread.webp'), boerewors: require('../../assets/photos/tiles/boerewors.webp'),
  eggs: require('../../assets/photos/tiles/eggs.webp'), rice: require('../../assets/photos/tiles/rice.webp'), coffee: require('../../assets/photos/tiles/coffee.webp'),
  'peanut-butter': require('../../assets/photos/tiles/peanut-butter.webp'), 'toilet-paper': require('../../assets/photos/tiles/toilet-paper.webp'),
};
/** The same again, sharp enough to fill the product page. */
export const large: Record<ProductId, number> = {
  tomatoes: require('../../assets/photos/large/tomatoes.webp'),
  bananas: require('../../assets/photos/large/bananas.webp'),
  apples: require('../../assets/photos/large/apples.webp'),
  avocados: require('../../assets/photos/large/avocados.webp'),
  bread: require('../../assets/photos/large/bread.webp'),
  boerewors: require('../../assets/photos/large/boerewors.webp'),
  eggs: require('../../assets/photos/large/eggs.webp'),
  rice: require('../../assets/photos/large/rice.webp'),
  coffee: require('../../assets/photos/large/coffee.webp'),
  'peanut-butter': require('../../assets/photos/large/peanut-butter.webp'),
  'toilet-paper': require('../../assets/photos/large/toilet-paper.webp'),
};
export const aisle: number = require('../../assets/photos/aisle.webp');
export const groceries: number = require('../../assets/photos/groceries.webp');
export const stores = ['WB Supermarket', 'WB Express', 'Woermann Grocer', 'SureSave', 'WB Cash & Carry', 'Woermann Fresh', 'Your Woermann'] as const;
export const aisles = ['Fresh', 'Bakery', 'Butchery', 'Pantry', 'Household'] as const;
export type Aisle = (typeof aisles)[number];
export const aislePhoto: Record<Aisle, ProductId> = { Fresh: 'bananas', Bakery: 'bread', Butchery: 'boerewors', Pantry: 'coffee', Household: 'toilet-paper' };
export type Product = { id: ProductId; name: string; size: string; now: number; was: number; aisle: Aisle; at: number[]; about: string };
export const products: Product[] = [
  { id: 'avocados', name: 'Avocados', size: '4 pack', now: 3499, was: 4299, aisle: 'Fresh', at: [0, 1, 2, 5, 6], about: 'Four avocados. Leave them on the counter for a day or two if they still feel firm.' },
  { id: 'boerewors', name: 'Boerewors', size: '1 kg', now: 9999, was: 11999, aisle: 'Butchery', at: [0, 2, 3, 5, 6], about: 'Coarse beef boerewors in one long coil, ready for the braai.' },
  { id: 'coffee', name: 'Coffee beans', size: '250 g', now: 8999, was: 10999, aisle: 'Pantry', at: [0, 2, 5, 6], about: 'Roasted whole beans. Grind them just before you brew.' },
  { id: 'bread', name: 'Farm loaf', size: '800 g', now: 2199, was: 2599, aisle: 'Bakery', at: [0, 1, 2, 5, 6], about: 'A round loaf with a thick crust, baked in store.' },
  { id: 'tomatoes', name: 'Tomatoes', size: '1 kg', now: 2499, was: 2999, aisle: 'Fresh', at: [0, 1, 2, 3, 5, 6], about: 'Ripe tomatoes on the vine for salads, stews and sauces.' },
  { id: 'bananas', name: 'Bananas', size: '1 kg', now: 2299, was: 2799, aisle: 'Fresh', at: [0, 1, 2, 3, 5, 6], about: 'Yellow bananas, ready to eat.' },
  { id: 'peanut-butter', name: 'Peanut butter', size: '400 g', now: 3499, was: 4199, aisle: 'Pantry', at: [0, 1, 3, 4, 5, 6], about: 'Smooth peanut butter in a glass jar.' },
  { id: 'apples', name: 'Red apples', size: '1.5 kg', now: 2999, was: 3499, aisle: 'Fresh', at: [0, 1, 2, 3, 5, 6], about: 'Crisp, sweet red apples for lunch boxes.' },
  { id: 'rice', name: 'White rice', size: '2 kg', now: 3999, was: 4699, aisle: 'Pantry', at: [0, 1, 3, 4, 5, 6], about: 'Long grain white rice that cooks loose and dry.' },
  { id: 'eggs', name: 'Large eggs', size: '10 pack', now: 3299, was: 3799, aisle: 'Pantry', at: [0, 1, 2, 3, 5, 6], about: 'Ten large eggs in a cardboard tray.' },
  { id: 'toilet-paper', name: 'Toilet paper', size: '9 rolls', now: 6999, was: 8499, aisle: 'Household', at: [0, 1, 3, 4, 5, 6], about: 'Nine rolls of soft two-ply toilet paper.' },
];
/** What the member said they buy most comes first. The order inside each part stays as it was. */
export const likedFirst = (list: Product[], likes: readonly Aisle[]) => [...list].sort((a, b) => Number(likes.includes(b.aisle)) - Number(likes.includes(a.aisle)));
export const product = (id: string) => products.find((p) => p.id === id);
/** Deals on more than one product, like the "Combo" and "Buy 2" deals in Woermann Brock's leaflet. The products and prices here are samples. */
export const combos: { id: string; name: string; items: ProductId[]; price: number }[] = [
  { id: 'braai', name: 'Braai combo', items: ['boerewors', 'bread', 'tomatoes'], price: 12999 },
  { id: 'breakfast', name: 'Breakfast combo', items: ['eggs', 'bread', 'coffee'], price: 12999 },
  { id: 'jars', name: 'Buy 2 peanut butter', items: ['peanut-butter', 'peanut-butter'], price: 5999 },
];
export const apart = (c: { items: ProductId[] }) => c.items.reduce((n, id) => n + product(id)!.now, 0);
export const offers = [
  { id: 'coffee', off: 1000, rule: 'Any 250 g bag', code: 'SB-COFFEE-10' },
  { id: 'bread', off: 500, rule: 'When you buy two', code: 'SB-LOAF-5' },
  { id: 'boerewors', off: 1500, rule: '1 kg or more', code: 'SB-BRAAI-15' },
] as const;
// Stamp cards are an idea for this concept. SmartBuy has no such rule.
export const STAMPS = 7;
export const stampCards = [
  { id: 'bakery', name: 'Bakery', product: 'bread', have: 7 },
  { id: 'fresh', name: 'Fresh', product: 'tomatoes', have: 4 },
  { id: 'braai', name: 'Braai', product: 'boerewors', have: 2 },
] as const;
export const treats: ProductId[] = ['bread', 'bananas', 'eggs'];
/** 1234.5 reads 1,234.5 */
export const group = (n: string | number) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
export const money = (cents: number) => `N$${group((cents / 100).toFixed(2))}`;
/** Whole amounts without the cents, for offers. */
export const rand = (cents: number) => (cents % 100 ? money(cents) : `N$${group(cents / 100)}`);
/** What was taken off, as a whole percentage. */
export const cut = (p: Product) => Math.round((1 - p.now / p.was) * 100);
/** Price per kg, per 100 g or per piece, worked out from the pack size. Empty when it says nothing new. */
export function unitPrice({ size, now }: Product) {
  const [n, unit] = size.split(' '), each = now / Number(n);
  if (unit === 'kg') return n === '1' ? '' : `${money(each)} per kg`;
  return unit === 'g' ? `${money(each * 100)} per 100 g` : `${money(each)} ${unit === 'rolls' ? 'per roll' : 'each'}`;
}
