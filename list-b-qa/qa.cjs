const {chromium}=require('playwright'), fs=require('fs'), http=require('http'), path=require('path');
const base=path.resolve(__dirname,'..'), manifest=JSON.parse(fs.readFileSync(path.join(__dirname,'manifest.json'))), changed=JSON.parse(fs.readFileSync(path.join(__dirname,'changed.json'))).filter(p=>p.endsWith('.html'));
const mime={'.html':'text/html; charset=utf-8','.css':'text/css','.js':'application/javascript','.webp':'image/webp','.png':'image/png','.xml':'application/xml','.jpg':'image/jpeg','.svg':'image/svg+xml'};
const server=http.createServer((req,res)=>{try{let f=path.join(base,decodeURIComponent(new URL(req.url,'http://localhost').pathname));if(fs.statSync(f).isDirectory())f=path.join(f,'index.html');if(!f.startsWith(base+'/'))throw Error('outside');res.setHeader('content-type',mime[path.extname(f)]||'application/octet-stream');res.end(fs.readFileSync(f))}catch(e){res.statusCode=404;res.end('Not found')}});
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));const origin='http://127.0.0.1:'+server.address().port;
 const browser=await chromium.launch({args:['--no-sandbox','--disable-dev-shm-usage']});
 const tasks=changed.flatMap(file=>[{file,mode:'desktop',width:1440,height:900},{file,mode:'mobile',width:390,height:844}]);const results=[];
 await Promise.all(Array.from({length:4},async()=>{const ctx=await browser.newContext();await ctx.route('**/*',route=>route.request().url().startsWith(origin)?route.continue():route.abort());const page=await ctx.newPage();
 while(tasks.length){const t=tasks.shift(),fail=[],row={...t,fail,cards:0};try{
 await page.setViewportSize({width:t.width,height:t.height});const res=await page.goto(origin+'/'+t.file,{waitUntil:'domcontentloaded'});if(!res.ok())fail.push('HTTP '+res.status());
 await page.evaluate(()=>document.fonts.ready);const content=await page.evaluate(()=>({h1:document.querySelectorAll('h1').length,overflow:document.documentElement.scrollWidth>innerWidth+4,canonical:document.querySelector('link[rel=canonical]')?.href,robots:document.querySelector('meta[name=robots]')?.content,title:document.title,meta:document.querySelector('meta[name=description]')?.content,schemas:[...document.querySelectorAll('script[type="application/ld+json"]')].map(e=>{try{return JSON.parse(e.textContent)}catch{return null}}),broken:[...document.images].filter(x=>x.complete&&!x.naturalWidth).map(x=>x.src),missingAlt:[...document.images].filter(x=>!x.hasAttribute('alt')).length,nav:[...document.querySelectorAll('header a')].some(a=>/blog|learning hub/i.test(a.textContent)),links:[...document.querySelectorAll('a[href]')].map(a=>a.href)}));
 if(content.h1!==1||content.overflow||!content.canonical||!content.title||!content.meta||content.schemas.some(s=>!s)||content.broken.length||content.missingAlt)fail.push('SEO/layout '+JSON.stringify({...content,links:undefined,schemas:undefined}));
 if(!content.nav&&t.file!=='blog.html')fail.push('No Learning Hub nav');
 const article=manifest.find(a=>a.path===t.file);
 if(article){
  if(content.canonical!=='https://eedutran.co.uk/'+t.file||content.robots!=='index,follow'||!content.schemas.some(s=>s?.['@type']==='BlogPosting'))fail.push('Article metadata');
  const details=page.locator('details');if(await details.count()!==1)fail.push('No answers disclosure');else {if(await details.getAttribute('open')!==null)fail.push('Answers initially exposed');await details.locator('summary').click();if(await details.getAttribute('open')===null)fail.push('Answers disclosure failed');}
 }
 for(const l of content.links){if(!l.startsWith(origin))continue;const u=new URL(l);let f=path.join(base,decodeURIComponent(u.pathname));if(fs.existsSync(f)&&fs.statSync(f).isDirectory())f=path.join(f,'index.html');if(!fs.existsSync(f))fail.push('Broken link '+u.pathname)}
 for(const card of await page.locator('.corner-article').all()){
  await card.evaluate(c=>c.scrollIntoView({block:'center',inline:'nearest',behavior:'instant'}));const hit=await card.evaluate(c=>{const a=c.querySelector('a[href]'),r=c.getBoundingClientRect(),h=document.elementFromPoint(r.left+12,r.top+12);return !!h&&h.closest('a[href]')===a});if(!hit)fail.push('Card corner not clickable: '+await card.innerText());else row.cards++;
 }
 if((t.file==='blog.html'||t.file==='blog/maths-corner.html'||article&&article.subject==='Physics')&&t.mode==='mobile'){await page.evaluate(()=>window.scrollTo(0,0));await page.screenshot({path:path.join(__dirname,'qa-'+t.file.replaceAll('/','-')+'.png')});}
 }catch(e){fail.push(String(e))}results.push(row);
 }
 await ctx.close()}));
 await browser.close();server.close();fs.writeFileSync(path.join(__dirname,'qa.json'),JSON.stringify(results,null,2));
 const errors=results.filter(r=>r.fail.length);console.log(JSON.stringify({checks:results.length,errors,cardHitTests:results.reduce((n,r)=>n+r.cards,0)},null,2));if(errors.length)process.exitCode=1;
})().catch(e=>{console.error(e);server.close();process.exit(1)});
