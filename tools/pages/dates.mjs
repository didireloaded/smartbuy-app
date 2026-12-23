const seed=async(o)=>{await go('/');await ev(`localStorage.setItem('smartbuy:who','"t@t"');localStorage.setItem('smartbuy:member:t@t',${JSON.stringify(JSON.stringify({...ME(),...o}))})`)};

const day=process.argv[4], tag=day.slice(5);
// The page believes it is this day at 10:00, and time still runs.
await send('Page.addScriptToEvaluateOnNewDocument',{source:`(()=>{const R=Date,off=new R('${day}T10:00:00').getTime()-R.now();window.Date=class extends R{constructor(...a){a.length?super(...a):super(R.now()+off)}static now(){return R.now()+off}}})()`});
await size(393,1500); const S=n=>shot('d'+tag+'_'+n), pull=(t,...rx)=>rx.map(r=>t.match(r)?.[0]??'NONE '+r).join(' ; ');
// An account saved by the version before this one, with a slip already scanned.
await seed({home:'Katutura',scanned:['WB-1221']});
await step('home',async()=>{await go('/home');await wait(1500);const p=await at();if(p==='/level-up'){await S('up');await go('/home')}const t=await body(3000);await S('home');return [p,await at(),t.match(/Win a full trolley.{0,80}/)?.[0]]});
for(const r of ['/spending','/rewards','/points','/card','/alerts','/activity','/slips','/specials?view=win','/specials','/competition/points','/badges','/profile'])await step(r,async()=>{await go(r);await wait(300);await S(r.replace(/[^a-z]/gi,''));return (await body(2600)).replace(/ \| /g,'|')});
await step('scan',async()=>{await go('/scan');await hit('Add my latest slip',3300);const t=await body(700);await hit('Add to my spending',900);const k=await ev(`return JSON.parse(localStorage.getItem('smartbuy:member:t@t')).scanned.join()`);await go('/spending');return [t.match(/N\$[\d.,]+ (left for|over your)[^|]*/)?.[0],k,(await body(200))]});
await step('joinNew',async()=>{await go('/profile');await hit('Sign out',300);await hit('Yes, sign out',900);await ev(`localStorage.setItem('smartbuy:draft',JSON.stringify({email:'z@z',first:'Z',last:'Z',mobile:'812345679',joined:'have',card:'SB-1111-2222',age:'adult',house:'two',likes:[],step:9,home:null,budget:null}))`);await go('/');await hit('Continue setting up',900);R.oldDraftAt=await at();await hit('Finish',1300);await go('/spending');await S('joined');const t=await body(500);await go('/points');return [t,(await body(500))]});
R.errors=errs;console.log(JSON.stringify(R,null,1));ws.close();ch.kill();
