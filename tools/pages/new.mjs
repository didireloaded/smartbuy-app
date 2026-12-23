const seed=async(o)=>{await go('/');await ev(`localStorage.setItem('smartbuy:who','"t@t"');localStorage.setItem('smartbuy:member:t@t',${JSON.stringify(JSON.stringify(ME(o)))})`)};


const S=n=>shot('n_'+n); await go('/join/1'); await type('Email','new'); await type('Password','p'); await hit('Continue'); await type('First name','Ana'); await type('Mobile number','0815550000'); await hit('Continue'); await hit('No, I’m new'); await hit('Continue'); await hit('Skip'); 
await hit('Two of us'); await S('6'); await hit('Continue'); await hit('Skip'); await hit('Fresh'); await hit('Pantry'); await hit('Back'); await hit('Continue'); R.keptOnBack=await ev(`return [...document.querySelectorAll('[role=checkbox][aria-checked=true]')].filter(vis).map(e=>e.getAttribute('aria-label')).join()`); await hit('Skip'); await hit('Skip'); await hit('Skip'); await hit('Skip',1500);
R.ready=await at()+' '+(await body(300)); await S('ready'); await hit('Open SmartBuy',1000); await S('home'); for(const p of ['/card','/spending','/rewards','/stamps','/points','/send','/scan']){await go(p);R[p]=(await body(170));const a=await audit();if(a.length)R['a'+p]=a} 
await go('/card'); await S('card'); await go('/details'); for(const l of ['You shop for','You buy most','Your branch','Monthly budget','Mobile number','Age']){await hit(l);R['edit '+l]=await at()+' '+await has('Save');await hit('Save')} R.after=await at();
await go('/read-slip'); R.readslip=await body(150); await go('/send'); R.send=await body(100);
await seed(); await go('/send'); await type('Their mobile number','081 234 5678'); await hit('Continue'); R.own=await has('This is your own number'); await type('Their mobile number','0817654321'); await hit('Continue'); await hit('Send N$',900); R.sent=await body(200); await hit('Done'); await go('/home'); R.balanceKept=await body(120);
await go('/install'); await S('install'); await go('/about'); await S('about'); await go('/specials'); R.aisles=await ev(`return [...document.querySelectorAll('[role=button]')].filter(vis).map(e=>e.getAttribute('aria-label')).filter(x=>/^(Fresh|Bakery|Butchery|Pantry|Household|Combos|All aisles)$/.test(x)).join()`); await S('specials');
await go('/states'); R.states=await at();

R.errors=errs; console.log(JSON.stringify(R,null,1)); ws.close(); ch.kill();
