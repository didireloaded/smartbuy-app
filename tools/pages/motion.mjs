import {spawn} from 'node:child_process'; import {writeFileSync,mkdtempSync} from 'node:fs'; import {tmpdir} from 'node:os';
const OUT=process.argv[2], reduce=process.argv[3]==='reduce', port=+(process.env.PORT||9340), B=process.env.BASE||'http://127.0.0.1:8098';
const ch=spawn('/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',['--headless=new',`--remote-debugging-port=${port}`,`--user-data-dir=${mkdtempSync(OUT+'/prof-')}`,'--no-first-run','--window-size=393,852','about:blank'],{stdio:'ignore'});
const wait=ms=>new Promise(r=>setTimeout(r,ms)); let list; for(let i=0;i<40&&!list;i++){await wait(250);try{list=await(await fetch(`http://127.0.0.1:${port}/json`)).json()}catch{}}
const ws=new WebSocket(list.find(x=>x.type==='page').webSocketDebuggerUrl); await new Promise(r=>ws.onopen=r);
let id=0; const p=new Map(), errs=[]; let cast=null;
ws.onmessage=m=>{const d=JSON.parse(m.data); if(d.id){p.get(d.id)?.(d);return} if(d.method==='Log.entryAdded'&&d.params.entry.level!=='info')errs.push('log '+d.params.entry.text.slice(0,200)+' '+(d.params.entry.url||''));if(d.method==='Runtime.exceptionThrown')errs.push(d.params.exceptionDetails.exception?.description?.slice(0,200)); if(d.method==='Runtime.consoleAPICalled'&&['error','warning'].includes(d.params.type))errs.push(d.params.args.map(a=>a.value||a.description).join(' ').slice(0,200)); if(d.method==='Page.screencastFrame'){cast?.push([d.params.metadata.timestamp,d.params.data]);send('Page.screencastFrameAck',{sessionId:d.params.sessionId})}};
const send=(method,params={})=>new Promise(r=>{p.set(++id,r);ws.send(JSON.stringify({id,method,params}))});
const ev=async x=>{const r=await send('Runtime.evaluate',{expression:`(async()=>{${x}})()`,awaitPromise:true,returnByValue:true});if(r.result.exceptionDetails)throw Error(r.result.exceptionDetails.exception?.description);return r.result.result.value};
await send('Page.enable');await send('Runtime.enable');
const size=(width,height)=>send('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:true}); await size(393,852);
if(reduce)await send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});
const LIB=`window.wait=ms=>new Promise(r=>setTimeout(r,ms));
window.vis=e=>{for(let x=e;x;x=x.parentElement){const k=getComputedStyle(x);if(k.display==='none'||k.visibility==='hidden')return false}return true};
window.scenes=()=>[...document.querySelectorAll('div')].filter(d=>/translateX/.test(d.style.transform)&&d.offsetHeight>700&&vis(d)).map(d=>{const c=getComputedStyle(d);return{o:+c.opacity,x:new DOMMatrix(c.transform).e}});
window.tab=n=>document.querySelector('[role=tab][aria-label="'+n+'"]').click();
window.tabs=async(seq,gap)=>{const f=[];let go=true;(function s(){f.push(scenes());go&&requestAnimationFrame(s)})();for(const n of seq){tab(n);await wait(gap)}await wait(800);go=false;return{frames:f.length,blank:f.filter(s=>!s.some(y=>y.o>=.99)).length,mid:f.filter(s=>s.some(y=>y.o>.02&&y.o<.98)).length,maxShift:Math.max(...f.flatMap(s=>s.filter(y=>y.o>.02).map(y=>Math.abs(y.x)))).toFixed(1),end:scenes().filter(s=>s.o>0).length,path:location.pathname}};
window.hit=t=>{const c=[...document.querySelectorAll('[role=button],[role=tab],[role=link],[role=radio],[role=checkbox],button,a,[tabindex="0"]')].filter(e=>vis(e)&&((e.getAttribute('aria-label')||'').startsWith(t)||e.innerText.trim().startsWith(t)));if(!c.length)throw Error('no '+t);c.at(-1).click()};
window.watch=async(t,ms=600)=>{const seen=new Set();let n=0,go=true;const op=new Set(),tr=new Set();(function s(){n++;for(const e of document.querySelectorAll('div')){const c=getComputedStyle(e),o=+c.opacity;if(o>.02&&o<.98)op.add(o.toFixed(2));if(c.transform!=='none'){const m=new DOMMatrix(c.transform);if(Math.abs(m.b)>.01&&Math.abs(m.b)<.99||m.a>.9&&m.a<.999)tr.add(m.a.toFixed(3)+','+m.b.toFixed(2))}}go&&requestAnimationFrame(s)})();hit(t);await wait(ms);go=false;return{t,frames:n,opacity:op.size,turnOrScale:tr.size,path:location.pathname}};1`;
const go=async path=>{await send('Page.navigate',{url:B+path});for(let i=0;i<60;i++){await wait(250);try{if(await ev(`return !!document.querySelector('[role=button],[role=tab],button')`))break}catch{}}await wait(700);await ev(LIB)};
const R={};const step=async(k,f)=>{try{R[k]=await f()}catch(e){R[k]='ERR '+e.message.slice(0,160)}};
const shot=async n=>writeFileSync(`${OUT}/${n}.png`,Buffer.from((await send('Page.captureScreenshot')).result.data,'base64'));
const text=n=>ev(`return document.body.innerText.replace(/\\n/g,' ').slice(0,${n})`);


const audit=()=>ev(`const W=innerWidth,out=[];for(const e of document.querySelectorAll('div,span,input,h1,h2')){if(!vis(e))continue;const b=e.getBoundingClientRect();if(!b.width)continue;let sc=false;for(let x=e.parentElement;x;x=x.parentElement){const o=getComputedStyle(x).overflowX;if((o==='auto'||o==='scroll')&&x.scrollWidth>x.clientWidth+1){sc=true;break}}if(!sc&&e.innerText&&(b.right>W+1||b.left<-1)&&e.children.length===0)out.push('off '+e.innerText.slice(0,30));if(e.children.length===0&&e.innerText&&e.scrollWidth>e.clientWidth+1&&getComputedStyle(e).overflow!=='visible')out.push('cut '+e.innerText.slice(0,40))}const small=[...document.querySelectorAll('[role=button],[role=link],[role=radio],[role=tab]')].filter(vis).map(e=>[e.getBoundingClientRect(),(e.getAttribute('aria-label')||e.innerText).slice(0,30)]).filter(([b])=>b.width&&(b.width<43.5||b.height<43.5)).map(([b,n])=>'small '+n+' '+Math.round(b.width)+'x'+Math.round(b.height));return [...new Set([...out,...small])]`);

const has=(...w)=>ev(`const t=document.body.innerText;return ${JSON.stringify(w)}.map(x=>x+': '+t.includes(x)).join(' / ')`);
const hit=(t,ms=600)=>ev(`hit(${JSON.stringify(t)});await wait(${ms});return location.pathname+location.search`);
const type=async(label,t)=>{await ev(`const e=[...document.querySelectorAll('input[aria-label="${label}"]')].filter(vis).at(-1);e.focus();e.select()`);await send('Input.insertText',{text:t});await wait(120)};
const at=()=>ev(`return location.pathname`);
const body=(n=600)=>ev(`return [...document.querySelectorAll('div,span')].filter(e=>vis(e)&&!e.children.length).map(e=>e.innerText).filter(Boolean).join(' | ').slice(0,${n})`);
const BAD=/concept|sample|demo\b|prototype|unofficial|made.up|not connected|SAMPLE|testing/i;
const ME=(o={})=>({me:{email:'t@t',first:'Tuli',last:'Nangolo',mobile:'812345678',joined:'have',card:'SB-4071-8820',age:'adult',house:'two',likes:['Pantry'],...o},home:null,hearts:[],scanned:[],budget:120000,hidden:false,own:[],points:{earned:8620,bonus:1000,bought:5000,pending:1095,months:[1840,1520,2110,1690,2240,2220],log:[{date:'19 December',what:'Shopping',cents:412,specials:4},{date:'12 December',what:'Shopping',cents:683,specials:4},{date:'5 December',what:'Change saved as points',cents:500},{date:'1 December',what:'Festive bonus',cents:1000},{date:'28 November',what:'Used at the till',cents:-2000}]}});
const seed=async(o)=>{await go('/');await ev(`localStorage.setItem('smartbuy:who','"t@t"');localStorage.setItem('smartbuy:member:t@t',${JSON.stringify(JSON.stringify(ME(o)))})`)};



await send('Log.enable');

await send('Emulation.setCPUThrottlingRate',{rate:+(process.argv[4]||1)});
const move=(t,ms=900)=>ev(`const seen=new Set();let n=0,go=true,first=0,last=0,gap=0,was=0;const t0=performance.now();(function s(){const q=performance.now()-t0;let k='';for(const e of document.querySelectorAll('div')){const y=e.style;const c=y.transform||y.opacity||y.animationName?getComputedStyle(e):null;if(!c)continue;const b=e.getBoundingClientRect();if(b.width<30||b.height<20)continue;if(c.transform!=='none'||(c.opacity!=='1'&&c.opacity!=='0'))k+=c.opacity.slice(0,5)+c.transform+Math.round(b.x)+';'}if(k&&!seen.has(k)){seen.add(k);first=first||q;last=q;if(was&&q<600)gap=Math.max(gap,q-was)}was=q;n++;go&&requestAnimationFrame(s)})();hit(${JSON.stringify(t)});const at=location.pathname;await wait(${ms});go=false;return at+': '+seen.size+' different frames, '+Math.round(first)+' to '+Math.round(last)+' ms, longest pause '+Math.round(gap)+' ms'`);
await seed(); await go('/home');
for(const [from,t] of [['/home','Specials'],['/home','Points'],['/home','My profile'],['/home','Use card'],['/home','Send points'],['/profile','Your details'],['/profile','The stores'],['/welcome','Create account']].slice(0,process.argv[4]?5:7)){await go(from);await wait(900);if(from==='/home'&&/^(Points|Use card|Send points)$/.test(t))await ev(`hit('Show your points');await wait(900)`);await step(from+' > '+t,()=>move(t))}
await go('/home'); await hit('My profile',900); await step('back',()=>move('Back')); R.at=await at();
await go('/home'); await wait(800); ev(`hit('My profile')`); await wait(110); await shot('mid1'); await wait(700); await shot('end');
await hit('Back',900); await hit('Specials',700); ev(`const h=[...document.querySelectorAll('[aria-label=Home]')].at(-1);h.click()`); await wait(400); R.homeReplays=await ev(`return document.getAnimations().filter(a=>a.animationName&&a.playState==='running').length+' entrances running again on Home'`);
const slid=(f)=>ev(`${f};let n=0;const t0=performance.now();history.back();while(performance.now()-t0<350){await new Promise(requestAnimationFrame);if([...document.querySelectorAll('div')].some(e=>{const m=/translateX\\(([\\d.-]+)px/.exec(e.style.transform);return m&&Math.abs(m[1])>2&&e.getBoundingClientRect().height>700}))n++}return n+' sliding frames, '+location.pathname`);
await go('/home'); await hit('My profile',900); R.backButton=await slid(''); await hit('My profile',900); R.safariSwipe=await slid(`Object.defineProperty(PopStateEvent.prototype,'hasUAVisualTransition',{configurable:true,get:()=>true})`);

R.errors=errs; console.log(JSON.stringify(R,null,1)); ws.close(); ch.kill();
