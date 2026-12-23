# Features SmartBuy still needs

**Newer list, 23 December 2026:** `~/Documents/ANTI AI SLOP/03 Websites and Mobile Apps/08 Project References/SmartBuy redesign concept/SMARTBUY FEATURE LIST.md`. This page keeps the earlier notes and the legal sources.

Written 22 December 2026, after reading every screen in the app. This is a list to choose from. Nothing in it has been started unless it says so.

**Size:** small is one screen or less, medium is a few screens or one connected part, large is a project of its own.
**Who:** "us" means we can build it now. "WB" means it needs Woermann Brock's systems, information or permission.

## Works now
These do the real thing on the phone or in the browser.

- Moving through the app: five tabs, profile, help
- Searching specials, filtering by aisle, saving specials
- Reading a slip from pasted text, correcting it, adding it once, removing it (tested with made-up slips only)
- Spending totals, budget, aisle split, what you buy most, and next month's estimate, all worked out from the slips in the app
- Scanning a QR code that opens a competition or a special in the app (the code reader is real, but no such codes exist in stores, and it hasn't been confirmed on a phone)
- Hiding the points amount, and remembering your choices on that phone

## Looks finished, but runs on sample data
- **The member:** everyone is "Selma". There is no joining, signing in or linking a card.
- **The card:** the barcode holds a sample number. No till would accept it.
- **Points, activity and sending points:** made-up amounts. Sending moves nothing and only knows two sample numbers.
- **Specials:** 11 sample products with made-up prices.
- **Offers:** three sample vouchers. They say "use once", but nothing marks one as used.
- **Competitions:** two samples, with entries counted from sample card scans.
- **Stamp cards, missions, badges and levels:** our own ideas, labelled that way in the app.
- **Old spending months and "How you compare":** sample slips and sample figures.
- **Today's date:** fixed at 22 December 2026, so "days left" doesn't count down. The spending chart stops at December.
- **Offline, loading and error pages:** designed and shown from Prototype states. The app doesn't notice a lost connection by itself.

## Added on 22 December, after your feedback
- 20 levels that stay locked until earned, and 18 badges
- A price graph on the product page
- The exact branch on each slip (14 public branch names so far, others can be typed)
- Slip steps written for iPhone
- Smooth animations: tabs, switches, charts, buttons and finished moments (not tried on a phone yet)

## Added on 23 December, from Woermann Brock's own websites
- Home shortcuts for the four things SmartBuy promises: points, offers, competitions and alerts
- Combo and "buy 2" deals in Specials (sample deals)
- Bonus points with their own end date, used first when you send points
- An Alerts page inside the app, starting with your saved specials (nothing is sent to the phone)
- How SmartBuy works, with the steps to join in store
- The stores: four kinds of shop, 72 branches with addresses and some phone numbers, the shelf price promise and real contact details
- Competition entries now come from card scans, not slips. Each competition shows who can enter and the draw date

- Accounts on the phone, sign in and out, a 9-step setup, and a page to change the answers. There is no server yet, so any password works
- An installable web app that opens without a connection
- Real offline notices on the web, and days left counted from today's date

## In progress
- Reading slips with the camera: approved, waiting for photos of real slips and a test version installed on your iPhone

## Missing: needed for a convincing pitch
| Feature | Why it matters | Size | Who |
| --- | --- | --- | --- |
| **Join or link my card**, as a working demo with no real account | Every customer starts here, and the app skips it | Medium | Us |
| **Competition results**: who won, and the full rules | A prize draw without them won't look serious | Small | Us, WB for the real rules |
| **Used and expired offers** | Shows how a voucher is stopped from being used twice | Small | Us |
| **A date that moves** | Countdowns and the spending chart will look wrong after December | Small | Us |
| **What Woermann Brock's team would see**: a sample page for adding a special or competition and seeing how it did | The people you pitch to will ask how they run it | Medium | Us |
| **A version installed on your iPhone** | You can pitch without the Mac or the same Wi-Fi | Medium | Us, plus an Apple account or Xcode |

## Missing: needed before real customers can use it
| Feature | Why it matters | Size | Who |
| --- | --- | --- | --- |
| **Permission from Woermann Brock** | The name and programme are theirs | Small to ask | WB |
| **A link to the tills and points system** | Real cards, points, offers and entries all depend on it | Large | WB |
| **Accounts and safe sign-in**, with a code sent to the phone, a new-phone path and sign-out | Points are worth money | Large | Us and WB |
| **A server** | Keeps members, slips and entries safe. Today a lost phone means lost slips | Large | Us, agreed with WB |
| **Safe sending of points**: confirm it's you, limits, checks done on the server | A transfer can't be reversed | Medium | Us and WB |
| **Real specials, prices and photos** that update by themselves | Wrong prices cause arguments at the till | Large | WB |
| **A real branch list** with town, address and hours | The app has 72 from public pages, which don't always agree. Opening hours are missing, and Woermann Brock hasn't confirmed the list | Medium | WB |
| **Staff tools** for specials, offers, competitions and alerts | Someone has to keep it current without us | Large | Us and WB |
| **Real alerts** on the phone, with permission and an off switch | The demo version sends nothing | Medium | Us and WB |
| **Privacy page and choices**: what is kept, why, download it, delete the account | Shopping history is personal. Apple requires account deletion inside the app if people can create accounts [2] | Medium | Us, WB and a lawyer |
| **Legal check on competitions** | Namibia's Lotteries Act covers prize draws [3]. Apple also wants the rules in the app, and the contest run by the company that owns the app [2] | Small to build | WB and a lawyer |
| **Lost card and missing points**: block a card, report a problem, contact support | Help only explains these. There's nothing to tap | Medium | Us and WB |
| **The +60 card** | It's a real card type, but only appears as a help answer | Small | WB for the rules |
| **Real offline use** | The card must open in a store with no signal, and the app must say how old the points are | Medium | Us |
| **Security review** | Slips and budget are kept on the phone without extra protection | Medium | Us, then someone independent |
| **Checks on real phones and tills**: barcode at a till, screen readers, large text, older Android phones | None of these has been done | Medium | Us and WB |
| **Crash reports and a small trial** in one or two branches | Finds problems before everyone has them | Medium | Us and WB |
| **Store release** | Needs store accounts, a privacy page, screenshots and a plan for the SmartBuy app that already exists. It should go out under Woermann Brock's own account | Medium | WB |

## Good later
| Feature | Why it matters | Size | Who |
| --- | --- | --- | --- |
| **Digital slips sent straight from the till** | No scanning, and no reading mistakes | Large | WB |
| **More languages**, such as Afrikaans and Oshiwambo | More members can use it comfortably | Medium | Us, with a translator |
| **Card in Apple Wallet and Google Wallet** | Faster at the till | Medium | Us and WB |
| **Price drop alerts** for things you buy often | Uses the slips to save people money | Medium | Us and WB |
| **Same product, different names**: joins "brown bread 700g" and "Albany brown" | Makes "what you buy most" correct for real slips | Medium | Us |
| **Household sharing** for one budget | Many homes share the shopping | Large | Us and WB |

## The first five I'd do
1. **Join or link my card.** It's the largest gap a visitor would notice, and we can build the demo now.
2. **Real slip reading on your iPhone.** It's the feature most worth showing, and it's already approved. It needs your slip photos first.
3. **Competition results and used offers.** Small work that makes the parts people care about believable.
4. **A date that moves.** Countdowns and the spending chart look wrong after December.
5. **The sample staff page.** It answers Woermann Brock's first practical question: how do we run this?

After those, talk to Woermann Brock before building more. The till and points link decides how accounts, offers and the server must work.

## Where the outside facts come from
1. [Woermann Brock's SmartBuy page](https://woermannbrock.com/home/smartbuy-key-fob)
2. [Apple's App Review Guidelines](https://developer.apple.com/app-store/review/guidelines/), sections 5.1.1 and 5.3
3. [Lotteries Act 13 of 2017](https://namiblii.org/akn/na/act/2017/13/eng@2017-12-29)

Not settled: a levy and processing fee on prize draws is listed on the [ministry's lotteries page](https://www.meft.gov.na/services/lotteries/241/), but I couldn't confirm whether or how it applies. Namibia's data protection law was [reported on 2 December 2026](https://thebrief.com.na/2026/12/namibias-data-protection-bill-to-advance-in-parliament-in-february-2027/) as still before parliament. A lawyer should check both.
