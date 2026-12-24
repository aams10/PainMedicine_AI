const {chromium}=require('playwright');(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});const pg=await b.newPage({viewport:{width:1100,height:720}});const errs=[];pg.on('pageerror',e=>errs.push(e.message));
await pg.goto('file://'+require('path').resolve(__dirname,'../index.html'));await pg.waitForFunction('window.viewer');const S=e=>pg.evaluate('(()=>{const S=viewer.S;return '+e+'})()');const w=()=>pg.waitForTimeout(500);const ok=(n,c,x='')=>console.log(c?'ok  ':'FAIL',n,x);
await w();
await pg.mouse.click(330,300);await w();const t=await pg.textContent('.tag');ok('tap names a structure',t.length>10,t.slice(0,60));
const a=await S('S.cam.az');await pg.mouse.move(300,300);await pg.mouse.down();await pg.mouse.move(420,300,{steps:4});await pg.mouse.up();await w();ok('drag turns model',a!==await S('S.cam.az'));
await pg.click('#modes >> text=MRI');await w();await pg.mouse.click(200,400);await w();ok('tap MRI names tissue',(await pg.textContent('.tag')).length>5,await pg.textContent('.tag'));
await pg.selectOption('#cmp','ct');await w();const c0=await S('S.cur[2]');await pg.mouse.click(200,250);await w();ok('crosshair syncs level',c0!==await S('S.cur[2]'),await pg.locator('.cap').nth(1).textContent());
await pg.click('#modes >> text=Ultrasound');await w();ok('ultrasound opens with 3D',await S("S.b==='anatomy'"));
for(const l of['L1-L2','L2-L3','L3-L4','L4-L5','L5-S1'])for(const v of['pso','ti']){const n=await pg.evaluate(`(()=>{viewer.setLevel('${l}');viewer.setView('${v}');viewer.render();return viewer.S.csf})()`);ok('canal visible '+l+' '+v,n>40,n)}
const bx=await pg.locator('.pane').nth(1).boundingBox();const x0=await S('S.us.x');for(const[f,g]of[[.45,.5],[.4,.6]]){await pg.mouse.click(bx.x+bx.width*f,bx.y+bx.height*g);await w()}ok('tap skin moves probe',x0!==await S('S.us.x'),await S('S.us.x'));
await pg.locator('#usz').fill('1.05');await w();ok('slider moves probe',Math.abs(await S('S.us.z')-1.05)<1e-6);
await pg.click('#modes >> text=X-ray');await w();await pg.click('text=Right oblique');await w();ok('oblique',await S('S.fl.r')===-28);
await pg.click('#modes >> text=Own image');await pg.setInputFiles('#ownf',process.argv[2]);await w();ok('own image loads',await S('S.own&&S.own.width===960'));
ok('no sideways scroll',await pg.evaluate('document.documentElement.scrollWidth<=innerWidth'));ok('no errors',!errs.length,errs.join('|'));await b.close()})()
