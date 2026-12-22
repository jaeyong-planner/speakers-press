import {test} from 'node:test';
import assert from 'node:assert/strict';
import {randomBytes} from 'node:crypto';
import {execFile} from 'node:child_process';
import redis from '../lib/redis-store.js';
import {install,snapshot} from '../scripts/press-catalog.mjs';
import {login,setup,call,publicPage,mock} from './_admin-helpers.mjs';
import contact from '../api/contact.js';

test('Press catalog, rollback on conflict, inquiries and administrator in isolated Redis',async()=>{
  const container='spbk-test-'+randomBytes(5).toString('hex');
  const docker=(args,stdin='')=>new Promise((resolve,reject)=>{
    const child=execFile('docker',args,{windowsHide:true},(e,out)=>e?reject(e):resolve(out.trim()));
    child.stdin.end(stdin);
  });
  await docker(['run','--rm','-d','--network','none','--name',container,'redis:7-alpine']);
  const prev=globalThis.fetch;
  try {
    const run=async(...args)=>{
      const body=args.map(v=>JSON.stringify(String(v))).join(' ')+'\n';
      const out=await docker(['exec','-i',container,'redis-cli','--json'],body);
      return JSON.parse(out);
    };
    const secret=randomBytes(32);
    const s=redis.redisStore(run,secret);
    const data=snapshot();
    await assert.rejects(s.listBooks(),/press_store_error/);
    await install(run,data);
    await assert.rejects(install(run,snapshot()),/protected/);
    assert.deepEqual((await s.publicCatalog()).posts,data.posts);
    const b=data.books[0],before=await run('GET',redis.CATALOG);
    await assert.rejects(s.deleteBook(b.id),/book_in_use/);
    await assert.rejects(s.updateBook(b.id,{slug:data.books[1].slug}),/conflict/);
    assert.equal(await run('GET',redis.CATALOG),before);
    const p=data.posts.find(p=>p.book===b.slug);
    await Promise.all([s.updateBook(b.id,{slug:'new-name'}),s.updatePost(p.id,{status:'draft'})]);
    assert.equal((await s.getPost(p.id)).book,'new-name');
    assert(!(await s.publicPosts()).some(v=>v.id===p.id));
    await s.updatePost(p.id,{status:'scheduled',publish_at:'2031-01-01T00:00:00Z'});
    assert(!(await s.publicPosts('2030')).some(v=>v.id===p.id));
    assert((await s.publicPosts('2032')).some(v=>v.id===p.id));
    assert.equal(await s.rateHit('unit',60),1);
    assert.equal(await s.rateHit('unit',60),2);
    assert.equal(await s.ratePeek('unit'),2);
    assert((await run('TTL','spbk:v1:rate:unit'))>0);
    setup();
    Object.assign(process.env,{KV_REST_API_URL:'https://isolated.upstash.io',KV_REST_API_TOKEN:'local',SPEAKERS_STORE:'redis',PRESS_RECORD_KEY:secret.toString('base64')});
    globalThis.fetch=async(url,init)=>{
      assert.equal(url,'https://isolated.upstash.io');
      return Response.json({result:await run(...JSON.parse(init.body))});
    };
    const ctx=await login();
    assert.equal((await call('GET','/api/admin/inquiries')).status,401);
    const res=mock();
    await contact({method:'POST',headers:{host:'127.0.0.1'},body:{email:['test','example.invalid'].join('@'),message:'sample message',subject:'테스트',elapsed:2100}},res);
    assert.equal(res.statusCode,200);
    const id=JSON.parse(res.body).id;
    assert.equal((await s.listInquiries({q:'sample'})).length,1);
    assert.equal((await s.updateInquiry(id,{status:'read'})).status,'read');
    assert(!(await run('GET','spbk:v1:inquiry:'+id)).includes('sample'));
    assert.equal((await call('GET','/api/admin/inquiries',ctx)).status,200);
    assert.equal((await publicPage('blog','/api/public/blog?pathname=/blog')).status,200);
    await call('POST','/api/admin/logout',ctx);
    assert.equal((await call('GET','/api/admin/inquiries',ctx)).status,401);
  } finally {globalThis.fetch=prev;await docker(['stop',container]);}
});
