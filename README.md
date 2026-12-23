# SmartBuy, an independent app idea

> **This is not an official app.** It is an independent project. Woermann Brock has not made, approved or sponsored it. SmartBuy, Woermann Brock and the other store names belong to their owners.
>
> **Don't use it with a real SmartBuy card.** It isn't connected to any till, membership or points system.

An idea for how a Namibian supermarket loyalty app could help people spend less. You can't buy groceries in it.

- **Before a shop:** a shopping list, specials on things you often buy, a braai planner and a weekly budget from payday.
- **In the shop:** a card screen, a list by aisle with large ticks, and a way to compare two packs.
- **After a shop:** reads a photo of a till slip (web version), checks it against the special prices, and shows where the money went.

## What is real and what isn't

- The member, points, till slips, products, prices, offers and competitions are examples.
- Any email and password open the app. There is no server and no real sign-in.
- Everything you enter stays on your device. Slip photos are read on the device too.
- Branch names, contact details and programme rules were taken from the stores' public websites in December 2026 and may be out of date. Check with the store.
- The call and email buttons reach Woermann Brock's real customer care. Please don't use them for testing.

## Run it

You need Node.js.

```bash
npm install
```

On a phone, with Expo Go:

```bash
npm start
```

In a browser:

```bash
npm run build:web
```

```bash
npm run pwa
```

## Check it

```bash
npm test
```

`npm run test:pages` uses the built web app in Google Chrome. It needs the app served at `http://127.0.0.1:8098`, or another address set in `BASE`.

It has been checked in desktop Chrome at phone sizes. It has not been fully tested on phones, in Safari, or with real till slips.

## Credits

- Built with [Expo](https://expo.dev) and React Native.
- Slip reading by [Tesseract.js](https://github.com/naptha/tesseract.js). Its licences are in `public/ocr`.
- Product photos from [Unsplash](https://unsplash.com/license).

There is no licence for reusing this project's own code or artwork.
