const seed=async(o)=>{await go('/');await ev(`localStorage.setItem('smartbuy:who','"t@t"');localStorage.setItem('smartbuy:member:t@t',${JSON.stringify(JSON.stringify({...ME(),...o}))})`)};

const [W,H]=[+process.argv[4],+process.argv[5]];await size(W,H);const S=n=>shot('b'+W+'_'+n),T=async(n=900)=>(await body(n)).replace(/ \| /g,'|');
const grab=(t)=>(t.match(/(Your December budget is used up|You may go over around[^|]*|[^|]*(over your December budget|left for December)|Over your December budget|Close to your December budget)\|[^|]*/g)||['none']);
const wide=()=>ev(`return [document.documentElement.scrollWidth-innerWidth,[...document.querySelectorAll('[role=button],[role=link],button')].filter(e=>{const r=e.getBoundingClientRect();return vis(e)&&r.width&&(r.width<44||r.height<44)}).map(e=>e.getAttribute('aria-label')||e.innerText)]`);
for(const b of [120000,70000,60000,50000])await step('b'+b/100,async()=>{const o={};await seed({home:'Katutura',budget:b});await go('/home');await wait(700);o.home=grab(await T());await S('home'+b/100);await go('/alerts');o.alerts=grab(await T());await go('/spending');await wait(500);o.spending=grab(await T());await ev(`[...document.querySelectorAll('*')].find(e=>e.innerText==='December budget')?.scrollIntoView({block:'start'})`);await wait(300);await S('spend'+b/100);o.fit=await wide();return o});
await step('raise',async()=>{await hit('Raise the budget',300);await hit('Raise the budget',300);return grab(await T())});
await step('monthBefore',async()=>{if(W<360)return 'hidden here';await hit('Month before',700);return grab(await T())});
await step('hidden',async()=>{await seed({home:'Katutura',budget:60000,hidden:true});await go('/home');const a=grab(await T());await go('/alerts');return [a,grab(await T())]});
await step('goalBudget',async()=>{const me={...ME().me,goal:'budget'};await seed({home:'Katutura',budget:60000,me});await go('/home');const a=grab(await T());await seed({home:'Katutura',budget:120000,me});await go('/home');return [a,grab(await T())]});
await step('payday',async()=>{await seed({home:'Katutura',budget:70000,me:{...ME().me,rhythm:'payday'}});await go('/home');return grab(await T())});
await step('slip',async()=>{await seed({home:'Katutura',budget:80000});await go('/scan');await hit('Add my latest slip',3800);await S('slip');return (await T()).match(/N\$[^|]*left for[^|]*\|[^|]*(\|[^|]*)?/)?.[0]});
await step('tap',async()=>{await seed({home:'Katutura',budget:60000});await go('/home');await hit('N$80.14 left',900);return at()});
R.errors=errs;console.log(JSON.stringify(R,null,1));ws.close();ch.kill();
