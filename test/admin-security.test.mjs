import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {readFile} from 'node:fs/promises';
import {createRequire} from 'node:module';
import {before, beforeEach, describe, test} from 'node:test';
import {posts, PUBLISHED} from '../blog-src/posts.mjs';

const require = createRequire(import.meta.url);
const admin = require('../api/admin/[[...path]].js');
const contact = require('../api/contact.js');
const {handlePublic, clearPublicCache} = require('../lib/public-blog.js');
const {memoryStore} = require('../lib/store.js');
const {hashPassword, verifyPassword} = require('../lib/password.js');
const {resetRates} = require('../lib/rate.js');
const {kstInputToIso, isoToKstInput} = require('../lib/kst.js');
const {isPublicPost} = require('../lib/visibility.js');
const {rowFromPost} = require('../lib/posts-map.js');

const PASS = 'test-password-correct';
const HIDDEN = ['secret-draft', 'secret-future', 'secret-archived'];

function mock() {
  return {
    statusCode: 0,
    headers: {},
    body: '',
    setHeader(key, value) { this.headers[key] = value; },
    end(body) { this.body = Buffer.isBuffer(body) ? body : (body == null ? '' : String(body)); }
  };
}

function request(method, url, opts) {
  const options = opts || {};
  const headers = {host: '127.0.0.1', 'x-forwarded-for': options.ip || '203.0.113.10'};
  if (options.origin !== false) headers.origin = options.origin || 'http://127.0.0.1';
  if (options.cookie) headers.cookie = options.cookie;
  if (options.csrf) headers['x-csrf-token'] = options.csrf;
  return {method, url, headers, body: options.body == null ? '' : JSON.stringify(options.body)};
}

async function call(handler, method, url, opts) {
  const res = mock();
  await handler(request(method, url, opts), res);
  const text = Buffer.isBuffer(res.body) ? '' : res.body;
  let json = null;
  if (text.startsWith('{')) json = JSON.parse(text);
  return {status: res.statusCode, headers: res.headers, body: res.body, json};
}

function contactBody(extra) {
  return Object.assign({
    subject: '문의 제목',
    email: 'reader' + '@' + 'example.org',
    message: '내용을 충분히 적었습니다.',
    website: '',
    elapsed: 5000
  }, extra || {});
}

function cloneLab(slug, ep, title) {
  const lab = posts.find(post => post.slug === 'cue-atlas-ai-memory-tool');
  const copy = JSON.parse(JSON.stringify(lab));
  copy.slug = slug;
  copy.ep = ep;
  copy.title = title;
  return copy;
}

async function login(ip) {
  const res = await call(admin, 'POST', '/api/admin/login', {body: {password: PASS}, ip});
  assert.equal(res.status, 200, 'login');
  const cookie = res.headers['Set-Cookie'];
  assert.match(cookie, /HttpOnly/);
  assert.match(cookie, /SameSite=Strict/);
  assert.match(cookie, /Path=\//);
  return {cookie: cookie.split(';')[0], csrf: res.json.csrf, raw: cookie};
}

describe('speakers admin security', {concurrency: false}, () => {
  before(() => {
    process.env.ADMIN_PASSWORD_HASH = hashPassword(PASS);
  });

  beforeEach(() => {
    process.env.SPEAKERS_STORE = 'memory';
    delete process.env.SPEAKERS_DB_PROJECT_REF;
    delete process.env.SPEAKERS_DB_PASSWORD;
    delete process.env.CONTACT_DRIVE_WEBHOOK_URL;
    delete process.env.CONTACT_WEBHOOK_SECRET;
    delete process.env.CONTACT_RATE_LIMIT;
    delete process.env.ADMIN_LOGIN_IP_LIMIT;
    delete process.env.ADMIN_LOGIN_GLOBAL_LIMIT;
    delete process.env.VERCEL;
    memoryStore().reset();
    resetRates();
    clearPublicCache();
  });

  test('rejects unauthenticated admin routes', async () => {
    const routes = [
      ['GET', '/api/admin/posts'],
      ['GET', '/api/admin/inquiries'],
      ['POST', '/api/admin/logout'],
      ['POST', '/api/admin/posts'],
      ['PATCH', '/api/admin/inquiries/missing'],
      ['DELETE', '/api/admin/posts/missing'],
      ['GET', '/api/admin/books'],
      ['POST', '/api/admin/books'],
      ['GET', '/api/admin/books/11111111-2222-4333-8444-555555555555'],
      ['PATCH', '/api/admin/books/11111111-2222-4333-8444-555555555555'],
      ['DELETE', '/api/admin/books/11111111-2222-4333-8444-555555555555'],
      ['GET', '/api/admin/posts?board=lab']
    ];
    for (const [method, url] of routes) {
      const res = await call(admin, method, url, {body: {}});
      assert.equal(res.status, 401, method + ' ' + url);
      assert.equal(res.json.code, 'unauthorized');
    }
  });

  test('login rate limit, origin check, and session cookie', async () => {
    const foreign = await call(admin, 'POST', '/api/admin/login', {body: {password: PASS}, origin: 'http://evil.invalid'});
    assert.equal(foreign.status, 403);
    assert.equal(foreign.json.code, 'csrf');

    process.env.ADMIN_LOGIN_IP_LIMIT = '2';
    const wrong = {password: 'not-the-password'};
    assert.equal((await call(admin, 'POST', '/api/admin/login', {body: wrong, ip: '203.0.113.40'})).status, 401);
    assert.equal((await call(admin, 'POST', '/api/admin/login', {body: wrong, ip: '203.0.113.40'})).status, 401);
    const locked = await call(admin, 'POST', '/api/admin/login', {body: wrong, ip: '203.0.113.40'});
    assert.equal(locked.status, 429);
    assert.equal(locked.json.code, 'rate_limited');

    process.env.VERCEL = '1';
    const session = await login('203.0.113.41');
    assert.match(session.raw, /Secure/);
    const events = (await memoryStore().listAudits()).map(row => row.event);
    assert.ok(events.includes('login_failure'));
    assert.ok(events.includes('login_success'));
  });

  test('csrf blocks state changes and a valid token creates a draft', async () => {
    const session = await login('203.0.113.42');
    const draft = {
      slug: 'admin-draft-note',
      book: 'aiux',
      ep: 9,
      title: '관리 초고',
      status: 'draft',
      document: {desc: '짧은 설명', answer: '짧은 답', src: '메모', sections: [], faq: [], figs: []}
    };
    const missing = await call(admin, 'POST', '/api/admin/posts', {cookie: session.cookie, body: draft});
    assert.equal(missing.status, 403);
    const badOrigin = await call(admin, 'POST', '/api/admin/posts', {
      cookie: session.cookie, csrf: session.csrf, origin: 'http://evil.invalid', body: draft
    });
    assert.equal(badOrigin.status, 403);
    const saved = await call(admin, 'POST', '/api/admin/posts', {cookie: session.cookie, csrf: session.csrf, body: draft});
    assert.equal(saved.status, 200, JSON.stringify(saved.json));
    assert.equal(saved.json.post.status, 'draft');
    clearPublicCache();
    const res = mock();
    await handlePublic({method: 'GET', url: '/api/public/blog?format=json', headers: {}}, res, 'blog');
    const slugs = JSON.parse(res.body).slugs;
    assert.equal(slugs.includes('admin-draft-note'), false);
    const out = await call(admin, 'POST', '/api/admin/logout', {cookie: session.cookie, csrf: session.csrf, body: {}});
    assert.equal(out.status, 200);
    assert.match(out.headers['Set-Cookie'], /Max-Age=0/);
    const again = await call(admin, 'GET', '/api/admin/session', {cookie: session.cookie});
    assert.equal(again.status, 401);
  });

  test('scheduled visibility gate hides drafts and future posts', async () => {
    const store = memoryStore();
    const past = rowFromPost(cloneLab('visible-past-schedule', 9, '지난 예약 글'), PUBLISHED);
    past.status = 'scheduled';
    past.publish_at = new Date(Date.now() - 86400000).toISOString();
    const future = rowFromPost(cloneLab('secret-future', 8, '미래 예약 글'), PUBLISHED);
    future.status = 'scheduled';
    future.publish_at = new Date(Date.now() + 30 * 86400000).toISOString();
    const draft = rowFromPost(cloneLab('secret-draft', 7, '비공개 초고'), PUBLISHED);
    draft.status = 'draft';
    const archived = rowFromPost(cloneLab('secret-archived', 6, '보관된 글'), PUBLISHED);
    archived.status = 'archived';
    await store.insertPost(past);
    await store.insertPost(future);
    await store.insertPost(draft);
    await store.insertPost(archived);

    const jsonRes = mock();
    await handlePublic({method: 'GET', url: '/api/public/blog?format=json', headers: {}}, jsonRes, 'blog');
    assert.deepEqual(JSON.parse(jsonRes.body).slugs, ['visible-past-schedule']);

    async function page(kind, url) {
      const res = mock();
      await handlePublic({method: 'GET', url, headers: {}}, res, kind);
      return res;
    }
    const index = await page('blog', '/api/public/blog?pathname=' + encodeURIComponent('/blog'));
    assert.equal(index.statusCode, 200);
    assert.match(String(index.body), /지난 예약 글/);
    for (const slug of HIDDEN) assert.equal(String(index.body).includes(slug), false, slug);

    const series = await page('blog', '/api/public/blog?pathname=' + encodeURIComponent('/blog/series/carrotcap-lab'));
    assert.equal(series.statusCode, 200);
    assert.match(String(series.body), /지난 예약 글/);
    assert.equal(String(series.body).includes('비공개 초고'), false);

    const visible = await page('blog', '/api/public/blog?pathname=' + encodeURIComponent('/blog/visible-past-schedule'));
    assert.equal(visible.statusCode, 200);
    assert.match(String(visible.body), /BlogPosting/);
    assert.match(String(visible.body), /FAQPage/);

    const hidden = await page('blog', '/api/public/blog?pathname=' + encodeURIComponent('/blog/secret-draft'));
    assert.equal(hidden.statusCode, 404);
    assert.equal(String(hidden.body).includes('비공개 초고'), false);

    const sitemap = await page('sitemap', '/sitemap.xml');
    const xml = String(sitemap.body);
    assert.match(xml, /visible-past-schedule/);
    for (const slug of HIDDEN) assert.equal(xml.includes(slug), false, slug);

    const llms = await page('llms', '/llms.txt');
    assert.match(String(llms.body), /지난 예약 글/);
    for (const slug of HIDDEN) assert.equal(String(llms.body).includes(slug), false, slug);

    const app = await page('app', '/app.js');
    const script = String(app.body);
    const listed = JSON.parse(script.match(/const blogPosts = (\[[\s\S]*?\]);/)[1]);
    assert.deepEqual(listed.map(post => post.slug), ['visible-past-schedule']);
  });

  test('contact validation, mime allowlist, xss, rate limit, and signed download', async () => {
    const xss = '<script>alert(1)</script> 안녕하세요';
    const cleaned = contact.validate(contactBody({message: xss}));
    assert.equal(cleaned.error, undefined);
    assert.equal(cleaned.value.message.includes('<'), false);
    assert.equal(cleaned.value.message.includes('>'), false);
    assert.match(cleaned.value.message, /alert\(1\)/);

    assert.equal(contact.validate(contactBody({file: {name: 'a.html', type: 'text/html', data: Buffer.from('hello').toString('base64')}})).error, 'file_type');
    assert.equal(contact.validate(contactBody({file: {name: 'a.pdf', type: 'text/html', data: Buffer.from('hello').toString('base64')}})).error, 'file_type');
    assert.equal(contact.validate(contactBody({file: {name: 'a.exe', data: Buffer.from('hello').toString('base64')}})).error, 'file_type');
    assert.equal(contact.validate(contactBody({file: {name: 'a.pdf', data: Buffer.from('<script>alert(1)</script>').toString('base64')}})).error, 'file_type');
    assert.equal(contact.validate(contactBody({file: {name: 'a.pdf', type: 'application/pdf', data: Buffer.from('hello').toString('base64')}})).error, undefined);

    process.env.CONTACT_RATE_LIMIT = '2';
    const ip = '203.0.113.50';
    assert.equal((await call(contact, 'POST', '/api/contact', {body: contactBody(), ip})).status, 200);
    assert.equal((await call(contact, 'POST', '/api/contact', {body: contactBody(), ip})).status, 200);
    const limited = await call(contact, 'POST', '/api/contact', {body: contactBody(), ip});
    assert.equal(limited.status, 429);
    assert.equal(limited.json.code, 'rate_limited');
    delete process.env.CONTACT_RATE_LIMIT;
    resetRates();

    const saved = await call(contact, 'POST', '/api/contact', {
      ip: '203.0.113.51',
      body: contactBody({
        subject: '첨부 문의',
        message: xss,
        file: {name: 'note.pdf', type: 'application/pdf', data: Buffer.from('hello').toString('base64')}
      })
    });
    assert.equal(saved.status, 200);
    const session = await login('203.0.113.51');
    const list = await call(admin, 'GET', '/api/admin/inquiries?q=' + encodeURIComponent('첨부'), {cookie: session.cookie});
    assert.equal(list.status, 200);
    const row = list.json.inquiries.find(item => item.id === saved.json.id);
    assert.ok(row);
    assert.equal(row.message.includes('<'), false);
    const noted = await call(admin, 'PATCH', '/api/admin/inquiries/' + saved.json.id, {
      cookie: session.cookie,
      csrf: session.csrf,
      body: {status: 'replied', admin_note: '<script>note</script>'}
    });
    assert.equal(noted.status, 200);
    assert.equal(noted.json.inquiry.status, 'replied');
    assert.equal(noted.json.inquiry.admin_note.includes('<'), false);
    const unsigned = await call(admin, 'POST', '/api/admin/inquiries/' + saved.json.id + '/sign', {body: {}});
    assert.equal(unsigned.status, 401);
    const signed = await call(admin, 'POST', '/api/admin/inquiries/' + saved.json.id + '/sign', {
      cookie: session.cookie, csrf: session.csrf, body: {}
    });
    assert.equal(signed.status, 200);
    const file = await call(admin, 'GET', signed.json.url, {origin: false});
    assert.equal(file.status, 200);
    assert.equal(Buffer.isBuffer(file.body) ? file.body.toString('utf8') : file.body, 'hello');
    const tampered = signed.json.url.replace(/sig=([^&]+)/, function (_, sig) {
      return 'sig=' + sig.slice(0, -1) + (sig.endsWith('a') ? 'b' : 'a');
    });
    const denied = await call(admin, 'GET', tampered, {origin: false});
    assert.equal(denied.status, 401);
    const events = (await memoryStore().listAudits()).map(item => item.event);
    assert.ok(events.includes('inquiry_status'));
    assert.ok(events.includes('attachment_signed_url'));
  });

  test('kst conversion, visibility predicate, robots, and sql gate', async () => {
    const iso = kstInputToIso('2026-12-20T09:00');
    assert.equal(iso, '2026-12-20T00:00:00.000Z');
    assert.equal(isoToKstInput(iso), '2026-12-20T09:00');
    const now = Date.now();
    assert.equal(isPublicPost({status: 'draft', publish_at: new Date(now - 1000).toISOString()}, now), false);
    assert.equal(isPublicPost({status: 'archived', publish_at: new Date(now - 1000).toISOString()}, now), false);
    assert.equal(isPublicPost({status: 'scheduled', publish_at: new Date(now + 60000).toISOString()}, now), false);
    assert.equal(isPublicPost({status: 'scheduled', publish_at: new Date(now - 1000).toISOString()}, now), true);
    assert.equal(isPublicPost({status: 'published', publish_at: new Date(now + 60000).toISOString()}, now), true);

    const robots = await readFile(new URL('../robots.txt', import.meta.url), 'utf8');
    assert.match(robots, /Disallow: \/admin/);
    assert.match(robots, /Disallow: \/api\//);
    assert.doesNotMatch(robots, /Disallow: \/\s/);
    assert.match(robots, /User-agent: GPTBot\nAllow: \//);

    const sql = await readFile(new URL('../supabase/migrations/20261212120000_speakers_admin.sql', import.meta.url), 'utf8');
    assert.match(sql, /status = 'published'/);
    assert.match(sql, /status = 'scheduled' and publish_at is not null and publish_at <= now\(\)/);
    assert.match(sql, /enable row level security/);
    assert.match(sql, /force row level security/);
    assert.match(sql, /revoke all on table speakers\.blog_posts from public, anon, authenticated/);
    assert.match(sql, /speakers-contact-attachments/);
    assert.match(sql, /create schema if not exists speakers/);
    assert.doesNotMatch(sql, /\bpublic\.[a-z_]+/);
    assert.equal((sql.match(/as restrictive for all to anon, authenticated using \(false\)/g) || []).length, 5);
    assert.match(sql, /set public = false/);

    const storeSrc = await readFile(new URL('../lib/store.js', import.meta.url), 'utf8');
    assert.match(storeSrc, /from speakers\.blog_posts_public/);
    assert.match(storeSrc, /username: 'speakers_app\.' \+ ref/);
    assert.doesNotMatch(storeSrc, /SERVICE_ROLE/);

    const child = spawnSync(process.execPath, ['scripts/hash-admin-password.mjs'], {input: PASS + '\n', encoding: 'utf8'});
    assert.equal(child.status, 0);
    assert.equal(verifyPassword(PASS, child.stdout.trim()), true);
    const short = spawnSync(process.execPath, ['scripts/hash-admin-password.mjs'], {input: 'short\n', encoding: 'utf8'});
    assert.notEqual(short.status, 0);
  });

  test('falls back to static posts when the store is unset', async () => {
    delete process.env.SPEAKERS_STORE;
    clearPublicCache();
    const res = mock();
    await handlePublic({method: 'GET', url: '/api/public/blog?format=json', headers: {}}, res, 'blog');
    const slugs = JSON.parse(res.body).slugs;
    assert.equal(slugs.length, posts.length);
    assert.equal(slugs.includes('cue-atlas-ai-memory-tool'), true);
    assert.equal(slugs.includes('secret-draft'), false);
  });
});
