// Opens every page at two phone sizes: as a member, with larger text, as someone who joined today, and as someone who hasn't yet. The pages that turn red are opened again in a month that is over its budget.
// Fails on wording that doesn't belong, text cut off or past the edge, words split over two lines, targets too small to tap, and controls without a name.
const who=process.argv[4]||'member', part=+(process.argv[5]||0), KEY='smartbuy:member:t@t', day=new Date().toLocaleDateString('sv');
const MEMBER='/home,/ask,/compare,/next,/paste,/report,/year,/settings,/lost,/review,/aim,/birthday,/braai,/shop,/shop?end=1,/arrived,/list,/specials,/specials?aisle=Combos,/specials?view=win,/specials?view=offers,/card,/spending,/rewards,/stores,/store,/branch/Olympia,/branch/Katutura,/promise,/about,/alerts,/help?q=balance,/profile,/points,/send,/competition/trolley,/till,/activity,/badges,/levels,/saved,/slips,/stamps,/scan,/read-slip,/offer/coffee,/offer/bread?free=bakery,/product/rice,/install,/details,/nothing-here';
const OVER='/over-budget,/spending,/profile,/home,/alerts,/next,/list,/shop?end=1';
// One thing in the trolley and two still to get, so the list, the shop and its end have something in them. The empty ones are opened as someone who joined today.
const LIST={hearts:['bread','rice'],list:{qty:{},got:['bread'],extras:[{id:'own-1',name:'Long life full cream milk',aisle:'Fresh'}]}};
const NEW='/home,/specials,/card,/spending,/rewards,/points,/activity,/alerts,/list,/shop,/next,/review,/year,/slips,/stamps,/badges,/levels,/birthday,/arrived,/send,/scan,/ask,/profile,/settings,/details,/aim,/braai,/specials?view=offers,/specials?view=win,/competition/trolley,/product/rice';
const words=async q=>{const t=await ev(`return document.body.innerText+' '+document.title+' '+[...document.querySelectorAll('[aria-label]')].map(e=>e.getAttribute('aria-label')).join(' ')`),m=t.match(BAD);if(m)R['words '+q]='ERR '+t.slice(Math.max(0,m.index-40),m.index+40)};
const keep=m=>ev(`localStorage.setItem('smartbuy:intro','true');localStorage.setItem('smartbuy:who','"t@t"');localStorage.setItem('${KEY}',${JSON.stringify(JSON.stringify(m))})`);
const both=async(q,name)=>{for(const [w,h] of [[393,852],[320,640]]){await size(w,h);if(w===393){await go(q);await words(q)}else await wait(350);await sound(w+' '+name);await shot(name+(w===393?'':'_320'))}R.n=(R.n||0)+1}, file=q=>q.replace(/[^a-z0-9]/gi,'_');
await go('/');
if(who==='member'||who==='large'){const big=who==='large',m={...ME(),...LIST,...(big?{prefs:{large:true}}:{})},mine=(_,i)=>i%3===part;await keep(m);for(const q of MEMBER.split(',').filter(mine))await both(q,(big?'l':'w')+file(q));await keep({...m,budget:50000});for(const q of OVER.split(',').filter(mine)){await both(q,(big?'l':'w')+'_over'+file(q));if(await at()!==q.split('?')[0])R['over '+q]='ERR '+await at()}}
if(who==='new'){const m=ME({joined:'new'});await keep({...m,points:{v:2,on:day,earned:0,bonus:0,bought:0,by:{},log:[]}});for(const q of NEW.split(',').filter((_,i)=>i%2===part))await both(q,'n'+file(q))}
if(who==='out'){
  await ev(`localStorage.clear()`); await both('/welcome','o_opening');
  const draft=n=>({me:{email:'t@t',first:'Tuli',last:'Nangolo',mobile:'812345678',joined:n>3?'new':'',card:n>3?'SB-4071-8820':'',age:'adult',birth:3,house:'two',also:[],goal:'budget',likes:['Pantry'],avoid:[],rhythm:''},step:n,home:null,budget:null});
  for(let n=1;n<=10;n++){await ev(`localStorage.setItem('smartbuy:intro','true');localStorage.setItem('smartbuy:draft',${JSON.stringify(JSON.stringify(draft(n)))})`);await both('/join/'+n,'o_join'+n);if(await at()!=='/join/'+n)R['step '+n]='ERR '+await at()}
  await ev(`localStorage.removeItem('smartbuy:draft')`); for(const [q,n] of [['/welcome','o_welcome'],['/sign-in','o_signin'],['/about','o_about'],['/home','o_home']])await both(q,n);
}
R.errors=errs; console.log(JSON.stringify(R,null,1)); ws.close(); ch.kill();
