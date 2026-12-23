const seed=async(o)=>{await go('/');await ev(`localStorage.setItem('smartbuy:who','"t@t"');localStorage.setItem('smartbuy:member:t@t',${JSON.stringify(JSON.stringify({...ME(),...o}))})`)};

const [W,H]=[+process.argv[4],+process.argv[5]];await size(W,H);const S=n=>shot('h'+W+'_'+n),T=async(n=900)=>(await body(n)).replace(/ \| /g,'|');
const sc=`[...document.querySelectorAll('div')].filter(e=>getComputedStyle(e).scrollSnapType.startsWith('y')&&vis(e))[0]`;
const Y=()=>ev(`const e=${sc};return Math.round(e.scrollTop)`), to=(y)=>ev(`${sc}.scrollTop=${y}`);
// A finger: dy>0 pulls down.
const drag=async(dy,steps=14,film)=>{const x=W/2,y0=dy>0?H*0.42:H*0.75;await send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y:y0}]});for(let i=1;i<=steps;i++){await send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x,y:y0+dy*i/steps}]});await wait(16);if(film&&i%5===0)await S(film+i)}await send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})};
await send('Emulation.setTouchEmulationEnabled',{enabled:true});
await seed({home:'Katutura'});await step('start',async()=>{await go('/home');await wait(900);await S('1start');return [await Y(),await T(700)]});
const P=await Y();
await step('pull',async()=>{await drag(H*0.4,15,'2pull');await wait(120);await S('3pop');await wait(900);await S('4open');return [await Y(),(await T(300))]});
await step('close',async()=>{await drag(-H*0.4);await wait(1000);await S('5rest');return [await Y(),P]});
await step('small pull goes back',async()=>{await drag(60);await wait(900);return Y()});
await step('scroll',async()=>{await to(P+260);await wait(700);await S('6bar');await ev(`${sc}.scrollTop=99999`);await wait(400);await S('7end');return Y()});
await step('bar opens',async()=>{await hit('N$146.20 in points',1100);return Y()});
await step('icons tappable',async()=>{await hit('N$146.20 in points',1100).catch(()=>{});return ev(`return ['Points','Offers','Win','Alerts','Use card','Send points'].map(n=>{const e=[...document.querySelectorAll('[role=button]')].filter(vis).find(e=>(e.getAttribute('aria-label')||e.innerText).trim()===n);if(!e)return n+' missing';const r=e.getBoundingClientRect(),t=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);return n+' '+(e.contains(t)||t.contains(e)&&t===e)})`)});
await step('tabs',async()=>{const o={};for(const n of ['Specials','My card','Spending','Rewards','Home']){await hit(n,700);await S('t'+n.replace(' ',''));o[n]=[await at(),n==='Home'?await Y():0]}return o});
await step('fresh hint',async()=>{await go('/home');await wait(700);await hit('Show your points',1100);return Y()});
await step('hint then scroll only',async()=>{await go('/home');await wait(700);await to(P+300);await wait(900);await S('9only');const a=await ev(`return [...document.querySelectorAll('[aria-label*="Show the points card"]')].filter(vis).length`);return a});
for(const p of ['/specials?view=offers','/specials?view=win'])await step(p,async()=>{await go(p);await wait(400);await S(p.slice(-3));return 'ok'});
R.errors=errs;console.log(JSON.stringify(R,null,1));ws.close();ch.kill();
