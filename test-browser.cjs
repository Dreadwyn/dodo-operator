const {chromium}=require(process.env.PLAYWRIGHT_MODULE);
const fs=require('fs'),path=require('path'),url=require('url'),assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.EDGE_PATH,headless:true,args:['--disable-background-networking','--no-first-run']});
 const context=await browser.newContext({viewport:{width:390,height:844},deviceScaleFactor:1,hasTouch:true,isMobile:true,colorScheme:'light'});
 await context.route('**/*',route=>route.request().url().startsWith('file:')||route.request().url().startsWith('data:')?route.continue():route.abort());
 const p=await context.newPage();const errors=[];p.on('pageerror',e=>errors.push(e.message));
 const target=url.pathToFileURL(path.join(__dirname,'index.html')).href;
 await p.goto(target);await p.getByRole('button',{name:'Начать тренировку'}).click();
 await p.screenshot({path:path.join(__dirname,'training-mobile.png'),fullPage:true});
 const state=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('recipe-training-v2')||'{}'));
 const recipe=()=>p.evaluate(()=>trainingCatalog.find(r=>r.name===document.querySelector('.academy-food strong').textContent));
 async function start(mode){await p.getByRole('button',{name:'К режимам',exact:true}).click().catch(()=>{});await p.locator('.academy-mode').filter({hasText:mode}).click();await p.getByRole('button',{name:'Начать урок',exact:true}).click();}
 await p.locator('.academy-mode').filter({hasText:'Выбери состав'}).click();await p.getByRole('button',{name:'Начать урок',exact:true}).click();
 let r=await recipe();
 await p.locator('.academy-choice').filter({hasText:r.ingredients.join(', ')}).click();
 await p.getByRole('button',{name:'Проверить',exact:true}).click();await p.getByText('Верно!',{exact:true}).waitFor();
 assert((await state()).xp===10);
 await p.getByRole('button',{name:'Выйти из урока'}).click();
 await p.locator('.academy-mode').filter({hasText:'Собери состав'}).click();await p.getByRole('button',{name:'Начать урок',exact:true}).click();
 r=await recipe();for(const ing of r.ingredients)await p.locator('.academy-choice').filter({has:p.getByText(ing,{exact:true})}).click();
 await p.screenshot({path:path.join(__dirname,'training-question-mobile.png'),fullPage:true});
 await p.getByRole('button',{name:'Проверить',exact:true}).click();await p.getByText('Верно!',{exact:true}).waitFor();
 await p.getByRole('button',{name:'Выйти из урока'}).click();
 await p.locator('.academy-mode').filter({hasText:'Напиши состав'}).click();await p.getByRole('button',{name:'Начать урок',exact:true}).click();
 r=await recipe();await p.getByRole('textbox',{name:'Напиши состав'}).fill('неверный ингредиент');
 await p.getByRole('button',{name:'Проверить',exact:true}).click();await p.getByText('Запомним вместе',{exact:true}).waitFor();
 assert((await state()).records[r.name].errors>=1);
 await p.getByRole('button',{name:'Дальше',exact:true}).click();
 r=await recipe();await p.getByRole('textbox',{name:'Напиши состав'}).fill([...r.ingredients].reverse().join('; '));
 await p.getByRole('button',{name:'Проверить',exact:true}).click();await p.getByText('Верно!',{exact:true}).waitFor();
 assert((await state()).xp===35);
 // Complete remaining questions incl. the missed recipe; retry must not grant extra XP.
 let steps=0;while(await p.getByRole('button',{name:'Дальше',exact:true}).count()){
   await p.getByRole('button',{name:'Дальше',exact:true}).click();r=await recipe();await p.getByRole('textbox',{name:'Напиши состав'}).fill(r.ingredients.join('\n'));
   await p.getByRole('button',{name:'Проверить',exact:true}).click();await p.getByText('Верно!',{exact:true}).waitFor();assert(++steps<15);
 }
 await p.getByRole('button',{name:'Результат',exact:true}).click();await p.getByText('Урок завершён',{exact:true}).waitFor();
 await p.getByRole('button',{name:'К режимам',exact:true}).click();
 const saved=await state();assert(saved.xp>35);
 await p.reload();await p.getByRole('button',{name:'Составы',exact:true}).click();
 assert.equal((await state()).xp,saved.xp);
 assert(await p.locator('.academy-metric').nth(1).innerText().then(x=>x.includes(String(saved.xp))));
 assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
 // Old navigation and content remain accessible.
 for(const label of ['Карточки','Меню','Шпаргалка','Тесты']){await p.locator('#nav').getByRole('button',{name:label,exact:true}).click();assert(await p.locator('#v').innerText().then(x=>x.length>20));}
 await p.locator('#nav').getByRole('button',{name:'Составы',exact:true}).click();await p.locator('#themeBtn').click();
 await p.screenshot({path:path.join(__dirname,'training-dark-mobile.png'),fullPage:true});
 assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
 assert.deepEqual(errors,[]);
 await context.close();
 const desktop=await browser.newContext({viewport:{width:1280,height:900},colorScheme:'light'});
 await desktop.route('**/*',route=>route.request().url().startsWith('file:')||route.request().url().startsWith('data:')?route.continue():route.abort());
 const page=await desktop.newPage();await page.goto(target);await page.screenshot({path:path.join(__dirname,'training-desktop.png'),fullPage:false});
 assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
 await browser.close();console.log(JSON.stringify({mobile:true,desktop:true,correctModes:3,incorrectFeedback:true,retry:true,persistedXp:saved.xp,legacyNavigation:true,errors}));
})().catch(e=>{console.error(e);process.exit(1)});

