const seed=async(o)=>{await go('/');await ev(`localStorage.setItem('smartbuy:who','"t@t"');localStorage.setItem('smartbuy:member:t@t',${JSON.stringify(JSON.stringify(ME(o)))})`)};

const PAGES='/home,/settings,/lost,/review,/aim,/birthday,/braai,/shop,/arrived,/list,/join/2,/join/4,/join/5,/join/6,/join/8,/join/10,/specials,/specials?aisle=Combos,/specials?view=win,/specials?view=offers,/card,/spending,/rewards,/stores,/store,/branch/Olympia,/branch/Katutura,/promise,/about,/alerts,/help?q=balance,/profile,/points,/send,/competition/trolley,/till,/activity,/badges,/levels,/saved,/slips,/stamps,/scan,/read-slip,/offer/coffee,/offer/bread?free=bakery,/product/rice,/install,/details,/nothing-here'.split(',').filter((_,i)=>i%3===+process.argv[4]);
await seed(); R.words=[];
for(const q of PAGES){await size(393,852);await go(q);const t=await ev(`return document.body.innerText+' '+document.title+' '+[...document.querySelectorAll('[aria-label]')].map(e=>e.getAttribute('aria-label')).join(' ')`);const m=t.match(BAD);if(m)R.words.push(q+': '+t.slice(Math.max(0,m.index-40),m.index+40));const a=await audit();if(a.length)R['393'+q]=a;await shot('w'+q.replace(/[^a-z0-9]/gi,'_'));await size(320,640);await wait(350);const b=await audit();if(b.length)R['320'+q]=b;R.n=(R.n||0)+1}

R.errors=errs; console.log(JSON.stringify(R,null,1)); ws.close(); ch.kill();
