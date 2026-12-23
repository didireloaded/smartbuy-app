const seed=async(o)=>{await go('/');await ev(`localStorage.setItem('smartbuy:who','"t@t"');localStorage.setItem('smartbuy:member:t@t',${JSON.stringify(JSON.stringify({...ME(),...o}))})`)};

import('node:fs');const files=process.argv[4].split(','); await size(393,852); const S=n=>shot('o_'+n), T=async(n=420)=>(await body(n)).replace(/ \| /g,'|');
await seed({home:'Katutura'}); const old=ws.onmessage; let chooser; ws.onmessage=m=>{const d=JSON.parse(m.data); if(d.method==='Page.fileChooserOpened')chooser=d.params.backendNodeId; old(m)};
await send('Page.setInterceptFileChooserDialog',{enabled:true});

const [W,H]=[+(process.argv[5]||393),+(process.argv[6]||852)];await size(W,H);
const pick=async f=>{await go('/scan');await wait(400);chooser=0;await send('Runtime.evaluate',{expression:`hit('Take or choose')`,userGesture:true});for(let i=0;i<20&&!chooser;i++)await wait(100);await send('DOM.setFileInputFiles',{files:[process.cwd()+'/slips/'+f+'.jpg'],backendNodeId:chooser})};
const done=async()=>{for(let i=0;i<120;i++){const t=await T(900);if(/Paste the text|Add to my|Check the details/.test(t))break;await wait(300)}await wait(2900);return (await T(900)).match(/[0-9]+ items.Spent.N.[0-9.]+|No products[^|]*|The picture[^|]*/)?.[0]};
await step('paste',async()=>{await go('/scan');await hit('Paste the text',900);await ev(`[...document.querySelectorAll('textarea')].filter(vis).at(-1).focus()`);await send('Input.insertText',{text:'WOERMANN BROCK KATUTURA\n21/12/2026 14:32\nALBANY BREAD 21.99\nCLOVER MILK 2L 38.99\nTOTAL 60.98'});await wait(150);await hit('Read slip',3000);return (await T(500)).match(/[0-9]+ items.Spent.N.[0-9.]+/)?.[0]});
await step('cancel',async()=>{await pick('7-far');let ok=0;for(let i=0;i<30&&!ok;i++){await wait(60);ok=await ev(`return [...document.querySelectorAll('[role=button]')].filter(vis).some(e=>/Cancel/.test(e.innerText||e.getAttribute('aria-label')))`)}await wait(500);await S('mid'+W);await hit('Cancel',600);const a=(await T(200)),x=await at();await wait(3500);return [ok,x,a.slice(0,90),'later: '+(await T(200)).slice(0,60)]});
await step('online',async()=>{await pick('1-clean');return done()});
R.asked=[]; const ws2=ws.onmessage; ws.onmessage=m=>{const d=JSON.parse(m.data);if(d.method==='Network.requestWillBeSent'&&d.params.request.method!=='GET')R.asked.push(d.params.request.url);ws2(m)};
await step('offline',async()=>{const n=errs.length;await go('/scan');await send('Network.enable');await send('Network.emulateNetworkConditions',{offline:true,latency:0,downloadThroughput:0,uploadThroughput:0});await pick('8-lean');return done()});
R.errors=errs;console.log(JSON.stringify(R,null,1));ws.close();ch.kill();
