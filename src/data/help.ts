// What the help page says, and Ask says the same. The answers follow woermannbrock.com/smartbuy, their shelf price policy and suresavestores.com/loyalty, read on 23 December 2026.
/** The last two are for Ask: the questions this answers, and the page that goes with it. */
export type QA = [id: string, ask: string, answer: string, when: RegExp, go?: '/send' | '/lost' | '/scan' | '/store'];
export const HELP: [string, QA[]][] = [
  ['Points', [
    ['worth', 'What is a point worth?', 'One point is one Namibian cent, so 1,095 points is N$10.95.', /\b(a|one|1) point\b.*\bworth\b|\bworth of (a|one) point\b/],
    ['earn', 'How do I earn points?', 'Scan your card when you pay for qualifying products. Points can take up to 24 hours to show, and they can’t be added afterwards.', /^(?!.*\b(how many|without|did)\b).*\b(earn|get|collect|more)\b.*\bpoints?\b/],
    ['when', 'When can I use my points?', 'Points you earn can be used from the 15th of each month. Bonus points and points you buy can generally be used straight away.', /\b(when|how)\b.*\b(use|spend|redeem)\b.*\bpoints?\b/],
    ['expire', 'When do points expire?', 'Points you earn expire every 31 May. Bonus points may have their own date. Points you buy don’t expire.', /^(?!.*\bbonus\b).*(\bexpir|\bpoints?\b.*\brun out\b)/],
    ['buy', 'Can I buy points or save my change?', 'Yes, at any Woermann Brock till. Ask the cashier to add them to your profile.', /\bbuy (more )?points?\b|\bsave (my|the) change\b/],
    ['send', 'What does it cost to send points?', 'The launch price is one cent for every N$10 you send. A finished transfer can’t be undone, so check the number first.', /\b(send|transfer|give|share)\b.*\bpoints?\b/, '/send'],
    ['cash', 'Can I swap points for cash?', 'No. Points only work as a discount on qualifying products at participating stores.', /\bpoints?\b.*\bcash\b/],
    ['where', 'Where does SmartBuy work?', 'At Woermann Brock supermarkets, Cash & Carry and SureSave. Ask first at other branches.', /\bwhere\b.*\b(smartbuy|points?|card)\b.*\bwork|\bwhere\b.*\buse\b.*\b(points?|card)\b/, '/store'],
    ['refund', 'What if I return something?', 'Woermann Brock can take back the points you earned on refunded or cancelled purchases.', /\brefund|\breturn (something|it|this|a|my)\b/],
  ]],
  ['Your card', [
    ['lost', 'My card is lost', 'Tell your nearest Woermann Brock branch or SmartBuy Support as soon as you can. Someone who has your card may be able to use your points.', /\bcard\b.*\b(lost|stolen|gone|missing)\b|\b(lost|lose|stole)\b.*\bcard\b/, '/lost'],
    ['scan', 'My card won’t scan', 'A participating store can give you a new one.', /\bcard\b.*\b(won't|doesn't|does not|isn't|not) (scan|work|read)|\bcard is (broken|damaged)\b/],
    ['without', 'Can I earn points without my card?', 'You need to show your card or your registered profile when you pay.', /\b(without|forgot|forgotten)\b.*\bcard\b/],
    ['offline', 'What if the till is offline?', 'You can still pay. Your points are added once the system is back.', /\b(till|system)\b.*\b(offline|down)\b/],
    ['sixty', 'What is the +60 card?', 'It’s for members aged 60 and older, and gives extra points on every purchase.', /\+ ?60\b|\b60 card\b|\bpension/],
  ]],
  ['Membership', [
    ['join', 'How do I join?', 'Create an account in this app, or ask at any branch with your full name and mobile number. You don’t need an ID, and membership is free. You can have one membership for each mobile number.', /\bjoin\b|\bmembership\b|\bsign up\b/],
    ['active', 'How soon does my card work?', 'Most cards work straight away. Some are checked first by the SmartBuy Support Office, open Monday to Friday from 08:00 to 17:00.', /\b(how soon|when)\b.*\bcard\b.*\b(work|active)\b/],
    ['balance', 'Where can I check my points?', 'Here in the app, on the SmartBuy member portal, or ask a cashier at a participating store.', /\bwhere\b.*\b(check|see)\b.*\bpoints?\b/],
  ]],
  ['This app', [
    ['slip', 'How do I add a till slip?', 'Tap the plus on Home and take a photo of the slip. The words are read on your phone. You can also paste the text of a slip.', /\b(add|scan|upload|read)\b.*\b(slips?|receipts?)\b/, '/scan'],
    ['spent', 'Where do the amounts on Spending come from?', 'Only from the till slips you add. A shop without a slip isn’t counted.', /\bwhere\b.*\bamounts?\b.*\bfrom\b/],
    ['soon', 'How does it know what I need?', 'It looks at how often you buy something. After you’ve bought it three times, it works out when you may run out.', /\bhow\b.*\bknow what i\b/],
    ['hide', 'Can I hide my amounts?', 'Yes. Pull down on Home and tap the eye. Your points and budget stay covered until you tap it again. The Spending page always shows amounts.', /\bhide\b.*\b(amounts?|balance|points|budget)\b/],
    ['kept', 'Where is my information kept?', 'Only on this phone. If you lose the phone or clear the app, it’s gone. You can delete everything in Settings.', /\b(information|data|details|slips)\b.*\b(kept|stored|saved)\b|\bprivacy\b/],
  ]],
];
