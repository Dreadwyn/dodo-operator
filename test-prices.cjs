
const {chromium}=require(process.env.PLAYWRIGHT_MODULE);
const assert=require('node:assert/strict'), {pathToFileURL}=require('url'),path=require('path');
(async()=>{const browser=await chromium.launch({executablePath:process.env.EDGE_PATH,headless:true});
try{
const c=await browser.newContext({viewport:{width:360,height:800},isMobile:true,hasTouch:true});
await c.route('**/*',r=>r.request().url().startsWith('file:')||r.request().url().startsWith('data:')?r.continue():r.abort());
const p=await c.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));
await p.goto(pathToFileURL(path.join(__dirname,'index.html')).href+'#prices');
await p.getByRole('heading',{name:'Цены по категориям',exact:true}).waitFor();
const count=await p.evaluate(()=>{let n=0;for(const cat of priceCategories.slice(1)){const a=priceScope(cat),g=priceGroups(a),q=priceQuestions(cat);
if(g.flatMap(x=>x[1]).length!==a.length||q.length!==a.length||q.some(x=>x.length!==4||new Set(x.slice(1)).size!==3||!a.some(y=>x[0]==='Цена: '+y.n+'?'&&x[1]===y.p)))throw Error(cat);
n+=a.length;}return n;});assert.equal(count,168);
await p.getByRole('button',{name:/Соусы 6 поз/}).click();
assert.equal(await p.locator('.price-group').count(),1);
await p.locator('.price-group summary').click();assert(await p.getByText('Соус Сырный',{exact:true}).isVisible());
await p.getByRole('button',{name:'Все 6 позиций'}).click();
for(let i=0;i<6;i++){await p.locator('.opt').filter({hasText:'45 сом'}).click();await p.getByRole('button',{name:i===5?'Показать результат':'Дальше',exact:true}).click();}
assert.equal(await p.locator('.num').innerText(),'6/6');await p.getByRole('button',{name:'К категориям цен'}).click();assert(await p.getByRole('button',{name:/Соусы 6 поз.*6\/6/}).count());await p.reload();await p.getByRole('button',{name:/Соусы 6 поз.*6\/6/}).waitFor();
await p.getByRole('button',{name:/Пиццы 42 поз/}).click();assert(await p.locator('.price-group').count()>1);
await p.getByRole('button',{name:'Тест: 15 вопросов'}).click();await p.locator('.opt').first().click();assert(await p.locator('.opt.is-ok').count()===1);await p.getByRole('button',{name:'Назад'}).click();
assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
await p.getByRole('button',{name:'К спринту вдвоём'}).click();await p.getByRole('heading',{name:'Спринт знаний'}).waitFor();assert.equal(errors.length,0);console.log(JSON.stringify({count,categories:7,groups:true,quiz:true,reload:true,mobile:true,sprint:true,errors}));
}finally{await browser.close()}})().catch(e=>{console.error(e);process.exit(1)});

