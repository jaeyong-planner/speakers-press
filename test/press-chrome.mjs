// Run from the repository root with Playwright Core and installed Google Chrome.
import {createRequire} from 'node:module';
import {pathToFileURL} from 'node:url';
import {resolve} from 'node:path';
import assert from 'node:assert/strict';
import {start} from '../serve.mjs';
import {snapshot} from '../scripts/press-catalog.mjs';
import {memoryStore} from '../lib/store.js';
const {chromium} = createRequire(import.meta.url)('playwright-core');
const live = process.env.PRESS_QA_URL;
if (live && !/^https:\/\/(spbk\.kr|speakers-press-[a-z0-9-]+\.vercel\.app)$/.test(live)) throw Error('QA origin');
const browser=await chromium.launch({channel:'chrome',headless:true});
const errors=[];
let server;
try {
 if (!live) {
   process.env.SPEAKERS_STORE='memory';
   const s=memoryStore();
   for(const p of snapshot().posts)await s.insertPost(p);
   server=start(0);
   if (!server.listening) await new Promise(r=>server.once('listening',r));
 }
 const url=live||'http://127.0.0.1:'+server.address().port;
 const paths=['/','/blog','/contact','/admin','/books/aiux','/blog/'+snapshot().posts[0].slug];
 for(const width of [375,1440]){
   const page=await browser.newPage({viewport:{width,height:900},locale:'ko-KR'});
   page.setDefaultTimeout(6000);
   page.on('pageerror',e=>errors.push(e.name+' '+e.message.slice(0,70)));
   page.on('requestfailed',r=>errors.push([r.url().split('?')[0].split('/').pop(),r.failure().errorText]));
   page.on('console',m=>{if(m.type()==='error')errors.push(m.text().replace(/https?:\S+/g,'').slice(0,120))});
   page.on('response',r=>{if(r.status()>=400)errors.push([r.status(),new URL(r.url()).pathname.slice(0,60)])});
   for(const path of live?paths:['file',...paths]){
    const target=path==='file'?pathToFileURL(resolve('index.html')).href:url+path;
    const resp=await page.goto(target,{waitUntil:'load',timeout:20000});
    if(path!=='file')assert.equal(resp.status(),200);
    await page.evaluate(()=>document.fonts.ready);
    const info=await page.evaluate(()=>[document.documentElement.scrollWidth-innerWidth,document.title.slice(0,15)]);
    console.log(width,path,info);
    if(info[0]>0)errors.push([path,width,info[0]]);
    if (path==='/contact'){
      await page.locator('#contact-form').waitFor();
      await page.locator('.submit-btn').click();
      await page.locator('#cf-subject[aria-invalid="true"]').waitFor();
      await page.locator('#cf-subject').fill('테스트');
      await page.locator('#cf-email').fill(['test','example.invalid'].join('@'));
      await page.locator('#cf-message').fill('가'.repeat(5001));
      assert.equal((await page.locator('#cf-message').inputValue()).length,5000);
      if (!live) {
        await page.locator('#cf-message').fill('로컬 기능 검증입니다.');
        await page.waitForFunction(()=>performance.now()>2400);
        await page.locator('.submit-btn').click();
        await page.getByText(/문의가 접수되었습니다/).waitFor();
        assert.equal(await page.locator('#cf-email').inputValue(),'');
      }
    }
   }
   await page.close();
 }
}finally{await browser.close();server?.close();console.log('errors',errors.length,errors.slice(0,10))}
assert.equal(errors.length,0);
