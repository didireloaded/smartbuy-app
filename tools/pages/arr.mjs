const seed=async(o)=>{await go('/');await ev(`localStorage.setItem('smartbuy:who','"t@t"');localStorage.setItem('smartbuy:member:t@t',${JSON.stringify(JSON.stringify({...ME(),...o}))})`)};

const day=process.argv[4], tag=day.slice(5)+process.argv[3][0], W=+(process.argv[5]||393), H=+(process.argv[6]||852);
await send('Page.addScriptToEvaluateOnNewDocument',{source:`(()=>{const R=Date,off=new R('${day}T10:00:00').getTime()-R.now();window.Date=class extends R{constructor(...a){a.length?super(...a):super(R.now()+off)}static now(){return R.now()+off}}})()`});
await size(W,H); const S=n=>shot('a'+W+tag+'_'+n), P=async()=>({at:await at(),t:(await body(260)).replace(/ \| /g,'|')});
await seed({home:'Katutura'});
await step('live',async()=>{await go('/home');for(let i=0;i<9;i++){await S('f'+i);await wait(230)}await wait(2500);await S('end');return P()});
await step('spill',async()=>ev(`return [document.documentElement.scrollWidth,innerWidth]`));
await step('close',async()=>{await hit('Close',1200);return P()});
await step('close2',async()=>{if(await at()!=='/home'){await S('lvl');await hit('Close',1200)}return P()});
await step('again',async()=>{await go('/home');await wait(1500);return P()});
await step('points',async()=>{await go('/points');const was=await body(900);await S('points');if(!was.includes('Watch your'))return 'no row';await hit('Watch your last points arrive',4200);await S('replay');const r=await P();await hit('Done',900);return [r,await at()]});
await step('direct',async()=>{await go('/arrived');await wait(600);return P()});
R.errors=errs;console.log(JSON.stringify(R,null,1));ws.close();ch.kill();
