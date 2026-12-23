// The app stays open over midnight on 31 December, and the member comes back to it the next morning.
// The page believes it is this time, and `skip` moves it on without loading anything again.
await send('Page.addScriptToEvaluateOnNewDocument',{source:`(()=>{const R=Date;let off=new R('2026-12-31T21:30:00').getTime()-R.now();window.Date=class extends R{constructor(...a){a.length?super(...a):super(R.now()+off)}static now(){return R.now()+off}};window.skip=(h)=>{off+=h*36e5;document.dispatchEvent(new Event('visibilitychange'))}})()`});
const KEY='smartbuy:member:t@t', bad=[], look=async(name,...want)=>{const t=await ev(`return [...document.querySelectorAll('h1,h2,h3,div,span')].filter(e=>{if(!vis(e)||e.children.length)return false;let o=1;for(let x=e;x;x=x.parentElement)o*=+getComputedStyle(x).opacity;return o>.5}).map(e=>e.innerText.replace(/\\n/g,' ')).filter(Boolean).join('|')`);for(const [rx,yes] of want)if(rx.test(t)!==yes)bad.push(`${name}: ${rx} ${yes?'missing':'still there'}`);return t.slice(0,160)};
await go('/'); await ev(`localStorage.setItem('smartbuy:intro','true');localStorage.setItem('smartbuy:who','"t@t"');localStorage.setItem('${KEY}',${JSON.stringify(JSON.stringify({...ME(),home:'Katutura'}))})`);
await go('/home'); await wait(700); R.night=await look('Home at night',[/Evening,/,true]);
for(const l of ['Specials','Spending','Rewards']){await hit(l,700)} R.dec=await look('Rewards in December',[/December medal/,true]); await hit('Specials',700); const left=await ev(`return (document.body.innerText.match(/\\d+ days left/)||[''])[0]`);
await hit('Rewards',700); const where=await at(), opened=await ev(`return performance.timeOrigin`);
await ev(`skip(10)`); await wait(900);
R.stays=await at(); if(R.stays!==where)bad.push('moved to '+R.stays); if(await ev(`return performance.timeOrigin`)!==opened)bad.push('the page was loaded again');
R.jan=await look('Rewards in January',[/January medal/,true],[/December medal/,false]); await shot('midnight_rewards');
await hit('Specials',700); const now=await ev(`return (document.body.innerText.match(/\\d+ days left/)||[''])[0]`); R.left=`${left}, then ${now}`; if(!left||parseInt(now)!==parseInt(left)-1)bad.push('days left: '+R.left);
await hit('Spending',700); R.spending=await look('Spending',[/Spent so far in January/,true]); await shot('midnight_spending');
await hit('Home',700); R.morning=await look('Home in the morning',[/Morning,/,true],[/Evening,/,false]);
await ev(`skip(6)`); await wait(500); R.afternoon=await look('Home in the afternoon',[/Afternoon,/,true]);
// A page on top of the tabs, too.
await go('/product/rice'); await wait(500); const before=await ev(`return (document.body.innerText.match(/(\\d+) days left/)||[])[1]`); await ev(`skip(24)`); await wait(600); const after=await ev(`return (document.body.innerText.match(/(\\d+) days left/)||[])[1]`); R.product=`${before}, then ${after}`; if(!before||+after!==+before-1)bad.push('product: '+R.product);
if(bad.length)R.bad='ERR '+bad.join(' / '); R.errors=errs; console.log(JSON.stringify(R,null,1)); ws.close(); ch.kill();
