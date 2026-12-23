// Read on 23 December 2026. Names and streets: woermannbrock.com/locations. SureSave stores and numbers: suresavestores.com/contact-us.
// Woermann Fresh numbers: woermannfresh.com. Supermarket or Express: the December 2026 leaflet, which decides whose specials apply.
// The coast, Eluwa and Oceano: yourwoermann.com/stores. The pages disagree here and there, so Woermann Brock would have to confirm the list.
export type Branch = { name: string; town: string; kind: number; street?: string; phone?: string; find?: RegExp };
const SUPER = 0, EXPRESS = 1, GROCER = 2, SURESAVE = 3, CARRY = 4, FRESH = 5, YOUR = 6;
export const branches: Branch[] = [
  { name: 'Ae//Gams', town: 'Windhoek', kind: FRESH, street: '36 Stein Street, Klein Windhoek', phone: '081 792 1140', find: /gams\b|stein st/i },
  { name: 'Dar es Salaam', town: 'Windhoek', kind: SURESAVE, street: 'Dar es Salaam Street, Otjomuise', phone: '081 606 6874' },
  { name: 'Eros', town: 'Windhoek', kind: FRESH, street: 'Eros Shopping Centre, Nelson Mandela Avenue', phone: '081 825 7023', find: /\beros\b/i },
  { name: 'Goreangab', town: 'Windhoek', kind: EXPRESS, street: 'Green Mountain Dam Road' },
  { name: 'Havana', town: 'Windhoek', kind: EXPRESS, street: 'South Africa Street' },
  { name: 'Hochland Park', town: 'Windhoek', kind: FRESH, street: 'Pelican Square, 9-15 Stonechat Street', phone: '081 321 8034', find: /hochland|pelican sq/i },
  { name: 'Funky Town', town: 'Windhoek', kind: SUPER, street: '165 Paul van Hartes Street, Khomasdal', find: /funky ?town|khomas (grove|hyper)/i },
  { name: 'Khomasdal', town: 'Windhoek', kind: SURESAVE, street: 'Richardine Kloppers Street', phone: '081 300 9091' },
  { name: 'Luxury Hill', town: 'Windhoek', kind: SUPER, street: 'Zambezi Street, Wanaheda' },
  { name: 'Ombili', town: 'Windhoek', kind: EXPRESS, street: '107 Etetewe Street, Katutura', find: /ombili|etetewe/i },
  { name: 'Katutura', town: 'Windhoek', kind: SUPER, street: '114 Clemence Kapuuo Street' },
  { name: 'Olympia', town: 'Windhoek', kind: FRESH, street: '24-60 Jason Hamutenya Ndadi Street', phone: '081 217 9798' },
  { name: 'Otjomuise', town: 'Windhoek', kind: EXPRESS, street: 'Dehli Road' },
  { name: 'Pionierspark', town: 'Windhoek', kind: FRESH, street: 'Coetzee Street', phone: '081 218 4609', find: /pioniers ?park/i },
  { name: 'Wanaheda', town: 'Windhoek', kind: EXPRESS, street: 'Tugela Street' },
  { name: 'Makiti No3', town: 'Swakopmund', kind: SURESAVE, street: 'Vrede Rede Street, Mondesa', find: /makiti ?(no\.? ?)?3/i },
  { name: 'Makiti No4', town: 'Swakopmund', kind: SURESAVE, street: 'Mondesa Extension 8', phone: '081 394 8742', find: /makiti ?(no\.? ?)?4/i },
  { name: 'Vineta', town: 'Swakopmund', kind: YOUR, find: /vineta|vrede ?rede/i },
  { name: 'Mondesa', town: 'Swakopmund', kind: YOUR },
  { name: 'Walvis Bay Fresh', town: 'Walvis Bay', kind: FRESH, phone: '081 750 2967', find: /fresh[^]*walvis|walvis[^]*fresh/i },
  { name: 'Seagull', town: 'Walvis Bay', kind: YOUR, find: /seagull|coris st/i },
  { name: 'Shoreline', town: 'Walvis Bay', kind: YOUR },
  { name: 'Narraville', town: 'Walvis Bay', kind: YOUR, find: /narraville|kruis st/i },
  { name: 'Kuisebmond', town: 'Walvis Bay', kind: SUPER, street: 'Voltruis Street', find: /kuisebm[ou]nd|maxuilili/i },
  { name: 'Arandis', town: 'Arandis', kind: YOUR },
  { name: 'Ondobe', town: 'Ondobe', kind: EXPRESS, street: 'Old Punyu Building, Eenhana Main Road' },
  { name: 'Eenhana', town: 'Eenhana', kind: SUPER, street: 'Erf 937 and 938' },
  { name: 'Gobabis', town: 'Gobabis', kind: GROCER, street: 'President Street' },
  { name: 'Grootfontein', town: 'Grootfontein', kind: SUPER, street: 'Corner of Sam Nujoma and Toivo Ya Toivo Street', find: /grootf[a-z]*n/i },
  { name: 'Henties Bay', town: 'Henties Bay', kind: YOUR, find: /henties ?bay|hentiesbaai|jakkalsputz/i },
  { name: 'Kalkrand', town: 'Kalkrand', kind: SURESAVE, street: 'B1 Main Road', phone: '081 435 3563' },
  { name: 'Karibib', town: 'Karibib', kind: EXPRESS, street: 'Hidipo Hamutenya Street' },
  { name: 'Keetmanshoop', town: 'Keetmanshoop', kind: SUPER, street: 'Tseiblaagte' },
  { name: 'Maltahöhe', town: 'Maltahöhe', kind: SURESAVE, phone: '081 646 2330', find: /maltah(ö|o|oe)he/i },
  { name: 'Mariental', town: 'Mariental', kind: SUPER, street: 'Dr Sam Nujoma Avenue' },
  { name: 'Nkurenkuru', town: 'Nkurenkuru', kind: EXPRESS, street: 'Erf 638 and 639' },
  { name: 'Osona', town: 'Okahandja', kind: SUPER, street: 'B1 Main Road' },
  { name: 'Okahandja', town: 'Okahandja', kind: SUPER, street: 'Bahnhof Street' },
  { name: 'Okahao', town: 'Okahao', kind: EXPRESS, street: 'Main Road' },
  { name: 'Okalongo', town: 'Okalongo', kind: SURESAVE, street: 'Main Road', phone: '081 711 6112' },
  { name: 'Okongo', town: 'Okongo', kind: SUPER },
  { name: 'Omaruru', town: 'Omaruru', kind: EXPRESS, street: 'Erf 54 and 55' },
  { name: 'Omuthiya', town: 'Omuthiya', kind: EXPRESS, street: 'Main Road' },
  { name: 'Onayena', town: 'Onayena', kind: SURESAVE, phone: '081 374 0470' },
  { name: 'Ondangwa Sales House', town: 'Ondangwa', kind: EXPRESS, street: 'Onethindi', find: /sales ?house|onethindi/i },
  { name: 'Punyu', town: 'Ondangwa', kind: SUPER, street: 'Main Street' },
  { name: 'Maroela Mall', town: 'Ongwediva', kind: GROCER, street: 'Mandume Ndemufayo Street', find: /grocer[^]*maroela|maroela[^]*grocer/i },
  { name: 'Ongwediva', town: 'Ongwediva', kind: SUPER, street: '8 Maroela Mall, Mandume Ndemufayo Street', find: /ongwediva|maroela/i },
  { name: 'Onyaanya', town: 'Onyaanya', kind: SURESAVE, street: 'Main Road', phone: '081 782 7429' },
  { name: 'Opuwo', town: 'Opuwo', kind: EXPRESS, street: 'Arsenal Complex, Main Road' },
  { name: 'Eluwa', town: 'Oshakati', kind: YOUR },
  { name: 'Onambango', town: 'Oshakati', kind: SURESAVE, street: 'Erf 6549', phone: '081 307 2360' },
  { name: 'Oneshila', town: 'Oshakati', kind: SUPER, street: 'Oshakati Main Road' },
  { name: 'Oshakati', town: 'Oshakati', kind: SUPER, street: '46 Ndemufayo Avenue' },
  { name: 'Oshifo', town: 'Oshifo', kind: EXPRESS },
  { name: 'Oshikango', town: 'Oshikango', kind: EXPRESS, street: 'Erf 168' },
  { name: 'Oshivelo', town: 'Oshivelo', kind: SURESAVE, street: 'Main Road', phone: '081 359 7476' },
  { name: 'Otavi', town: 'Otavi', kind: SUPER, street: 'Unie Street' },
  { name: 'Otjinene', town: 'Otjinene', kind: SURESAVE, phone: '081 748 9538' },
  { name: 'Otjiwarongo', town: 'Otjiwarongo', kind: SUPER, street: 'Orwetoveni Extension 3' },
  { name: 'Outapi', town: 'Outapi', kind: SUPER, street: 'Erf 394 and 395' },
  { name: 'Outjo', town: 'Outjo', kind: SUPER, street: 'Sam Nujoma Drive' },
  { name: 'Rehoboth Cash & Carry', town: 'Rehoboth', kind: CARRY, street: 'Erf 892, Bahnhof Street, Block A', find: /rehoboth cash|cash (?:&|and|n) carry[^]*rehoboth/i },
  { name: 'Rehoboth Block E', town: 'Rehoboth', kind: EXPRESS, find: /block e\b/i },
  { name: 'Rehoboth', town: 'Rehoboth', kind: SUPER, street: 'Erf 198, Bahnhof Street, Block A' },
  { name: 'Oceano', town: 'Rundu', kind: YOUR, find: /oceano|siwarongo/i },
  { name: 'Rundu Central', town: 'Rundu', kind: CARRY, street: 'Markus Shiwarongo Street', find: /rundu central|shiwarongo|cash (?:&|and|n) carry[^]*rundu/i },
  { name: 'Rundu', town: 'Rundu', kind: SUPER, street: 'Eugene Kakukuru Street' },
  { name: 'Tsandi', town: 'Tsandi', kind: EXPRESS, street: 'Erf 304 and 305' },
  { name: 'Tsumeb', town: 'Tsumeb', kind: SUPER, street: 'President Street' },
  { name: 'Swakopmund Main', town: 'Swakopmund', kind: YOUR, find: /swakopmund|hainyeko/i },
  { name: 'Walvis Bay Main', town: 'Walvis Bay', kind: YOUR, find: /walvis ?bay|kadh?anga/i },
];
/** Towns close enough to shop in one trip. Everywhere else, only the branches in the same town count as nearby. */
const AREAS = [['Swakopmund', 'Walvis Bay', 'Arandis', 'Henties Bay'], ['Ondangwa', 'Ongwediva', 'Oshakati']];
/** The other branches around this one, the same town first. */
export function nearby(name: string | null) {
  const me = branches.find((b) => b.name === name), area = AREAS.find((a) => a.includes(me?.town ?? '')) ?? [me?.town];
  return me ? branches.filter((b) => b !== me && area.includes(b.town)).sort((a, b) => +(b.town === me.town) - +(a.town === me.town)) : [];
}
/** "Ae//Gams and 12 more": where near this branch to find something it doesn't have. Empty when nowhere is. */
export function alsoAt(name: string | null, kinds: number[]) {
  const has = nearby(name).filter((b) => kinds.includes(b.kind)), first = has[0], town = branches.find((b) => b.name === name)?.town;
  return first ? `${first.name}${first.town === town || first.name === first.town ? '' : `, ${first.town}`}${has.length > 1 ? ` and ${has.length - 1} more` : ''}` : '';
}
export const branchOf = (name?: string | null) => branches.find((b) => b.name === name);
export const townOf = (name: string) => branchOf(name)?.town;
/** The first match wins, so a branch named after a street or suburb comes before the town's own branch. */
export const findBranch = (text: string) => branches.find((b) => (b.find ?? new RegExp(`\\b${b.name}\\b`, 'i')).test(text))?.name ?? null;
/** The four faces of the group, by kind of store. */
export const brands = [
  { id: 'wb', name: 'WB Supermarkets', about: 'Your everyday shop, with Express and Grocer stores', kinds: [SUPER, EXPRESS, GROCER, YOUR] },
  { id: 'suresave', name: 'SureSave', about: 'Around the corner', kinds: [SURESAVE] },
  { id: 'fresh', name: 'Woermann Fresh', about: 'Fruit, meat and spices', kinds: [FRESH] },
  { id: 'carry', name: 'Cash & Carry', about: 'Buying in bulk', kinds: [CARRY] },
] as const;
/** suresavestores.com/loyalty says SmartBuy works at "any Woermann Supermarket or Cash & Carry Wholesaler". Fresh and Your Woermann pages don't mention it. */
export const takesPoints = (kind: number) => kind !== FRESH && kind !== YOUR;
export const brandOf = (kind: number) => brands.find((b) => (b.kinds as readonly number[]).includes(kind))!;
export const inBrand = (id: string) => branches.filter((b) => brandOf(b.kind).id === id);
