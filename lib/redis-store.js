'use strict';
const {randomUUID, randomBytes, createCipheriv, createDecipheriv} = require('node:crypto');
const {createMemory} = require('./store');
const files = require('./press-files');

const ROOT = 'spbk:v1:';
const CATALOG = ROOT + 'catalog';
const invalid = () => Object.assign(new Error('press_store_error'), {status: 503});
const CAS = "if redis.call('GET',KEYS[1])~=ARGV[1] then return 0 end redis.call('SET',KEYS[1],ARGV[2]) return 1";

async function command(...args) {
  const url = process.env.KV_REST_API_URL;
  const token = process.env.KV_REST_API_TOKEN;
  if (!/^https:\/\/[a-z0-9-]+\.upstash\.io\/?$/.test(url) || !token) throw invalid();
  const response = await fetch(url, {
    method: 'POST', redirect: 'error', cache: 'no-store', signal: AbortSignal.timeout(6000),
    headers: {Authorization: 'Bearer ' + token, 'Content-Type':'application/json'},
    body: JSON.stringify(args.map(String))
  });
  if (!response.ok) throw invalid();
  const body = await response.json();
  if (body.error || !Object.hasOwn(body, 'result')) throw invalid();
  return body.result;
}
function seal(key, row, secret) {
  const iv = randomBytes(12);
  const cipher = createCipheriv('aes-256-gcm', secret, iv);
  cipher.setAAD(Buffer.from(key));
  const ciphertext = Buffer.concat([cipher.update(JSON.stringify(row)), cipher.final()]);
  return Buffer.concat([iv,cipher.getAuthTag(),ciphertext]).toString('base64');
}
function open(key, value, secret) {
  if (value == null) return null;
  const bytes = Buffer.from(value,'base64');
  const cipher = createDecipheriv('aes-256-gcm',secret,bytes.subarray(0,12));
  cipher.setAAD(Buffer.from(key));
  cipher.setAuthTag(bytes.subarray(12,28));
  return JSON.parse(Buffer.concat([cipher.update(bytes.subarray(28)),cipher.final()]).toString());
}
function publicInquiry(row) {
  if (!row) return null;
  const {ip_hash, attachment_data, ...safe} = row;
  return safe;
}
function redisStore(run = command, secret = Buffer.from(process.env.PRESS_RECORD_KEY || '', 'base64')) {
  // Only books and articles share a snapshot. A slug change and its dependent posts commit together.
  const catalog = async (write, fn) => {
    for (let i=0; i<6; i++) {
      const before = await run('GET', CATALOG);
      if (!before) throw invalid();
      const data = JSON.parse(before);
      if (!Array.isArray(data.books) || !Array.isArray(data.posts)) throw invalid();
      const result = await fn(createMemory(data));
      if (!write) return result;
      const after = JSON.stringify(data);
      if (Buffer.byteLength(after) > 4000000) throw invalid();
      if (await run('EVAL',CAS,1,CATALOG,before,after)) return result;
    }
    throw invalid();
  };
  const inquiries = ROOT+'inquiries';
  const session = hash=>ROOT+'session:'+hash;
  const valid = hash=>/^[a-f0-9]{64}$/.test(hash);
  const store = {
    kind: 'redis',
    ...files,
    async publicCatalog(now) {
      return catalog(false,async s=>({books:await s.publicBooks(),posts:await s.publicPosts(now)}));
    },
    async insertInquiry(row) {
      const id = row.id || randomUUID();
      const saved = {status:'unread',admin_note:'',...row,id,created_at:new Date().toISOString()};
      const key = ROOT+'inquiry:'+id;
      const lua = "if redis.call('EXISTS',KEYS[1])==1 then return 0 end redis.call('ZADD',KEYS[2],ARGV[1],ARGV[2]); redis.call('SET',KEYS[1],ARGV[3]); return 1";
      if (!await run('EVAL',lua,2,key,inquiries,Date.now(),id,seal(key,saved,secret))) throw invalid();
      return publicInquiry(saved);
    },
    async getInquiry(id) {
      const key = ROOT+'inquiry:'+id;
      return publicInquiry(open(key,await run('GET',key),secret));
    },
    async listInquiries(query={}) {
      const rows = [];
      const q = String(query.q||'').toLowerCase().slice(0,80);
      for (let offset=0; rows.length<200; offset+=50) {
        const ids = await run('ZREVRANGE',inquiries,offset,offset+49);
        if (!ids.length) break;
        const keys = ids.map(id=>ROOT+'inquiry:'+id);
        const values = await run('MGET',...keys);
        for (const [i,v] of values.entries()) {
          const r = open(keys[i],v,secret);
          if (!r || (query.status && r.status!==query.status)) continue;
          if (!q || [r.subject,r.email,r.message,r.admin_note].join('\n').toLowerCase().includes(q)) rows.push(publicInquiry(r));
        }
        if (ids.length<50) break;
      }
      return rows.slice(0,200);
    },
    async updateInquiry(id,patch) {
      const key = ROOT+'inquiry:'+id;
      for (let i=0;i<6;i++) {
        const before = await run('GET',key);
        const row = open(key,before,secret);
        if (!row) return null;
        if (patch.status) row.status=patch.status;
        if (patch.admin_note!=null) row.admin_note=patch.admin_note;
        if (await run('EVAL',CAS,1,key,before,seal(key,row,secret))) return publicInquiry(row);
      }
      throw invalid();
    },
    async createSession(row) {
      const ttl = Date.parse(row.expires_at)-Date.now();
      if (!valid(row.token_hash) || !(ttl>0)) throw invalid();
      const key = session(row.token_hash);
      await run('SET',key,seal(key,{...row,id:randomUUID()},secret),'PX',ttl);
    },
    async getSession(hash) {
      if (!valid(hash)) return null;
      const key = session(hash);
      const row = open(key,await run('GET',key),secret);
      return row && Date.parse(row.expires_at)>Date.now()?row:null;
    },
    async revokeSession(hash) { if (valid(hash)) await run('DEL',session(hash)); },
    async audit(event,meta) {
      const key=ROOT+'audit';
      await run('RPUSH',key,seal(key,{id:randomUUID(),event,meta,created_at:new Date().toISOString()},secret));
    },
    async ratePeek(bucket) {return Number(await run('GET',ROOT+'rate:'+bucket))||0;},
    async rateHit(bucket,seconds) {
      return Number(await run('EVAL',"local n=redis.call('INCR',KEYS[1]); if n==1 then redis.call('EXPIRE',KEYS[1],ARGV[1]) end return n",1,ROOT+'rate:'+bucket,seconds));
    }
  };
  for (const name of ['listBooks','publicBooks','getBook','getBookBySlug','insertBook','updateBook','deleteBook','publicPosts','adminPosts','getPost','getPostBySlug','insertPost','updatePost','deletePost']) {
    store[name]=(...args)=>catalog(/^(insert|update|delete)/.test(name),s=>s[name](...args));
  }
  return store;
}
module.exports={redisStore,command,CATALOG};
