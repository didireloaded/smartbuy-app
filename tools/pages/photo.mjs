const seed=async(o)=>{await go('/');await ev(`localStorage.setItem('smartbuy:who','"t@t"');localStorage.setItem('smartbuy:member:t@t',${JSON.stringify(JSON.stringify({...ME(),...o}))})`)};

await seed({home:'Khomasdal'}); const old=ws.onmessage; let chooser; ws.onmessage=m=>{const d=JSON.parse(m.data); if(d.method==='Page.fileChooserOpened')chooser=d.params.backendNodeId; old(m)};
await send('Page.setInterceptFileChooserDialog',{enabled:true});
const pick=async f=>{chooser=0;await send('Runtime.evaluate',{expression:`hit('Add')`,userGesture:true});for(let i=0;i<20&&!chooser;i++)await wait(100);if(!chooser)throw Error('no chooser');await send('DOM.setFileInputFiles',{files:[f],backendNodeId:chooser});await wait(900)};
const T=(await import('node:path')).resolve('../..')+'/';
await step('bad',async()=>{await go('/details');await pick(T+'package.json');return has('couldn’t be opened')});
await step('photo',async()=>{await pick(T+'assets/icon.png');await shot('photo');const k=await ev(`return (JSON.parse(localStorage.getItem('smartbuy:member:t@t')).me.photo||'').length`);await go('/profile');const p=await ev(`return document.documentElement.innerHTML.includes('data:image/jpeg')`);await go('/details');await hit('Remove');return [k,p,await ev(`return JSON.parse(localStorage.getItem('smartbuy:member:t@t')).me.photo===undefined`)]});
await step('product',async()=>{await go('/product/bread');return (await body(3000)).match(/Not at[^|]*\|[^|]*/)?.[0]});
await seed({home:'Khomasdal',me:{...ME().me,joined:'new'}}); await step('newStamps',async()=>{await go('/specials?view=offers');return has('None started','One free item ready')});
R.errors=errs; console.log(JSON.stringify(R,null,1)); ws.close(); ch.kill();
