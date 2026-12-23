const seed=async(o)=>{await go('/');await ev(`localStorage.setItem('smartbuy:who','"t@t"');localStorage.setItem('smartbuy:member:t@t',${JSON.stringify(JSON.stringify({...ME(),...o}))})`)};

import('node:fs');const files=process.argv[4].split(','); await size(393,852); const S=n=>shot('o_'+n), T=async(n=420)=>(await body(n)).replace(/ \| /g,'|');
await seed({home:'Katutura'}); const old=ws.onmessage; let chooser; ws.onmessage=m=>{const d=JSON.parse(m.data); if(d.method==='Page.fileChooserOpened')chooser=d.params.backendNodeId; old(m)};
await send('Page.setInterceptFileChooserDialog',{enabled:true});
for(const f of files)await step(f,async()=>{await go('/scan');await wait(400);if(f===files[0])await S('scan');chooser=0;await send('Runtime.evaluate',{expression:`hit('Take or choose')`,userGesture:true});for(let i=0;i<20&&!chooser;i++)await wait(100);if(!chooser)throw Error('no chooser');const t0=Date.now();await send('DOM.setFileInputFiles',{files:[process.cwd()+'/slips/'+f+'.jpg'],backendNodeId:chooser});await wait(900);await S('reading');
 let t='';for(let i=0;i<150;i++){t=await T(900);if(/Paste the text|Add to my|Check the details/.test(t))break;await wait(300)}const ms=Date.now()-t0;await wait(2900);await S(f);return [ms,await T(900)]});
R.errors=errs;console.log(JSON.stringify(R,null,1));ws.close();ch.kill();
