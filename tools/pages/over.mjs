// A slip that takes the month over its budget: the alert, the red, and white again afterwards. Then typing a budget, and long amounts on a small phone.
const [W,H]=[+process.argv[4],+process.argv[5]], part=process.argv[6];await size(W,H);const S=n=>shot('o'+W+'_'+n);
// 25 December, so the figures stay the same whenever this runs. Time still moves.
await send('Page.addScriptToEvaluateOnNewDocument',{source:`(()=>{const R=Date,off=new R('2026-12-25T10:00:00').getTime()-R.now();window.Date=class extends R{constructor(...a){a.length?super(...a):super(R.now()+off)}static now(){return R.now()+off}}})()`});
const seed=async(o)=>{await go('/');await ev(`localStorage.setItem('smartbuy:intro','true');localStorage.setItem('smartbuy:who','"t@t"');localStorage.setItem('smartbuy:member:t@t',${JSON.stringify(JSON.stringify({...ME(),home:'Katutura',...o}))})`)};
const RED='rgb(225, 0, 32)', ROSE='rgb(255, 154, 166)', WHITE='rgb(255, 255, 255)', SOFT='rgb(185, 185, 192)', PREFS={large:false,light:false,payday:0,mute:[],phone:false};
// Leaves out the pages underneath, which stay in the document.
const LOOK=`window.top_=()=>{const p=[...document.querySelectorAll('div')].filter(e=>vis(e)&&e.scrollHeight>=e.clientHeight&&/auto|scroll/.test(getComputedStyle(e).overflowY)&&e.clientHeight>200);return p.at(-1)?.parentElement??document.body};window.ink=t=>{const e=[...top_().querySelectorAll('div,span')].filter(x=>vis(x)&&x.textContent.replace(/\\s+/g,' ').trim().startsWith(t)&&[...x.childNodes].some(c=>c.nodeType===3&&c.data.trim())).at(0);return e?getComputedStyle(e).color:'no '+t}`;
const ink=async(...t)=>{await ev(LOOK);return ev(`return ${JSON.stringify(t)}.map(ink)`)};
const words=async()=>{await ev(LOOK);return ev(`return top_().innerText.replace(/\\s+/g,' ')`)};
// A browser can't shrink an amount to fit. It cuts it off, and the usual check can't see that when the cents are smaller.
const cut=async k=>{const a=await ev(`return [...document.querySelectorAll('div,span')].filter(e=>vis(e)&&getComputedStyle(e).textOverflow==='ellipsis').filter(e=>{const r=document.createRange();r.selectNodeContents(e);return r.getBoundingClientRect().width>e.getBoundingClientRect().width+.1}).map(e=>e.textContent.slice(0,40))`);if(a.length)R['cut '+k]='ERR '+a.join()};
const want=(k,is,like)=>{if(JSON.stringify(is)!==JSON.stringify(like))R['want '+k]=`ERR ${JSON.stringify(is)} is not ${JSON.stringify(like)}`.replace(/"/g,"'")};
const add=async()=>{await hit('Add my latest slip',3400);await hit('Add to my spending',300)};
const till=n=>`WOERMANN BROCK KATUTURA\n${n}`;
const paste=async t=>{await go('/scan');await hit('Paste the text',900);await ev(`[...document.querySelectorAll('textarea')].filter(vis).at(-1).focus()`);await send('Input.insertText',{text:t});await wait(150);await hit('Read slip',3000);await hit('Add to my spending',300)};
const ALERT=2900, own=(id,cents,date='2026-12-20')=>({id,date,branch:'Katutura',lines:[{name:'Braai pack',aisle:'Butchery',qty:1,price:cents}]});

if(part==='a'){
  // N$519.86 spent. The next slip is N$156.96 and the one after it N$117.96.
  await seed({budget:60000});
  await step('cross',async()=>{await go('/scan');await add();want('added first',[await at(),(await words()).includes('Mission complete')],['/scan',true]);await wait(ALERT);await S('alert');await sound('alert');await cut('alert');const t=await words();
    want('alert',[await at(),...['N$76.82','over your December budget','6 days to go','N$600.00','N$676.82','See where it went','Change my budget'].map(x=>t.includes(x))],['/over-budget',true,true,true,true,true,true,true]);want('alert red',await ink('N$76'),[RED]);return t});
  await step('close',async()=>{await hit('Close',900);want('closed',[await at(),(await words()).includes('Mission complete')],['/scan',true]);return at()});
  await step('second',async()=>{await go('/scan');await add();await wait(ALERT);want('no second alert',[await at(),(await words()).includes('Slip added')],['/scan',true]);return (await words()).slice(0,60)});
  // The same amount everywhere, and red or rose with it.
  const SAY='N$194.78 over your December budget';
  await step('spending',async()=>{await hit('See my spending',1300);await S('spending');await cut('spending');const t=await words();want('spending',[t.includes('N$194.78 over budget'),t.includes(SAY)],[true,true]);want('spending red',await ink('N$794','N$795','of N$600'),[RED,RED,'rgb(255, 217, 221)']);await ev(`[...document.querySelectorAll('*')].filter(e=>e.innerText==='December budget').at(-1).scrollIntoView({block:'start'})`);await wait(400);await S('sheet');await sound('spending');return t.slice(0,160)});
  if(W>359)await step('november',async()=>{await go('/spending');await hit('Month before',700);const t=await words();want('november',[(await ink('N$'))[0],t.includes('over budget')],[WHITE,false]);return 1});
  for(const q of ['/profile','/home','/alerts'])await step(q,async()=>{await go(q);await wait(700);await S(q.slice(1));await cut(q);want('says '+q,(await words()).includes(SAY),true);want('rose '+q,await ink(SAY),[ROSE]);if(q==='/profile')want('profile sum',await ink('N$794.78'),[ROSE]);return 1});
  // Only the whole of this month has a budget. November, and what a search finds, stay as they are.
  await step('/slips',async()=>{await go('/slips');await wait(500);const month=n=>ev(`const h=[...document.querySelectorAll('[role=heading],h2,h1')].filter(e=>vis(e)&&e.innerText.trim()==='${n}').at(-1),e=[...h.parentElement.querySelectorAll('div,span')].find(x=>x.innerText.startsWith('N$'));return [e.innerText,getComputedStyle(e).color]`);
    want('slips this month',await month('December'),['N$794.78',ROSE]);await S('slips');want('slips before',(await month('November'))[1],SOFT);await type('Search your slips','coffee');await wait(500);const [n,c]=await month('December');want('slips found',[n!=='N$794.78',c],[true,SOFT]);return n});
}
if(part==='b'){
  await step('muted',async()=>{await seed({budget:60000,prefs:{...PREFS,mute:['budget']}});await go('/scan');await add();await wait(ALERT);want('muted',await at(),'/scan');await hit('See my spending',1300);want('muted is still red',await ink('N$676'),[RED]);return 1});
  await step('hidden',async()=>{await seed({budget:60000,hidden:true});await go('/scan');await add();await wait(ALERT);await S('hidden');await sound('hidden');const t=await words();want('hidden',[await at(),t.includes('Over your December budget'),t.includes('N$')],['/over-budget',true,false]);await go('/profile');await wait(500);want('hidden profile',(await ink('Over your December budget','N$ ••••')),[ROSE,WHITE]);return t});
  await step('where',async()=>{await seed({budget:60000});await go('/scan');await add();await wait(ALERT);await hit('See where it went',1300);want('where it went',[await at(),(await words()).includes('N$76.82 over budget')],['/spending',true]);return 1});
  await step('older',async()=>{await seed({budget:60000});await paste(till('21/11/2026 14:32\nCHARCOAL 400.00\nTOTAL 400.00'));await wait(ALERT);want('an older month',await at(),'/read-slip');await go('/spending');want('older stays white',await ink('N$519'),[WHITE]);return 1});
  await step('exact',async()=>{await seed({budget:60000});await paste(till('21/12/2026 14:32\nCHARCOAL 80.14\nTOTAL 80.14'));await wait(ALERT);want('exactly on it',await at(),'/read-slip');return 1});
}
if(part==='c'){
  // The slip put there by `own`, by its place, day and size.
  const MINE='Katutura, Windhoek\n20 December, 1 product';
  await step('edit',async()=>{await seed({budget:60000,own:[own('OWN-1',5000)]});await go('/slips');await hit(MINE,500);await hit('Edit slip',900);await hit('Braai pack',400);await type('Price for one, in N$','200');await hit('Save',300);await wait(ALERT);await S('edited');want('edited over',[await at(),(await words()).includes('N$119.86')],['/over-budget',true]);return 1});
  await step('remove',async()=>{await hit('Close',900);want('back on the slips',await at(),'/slips');await hit(MINE,500);await hit('Remove slip',400);await hit('Yes, remove',600);await go('/spending');want('white again',await ink('N$519'),[WHITE]);return 1});
  // From the alert to a budget of N$10,000 by typing it, and white straight away.
  await step('typed',async()=>{await seed({budget:50000});await go('/over-budget');await wait(700);await hit('Change my budget',900);want('budget page',await ev(`return location.pathname+location.search`),'/join/10?edit=1');
    await type('Or type an amount','5');await hit('Save',300);want('too low',(await words()).includes('The lowest budget is N$50'),true);await type('Or type an amount','500000');want('too high',(await words()).includes('The highest budget is N$100,000'),true);
    await type('Or type an amount','10000');await sound('typed');await cut('typed');await S('typed');want('follows',(await words()).includes('N$10,000'),true);await hit('Save',900);const k=await ev(`return JSON.parse(localStorage.getItem('smartbuy:member:t@t')).budget`);want('kept',k,1000000);await go('/spending');const t=await words();want('white after',[await ink('N$519'),t.includes('of N$10,000'),t.includes('over')],[[WHITE],true,false]);return k});
  // The colour blends rather than jumping, in both directions.
  await step('blend',async()=>{await seed({budget:55000});await go('/spending');await wait(600);await ev(LOOK);const film=l=>ev(`const s=new Set(),e=[...top_().querySelectorAll('div,span')].filter(x=>vis(x)&&x.textContent.startsWith('N$519')&&[...x.childNodes].some(c=>c.nodeType===3))[0];let on=true;(function f(){s.add(getComputedStyle(e).color);on&&requestAnimationFrame(f)})();hit('${l}');await wait(500);on=false;return [...s]`);const down=await film('Lower the budget'),up=await film('Raise the budget');want('blend',[down[0],down.at(-1),down.length>4,up[0],up.at(-1),up.length>4],[WHITE,RED,true,RED,WHITE,true]);return [down.length,up.length]});
  await step('gone',async()=>{await go('/over-budget');await wait(500);want('nothing to alert',await at(),'/spending');return 1});
}
if(part==='d')for(const [k,prefs] of [['plain',PREFS],['large',{...PREFS,large:true}]])await step(k,async()=>{
  // N$10,250.00 against N$10,000, with the normal text and with the larger one.
  await seed({budget:1000000,own:[own('OWN-1',973014)],prefs});
  for(const q of ['/over-budget','/spending','/profile','/home','/alerts','/next','/join/10?edit=1']){await go(q);await wait(600);const n=k+q.replace(/[^a-z]/gi,'');await cut(n);if(q!=='/spending')await sound(n);await S(n);if(q==='/spending'){want(n+' says it',(await words()).includes('N$250.00 over your December budget'),true);await ev(`[...document.querySelectorAll('*')].filter(e=>e.innerText==='December budget').at(-1).scrollIntoView({block:'start'})`);await wait(400);await S(n+'2')}}
  return 1});
R.errors=errs;console.log(JSON.stringify(R,null,1));ws.close();ch.kill();
