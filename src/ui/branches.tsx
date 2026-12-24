import { branches, brandOf, brands, type Branch } from '@/data/branches';
import { stores } from '@/data/catalogue';
import { searchBranches } from '@/data/search';
const TOWNS = [...new Set(branches.map((b) => b.town))].sort((a, b) => (a === 'Windhoek' ? -1 : b === 'Windhoek' ? 1 : a.localeCompare(b)));
const OTHER = 'Other towns';
type Brand = (typeof brands)[number];
/** The branches that match, under their town, and what a misspelt word was taken for. A town with one branch needs no heading of its own. */
export function groupsOf(q: string, look?: Brand) {
  const { hits: found, meant } = searchBranches(q, look ? branches.filter((b) => brandOf(b.kind) === look) : branches);
  const alone = (t: string) => found.filter((x) => x.town === t).length < 2;
  const noteOf = (x: Branch, t: string) => [look && x.kind === (look.kinds as readonly number[])[0] ? '' : stores[x.kind], x.street, t === OTHER && x.town !== x.name ? x.town : ''].filter(Boolean).join(', ') || x.town;
  const groups = [...TOWNS.filter((t) => !alone(t)), OTHER].map((t) => ({ town: t, here: found.filter((x) => (t === OTHER ? alone(x.town) : x.town === t)).map((x) => ({ name: x.name, note: noteOf(x, t) })) })).filter((g) => g.here.length);
  return { groups: groups.length === 1 && groups[0].town === OTHER ? [{ ...groups[0], town: 'Branches' }] : groups, meant };
}
