// Films the app's own screens for the launch video, with no prices in them. README.md has the steps.
//   node capture.cjs <out folder>
const { chromium } = require('playwright'); const fs = require('fs'); const out = process.argv[2] ?? '.';
const src = fs.readFileSync(__dirname+'/../../mobile/src/lib/routes.ts','utf8');
const rows=[]; for (const m of src.matchAll(/id: '([a-z]{2}-[a-z]{2})'[\s\S]*?deliveryMethods: \[([^\]]*)\]/g)) for (const d of m[2].match(/'(\w+)'/g)) rows.push({route_id:m[1],delivery_method:d.slice(1,-1)});
console.log('routes', new Set(rows.map(r=>r.route_id)).size, 'us', new Set(rows.filter(r=>r.route_id.startsWith('us-')).map(r=>r.route_id)).size);
(async()=>{
 const b = await chromium.launch(); const c = await b.newContext({viewport:{width:440,height:956},deviceScaleFactor:3,hasTouch:true,colorScheme:'light',locale:'en-US',timezoneId:'America/Los_Angeles'});
 await c.route('**/*', async (route)=>{ const q=route.request(),u=q.url();
  if(u.includes('entry.bundle')){ const r=await route.fetch({timeout:300000}); let t=await r.text(); t=t.replace(/\.getLastNotificationResponse\(\)/g,'.getLastNotificationResponse&&null').replace(/\.isBoldTextEnabled\(\)/g,'.isBoldTextEnabled&&Promise.resolve(false)').replace(/[\w$]+(?:\.[\w$]+)*\.resolveAssetSource\(/g,'globalThis.__ras('); return route.fulfill({response:r,body:t}); }
  if(u.startsWith('http://localhost:9999')){ const h={'access-control-allow-origin':'*','access-control-allow-headers':'*','access-control-allow-methods':'*'}; if(q.method()==='OPTIONS') return route.fulfill({status:204,headers:h}); return route.fulfill({status:200,headers:h,contentType:'application/json',body:JSON.stringify(u.includes('available_routes')?rows:[])}); }
  if(!u.startsWith('http://localhost:8088')) return route.abort(); return route.continue(); });
 await c.addInitScript(()=>{ globalThis.__ras=(x)=>(x&&typeof x==='object'&&x.width?x:{width:4,height:3,uri:x&&x.uri}); for(const [k,v] of [['rb.onboarded','1'],['rb.homeRoute','us-in'],['rb.language','en'],['rb.ageGate','ok'],['rb.remmyConsent.v2','1']]) localStorage.setItem(k,v); });
 const p = await c.newPage(); p.setDefaultTimeout(20000); p.on('pageerror',e=>console.log('ERR',String(e).slice(0,200)));
 const sleep=ms=>new Promise(r=>setTimeout(r,ms));
 const settle=()=>p.evaluate(()=>{for(const el of document.querySelectorAll('div')){const s=el.style;if(s.opacity==='0'||(s.opacity&&Number(s.opacity)<1&&s.transform)){s.opacity='1';s.transform='none';}}});
 const css=()=>p.addStyleTag({content:'[class*="navigationMenuRoot"]{display:none!important} input{outline:none!important;min-width:0!important;max-width:100%!important;caret-color:transparent} html,body{overflow-x:clip}'});
 const snap=async n=>{await settle();await sleep(400);await p.screenshot({path:`${out}/${n}.png`});console.log(n);};
 await p.goto('http://localhost:8088/film',{waitUntil:'load'}); await sleep(5000); await css(); await p.setViewportSize({width:440,height:1300}); await snap('result');
 await p.setViewportSize({width:440,height:956});
 await p.goto('http://localhost:8088/'); await sleep(5000); await css();
 await p.evaluate(()=>{const root=document.querySelector('[class*="nativeTabsContainer"]');let n=0;for(const x of root?.children??[]){if(String(x.className).includes('navigationMenuRoot'))continue;x.style.display=n===0?'flex':'none';x.style.height='100vh';n++;}});
 await snap('start');
 await p.setViewportSize({width:440,height:5200});
 await p.getByRole('button',{name:/^To: /}).first().click({force:true}); await sleep(3000); await snap('sheet');
 await p.getByText('Philippines',{exact:true}).last().click({force:true}); await sleep(1500); await p.setViewportSize({width:440,height:956}); await sleep(500); await snap('picked');
 const box=p.locator('input').first(); await box.fill(''); await sleep(400); await snap('amt0'); for(const [i,k] of ['3','0','0'].entries()){ await box.pressSequentially(k); await snap('amt'+(i+1)); }
 await b.close();
})();
