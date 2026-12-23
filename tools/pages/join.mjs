const seed=async(o)=>{await go('/');await ev(`localStorage.setItem('smartbuy:who','"t@t"');localStorage.setItem('smartbuy:member:t@t',${JSON.stringify(JSON.stringify(ME(o)))})`)};

const W=+(process.argv[4]||393),H=+(process.argv[5]||852); await size(W,H); const S=n=>shot('j'+W+'_'+n); const A=sound;
await go('/home'); R.guard=await at(); await wait(2200); await hit('Open SmartBuy',1200); await S('welcome'); await A('welcome');
await hit('Create account'); await hit('Continue'); R.empty1=await has('Enter your email'); await S('1err');
await type('Email','whatever'); await hit('Continue'); R.nopass=await has('Choose a password'); await type('Password','x'); await S('1'); await A(1); await hit('Continue');
R.to2=await at(); await hit('Continue'); R.empty2=await has('Enter your first name'); await type('First name','Tuli'); await type('Surname','Nangolo'); await S('2'); await A(2);
await type('Mobile number','+264 81 234 5678'); await S('3'); await A(3); await hit('Continue'); await hit('Continue'); R.empty4=await has('Choose one to go on'); await hit('Yes, link'); await S('4'); await A(4); await hit('Continue');
await go('/'); R.resumeWelcome=await has('Continue setting up'); await hit('Continue setting up'); R.resumeAt=await at();
await hit('60 or older'); await S('5'); await A(5); await hit('Continue'); await hit('A family'); await S('6'); await A(6); await hit('Continue'); await hit('Catch the'); await A(66); await hit('Continue');
await hit('Household'); await hit('Butchery'); await S('7'); await A(7); await hit('Back'); R.back=await at(); await hit('Continue'); await wait(200); R.kept7=await ev(`return [...document.querySelectorAll('[role=checkbox][aria-checked=true]')].filter(vis).map(e=>e.innerText).join()`);
await hit('Household').catch(()=>{}); if(!(await ev(`return !!([...document.querySelectorAll('[role=checkbox][aria-checked=true]')].filter(vis).length)`))) await hit('Household'); await hit('Continue'); await hit('Skip');
await type('Search branches','khomas'); await wait(200); await hit('Khomasdal,'); await S('8'); await A(8); await hit('Continue'); await S('9'); await A(9); R.suggested=await has('N$2,000','Finish'); await hit('N$100 more'); await hit('Finish',1500);
R.ready=await at(); await S('ready'); await A('ready'); R.readyText=await body(500); await hit('Open SmartBuy',1200); R.home=await at(); await S('home'); await A('home');
R.stored=await ev(`return JSON.stringify(localStorage).includes('"x"')?'PASSWORD KEPT':'no password kept, draft '+localStorage.getItem('smartbuy:draft')`);
await go('/details'); await S('details'); await A('details'); R.details=await body(500); await hit('Name'); await type('First name','Ndapewa'); await hit('Save'); R.edited=await at()+' '+await has('Ndapewa');
await go('/spending'); R.spending=await body(120); await go('/profile'); await S('profile'); await A('profile'); await hit('Sign out',300); await hit('Yes, sign out',1200); R.out=await at();
await go('/profile'); R.locked=await at(); await hit('Sign in'); await type('Email','WHATEVER '); await type('Password','something else'); await S('signin'); await A('signin'); await hit('Sign in',1500); R.again=await at()+' '+(await body(60));
await go('/profile'); await hit('Sign out',300); await hit('Yes, sign out',1000); await hit('Sign in'); await type('Email','new@person'); await type('Password','1'); await hit('Sign in',900); R.unknown=await at();

R.errors=errs; console.log(JSON.stringify(R,null,1)); ws.close(); ch.kill();
