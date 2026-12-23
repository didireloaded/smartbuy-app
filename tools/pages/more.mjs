const seed=async(o)=>{await go('/');await ev(`localStorage.setItem('smartbuy:who','"t@t"');localStorage.setItem('smartbuy:member:t@t',${JSON.stringify(JSON.stringify({...ME(),...o}))})`)};

const [W,H]=[+(process.argv[4]||393),+(process.argv[5]||852)],part=process.argv[6]||'a';await size(W,H);const S=n=>shot('m'+W+'_'+n),T=async(n=900)=>(await body(n)).replace(/ \| /g,'|');
const mem=(k)=>ev(`return JSON.parse(localStorage.getItem('smartbuy:member:t@t'))${k}`);
const wide=()=>ev(`return [...document.querySelectorAll('div,span')].filter(e=>vis(e)&&!e.children.length&&e.innerText&&e.getBoundingClientRect().right>innerWidth+1&&!(()=>{for(let x=e.parentElement;x;x=x.parentElement)if(/auto|scroll/.test(getComputedStyle(x).overflowX)&&x.scrollWidth>x.clientWidth+1)return 1})()).map(e=>e.innerText.slice(0,30))`);
const small=()=>ev(`return [...document.querySelectorAll('[role=button],[role=switch],[role=checkbox],[role=radio],[role=link]')].filter(vis).filter(e=>{const r=e.getBoundingClientRect();return r.width&&(r.width<43||r.height<43)}).map(e=>(e.getAttribute('aria-label')||e.innerText).slice(0,30))`);
const look=async(n)=>{await S(n);return [await wide(),await small()]};
if(part==='a'){
await seed({home:'Katutura'});
await step('till',async()=>{await go('/till');return [await T(300),await look('till')]});
await step('settings',async()=>{await go('/settings');const l=await look('settings');await hit('Larger text',500);await hit('Set it');await S('large');await hit('Budget. When',300);return [l,await mem('.prefs'),await wide()]});
await step('large walk',async()=>{const o={};for(const p of ['/home','/specials','/card','/spending','/rewards','/list','/review','/profile','/till','/alerts','/braai']){await go(p);const w=await wide();if(w.length)o[p]=w}await S('largebraai');return o});
await step('light',async()=>{await go('/settings');await hit('Larger text',300);await hit('Use less data',400);await go('/specials');await S('light');const n=await ev(`return document.querySelectorAll('img').length+' '+localStorage.getItem('smartbuy:light')`);await go('/settings');await hit('Use less data',300);return n});
await step('week',async()=>{await go('/spending');await wait(400);await ev(`[...document.querySelectorAll('div,h1,h2,h3,span')].filter(e=>vis(e)&&e.innerText==='This week').at(-1).scrollIntoView({block:'center'})`);await wait(400);return [await look('week'),(await T(3000)).match(/This week.{0,220}/)?.[0]]});
await step('review',async()=>{await go('/review');await wait(500);return [await look('review'),await T(700)]});
await step('lost',async()=>{await go('/lost');return [await look('lost'),(await T(300))]});
await step('copy',async()=>{const c=await ev(`let t='';const o=URL.createObjectURL;URL.createObjectURL=b=>{b.text().then(x=>t=x);return o(b)};return 1`);await go('/settings');await ev(`window.T='';const o=URL.createObjectURL.bind(URL);URL.createObjectURL=b=>{b.text().then(x=>window.T=x);return o(b)};HTMLAnchorElement.prototype.click=function(){}`);await hit('Save a copy',500);return ev(`const j=JSON.parse(T);return [j.app,j.saved.me.card,/pass/i.test(T)]`)});
await step('delete',async()=>{await go('/settings');await hit('Delete my account',500);await ev(`[...document.querySelectorAll('div,h1,h2,h3,span')].filter(e=>vis(e)&&e.innerText==='This can’t be undone').at(-1).scrollIntoView({block:'center'})`);await S('delete');await hit('Delete it',900);return [await at(),await ev(`return Object.keys(localStorage)`)]});
}else if(part==='b'){
await seed({home:'Katutura',birth:0});
await step('braai',async()=>{await go('/braai');const l=await look('braai');await hit('More adults');await hit('1 Firelighters');await hit('Add ',900);return [l,await at(),await T(700)]});
await step('list',async()=>[await look('list')]);
await step('usual',async()=>{await hit('Add your usual shop',500);return [await mem('.hearts')]});
await step('shop',async()=>{await hit('Start shopping',900);const l=await look('shop');await ev(`[...document.querySelectorAll('[role=checkbox]')].filter(vis).forEach(e=>e.click())`);await wait(400);await S('shop2');await hit('Next',500);return [l,await T(300)]});
await step('sent',async()=>{await go('/list?add='+encodeURIComponent('2 Milk~1 Farm loaf~<b>x</b>'));const l=await look('sent');await hit('Add all',600);return [l,await mem('.list.extras').then(x=>x.map(y=>y.name)),await at(),await ev('return location.search')]});
await step('aim',async()=>{await go('/aim');const l=await look('aim');await hit('School things');await hit('N$500');await hit('Save',900);await go('/card');await ev(`[...document.querySelectorAll('div,h1,h2,h3,span')].filter(e=>vis(e)&&e.innerText==='School things').at(-1).scrollIntoView({block:'center'})`);await S('card');return [l,await mem('.aim')]});
await step('day branch',async()=>{await go('/branch/Swakopmund%20Vineta').catch(()=>{});await ev(`return 1`);await go('/store');const b=await ev(`return [...document.querySelectorAll('[aria-label^="About "]')].map(e=>e.getAttribute('aria-label')).find(x=>/swakop|walvis|vineta/i.test(x))`);const n=b.slice(6);await go('/branch/'+encodeURIComponent(n));const l=await look('branch');await hit('Shop here today',600);await go('/specials');await S('away');const t=(await T(400)).match(/[^|]*\|Only for today\|Go back/)?.[0];await hit('Prices for',500);return [n,l,t,await mem('.away'),await mem('.home')]});
await step('return',async()=>{await go('/slips');await ev(`[...document.querySelectorAll('[aria-expanded]')].filter(vis)[0].click()`);await wait(500);await hit('7 days',400);await S('return');return [await mem('.keep'),(await T(600)).match(/Return by[^|]*/g)]});
await step('alerts',async()=>{await go('/alerts');return [await look('alerts'),await T(900)]});
await step('overpaid',async()=>{await go('/scan');await hit('Add my latest slip',1500);await hit('Add to my spending',900);await go('/scan');await hit('Add my latest slip',1700);await S('over');const t=await T(2000);await hit('Add to my spending',900);await go('/slips');await S('overslips');return [t.match(/N.7.00 more.{0,200}/)?.[0],(await T(500)).match(/[^|]*over the special price/)?.[0]]});
await step('medal',async()=>{for(const id of ['rice','eggs','coffee'])0;await go('/rewards');await S('rewards');await wait(200);const m=await mem('.medals');await go('/badges');await S('badges');return [m,(await T(120))]});
}else{
const mon=new Date().getMonth()+1;
const born=async(n)=>{await seed({home:'Katutura'});await ev(`const k='smartbuy:member:t@t',m=JSON.parse(localStorage.getItem(k));m.me.birth=${n};localStorage.setItem(k,JSON.stringify(m))`)};await born(mon);
await step('birthday',async()=>{await go('/home');await S('bhome');const h=(await T(300));await hit('Your birthday treat',900);const l=await look('birthday');await hit('Farm loaf');await hit('Get free',900);await S('bticket');await hit('I’ve used it',500);const u=await mem('.used');await go('/birthday');return [h,l,u,await T(200)]});
await step('not my month',async()=>{await born(mon%12+1);await go('/birthday');return T(160)});
await step('free ticket refused',async()=>{await go('/offer/bread?free=birthday');return T(120)});
await step('bad copies',async()=>{const o=[];await go('/settings');for(const t of ['nope','{}','{"app":"smartbuy","saved":{"me":{"email":5}}}','{"app":"smartbuy","saved":{"me":{"email":"a@a","first":"A","card":"X"},"budget":1,"hearts":"x"}}']){await ev(`window.C=${JSON.stringify(t)};HTMLInputElement.prototype.click=function(){const d=new DataTransfer();d.items.add(new File([C],'a.json'));this.files=d.files;this.dispatchEvent(new Event('change'))}`);await hit('Bring back a copy',500);await hit('Replace',400);o.push((await T(3000)).includes('Nothing was changed'))}return o});
await step('good copy',async()=>{const c=await ev(`return JSON.stringify({app:'smartbuy',version:1,saved:{...JSON.parse(localStorage.getItem('smartbuy:member:t@t')),budget:77700}})`);await ev(`window.C=${JSON.stringify(c)}`);await hit('Bring back a copy',500);await hit('Replace',600);return mem('.budget')});
await step('copy on a new phone',async()=>{const c=await ev('return C');await ev('localStorage.clear()');await go('/sign-in');await S('signin');await ev(`window.C=${JSON.stringify(c)};HTMLInputElement.prototype.click=function(){const d=new DataTransfer();d.items.add(new File([C],'a.json'));this.files=d.files;this.dispatchEvent(new Event('change'))}`);await hit('Use a saved copy',1200);return at()});
await step('lost card in help',async()=>{await go('/profile');await hit('Lost or stolen card',800);return at()});
}
R.errors=errs;console.log(JSON.stringify(R));ws.close();ch.kill();
