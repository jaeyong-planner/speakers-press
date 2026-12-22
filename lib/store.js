'use strict';
const {randomUUID} = require('node:crypto');
const {isPublicPost} = require('./visibility');
const BOOK_SEED = require('./books-seed');

const SCHEMA = 'speakers';
const PUBLIC_POSTS_PATH = '/blog_posts_public?select=id,slug,book,ep,title,kind,status,publish_at,document,updated_at';

function clone(row) {
  return row ? JSON.parse(JSON.stringify(row)) : null;
}

function bookConflict(code) {
  const err = new Error(code);
  err.status = 409;
  err.code = code;
  return err;
}

function createMemory(catalog) {
  const posts = catalog ? catalog.posts : [];
  const books = catalog ? catalog.books : [];
  const seedBooks = () => {
    books.length = 0;
    BOOK_SEED.forEach((b, i) => {
      const at = new Date(Date.UTC(2026, 11, 12, 0, 0, i)).toISOString();
      books.push(Object.assign({id: randomUUID(), created_at: at, updated_at: at}, b));
    });
  };
  if (!catalog) seedBooks();
  const withCount = b => Object.assign(clone(b), {post_count: posts.filter(p => p.book === b.slug).length});
  const inquiries = [];
  const sessions = [];
  const audits = [];
  const rates = new Map();
  const files = new Map();
  return {
    kind: 'memory',
    reset() {
      posts.length = 0;
      seedBooks();
      inquiries.length = 0;
      sessions.length = 0;
      audits.length = 0;
      rates.clear();
      files.clear();
    },
    async listBooks() {
      return books.slice().sort((a, b) => a.sort_order - b.sort_order || a.slug.localeCompare(b.slug)).map(withCount);
    },
    async publicBooks() {
      return (await this.listBooks()).filter(b => b.status === 'active');
    },
    async getBook(id) {
      const row = books.find(b => b.id === id);
      return row ? withCount(row) : null;
    },
    async getBookBySlug(slug) {
      const row = books.find(b => b.slug === slug);
      return row ? withCount(row) : null;
    },
    async insertBook(row) {
      if (books.some(b => b.slug === row.slug)) throw bookConflict('conflict');
      const at = new Date().toISOString();
      const saved = Object.assign({id: randomUUID(), created_at: at, updated_at: at}, row);
      books.push(saved);
      return withCount(saved);
    },
    async updateBook(id, patch) {
      const row = books.find(b => b.id === id);
      if (!row) return null;
      if (patch.slug && patch.slug !== row.slug) {
        if (books.some(b => b.slug === patch.slug)) throw bookConflict('conflict');
        posts.forEach(p => { if (p.book === row.slug) p.book = patch.slug; });
      }
      Object.assign(row, patch, {updated_at: new Date().toISOString()});
      return withCount(row);
    },
    async deleteBook(id) {
      const i = books.findIndex(b => b.id === id);
      if (i < 0) return false;
      if (posts.some(p => p.book === books[i].slug)) throw bookConflict('book_in_use');
      books.splice(i, 1);
      return true;
    },
    async publicPosts(now) {
      return posts.filter(p => isPublicPost(p, now)).map(clone);
    },
    async adminPosts() { return posts.map(clone); },
    async getPost(id) { return clone(posts.find(p => p.id === id)); },
    async getPostBySlug(slug) { return clone(posts.find(p => p.slug === slug)); },
    async insertPost(row) {
      if (posts.some(p => p.slug === row.slug)) {
        const err = new Error('conflict');
        err.status = 409;
        throw err;
      }
      if (!books.some(b => b.slug === row.book)) throw Object.assign(new Error('unknown_book'), {status: 400, code: 'unknown_book'});
      const saved = Object.assign({id: randomUUID(), created_at: new Date().toISOString(), updated_at: new Date().toISOString()}, row);
      posts.push(saved);
      return clone(saved);
    },
    async updatePost(id, patch) {
      const row = posts.find(p => p.id === id);
      if (!row) return null;
      if (patch.slug && patch.slug !== row.slug && posts.some(p => p.slug === patch.slug)) {
        const err = new Error('conflict');
        err.status = 409;
        throw err;
      }
      if (patch.book && !books.some(b => b.slug === patch.book)) throw Object.assign(new Error('unknown_book'), {status: 400, code: 'unknown_book'});
      Object.assign(row, patch, {updated_at: new Date().toISOString()});
      return clone(row);
    },
    async deletePost(id) {
      const i = posts.findIndex(p => p.id === id);
      if (i < 0) return false;
      posts.splice(i, 1);
      return true;
    },
    async insertInquiry(row) {
      const saved = Object.assign({id: row.id || randomUUID(), created_at: new Date().toISOString(), status: 'unread', admin_note: ''}, row);
      inquiries.push(saved);
      return clone(saved);
    },
    async listInquiries(query) {
      const status = query && query.status;
      const q = query && query.q ? String(query.q).toLowerCase() : '';
      return inquiries.filter(row => {
        if (status && row.status !== status) return false;
        if (!q) return true;
        return [row.subject, row.email, row.message, row.admin_note].join('\n').toLowerCase().includes(q);
      }).sort((a, b) => String(b.created_at).localeCompare(String(a.created_at))).map(row => {
        const copy = clone(row);
        delete copy.attachment_data;
        return copy;
      });
    },
    async getInquiry(id) {
      const row = inquiries.find(item => item.id === id);
      if (!row) return null;
      const copy = clone(row);
      delete copy.attachment_data;
      return copy;
    },
    async updateInquiry(id, patch) {
      const row = inquiries.find(item => item.id === id);
      if (!row) return null;
      if (patch.status) row.status = patch.status;
      if (patch.admin_note != null) row.admin_note = patch.admin_note;
      return this.getInquiry(id);
    },
    async createSession(row) { sessions.push(Object.assign({id: randomUUID(), created_at: new Date().toISOString()}, row)); },
    async getSession(tokenHash) {
      const now = Date.now();
      const row = sessions.find(s => s.token_hash === tokenHash && !s.revoked_at && new Date(s.expires_at).getTime() > now);
      return row ? clone(row) : null;
    },
    async revokeSession(tokenHash) {
      const row = sessions.find(s => s.token_hash === tokenHash);
      if (row) row.revoked_at = new Date().toISOString();
    },
    async audit(event, meta) {
      audits.push({id: randomUUID(), event, meta: meta || {}, created_at: new Date().toISOString()});
    },
    async listAudits() { return audits.map(clone); },
    async ratePeek(bucket, windowSeconds, now) {
      const t = now == null ? Date.now() : now;
      const row = rates.get(bucket);
      if (!row || t - row.start >= windowSeconds * 1000) return 0;
      return row.count;
    },
    async rateHit(bucket, windowSeconds, now) {
      const t = now == null ? Date.now() : now;
      const row = rates.get(bucket);
      if (!row || t - row.start >= windowSeconds * 1000) {
        rates.set(bucket, {start: t, count: 1});
        return 1;
      }
      row.count += 1;
      return row.count;
    },
    async putAttachment(path, buffer, mime) { files.set(path, {buffer: Buffer.from(buffer), mime}); },
    async readAttachment(path) { return files.get(path) || null; },
    async signedUrl() { return null; }
  };
}

let memory;

function memoryStore() {
  if (!memory) memory = createMemory();
  return memory;
}

function assertUuid(id) {
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(String(id || ''))) {
    const err = new Error('bad_id');
    err.status = 400;
    throw err;
  }
}

// carrot-office Supabase 프로젝트의 speakers 스키마에 전용 최소 권한 역할 speakers_app 으로 접속한다
// (Supabase pooler, transaction mode). 프로젝트 전체 권한인 service_role 키는 쓰지 않는다.
let sqlPromise = null;

// pooler 호스트는 SPEAKERS_DB_HOSTS(쉼표 구분)로만 받는다. 값이 없으면 DB 를 쓰지 않는다(기본값으로 우회하지 않음).
function dbHosts() {
  const raw = process.env.SPEAKERS_DB_HOSTS;
  const hosts = raw ? raw.split(',').map(s => s.trim()).filter(Boolean) : [];
  if (!hosts.length) {
    const err = new Error('db_hosts_missing');
    err.status = 503;
    throw err;
  }
  return hosts;
}

function dbConfigured() {
  return Boolean(process.env.SPEAKERS_DB_PROJECT_REF && process.env.SPEAKERS_DB_PASSWORD && process.env.SPEAKERS_DB_HOSTS);
}

async function connect() {
  const {default: postgres} = await import('postgres');
  const ref = process.env.SPEAKERS_DB_PROJECT_REF;
  const password = process.env.SPEAKERS_DB_PASSWORD;
  let lastErr;
  for (const host of dbHosts()) {
    const sql = postgres({host, port: Number(process.env.SPEAKERS_DB_PORT || 6543), database: 'postgres', username: 'speakers_app.' + ref, password, ssl: 'require', prepare: false, max: 2, idle_timeout: 20, connect_timeout: 10, onnotice: () => {}});
    try { await sql.unsafe('select 1'); return sql; } catch (e) { lastErr = e; await sql.end({timeout: 1}).catch(() => {}); }
  }
  throw lastErr || new Error('db_unavailable');
}

function db() {
  if (!sqlPromise) sqlPromise = connect().catch(e => { sqlPromise = null; throw e; });
  return sqlPromise;
}

async function q(text, params) {
  const sql = await db();
  try {
    return await sql.unsafe(text, params || []);
  } catch (e) {
    const code = e && e.code === '23505' ? 'conflict' : e && e.code === '23503' ? (/delete/i.test(String(text)) ? 'book_in_use' : 'unknown_book') : 'db_error';
    const err = new Error(code);
    err.code = code;
    err.status = code === 'conflict' || code === 'book_in_use' ? 409 : code === 'unknown_book' ? 400 : 502;
    err.dbCode = e && e.code ? String(e.code) : '';
    throw err;
  }
}

const POST_COLS = 'id, slug, book, ep, title, kind, status, publish_at, document, updated_at, created_at';
const INQ_COLS = 'id, created_at, subject, email, message, status, admin_note, attachment_path, attachment_name, attachment_mime, attachment_bytes';
const BOOK_COLS = 'b.id, b.slug, b.kind, b.title, b.subtitle, b.series_title, b.intro, b.isbn, b.cover, b.lecture_url, b.lecture_label, b.sort_order, b.status, b.created_at, b.updated_at, (select count(*)::int from speakers.blog_posts p where p.book = b.slug) as post_count';
const BOOK_FIELDS = ['slug', 'kind', 'title', 'subtitle', 'series_title', 'intro', 'isbn', 'cover', 'lecture_url', 'lecture_label', 'sort_order', 'status'];
const plainRows = rows => Array.from(rows || [], r => JSON.parse(JSON.stringify(r)));
const first = rows => (rows && rows[0] ? JSON.parse(JSON.stringify(rows[0])) : null);
const orNull = v => (v === undefined ? null : v);

function postgresStore() {
  return {
    kind: 'postgres',
    async listBooks() {
      return plainRows(await q('select ' + BOOK_COLS + ' from speakers.books b order by b.sort_order, b.slug'));
    },
    async publicBooks() {
      return plainRows(await q('select ' + BOOK_COLS + ' from speakers.books b where b.status = \'active\' order by b.sort_order, b.slug'));
    },
    async getBook(id) {
      assertUuid(id);
      return first(await q('select ' + BOOK_COLS + ' from speakers.books b where b.id = $1::uuid', [id]));
    },
    async getBookBySlug(slug) {
      return first(await q('select ' + BOOK_COLS + ' from speakers.books b where b.slug = $1', [String(slug)]));
    },
    async insertBook(row) {
      const saved = first(await q('insert into speakers.books (' + BOOK_FIELDS.join(', ') + ') values ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11::int, $12) returning id',
        BOOK_FIELDS.map(k => row[k])));
      return this.getBook(saved.id);
    },
    async updateBook(id, patch) {
      assertUuid(id);
      const saved = first(await q('update speakers.books set slug = $2, kind = $3, title = $4, subtitle = $5, series_title = $6, intro = $7, isbn = $8, cover = $9, lecture_url = $10, lecture_label = $11, sort_order = $12::int, status = $13 where id = $1::uuid returning id',
        [id].concat(BOOK_FIELDS.map(k => patch[k]))));
      return saved ? this.getBook(saved.id) : null;
    },
    async deleteBook(id) {
      assertUuid(id);
      const rows = await q('delete from speakers.books where id = $1::uuid returning id', [id]);
      return rows.length > 0;
    },
    async publicPosts() {
      return plainRows(await q('select id, slug, book, ep, title, kind, status, publish_at, document, updated_at from speakers.blog_posts_public')).filter(p => isPublicPost(p));
    },
    async adminPosts() {
      return plainRows(await q('select ' + POST_COLS + ' from speakers.blog_posts order by updated_at desc'));
    },
    async getPost(id) {
      assertUuid(id);
      return first(await q('select ' + POST_COLS + ' from speakers.blog_posts where id = $1::uuid', [id]));
    },
    async getPostBySlug(slug) {
      return first(await q('select id, slug from speakers.blog_posts where slug = $1', [String(slug)]));
    },
    async insertPost(row) {
      return first(await q('insert into speakers.blog_posts (slug, book, ep, title, kind, status, publish_at, document) values ($1, $2, $3::int, $4, $5, $6, $7::timestamptz, $8::text::jsonb) returning ' + POST_COLS,
        [row.slug, row.book, row.ep, row.title, row.kind || 'book', row.status || 'draft', orNull(row.publish_at), JSON.stringify(row.document || {})]));
    },
    async updatePost(id, patch) {
      assertUuid(id);
      const has = k => Object.prototype.hasOwnProperty.call(patch, k);
      return first(await q('update speakers.blog_posts set ' +
        'slug = case when $2::boolean then $3 else slug end, book = case when $4::boolean then $5 else book end, ' +
        'ep = case when $6::boolean then $7::int else ep end, title = case when $8::boolean then $9 else title end, ' +
        'kind = case when $10::boolean then $11 else kind end, status = case when $12::boolean then $13 else status end, ' +
        'publish_at = case when $14::boolean then $15::timestamptz else publish_at end, document = case when $16::boolean then $17::text::jsonb else document end ' +
        'where id = $1::uuid returning ' + POST_COLS,
        [id, has('slug'), orNull(patch.slug), has('book'), orNull(patch.book), has('ep'), orNull(patch.ep), has('title'), orNull(patch.title),
          has('kind'), orNull(patch.kind), has('status'), orNull(patch.status), has('publish_at'), orNull(patch.publish_at), has('document'), JSON.stringify(patch.document || {})]));
    },
    async deletePost(id) {
      assertUuid(id);
      const rows = await q('delete from speakers.blog_posts where id = $1::uuid returning id', [id]);
      return rows.length > 0;
    },
    async insertInquiry(row) {
      return first(await q('insert into speakers.contact_inquiries (id, subject, email, message, status, admin_note, attachment_path, attachment_name, attachment_mime, attachment_bytes, ip_hash) values ($1::uuid, $2, $3, $4, $5, $6, $7, $8, $9, $10::int, $11) returning ' + INQ_COLS,
        [row.id || randomUUID(), row.subject, row.email, row.message, row.status || 'unread', row.admin_note || '', orNull(row.attachment_path), orNull(row.attachment_name), orNull(row.attachment_mime), orNull(row.attachment_bytes), orNull(row.ip_hash)]));
    },
    async listInquiries(query) {
      const status = query && query.status && ['unread', 'read', 'replied', 'archived'].includes(query.status) ? query.status : null;
      const safe = query && query.q ? String(query.q).replace(/[%_\\]/g, '').slice(0, 80) : '';
      return plainRows(await q('select ' + INQ_COLS + ' from speakers.contact_inquiries where ($1::text is null or status = $1) and ($2::text = \'\' or subject ilike \'%\' || $2 || \'%\' or email ilike \'%\' || $2 || \'%\' or message ilike \'%\' || $2 || \'%\') order by created_at desc limit 200', [status, safe]));
    },
    async getInquiry(id) {
      assertUuid(id);
      return first(await q('select ' + INQ_COLS + ' from speakers.contact_inquiries where id = $1::uuid', [id]));
    },
    async updateInquiry(id, patch) {
      assertUuid(id);
      return first(await q('update speakers.contact_inquiries set status = coalesce($2, status), admin_note = coalesce($3, admin_note) where id = $1::uuid returning ' + INQ_COLS,
        [id, orNull(patch.status), patch.admin_note == null ? null : String(patch.admin_note)]));
    },
    async createSession(row) {
      await q('insert into speakers.admin_sessions (token_hash, csrf_token, expires_at, ip_hash, user_agent) values ($1, $2, $3::timestamptz, $4, $5)',
        [row.token_hash, row.csrf_token, row.expires_at, orNull(row.ip_hash), orNull(row.user_agent)]);
    },
    async getSession(tokenHash) {
      if (!/^[a-f0-9]{64}$/.test(tokenHash)) return null;
      return first(await q('select id, token_hash, csrf_token, expires_at from speakers.admin_sessions where token_hash = $1 and revoked_at is null and expires_at > now()', [tokenHash]));
    },
    async revokeSession(tokenHash) {
      if (!/^[a-f0-9]{64}$/.test(tokenHash)) return;
      await q('update speakers.admin_sessions set revoked_at = now() where token_hash = $1', [tokenHash]);
    },
    async audit(event, meta) {
      await q('insert into speakers.admin_audit_logs (event, meta, ip_hash) values ($1, $2::text::jsonb, $3)', [String(event), JSON.stringify(meta || {}), meta && meta.ip_hash || null]);
    },
    async listAudits() { return []; },
    async ratePeek(bucket, windowSeconds) {
      const rows = await q('select speakers.rate_limit_peek($1, $2::int) as n', [bucket, windowSeconds]);
      return Number(rows[0] && rows[0].n) || 0;
    },
    async rateHit(bucket, windowSeconds) {
      const rows = await q('select speakers.rate_limit_hit($1, $2::int) as n', [bucket, windowSeconds]);
      return Number(rows[0] && rows[0].n) || 0;
    },
    async putAttachment(path, buffer, mime) {
      await q('insert into speakers.contact_attachments (path, mime, bytes, data) values ($1, $2, $3::int, decode($4, \'base64\'))', [path, mime || 'application/octet-stream', buffer.length, Buffer.from(buffer).toString('base64')]);
    },
    async readAttachment(path) {
      const rows = await q('select mime, encode(data, \'base64\') as b64 from speakers.contact_attachments where path = $1', [path]);
      if (!rows[0]) return null;
      return {buffer: Buffer.from(rows[0].b64, 'base64'), mime: rows[0].mime};
    },
    async signedUrl() { return null; }
  };
}

function getStore() {
  if (process.env.SPEAKERS_STORE === 'redis') return require('./redis-store').redisStore();
  if (process.env.SPEAKERS_STORE === 'memory') return memoryStore();
  if (dbConfigured()) return postgresStore();
  return null;
}

module.exports = {getStore, memoryStore, createMemory, dbConfigured, PUBLIC_POSTS_PATH, isPublicPost, SCHEMA};
