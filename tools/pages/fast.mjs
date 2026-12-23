const seed=async(o)=>{await go('/');await ev(`localStorage.setItem('smartbuy:who','"t@t"');localStorage.setItem('smartbuy:member:t@t',${JSON.stringify(JSON.stringify({...ME(),...o}))})`)};

import('node:fs');const files=process.argv[4].split(','); await size(393,852); const S=n=>shot('o_'+n), T=async(n=420)=>(await body(n)).replace(/ \| /g,'|');
await seed({home:'Katutura'}); const old=ws.onmessage; let chooser; ws.onmessage=m=>{const d=JSON.parse(m.data); if(d.method==='Page.fileChooserOpened')chooser=d.params.backendNodeId; old(m)};
await send('Page.setInterceptFileChooserDialog',{enabled:true});
const slow=+(process.argv[5]||4);
for(const f of files)await step(f,async()=>{await go('/scan');await wait(1800);chooser=0;await send('Runtime.evaluate',{expression:`hit('Take or choose')`,userGesture:true});for(let i=0;i<20&&!chooser;i++)await wait(50);
await send('Emulation.setCPUThrottlingRate',{rate:slow});const t0=Date.now();await send('DOM.setFileInputFiles',{files:[process.cwd()+'/slips/'+f+'.jpg'],backendNodeId:chooser});
let t='';for(let i=0;i<400;i++){t=await ev(`return document.body.innerText`);if(/Here.s your slip|That photo didn/.test(t))break;await wait(40)}const ms=Date.now()-t0;await send('Emulation.setCPUThrottlingRate',{rate:1});return [ms,(await T(900)).match(/[0-9]+ items.Spent.N.[0-9.]+|No products/)?.[0]]});
R.errors=errs;console.log(JSON.stringify(R));ws.close();ch.kill();
