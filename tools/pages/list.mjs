const seed=async(o)=>{await go('/');await ev(`localStorage.setItem('smartbuy:who','"t@t"');localStorage.setItem('smartbuy:member:t@t',${JSON.stringify(JSON.stringify({...ME(),...o}))})`)};

const W=+(process.argv[4]||393), H=+(process.argv[5]||852); await size(W,H); const S=n=>shot('l'+W+'_'+n), T=async(n=420)=>(await body(n)).replace(/ \| /g,'|');
const put=async(t)=>{await ev(`const i=document.querySelector('input[aria-label="Add something to the list"]');i.focus();return 1`);await send('Input.insertText',{text:t});await wait(120);await hit('Add to the list',350)};
await seed({home:'Katutura'});
await step('empty',async()=>{await go('/list');await wait(400);await S('empty');return T()});
await step('typed',async()=>{await put('2 candles');await put('milk');await put('milk');return T()});
await step('hearts',async()=>{await go('/product/coffee');await hit('Add to my shopping list',500);await go('/product/bread');await hit('Add to my shopping list',500);await go('/product/boerewors');await hit('Add to my shopping list',500);await go('/list');await wait(500);await S('list');return T(700)});
await step('tick',async()=>{const r=await ev(`const b=[...document.querySelectorAll('[role=checkbox]')];b.filter(x=>/Farm loaf|Milk|Boerewors/.test(x.getAttribute('aria-label'))).forEach(x=>x.click());return b.map(x=>x.getAttribute('aria-label'))`);await wait(500);await hit('Change Farm loaf',500);await hit('One Farm loaf more',400);await S('tick');return [r,await T(500)]});
await step('home',async()=>{await go('/home');await wait(900);await S('home');return T(200)});
await step('finish',async()=>{await go('/list');await wait(400);await hit('Finish',900);await S('end');await hit('Done',900);await S('done');return T(400)});
await step('undo',async()=>{await hit('Undo',500);return T(300)});
await step('again',async()=>{await hit('Finish',900);await hit('Done',900);await go('/rewards');await wait(500);const r=await T(500);await go('/saved');await wait(500);return [r,await at(),await T(200)]});
await step('audit',async()=>{await go('/list');await wait(300);return [await ev(`return [document.documentElement.scrollWidth,innerWidth,[...document.querySelectorAll('[role=button],[role=checkbox],button')].filter(e=>{const r=e.getBoundingClientRect();return r.width&&(r.width<44||r.height<44)}).map(e=>e.getAttribute('aria-label')||e.innerText)]`)]});
R.errors=errs;console.log(JSON.stringify(R,null,1));ws.close();ch.kill();
