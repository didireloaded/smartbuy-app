const seed=async(o)=>{await go('/');await ev(`localStorage.setItem('smartbuy:who','"t@t"');localStorage.setItem('smartbuy:member:t@t',${JSON.stringify(JSON.stringify(ME(o)))})`)};



await seed(); await go('/home'); await ev(`const k='smartbuy:member:t@t';const m=JSON.parse(localStorage.getItem(k));localStorage.setItem(k,JSON.stringify(m))`); await go('/stamps'); R.radios=await ev(`return [...document.querySelectorAll('[role=radio]')].filter(vis).map(e=>e.getAttribute('aria-label')).join()`);
const box=await ev(`const e=[...document.querySelectorAll('[role=radio]')].filter(vis)[0];if(!e)return null;e.scrollIntoView({block:'center'});await wait(300);const b=e.getBoundingClientRect();return [b.x+b.width/2,b.y+b.height/2]`);
if(box){const m=(type,x,y)=>send('Input.dispatchMouseEvent',{type,x,y,button:'left',buttons:type==='mouseReleased'?0:1,clickCount:1});await m('mousePressed',box[0],box[1]);await new Promise(r=>setTimeout(r,400));for(let k=1;k<=8;k++){await m('mouseMoved',box[0],box[1]-k*12);await new Promise(r=>setTimeout(r,20))}R.dragging=await ev(`return [...document.querySelectorAll('div')].some(e=>/translateY\\(-[2-9]\\d/.test(e.style.transform))`);await m('mouseReleased',box[0],box[1]-96);await new Promise(r=>setTimeout(r,500));R.picked=await ev(`return [...document.querySelectorAll('[role=radio][aria-checked=true]')].map(e=>e.getAttribute('aria-label')).join()`)}
await shot('stamps');
await go('/points'); await go('/home'); await hit('Show your points',900); ev(`hit('Points')`); await wait(330); await shot('bars_mid'); await wait(900); await shot('bars_end'); await go('/home').then(()=>0); 

R.errors=errs; console.log(JSON.stringify(R,null,1)); ws.close(); ch.kill();
