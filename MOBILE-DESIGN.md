# SmartBuy mobile concept: design source of truth

Unofficial concept, sample data. Never publish without the owner's approval. Status: direction approved by the owner 2026-12-22.

## Overhaul, 2026-12-22 (replaces the shop version below)
SmartBuy is not a shop. Members use it to see specials, offers and competitions, scan QR codes and till slips, show their card, and follow their points. It should feel like a money app. Direction approved by the owner 2026-12-22.

- References (owner's images): "Good day, John" for Home, Card and the round navigation; "Hello, Alex" for Spending and Profile; the mascot game for Rewards.
- Colour: red #e10020 for the one main card. Every page is near-black #141416 since 24 December, see the last section. Blush marks what is chosen or earned.
- Type: Manrope 400, 600, and 700 for figures. Sizes 13, 15, 19, 32, 44.
- Mascot: Suri the meerkat, six levels, made in Blender with `tools/mascot.py`. Original artwork.
- Real facts come from woermannbrock.com/smartbuy (read 2026-12-22). A slip never adds points, because SmartBuy can't add points after a purchase.
- Concept ideas, labelled as such in the app: levels, missions, badges, stamp cards, competitions, comparison figures.
- Slip reading is not real. The scanner opens the camera but always uses a sample slip.
- Removed: shopping list, quantities, add button. The old version is in `archive/2026-12-22-shop-version.zip`.

| Check, 2026-12-22 | Result |
| --- | --- |
| TypeScript, lint | PASS |
| Text cut off, overflow, contrast: 17 pages at 320x640 in 5 states, and at 393x852 in 2 (built-in browser) | PASS |
| Slip counted once, mission completes, no points added, budget, months, hide amount, QR code to competition (browser) | PASS |
| iOS and Android bundles | PASS |
| Phone: camera, haptics, back swipe, large text, screen reader, frame rate | NOT RUN |

### Level-up, added 2026-12-22 after approval
- `src/app/level-up.tsx`. Suri changes, the ring fills, small discs fly out once. Reduced motion keeps only the fade.
- Level 5 is at 12,500 points, so the December points (1,095, usable from 15 January) reach it. Try it: Profile, Prototype states, Skip to 15 January. The points move once.
- Any locked level can be previewed from Levels. A preview changes nothing.
- Also redone: store picker, Points sent page.

| Check | Result |
| --- | --- |
| 24 pages at 320x640 and 393x852: overflow, cut text, contrast (browser) | PASS |
| Level-up once, points counted once, level kept after sending, wrong number refused, fee and balance (browser) | PASS |
| Larger text, imitated in the browser at 1.5 times | PASS after fixing the Home buttons |
| iPhone simulator | NOT RUN, none installed on this Mac |
| Look on the owner's phone, 2026-12-22 | Approved by the owner. Camera, vibration and level-up not reported separately |

### Real slip reading, step 1, 2026-12-22
- `src/data/read-slip.ts` turns slip text into store, date, products, prices, discounts and total. `src/app/read-slip.tsx` is the paste page and the check page. Tests: `npm test`.
- The text comes from the phone's own copy-text-from-photo feature, because Expo Go can't run a text reader. Step 2 is a camera reader in an installed test build, feeding the same function.
- Rules: nothing is added until the member checks it. The same slip can only be added once. Own slips can be removed. They stay on the phone. A slip never adds points.
- Limits: layouts are invented until we have real Woermann Brock slips. The month chart covers July to December 2026 only, so older or later slips show under Till slips but not in the chart.

| Check | Result |
| --- | --- |
| 10 reader tests | PASS |
| Paste, correct, add, block duplicate, remove, totals (browser, 393x852), layout at 320x640 | PASS |
| Real Woermann Brock slip | NOT RUN, no photos yet |
| Copying text from a photo on a phone | NOT RUN |

### Levels, badges, branches and price graph, 2026-12-22 (owner's feedback)
- 20 levels in `src/data/loyalty.ts`. The first five are unchanged, then one every 3,500 points up to Legend at 65,000. Suri's outfits come from `WEAR` in `tools/mascot.py` (Blender). Owner's rule: a locked level is never previewed. Pages show only its number and points, and `/level-up?n=` can't go past the member's level.
- 18 badges in three groups on their own page, `src/app/badges.tsx`. No badge rewards spending more.
- `PriceGraph` in `src/ui/charts.tsx`: what the member paid each time, today's special, and the normal price as a dashed line. "Usually" is the middle price paid.
- `src/data/branches.ts`: 14 branch names from public pages, not a full or confirmed list. The reader looks for a branch only above the first product. Unknown branches can be typed.
- iPhone is the owner's phone, so the slip steps follow Photos on iPhone, with other wording on Android.

Everything below describes the shop version and is kept for history. Skill choices still apply.

## Animations, 2026-12-23 (skill: animate-expo)
- The skill says tabs should not slide. The owner asked for it, so the page moves only 28 px and fades in 240 ms, over the old page, which stays solid. The disc slides with it.
- One curve for everything (`OUT` in `src/ui/motion.tsx`), so a tap gets an answer at once. `Swap` fades changed content, `Land` settles a finished picture, `Caret` is the arrow on rows that open.
- No entrance animations on lists. The price graph follows the finger directly.
- Reduced motion: fades stay, sliding, turning and scaling stop.
- PASS in headless Chrome at 393x852, normal and reduced motion: all tabs slow and fast with no blank frame, Card, Help, stamps, send, slip reader, slip added, no console errors. PASS: TypeScript, lint, 11 reader tests, iOS and Android bundles.
- NOT RUN: any real phone or simulator, frame rate on a phone.

## Movement on the web, 2026-12-23
- **Cause of "still no animations":** Expo Router's normal stack doesn't animate in a browser, so every page opened over another appeared at once (1 or 2 in-between frames). `src/ui/stack.web.tsx` now uses the router's own JavaScript stack (`expo-router/js-stack`): 320 ms slide from the right, card from the bottom, fades when the phone asks for less motion. Phones keep the native stack in `stack.tsx`.
- Safari's own swipe back is detected (`hasUAVisualTransition`) so the page doesn't slide twice.
- `useFill` (meters, budget bar, monthly bars) and `Rise` (parts of Home) in `motion.tsx` play once and are then removed, because browsers replay CSS entrances when a hidden page comes back.
- `warm.web.ts` loads the other pages while idle, so a first opening isn't blank. Add new pages there, and dark ones to `DARK` in `_layout.tsx`.
- The gesture package is left out of the web app's shared files (`root.web.tsx`). Only `/stamps` loads it and has its own wrapper.
- PASS in headless Chrome: about 22 frames per page change with the processor slowed 4x, no blank frames on five first openings, stamp dragging, joining, 35 addresses without errors or warnings, offline. NOT RUN: Safari, any phone.
- Done 2026-12-23: patch updates for expo, expo-router and expo-linking.

## Web app, accounts and joining, 2026-12-23
Owner's brief: optimise as a PWA, remove all demo and concept wording, a very good 9-step onboarding so we know who the user is, and any email or password gets through while testing.
- **Wording:** the app is just "SmartBuy". The facts that prices, members and competitions are made up now live only in code comments and these notes. The state switcher (`/states`) exists only in development and nothing links to it.
- **Joining (`src/app/join/[step].tsx`):** 1 account, 2 name, 3 mobile, 4 card, 5 age, 6 household, 7 what you buy most, 8 branch, 9 budget, then `/ready`. The red card fills in as steps 2 to 5 are answered. Steps 5 to 9 can be skipped. Every answer changes something: greeting and card, +60 label, suggested budget, order of specials and aisles, branch specials. Answers are kept as you go, and `/details` changes them later.
- **Accounts (`src/data/store.tsx`, `member.ts`):** one entry per email on the phone. No server. Any email and password work, and the password is never kept. A known email opens its account, an unknown one goes to step 2. "Yes, link my card" brings the sample points and slips, "No, I'm new" starts at zero.
- **Web app:** `npm run build:web`, then `npm run pwa` (port 8098, `smartbuy-pwa` in launch.json). `public/` holds the manifest, icons and page shell. `tools/pwa.mjs` writes the service worker from `tools/sw.js`. Import icons from `@/ui/icons`, never from `lucide-react-native` directly, or the whole set comes back (it took the shared file from 1.3 to 3.6 MB).
- **Offline:** installing and working offline need https or localhost. Over plain Wi-Fi an iPhone can add it to the home screen, but offline use and the camera stay off.
- **Still simulated:** Scan slip and Add my latest slip bring up two prepared slips. Send points only changes this phone. Card numbers are random.
- PASS in headless Chrome: joining at 393x852 and 320x640 (one with reduced motion), 35 addresses at both sizes for cut text, targets and leftover demo words, sign in and out, editing, new member, no install errors, offline Home, card and branch. First visit at 200 kB/s with a 4x slower processor: 661 kB, usable in about 4 seconds. PASS: TypeScript, lint, 12 tests, iOS and Android bundles.
- NOT RUN: any phone, Safari, a screen reader.
- **Before any public address:** it uses Woermann Brock's programme name, has a sign-in page and no longer says it is unofficial, so it needs their permission first, and real accounts.

## Official facts applied, 2026-12-23 (owner sent woermannbrock.com/smartbuy, /home, suresavestores.com, woermannfresh.com)
- Home: four round shortcuts for the benefits on their home page (Points, Offers, Win, Alerts).
- New pages: `about`, `alerts`, `stores`, `store` (branch list and picker, replaces the sheet), `branch/[name]`, `promise`. `ui/combo.tsx`, `ui/contact.tsx`.
- Placement: the branch list is a tool, not a directory. Profile has My branch and The stores. The branch decides which specials show, and names the shop on a slip.
- SmartBuy is stated for Woermann supermarkets, Cash & Carry and SureSave (suresavestores.com/loyalty). Fresh and Your Woermann pages don't mention it, so those branches say "Ask about SmartBuy". Sample slips now come from Katutura and Khomasdal.
- Sources disagree: Onambango and Otjinene are Express on the leaflet and SureSave on the SureSave site (used). Ondobe and Okahao are Cash & Carry on the branch page and Express on the leaflet (used). King Jafet Mall is only on the leaflet, without a town, so it is left out. Liquor outlets are left out.
- Woermann Fresh specials end 12 January, not 6 January. The app uses 6 January everywhere because its specials are samples.
- Contact details are real and open the phone, mail or browser. No logos or leaflet artwork are used.
- PASS in headless Chrome at 320x640 and 393x852: 17 pages for cut text, overflow and 44 pt targets; branch search, pick and restore; combos by branch; saved special in Alerts; bonus used first; Home and Alerts in offline, loading, error and new member. PASS: TypeScript, lint, 12 tests, iOS and Android bundles.
- NOT RUN: any phone. Call, mail and maps links were not opened.

## App read (mobile-taste)
Grocery specials and loyalty card for Namibian shoppers, one hand on a trolley. Reference: https://dribbble.com/shots/26312303-Fashion-E-Commerce-Mobile-App
Platforms: iOS and Android first, browser for checking. Posture: one branded look.
Dials: expression 8 (the reference has its own tab bar), motion 5, density 2.

## Direction (unslop)
- Product: shows what is cheaper at your Woermann Brock store and holds the card you scan at the till.
- Character: fresh, plain-spoken, quick.
- World: the fresh produce aisle and the till slip.
- Moments: the food photos, and the red and black card.
- Signature: the torn till-slip edge, on the card and offers only.

## Audit of version 4 (critique-information-density, critique-visual-hierarchy, hicks-law)
| Screen | Problem | Ruling |
| --- | --- | --- |
| Home | 7 sections, 3 sliding banners, about 30 things to tap | 4 sections: store, one banner, aisles, specials |
| Product card | photo, two badges, two buttons, name, size, two prices | photo, name, price, old price |
| Red | used on every badge, plus button, pill and banner at once | banner, main button, active tab only |
| Type | 7 or more sizes, bold everywhere | 4 sizes, 2 weights |
| Card page | card, 4 shortcuts, stamps and offers all open | card first, then 3 plain rows that open their own page |
| Product page | six blocks above the button | photo, name, price, short text, one button |

## Which skill decides what
| Decision | Skill |
| --- | --- |
| Look, spacing, final say on visuals | unslop, then the owner's reference |
| What to remove from a screen | critique-information-density, hicks-law |
| What is seen first | critique-visual-hierarchy |
| Type sizes and weights | critique-typography, mobile-app-ui-design |
| Pages, tabs and sheets | mobile-nav-plan, expo-router |
| Components and states | strict-interface-engineer, mobile-taste, expo-native-ui |
| Movement, gestures, haptics | animate-expo, expo-animation, mobile-native |
| Tokens in code | expo-design-system, mobile-design-system |
| Words | antislop-copywriting, no-ai-slop |
| Contrast, touch size, screen readers | antislop-human, antislop-layoutmobile |
| Speed | vercel-react-native-skills, callstack-react-native-best-practices |
| Final check | audit-ai-design-slop, unslop checklist, react-native-testing |

Where skills disagree: the owner's reference, then unslop, then the rest.
Known conflict: mobile-taste wants a label under every tab. The reference shows only the active one, so the others carry screen reader labels.

## Nav read (mobile-nav-plan)
tabs (5): Home, Search, Card, Saved, Account
- Home: push product/[id], list
- Card: push offers, offer/[id], points, stamps; full-screen till
- Account: push activity, send, help
- sheets: choose store, sort
- deep links: /product/:id, /offer/:id
- Android back: default everywhere

## Tokens
Type: Manrope 400 and 600. Sizes 12, 14, 18, 28.
Space: 4, 8, 12, 16, 24, 32. Page edge 20, sections 32 apart.
Colour: page #ffffff, tile #f4f4f5, text #171717, secondary #525252, red #e10020, black #171717.
Radius: tile 16, sheet 28, buttons fully round as in the reference.


## Test record, 2026-12-22
- PASS, built-in browser: 19 screens in 5 states at 320 and 393 wide (overflow, cut text, touch size, contrast on plain backgrounds, control names).
- PASS, built-in browser: search, aisle filter, store choice, save, add, tick, swipe to remove, points toggle, send flow (3 errors, double tap), free item.
- PASS: TypeScript, lint, expo-doctor 20/20, iOS and Android bundles build.
- NOT RUN: real phone, haptics, native sheet and back swipe, large text, VoiceOver and TalkBack, barcode at a scanner, frame rate.
- Fixed while testing: double tap sent points twice; welcome headline crossed the face on short phones.
- The "sort" sheet in the nav read was dropped: eleven items do not need sorting.

## Home, second pass, 2026-12-22 (owner: "not like the shot, too plain, the photos, card and rewards")
- Work one screen at a time. Home first, then wait for the owner's yes before the next screen.
- Red now also marks the Change button and the date pill, as in the shot. This replaces the earlier "three places only" rule.
- Banner: real aisle photo toned red, person cut-out rising 16 above the edge, moved right on phones narrower than 360.
- Product tiles use `assets/photos/tiles`, with the shadow baked in. Tile colour #f6f6f7.
- Home sections sit 24 apart, not 32.
- PASS in the built-in browser at 320 and 393: five states, no overflow, touch size, banner contrast at least 4.75 behind the words.
- Phone could not open the app on 2026-12-22. The server answers on Wi-Fi for iOS and Android and the Mac firewall is off, so check the phone side first.

## Card and rewards, second pass, 2026-12-22 (Home approved by the owner first)
- Reference: the Stampy shot for features and feel, in SmartBuy colours. Its green theme stays dropped.
- Card: red card as the one bold moment, groceries cut-out rising over its edge (`assets/photos/groceries.webp`, built from our own photos). Points and Stamps are tiles, offers scroll sideways.
- Offers are vouchers with a red tear-off stub. The torn slip edge is now only for the card and the open tickets.
- Stamps: two rows of four, the last space is the gift. Tap a treat, or hold and drag it up. Dropping it 48 or more above where it started picks it.
- Points: seven month bars instead of the twelve circles. December is still on its way and starts selected.
- PASS in the built-in browser at 320 and 393: Card, till, offers, both tickets, points, stamps, Search and Saved in five states (overflow, cut text, touch size). Drag, tap and free ticket.
- PASS: TypeScript, lint, iOS and Android bundles build.
- expo-doctor 20/20 since 2026-12-23: expo 58.1.5, expo-linking 58.0.18 and expo-router 58.1.2 installed, all checks rerun on build `8ddce9e3ced2`. npm audit lists 8 open advisories, mostly inside Expo and the icon packages; its fix would move Expo back to SDK 52, so do not run `npm audit fix --force`.
- NOT RUN: these pages on a real phone, haptics, drag against scrolling on a phone, screen readers, large text, barcode at a scanner.
- Weak photo: boerewors. Needs a better one, with the owner's yes before downloading.

## Product page, second pass, 2026-12-22 (Card and rewards approved by the owner first)
- Built from the shot's product screen: large photo, white pill on it, aisle row, name, price with a red discount tag, one choice row, short text, two buttons.
- critique-visual-hierarchy: photo, then price, then one solid button. critique-information-density: no strip of related products.
- The shot's rating and "10k+ sold" are replaced by the end date and the price per kg, per 100 g or per piece, worked out from the pack size.
- `assets/photos/large` holds sharper photos made from our own originals. The white patch between the tomatoes is gone in every size.
- A list holds 20 of one item. The button says so instead of pretending to add more. A double tap adds once.
- PASS in the built-in browser: 11 products in 5 states at 320 and 393 (overflow, cut text, touch size, missing photos), add, limit of 20, offer, store change, not at this store, save, aisle link, ended special.
- PASS: TypeScript, lint, iOS and Android bundles build.
- NOT RUN: real phone, haptics, photo stretch when pulled down, large text, screen readers.

## Welcome, second pass, 2026-12-22 (product page approved by the owner first)
- From the shot: one calm warm photo, large face, logo above it, large light headline, one solid button, one plain link.
- Same Unsplash photo, closer crop so the green basket is out of view. Only the shop behind the shopper is recoloured. The face is protected and unchanged. The original stays in `photos-original`.
- `Brand onPhoto` is the concept's own slip mark in white.
- The photo settles over 900 ms on first view (animate-expo: rare tier). Words and buttons are there from the start. Off with reduced motion.
- The page scrolls when it does not fit, for large text and very short phones.
- PASS in the built-in browser at 320x568, 360x640, 393x852, 430x932: contrast against the real pixels (lowest 5.3), nothing over the face, button height, both buttons, returning visitors skip it, scrolls at 320x440.
- PASS: TypeScript, lint, iOS and Android bundles build.
- NOT RUN: real phone (logo under the camera cut-out, photo settling), reduced motion, large text, screen readers.

## Opening, card, steps, slips and Suri (23 December 2026)
- Opening (`src/ui/opening.tsx`): first visit only, kept as `smartbuy:intro`. Replay with `/welcome?intro=1`. The S prints, the name slides out, a tap tears the red away.
- Card (`CardBack` in `ticket.tsx`): deep red to near black, after the official key fob's colouring. No artwork copied. Shows name and card number, never the phone number. No barcode until a number exists.
- Joining: the route has no animation. `join/[step].tsx` moves the question; the card, bar and button stand still.
- Slips (`slip-reading.tsx`): sums are plain arithmetic (`budget.ts`). The camera still doesn't read real slips. Pasted text does go through the reader, which now finds the time.
- Nearby (`nearby`, `alsoAt` in `branches.ts`): same town, plus two groups of towns (coast, Ondangwa to Oshakati). No distances.
- Suri (`suri.tsx`): one move per level, played on arrival and on tap. The picture is flat, so the whole figure moves. Off with reduced motion.
- Photo (`pick-photo.web.ts`): a 320 px copy kept on the phone. Phones hide the button until `expo-image-picker` is approved.
- PASS in headless Chrome on the Mac: 14 unit tests, all page scripts, reduced motion at 360x740, offline, iOS and Android bundles build. NOT RUN: any real phone, Safari, screen readers.

## Calendar (23 December 2026)
- Every date comes from `src/data/calendar.ts`. Don't write a month or day into a page.
- Points rules are in `src/data/points.ts`: arrive on the 15th, bonus ends on its own date, earned points end on 31 May. `settle` can run any number of times. Tests: `tools/calendar.test.mjs`.
- Built-in history is dated from the day the card was linked (`linked`). Accounts from before keep 22 December 2026.
- Specials and offers: until 6 January 2027, then a new two-week round with the same 11 products. Competitions: one per calendar month, one closing on the 15th.
- PASS in headless Chrome with the clock set to 23 December, 1 January, 15 January and 3 March. NOT RUN: a real phone, waking an app left open overnight.

## Points arriving (23 December 2026)
- `src/app/arrived.tsx`, decided with `animate-expo` (rare tier, delight). Home opens it once when a month's points become usable, then the level-up if there is one. `told` in the store is the day up to which arrivals were shown.
- Twelve coins, one shared value, all on the UI thread. `src/ui/roll.tsx` counts money up with moving strips, no render per frame. Reduced motion: no coins, the final amount at once.
- It respects the hidden balance. Points has "Watch your last points arrive". In development, /states can skip to the next arrival.
- NOT RUN: a real phone, haptics, a screen reader.

## Shopping list, slip photos and ten steps (23 December 2026)
**Shopping list.** `src/app/list.tsx`, `src/data/list.ts`. Hearts and the list are one thing: saving a special puts it on the list. Items sort in walking order, tick off in the shop and add up. Finishing can be undone.

**Slip photos.** `src/data/slip-photo.web.ts` (reader), `src/data/slip-image.ts` (finds the paper, evens the light, straightens, wipes the table), `src/data/read-slip.ts` (words to products). Tesseract runs on the phone; the photo is never sent or kept. Reader files are 14.8 MB on the server and a phone fetches about half, once. A slip goes straight to "Add to my spending" only when the branch is known and the products add up to its total. Otherwise the member checks it first. Web app only: in Expo Go the member pastes text.

**Ten steps** (replaces nine). `src/app/join/[step].tsx`. Every answer changes something:
1. Account. 2. Name, mobile, photo: the card. 3. Card: linked or new.
4. Age and birthday month: +60 card, and the greeting on Home in that month.
5. Who you shop for and who is at home: budget, and ideas on the shopping list.
6. What SmartBuy should help with: its own row on Home.
7. What you buy most: those specials first.
8. What you don't eat: left out of the picks on Home, last in Specials, a note on the product. A preference, not an allergy check, and the page says so.
9. Branch. 10. How often you shop and your budget: the amount per shop.
Steps 4 to 10 can be skipped, and all can be changed in Your details. Old accounts and half-finished sign-ups carry over.

- PASS in headless Chrome: 10 of 10 made-up slip photos read with the right products count and total (clean, tilted, shadow, faded, sideways, white table, far away, leaning, low resolution, upside down), 1 of 1 photo without a slip refused. Also cancel, no connection, joining at 393, 360 and 320 wide, 43 addresses, 28 unit tests, iOS and Android bundles.
- NOT RUN: real till slips, Safari, any phone.

## Budget warning (23 December 2026)
`src/data/budget.ts` (`pace`, `warning`), tests in `tools/budget.test.mjs`. One calculation, shown on Home, first in Alerts, in the budget card on Spending, and on a slip that takes the month past 80%.
- Three states: may go over around a date, 80% used, over. Nothing shows while the month goes well.
- The date is what was spent so far, spread evenly over the days so far. It is left out in the first week, when there has been one shopping day, and for members who shop once on payday, because it would be a guess.
- The privacy eye on Home hides the amounts here too. Nothing is sent to the phone as a notification.
- PASS in headless Chrome at 393x852 and 320x640 with four budgets. NOT RUN: Safari, any phone.

## Offers by branch, used once (23 December 2026)
`src/data/offers.ts`, `src/ui/offer-list.tsx`, tests in `tools/offers.test.mjs` (every branch with every offer).
- Order: works at the member's branch, check before you go, used. An offer the branch doesn't have names the nearest branch that has it and takes the card. "Nearest" means the same town first: there are no distances in the data.
- At Woermann Fresh and Your Woermann the app says to ask first, because the official sites only confirm SmartBuy at supermarkets and Cash & Carry.
- The app isn't linked to the tills, so the member taps "I've used it" after the cashier scans. It can be taken back only until they leave the page. A till has to refuse a second use: the app alone can't enforce it.
- A free item takes seven stamps off its own card. Offers can be used again when a new round starts (every two weeks).
- Alerts only names an offer that works at the member's branch and isn't used.
- On screens under 740 high the picture shrinks so the whole barcode shows without scrolling.
- PASS in headless Chrome at 393x852, 375x667 and 320x640. NOT RUN: Safari, any phone, a real scanner.

## Pull-down Home, dark tabs, faster slips (23 December 2026)
- Home opens on the greeting. Pulling down uncovers the red points card, then Points, Offers, Win and Alerts come in one after another (70 ms apart). Built in `src/ui/pull-page.tsx` as ordinary scrolling that starts past the panel, so a wheel, a flick and a tap on the hint also work.
- Once someone scrolls or pulls, a red bar with their points and "Use card" stays at the top. It follows the hidden-amount setting. Tapping the amount brings the card back.
- Home holds at most one personal line, two deals, one offer that works at the member's branch, and one competition. Recent activity is in Card > Activity only.
- Specials, Card and Rewards use the same dark background as Home and Spending.
- Slips: the reader starts when the Scan page opens and is kept for the next slip. After a photo is read, the result shows at once; the 2.6 second light sweep is gone there and is 0.7 seconds for "Add my latest slip". Attempts are ordered so sideways and upside-down slips are found sooner.
- Checked in headless Chrome only. The pull has not been felt on an iPhone; Safari's own bounce at the top is the thing to look at first.

## Before, during and after a shop (23 December 2026)
Rules in `src/data/price-check.ts`, `plan.ts`, `smart.ts`, `compare.ts` and `list.ts` (`pasted`), each with a test file in `tools/`.
- Before: Home shows one line at most. After budget warnings and the birthday treat comes "Save N$x on your next shop", which opens `/next`. `/paste` reads a WhatsApp message and always shows how it was read before adding. `/braai` plans by number of people. A list can be sent as a link; only product names are in it.
- During: `/shop` shows one aisle at a time with large ticks. `/compare` works for any two packs. A branch can be used for one day. `/till` is white and keeps the screen awake where the browser allows it.
- After: a slip is checked against the special prices of its day and branch. `/report` writes the email, and the member sends it. Slips can be kept for a return. `/review` and `/year` look back. Amounts on `/year` start covered and are never shared.
- `/ask` uses rules, no AI model. It answers about slips, prices, budget, list and points, shows where the answer came from, and says so when it can't answer. Nothing leaves the phone.
- Stamp cards moved from Rewards to Offers. Rewards is Suri, the month medal and badges. A medal is never taken back.
- `/settings`: alerts by kind, larger text, less data, payday, a copy of the data (web only, holds the card number), delete account. `/lost` calls or writes the email.
- Page tests: build, serve on 8098, then `npm run test:pages` (add names to run only some). Needs Google Chrome.
- Checked in headless Chrome at 393x852 and 320x640. NOT RUN: Safari, any phone, real till slips, a real scanner.

## Phone features (23 December 2026)
Five Expo packages, approved by the owner: expo-brightness, expo-keep-awake, expo-secure-store, expo-image-picker, expo-notifications.
- `src/ui/bright.ts`: till and offer pages turn the screen up and keep it on. Shop mode only keeps it on. Both go back when the page closes or the app is put away.
- `src/data/vault.ts`: name, card number, birthday, mobile, email and a half-finished sign-up go into Keychain or Keystore. Slips, lists and the photo stay in ordinary app storage, and the name of each account's entry there still holds the email address. Older accounts move over at the next save.
- `src/data/reminders.ts` and `src/ui/remind.ts`: planned by the phone itself, at most one a day at 09:00, never with an amount. Off until the member turns on "Remind me on this phone" in Settings. New specials or offers from Woermann Brock still need a server.
- The web app keeps its own versions (`*.web.ts`) and works as before.
- NOT RUN: any phone. There is no Xcode on this Mac.

## One dark look, the big S and first steps (24 December 2026)
Owner: make it easier to use without a server, make the front end look good, let the big S be the S of SmartBuy, and line it up with the opening. They were away while this was built, so the choices below are mine.

**Direction (unslop):**
1. Product: helps shoppers in Namibia spend less, before, during and after a shop.
2. Character: quick, warm, plain about money.
3. World: the till, with its slips, barcodes and stamps.
4. Moments: the S printing like a slip, Suri's ring, the card.
5. Signature: the torn edge of a till slip.

**Look**
- Every page is night `#141416`. Coal is what sits on it. White is only for paper: the till page, slips, tickets, the barcode, product photos.
- Blush marks what is chosen or earned. A red pill changes the view. The white disc is the page you are on.
- One text field (`src/ui/field.tsx`), one `Chip`, one `Treat`, one `Tick`, one `Title`. Empty pages use the app's own drawings.
- What isn't reached yet is always the quiet colour. Suri's ring had it the other way round, so a new member's ring looked finished.

**Logo:** the slip S is the first letter of SmartBuy. `Brand` is the whole name and `Mark` the S alone (`src/ui/logo.tsx`, outlines in `logo-art.ts`). The files and the script that draws them are in the logo folder in ANTI AI SLOP. The earlier version, with the S beside the full name, is kept there in `Earlier, S beside SmartBuy`. No trademark search has been done.

**Opening:** the S prints, moves over and becomes the first letter, and the other letters come out from behind it. A tap tears the red away, and the name stops exactly where the welcome page has it. The welcome page is now `/` itself.

**Easier to use**
- New members get three first steps on Home: branch, list, first slip. A step is ticked by the thing itself being there, and opens again when it is taken away. The card can be put away for good.
- Alerts are grouped: do first, for you, at the shops. A red dot shows only for the member's own things, and goes once they have looked.
- Hiding amounts covers Home, Card, Profile, Points, the till, the savings goal and alerts. Spending always shows them, and Help says so. Ask, Slips and Send points show the amounts they are about.
- A saved slip can be edited. Signing out takes two taps. A branch shows its specials and the member's visits. The shopping list is always on Home.
- Back from Home leaves the app. Before, the ten joining pages were still behind it and Back seemed to do nothing.
- Ask answers what one thing costs: "How much is bread?" gives the last price paid and today's special. "How much was my last shop?" gives the latest slip. A question with a month in it is still about what was spent. Tests: `tools/smart.test.mjs`.
- Larger text and narrow phones: `useTight` (`src/ui/look.ts`) says when words have little room. Pages then leave out a small picture or stack two things, so no word is split over two lines.

**When something goes wrong**
- `src/data/fit.ts` repairs a damaged account part by part, so one bad piece can't stop the app or take the rest with it.
- A page that breaks shows a message and a way back (`src/ui/oops.tsx`).
- Two windows with the same account keep each other up to date. A full phone is reported on Home, and saving is tried again when the member comes back.
- An app left open over midnight moves on when the member comes back. The compiler lets a page remember the dates it worked out, so `src/ui/each-day.tsx` starts every page afresh on a new day. The greeting follows the hour.

**Speed**
- The React Compiler is on. Six ordinary taps took about a quarter less script time (694 to 555 ms, and 751 to 509 ms in a second round) in headless Chrome with the processor slowed six times.
- It adds 18 KB to the first visit: 4.3 instead of 4.2 seconds at 1.6 Mbit/s with the processor slowed four times. Later visits open from the phone.
- Leaving unused code out of the web build was tried and dropped: 15 KB, through an option Expo calls unstable.

**Checked, 24 December 2026**
- PASS: types, lint, 68 rule tests, expo-doctor 20 of 20, iPhone and Android bundles.
- PASS: 53 of 53 page tests on the final build, in headless Chrome at 393x852 and 320x640. New ones: every page with normal and larger text, for cut-off or split words, anything sticking out of its card, small targets, unnamed controls and leftover wording (`walk`), contrast measured against the real pixels (`contrast`), first steps, alerts and repair (`first`), an app left open over midnight (`midnight`).
- NOT RUN: any phone, Safari, screen readers, real till slips, a real scanner.

**Known limits**
- `expo-splash-screen` isn't installed, so an installed phone app would show white before the red opening. It needs the owner's OK to download. Plain red `#e10020` is the one to use.
- Eleven made-up products carry the whole app. Real prices need Woermann Brock.

## Seven-point check, 25 December 2026
Skills: seven-point-ui-check for the findings, unslop for the values. Owner said yes to fixing Home and Spending. Result approved by the owner the same day, from pictures. Direction unchanged from 24 December.
- **Home:** both deals have one shape: name, size and old price on the left, saving and price on the right. The first is blush, the rest are coal. The "See" button is gone because the whole row opens. "12 days left" is still on Specials and the product page.
- **Spending:** red is the budget only, plus the chosen month in the chart. "What you buy most" is its own coal block. The corner glow is off here. It is still on Profile, Ask and the slip pages.
- **Month chart:** starts at zero. Before, a month with nothing spent still had a bar.
- **Points:** "Earned, use by 31 May" leaves out points still on their way, so the three lines add up to the amount to spend.
- PASS: types, lint, 78 rule tests, 44 page tests in headless Chrome at 393x852 and 320x640. NOT RUN: the motion, web app, photo, slip-reading and ten-step page tests, any phone, Safari.

## Money, search and the end of a shop (25 December 2026)
Skills: heuristic-evaluation and property-based-testing for the money, search-ux for the search, peak-end-rule and interfaces-that-feel for the end of a shop. Direction unchanged.

**Money**
- A month that is still going is held against the same days of the month before (`versus` in `src/data/slips.ts`). Spending and Ask use the same sum, so they can't disagree. With nothing in the month before, nothing is compared.
- Reading a slip: a voucher, or a discount after the subtotal, comes off every product by its share, to the cent. Nothing goes below zero. Letters read in place of digits are only put right when the printed total proves it. A product that was taken off again at the till is taken off here too.

**Search**
- One matcher for specials, branches, slips and Ask (`src/data/find.ts`, and `search.ts` for what each page looks through). It takes words in any order, run together, in Afrikaans or German, or with a letter wrong. What a misspelt word was taken for is always shown.
- Afrikaans and German write a kind of thing as one word. What it ends in decides (`ENDING`): witbrood comes near bread, but prys is a price and not a kind of rice.
- With nothing on special, the page says so and offers to put the thing on the list. No picture there: the keyboard is open, and the words have to stay in sight.
- Ask says when something is on no slip. It never answers with N$0.00 for a word it doesn't know. Help and Ask share one text (`src/data/help.ts`).

**The end of a shop**
- After the last aisle comes "Still to get", with what was not ticked. Then the end: what the specials take off, about what the till will say, what is left of the budget after it, and what stays on the list. Nothing leaves the list before Done, and Undo is on the list until a slip is added or the next list starts.
- It only names things the member put on the list. No hints to buy more at the till.
- "Slip added" leads with what the slip saved and what is left this month. The mission comes after that.

**One entrance** (`Land` in `src/ui/motion.tsx`)
- What settles into place on a "done" page now uses a CSS animation. With `entering` and starting values, Reanimated 4.7.1 pins the thing it moved after about 1.6 seconds in a browser, and the rest of the page jumps up behind it. On the page after joining, the new member's card was gone after two seconds.

## Over the budget (25 December 2026)
Asked for by the owner: the amount is white, and it turns red when a slip takes the month over the budget. Never call it a budget tracker in the app.
- **One answer:** `over` from the store says whether this month is over its budget (`isOver` in `src/data/budget.ts`). Home, Spending, Slips, Profile and Alerts all follow it, so they turn red and white together. The list, the end of a shop, the next shop and a slip being read look one step ahead, at what this shop would do to the budget, and use the same red.
- **The red:** `Red` in `src/ui/kit.tsx`. Large amounts take `#e10020`. Smaller words take rose, because that red is only 3.1 to 1 on a coal card and small text needs 4.5. On a red card the amount moves to a white plate (`Plate` in `src/ui/over.tsx`). "Over" is always written beside it, since not everyone sees the colour.
- **The alert:** opens once, about a second after the slip that crosses the budget. It says how much over, which month and how many days are left, and leads to where it went or to the budget. It stays away for older months, for more slips while already over, and when budget alerts are off.
- **The budget** can be typed, from N$50 to N$100,000. Long amounts take a smaller size or the place of the picture beside them.
- Months that have passed stay white. The app keeps only the budget of now, so it can't say what it was then.

**Checked, 25 December 2026** (both sections above, on the version that has everything together)
- PASS: types, lint, 114 rule tests, Expo's own check (20 of 20), web build, iPhone and Android bundles.
- PASS: 66 of 66 page tests without a server, and the installed web app test on 8098. Headless Chrome on the Mac at 393x852 and 320x640, with normal and reduced motion, and every page with larger text.
- Found by those tests and fixed: product names on the list split in two on a small phone with larger text. The row now leaves the picture out there (`useTight`).
- Search, with 50 new words written after it was finished: 36 found, 5 shown as near, 9 missed. Seven of the 9 were Afrikaans words written as one, which it now knows.
- The owner confirmed on 25 December that this version opens on their phone. Nothing else on it has been confirmed yet.
- NOT RUN: the rest on any phone, Safari, a screen reader, real till slips, a real scanner. The vibration and the spoken alert have not been felt or heard. Afrikaans and German words have not been read by someone who speaks them.

## Specials first (25 December 2026)
Approved by the owner before it was built. `critique-visual-hierarchy`: what is seen first is what the page is for. `critique-affordance`: what can be tapped looks like it. `unslop` in polish mode: colours, type, cards and controls stay as they were.
- **Order:** title, branch line, tabs, search, aisles, single specials, combos, nearby. It is the same after a search or in an aisle.
- **Branch line:** pin, branch, days left, arrow. A tap opens the branch page. A branch that is only for today says so and offers "Go back". A long name takes a line of its own, and no phrase is broken in two.
- **The tabs never move.** Offers has the same line, because offers follow the branch and end on the same day. Win says how many competitions are open, because the branch doesn't matter there.
- **The number of specials** shows after a search or in an aisle, or when the branch has none. Nobody asks for it when the page opens.
- **"See all"** beside Combos only shows when there are more than the one on the page.
- **Short phones** (under 700 high) get 12 between the parts instead of 16, so the answer to a search stays above the keyboard.

| Screen | First prices ended at, before | Now | The navigation starts at |
| --- | --- | --- | --- |
| 393x852 | 956 | 565 | 772 |
| 320x640 | 966 | 533 | 570 |
| 390x664, a phone's own browser | 954 | 547 | 584 |

**Checked, 25 December 2026**
- PASS: types, lint, 114 rule tests, Expo's own check (20 of 20), web build, iPhone and Android bundles.
- PASS: 68 of 68 page tests without a server and the installed web app test on 8098 (not run for this version alone; 1 of 1 with the spacing round on top). Headless Chrome on the Mac at 393x852 and 320x640, with normal and reduced motion. The page has its own test now, `tools/pages/specials.mjs`: every tab, a search, an aisle, combos, a branch for one day, no branch, the longest names, larger text and the last day.
- Looked at by eye: the same, plus offline, loading and a failed load.
- NOT RUN: any phone, Safari, a screen reader.

## Spacing round (25 December 2026)
Asked for by the owner: go through the whole app for spacing and padding. `unslop` in polish mode: colours, type, pictures and page order stay as they were.

| Where | Distance |
| --- | --- |
| Inside a card, left and right | 16 |
| Between blocks on a page | 16 |
| Between things that belong together: tiles, stacked buttons, rows of one kind | 8 |
| Above a heading, and between it and what it names | 24 and 8 |
| Words that stand on the page itself | start at 20 |

- **What was wrong:** cards held their words 12 from the side on some pages and 16 on others, headings floated halfway between two groups, and the same kind of card sat 8, 12, 16 or 24 apart.
- **Exceptions:** Specials on phones under 700 high uses 12 between parts. The budget sheet runs edge to edge, so its words start at 16. The barcode keeps its own quiet edge.
- **It is checked now:** `tools/pages/spacing.mjs` measures these distances on every page, at 393x852 and 320x640. It failed on the version before (0 of 8) and passes on this one.

**Checked, 25 December 2026**
- PASS: types, lint, 114 rule tests, Expo's own check (20 of 20), web build, iPhone and Android bundles.
- PASS: 76 of 76 (75 in the full run; one slip-reading test failed under load and then passed 3 of 3 alone) page tests without a server, headless Chrome on the Mac, and the installed web app test on 8098 (1 of 1).
- Looked at by eye: every page at 393x852, nearly all of them at 320x640, larger text, a new member, loading and a failed load.
- NOT RUN: any phone, Safari, a screen reader.
