import { createServer } from 'node:http'; import { readFile, writeFile, mkdir } from 'node:fs/promises'; import { createRequire } from 'node:module'; import { join } from 'node:path';
const D=import.meta.dirname, R=join(D,'../..'), O=D+'/work';
const { chromium } = createRequire(R+'/marketing/intro-video/x.js')('playwright-core');
const sv=createServer(async(q,r)=>{const u=q.url.split('?')[0];try{const b=await readFile(u.startsWith('/site/')?R+u:D+u);r.writeHead(200,{'content-type':u.endsWith('html')?'text/html':u.endsWith('js')?'text/javascript':u.endsWith('svg')?'image/svg+xml':'application/octet-stream'});r.end(b)}catch{r.writeHead(404);r.end()}}).listen(0,'127.0.0.1');await new Promise(r=>sv.once('listening',r));
const P=JSON.parse(await readFile(O+'/plan.json')), b=await chromium.launch({channel:'chrome'}), only=process.argv[2].split(',').map(Number), mode=process.argv[3]||'all';
await Promise.all(only.map(async n=>{const p=P[n], g=await b.newPage({viewport:{width:1080,height:1920}});g.on('pageerror',e=>console.log('ERR',e.message));await g.goto(`http://127.0.0.1:${sv.address().port}/page.html`);await g.evaluate(p=>window.load(p),p);
 const d=`${O}/o${n}`;await mkdir(d,{recursive:true});const seen=new Map(),rows=[],bad=new Set(),N=Math.round(p.dur*p.fps);
 const st=await g.evaluate(([N,f])=>Array.from({length:N},(_,i)=>window.at(i/f)),[N,p.fps]);
 for(let i=0;i<N;i++){const s=st[i];if(!seen.has(s.key)){const id=seen.size;seen.set(s.key,id);await g.evaluate(s=>window.draw(s),s);if(s.el.every(x=>x===1||x===0))(await g.evaluate(()=>window.fit())).forEach(x=>bad.add(x));
   await g.screenshot({path:`${d}/${id}.png`,omitBackground:true})}rows.push([seen.get(s.key),s.k,s.v||'',s.map?1:0,s.wide||0])}
 await writeFile(d+'/rows.json',JSON.stringify(rows));console.log(n,'frames',N,'pictures',seen.size,'does not fit:',[...bad])}));
await b.close();process.exit(0);
