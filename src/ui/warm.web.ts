// Each page is its own small file on the web. Fetched ahead, a page is ready when it slides in instead of arriving blank.
const PAGES = [
  () => import('@/app/(tabs)/card'),
  () => import('@/app/(tabs)/home'),
  () => import('@/app/(tabs)/rewards'),
  () => import('@/app/(tabs)/specials'),
  () => import('@/app/(tabs)/spending'),
  () => import('@/app/about'),
  () => import('@/app/activity'),
  () => import('@/app/aim'),
  () => import('@/app/alerts'),
  () => import('@/app/arrived'),
  () => import('@/app/badges'),
  () => import('@/app/ask'),
  () => import('@/app/birthday'),
  () => import('@/app/compare'),
  () => import('@/app/next'),
  () => import('@/app/paste'),
  () => import('@/app/report'),
  () => import('@/app/year'),
  () => import('@/app/braai'),
  () => import('@/app/branch/[name]'),
  () => import('@/app/competition/[id]'),
  () => import('@/app/details'),
  () => import('@/app/help'),
  () => import('@/app/install'),
  () => import('@/app/join/[step]'),
  () => import('@/app/level-up'),
  () => import('@/app/levels'),
  () => import('@/app/list'),
  () => import('@/app/lost'),
  () => import('@/app/offer/[id]'),
  () => import('@/app/over-budget'),
  () => import('@/app/points'),
  () => import('@/app/product/[id]'),
  () => import('@/app/profile'),
  () => import('@/app/promise'),
  () => import('@/app/read-slip'),
  () => import('@/app/ready'),
  () => import('@/app/review'),
  () => import('@/app/scan'),
  () => import('@/app/send'),
  () => import('@/app/settings'),
  () => import('@/app/shop'),
  () => import('@/app/sign-in'),
  () => import('@/app/slips'),
  () => import('@/app/stamps'),
  () => import('@/app/store'),
  () => import('@/app/stores'),
  () => import('@/app/till'),
];
// Only while nothing else is going on, so it never holds up a tap.
const idle = (f: () => void) => { if ('requestIdleCallback' in window) window.requestIdleCallback(f, { timeout: 2000 }); else setTimeout(f, 60); };
let begun = false;
export function warm() {
  if (begun) return;
  begun = true;
  const next = (i: number) => { if (i < PAGES.length) PAGES[i]().catch(() => {}).then(() => idle(() => next(i + 1))); };
  setTimeout(() => idle(() => next(0)), 300);
}
