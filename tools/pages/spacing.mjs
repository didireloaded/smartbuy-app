// Measures the room around things on every page.
// Inside a card nothing starts closer than 16 to its sides, unless it runs right to the edge.
// A heading is nearer to what it names than to what came before it.
// Cards under each other are 8, 16 or 24 apart, and words that stand on the page itself share one left edge.
const W=+process.argv[4],H=+process.argv[5],part='abcd'.indexOf(process.argv[6]||'a'),KEY='smartbuy:member:t@t';
const PAGES='/home,/specials,/specials?view=offers,/specials?view=win,/card,/spending,/rewards,/list,/shop,/shop?end=1,/next,/ask,/compare,/paste,/report,/review,/year,/aim,/birthday,/braai,/profile,/settings,/details,/lost,/alerts,/help,/points,/activity,/send,/levels,/badges,/slips,/stamps,/scan,/read-slip,/product/rice,/competition/trolley,/store,/stores,/branch/Katutura,/promise,/about,/install,/join/2,/join/3,/join/4,/join/5,/join/6,/join/7,/join/8,/join/9,/join/10,/sign-in'.split(',').filter((_,i)=>i%4===part);
const member={...ME(),home:'Katutura',hearts:['bread','rice'],list:{qty:{},got:['bread'],extras:[{id:'own-1',name:'Long life full cream milk',aisle:'Fresh'}]}};
const draft=n=>({me:{email:'t@t',first:'Tuli',last:'Nangolo',mobile:'812345678',joined:n>3?'new':'',card:n>3?'SB-4071-8820':'',age:'adult',birth:3,house:'two',also:[],goal:'budget',likes:['Pantry'],avoid:[],rhythm:''},step:n,home:null,budget:null});
const keep=(k,v)=>ev(`localStorage.setItem(${JSON.stringify(k)},${JSON.stringify(JSON.stringify(v))})`);
const TALL=`const s=[...document.querySelectorAll('div')].filter(e=>vis(e)&&/auto|scroll/.test(getComputedStyle(e).overflowY)&&e.clientHeight>200&&e.clientWidth>innerWidth*.8).sort((a,b)=>b.clientHeight-a.clientHeight)[0];return s?innerHeight-s.clientHeight+s.scrollHeight:innerHeight`;
const FAULTS=`const W=innerWidth,out=[],r=Math.round,css=getComputedStyle,name=e=>(e.innerText||e.getAttribute('aria-label')||'').replace(/\\s+/g,' ').trim().slice(0,24);
const solid=e=>{const k=css(e);return !/^(rgba\\(0, 0, 0, 0\\)|transparent)$/.test(k.backgroundColor)||parseFloat(k.borderTopWidth)>0};
const textBox=e=>{const g=document.createRange();g.selectNodeContents(e);return g.getBoundingClientRect()};
const ink=(box,own)=>{const got=[];(function go(e){for(const n of e.childNodes){if(n.nodeType===3){if(n.data.trim()){const g=document.createRange();g.selectNodeContents(n);for(const b of g.getClientRects())if(b.width>1)got.push(b)}continue}if(n.nodeType!==1)continue;const k=css(n),b=n.getBoundingClientRect();if(k.display==='none'||k.visibility==='hidden'||k.position==='absolute'||+k.opacity<.05)continue;if(/^(svg|img|input|textarea)$/i.test(n.tagName)||solid(n)&&b.width>4&&b.height>4){if(b.width>1&&!(n.getAttribute('aria-label')||'').startsWith('Barcode'))got.push(b);continue}go(n)}})(box);return got};
const all=[...document.querySelectorAll('div,span,h1,h2,h3,button,a')].filter(vis);
const cards=all.filter(e=>{const b=e.getBoundingClientRect(),k=css(e);return solid(e)&&b.width>=120&&b.width<W-8&&b.height>=56&&parseFloat(k.borderTopLeftRadius)>=16&&parseFloat(k.borderTopLeftRadius)<b.height/2-2&&!e.querySelector(':scope>input,:scope>textarea')});
for(const c of cards){const b=c.getBoundingClientRect(),i=ink(c);if(!i.length)continue;const left=r(Math.min(...i.map(x=>x.left))-b.left),right=r(b.right-Math.max(...i.map(x=>x.right)));if(left>1&&left<15)out.push('inside '+name(c)+' starts at '+left);if(right>1&&right<15)out.push('inside '+name(c)+' ends at '+right)}
const inCard=e=>{for(let x=e.parentElement;x;x=x.parentElement){const b=x.getBoundingClientRect(),k=css(x);if(k.backgroundColor==='rgb(225, 0, 32)'||b.width<W-8&&(solid(x)||k.overflow==='hidden'&&parseFloat(k.borderTopLeftRadius)>=16))return x;if([...x.children].some(o=>o.tagName==='svg'&&css(o).position==='absolute'&&o.getBoundingClientRect().width>=W-8))return x}return null};
const middle=e=>{let x=e.parentElement;for(let i=0;x&&i<3;i++,x=x.parentElement){const k=css(x),b=x.getBoundingClientRect(),t=textBox(e);if(k.flexDirection==='column'&&k.alignItems==='center'&&b.width<W/2&&Math.abs((t.left+t.right)-(b.left+b.right))<4)return true}return false};
const room=e=>{for(let x=e.parentElement;x;x=x.parentElement)if(/auto|scroll/.test(css(x).overflowY)&&x.clientHeight>200)return x;return null};
const sideways=e=>{for(let x=e.parentElement;x;x=x.parentElement)if(x.scrollWidth>x.clientWidth+2&&/auto|scroll/.test(css(x).overflowX))return true;return false};
const pinned=e=>!!e.closest('[role=tablist]')||(()=>{for(let x=e;x;x=x.parentElement)if(/absolute|fixed/.test(css(x).position)&&x.getBoundingClientRect().height<200&&x.getBoundingClientRect().width>W*.8)return true;return false})();
const leaves=all.filter(e=>!e.querySelector('div,h1,h2,h3')&&e.innerText.trim()&&!e.parentElement.closest('span')&&!(e.tagName==='SPAN'));
const free=leaves.filter(e=>!inCard(e)&&!solid(e)&&!sideways(e)&&!pinned(e));
for(const e of free){const b=textBox(e),own=e.getBoundingClientRect();if(!b.width||b.left<2||b.left>40)continue;const centred=css(e).textAlign==='center'||middle(e)||Math.abs(b.left-(W-b.right))<4;if(!centred&&Math.abs(b.left-20)>1.5)out.push('words '+name(e)+' at '+r(b.left))}
const things=[...cards.filter(e=>!inCard(e)),...all.filter(e=>solid(e)&&!inCard(e)&&!cards.includes(e)&&e.getBoundingClientRect().width<W-8&&e.getBoundingClientRect().height>20&&!pinned(e)),...free].map(e=>[e,free.includes(e)?textBox(e):e.getBoundingClientRect()]);
for(const e of free){const heading=e.closest('h1,h2,h3,[role=heading]');if(!heading||r(parseFloat(css(e).fontSize))>22)continue;const b=textBox(e);let under=1e4,over=1e4;for(const [o,x] of things){if(o===e||e.contains(o)||o.contains(e))continue;if(x.top>=b.bottom-1)under=Math.min(under,x.top-b.bottom);else if(x.bottom<=b.top+1)over=Math.min(over,b.top-x.bottom)}if(under<1e4&&(under>13||over<under+4))out.push('heading '+name(e)+' has '+r(over)+' above and '+r(under)+' under')}
const wide=cards.filter(e=>!inCard(e)&&!pinned(e)&&Math.abs(e.getBoundingClientRect().left-16)<1.5&&e.getBoundingClientRect().width>W-34).map(e=>[e,e.getBoundingClientRect()]).sort((a,b)=>a[1].top-b[1].top);
wide.forEach(([e,b],i)=>{const n=wide[i+1];if(!n||room(e)!==room(n[0]))return;const gap=r(n[1].top-b.bottom);if(gap<=0||gap>40)return;if(things.some(([o,x])=>o!==e&&o!==n[0]&&x.top>=b.bottom-1&&x.bottom<=n[1].top+1))return;if(![8,16,24].includes(gap))out.push('gap '+gap+' between '+name(e)+' and '+name(n[0]))});
return [...new Set(out)]`;
await go('/');await ev(`localStorage.clear()`);await keep('smartbuy:intro',true);
let joining=null;
for(const q of PAGES){const n=q.match(/^\/join\/(\d+)$/)?.[1],out=!!n||q==='/sign-in';
  if(out!==joining){await ev(`localStorage.removeItem('smartbuy:who')`);if(!out){await keep('smartbuy:who','t@t');await keep(KEY,member)}joining=out}
  if(n)await keep('smartbuy:draft',draft(+n));else await ev(`localStorage.removeItem('smartbuy:draft')`);
  await size(W,H);await go(q);const tall=await ev(TALL);await size(W,Math.min(Math.max(H,tall),3400));await wait(400);
  if(await at()!==q.split('?')[0]){R[q]='ERR went to '+await at();continue}
  const f=await ev(FAULTS);if(f.length)R[q]='ERR '+f.join('; ');else R.fine=(R.fine||0)+1;
  await shot(q.replace(/[^a-z0-9]/gi,'_'));
}
R.errors=errs;console.log(JSON.stringify(R,null,1));ws.close();ch.kill();
