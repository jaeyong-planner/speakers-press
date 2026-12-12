'use strict';
const {randomUUID} = require('node:crypto');
const {isPublicPost} = require('./visibility');

const SCHEMA = 'speakers';
const BUCKET = 'speakers-contact-attachments';
const PUBLIC_POSTS_PATH = '/blog_posts_public?select=id,slug,book,ep,title,kind,status,publish_at,document,updated_at';

function clone(row) {
  return row ? JSON.parse(JSON.stringify(row)) : null;
}

function createMemory() {
  const posts = [];
  const inquiries = [];
  const sessions = [];
  const audits = [];
  const rates = new Map();
  const files = new Map();
  return {
    kind: 'memory',
    reset() {
      posts.length = 0;
      inquiries.length = 0;
      sessions.length = 0;
      audits.length = 0;
      rates.clear();
      files.clear();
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

async function rest(method, path, body) {
  const base = String(process.env.SUPABASE_URL || '').replace(/\/$/, '');
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const res = await fetch(base + '/rest/v1' + path, {
    method,
    headers: {
      apikey: key,
      Authorization: 'Bearer ' + key,
      'Content-Type': 'application/json',
      'Accept-Profile': SCHEMA,
      'Content-Profile': SCHEMA,
      Prefer: 'return=representation'
    },
    body: body === undefined ? undefined : JSON.stringify(body)
  });
  const text = await res.text();
  if (!res.ok) {
    const err = new Error('supabase_error');
    err.status = 502;
    throw err;
  }
  if (!text) return null;
  return JSON.parse(text);
}

function supabaseStore() {
  return {
    kind: 'supabase',
    async publicPosts() {
      const rows = await rest('GET', PUBLIC_POSTS_PATH);
      return (rows || []).filter(isPublicPost);
    },
    async adminPosts() {
      return await rest('GET', '/blog_posts?select=id,slug,book,ep,title,kind,status,publish_at,document,updated_at,created_at&order=updated_at.desc') || [];
    },
    async getPost(id) {
      assertUuid(id);
      const rows = await rest('GET', '/blog_posts?id=eq.' + id + '&select=id,slug,book,ep,title,kind,status,publish_at,document,updated_at');
      return rows && rows[0] ? rows[0] : null;
    },
    async getPostBySlug(slug) {
      const rows = await rest('GET', '/blog_posts?slug=eq.' + encodeURIComponent(slug) + '&select=id,slug');
      return rows && rows[0] ? rows[0] : null;
    },
    async insertPost(row) {
      const rows = await rest('POST', '/blog_posts', row);
      return rows[0];
    },
    async updatePost(id, patch) {
      assertUuid(id);
      const rows = await rest('PATCH', '/blog_posts?id=eq.' + id, patch);
      return rows && rows[0] ? rows[0] : null;
    },
    async deletePost(id) {
      assertUuid(id);
      await rest('DELETE', '/blog_posts?id=eq.' + id);
      return true;
    },
    async insertInquiry(row) {
      const rows = await rest('POST', '/contact_inquiries', row);
      return rows[0];
    },
    async listInquiries(query) {
      const params = ['select=id,created_at,subject,email,message,status,admin_note,attachment_path,attachment_name,attachment_mime,attachment_bytes', 'order=created_at.desc', 'limit=200'];
      if (query && query.status && ['unread', 'read', 'replied', 'archived'].includes(query.status)) params.push('status=eq.' + query.status);
      if (query && query.q) {
        const safe = String(query.q).replace(/[%*,.()"'\\]/g, '').slice(0, 80);
        if (safe) params.push('or=(subject.ilike.*' + encodeURIComponent(safe) + '*,email.ilike.*' + encodeURIComponent(safe) + '*,message.ilike.*' + encodeURIComponent(safe) + '*)');
      }
      return await rest('GET', '/contact_inquiries?' + params.join('&')) || [];
    },
    async getInquiry(id) {
      assertUuid(id);
      const rows = await rest('GET', '/contact_inquiries?id=eq.' + id + '&select=id,created_at,subject,email,message,status,admin_note,attachment_path,attachment_name,attachment_mime,attachment_bytes');
      return rows && rows[0] ? rows[0] : null;
    },
    async updateInquiry(id, patch) {
      assertUuid(id);
      const rows = await rest('PATCH', '/contact_inquiries?id=eq.' + id, patch);
      return rows && rows[0] ? rows[0] : null;
    },
    async createSession(row) { await rest('POST', '/admin_sessions', row); },
    async getSession(tokenHash) {
      if (!/^[a-f0-9]{64}$/.test(tokenHash)) return null;
      const now = encodeURIComponent(new Date().toISOString());
      const rows = await rest('GET', '/admin_sessions?token_hash=eq.' + tokenHash + '&revoked_at=is.null&expires_at=gt.' + now + '&select=id,token_hash,csrf_token,expires_at');
      return rows && rows[0] ? rows[0] : null;
    },
    async revokeSession(tokenHash) {
      if (!/^[a-f0-9]{64}$/.test(tokenHash)) return;
      await rest('PATCH', '/admin_sessions?token_hash=eq.' + tokenHash, {revoked_at: new Date().toISOString()});
    },
    async audit(event, meta) {
      await rest('POST', '/admin_audit_logs', {event, meta: meta || {}, ip_hash: meta && meta.ip_hash || null});
    },
    async listAudits() { return []; },
    async ratePeek(bucket, windowSeconds) {
      const n = await rest('POST', '/rpc/rate_limit_peek', {p_bucket: bucket, p_window_seconds: windowSeconds});
      return Number(n) || 0;
    },
    async rateHit(bucket, windowSeconds) {
      const n = await rest('POST', '/rpc/rate_limit_hit', {p_bucket: bucket, p_window_seconds: windowSeconds});
      return Number(n) || 0;
    },
    async putAttachment(path, buffer, mime) {
      const base = String(process.env.SUPABASE_URL || '').replace(/\/$/, '');
      const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
      const res = await fetch(base + '/storage/v1/object/' + BUCKET + '/' + path.split('/').map(encodeURIComponent).join('/'), {
        method: 'POST',
        headers: {
          apikey: key,
          Authorization: 'Bearer ' + key,
          'Content-Type': mime || 'application/octet-stream',
          'x-upsert': 'false',
          'cache-control': 'no-store'
        },
        body: buffer
      });
      if (!res.ok) {
        const err = new Error('upload_failed');
        err.status = 502;
        throw err;
      }
    },
    async readAttachment() { return null; },
    async signedUrl(path) {
      const base = String(process.env.SUPABASE_URL || '').replace(/\/$/, '');
      const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
      const res = await fetch(base + '/storage/v1/object/sign/' + BUCKET + '/' + path.split('/').map(encodeURIComponent).join('/'), {
        method: 'POST',
        headers: {apikey: key, Authorization: 'Bearer ' + key, 'Content-Type': 'application/json'},
        body: JSON.stringify({expiresIn: 60})
      });
      if (!res.ok) {
        const err = new Error('sign_failed');
        err.status = 502;
        throw err;
      }
      const json = await res.json();
      const signed = json.signedURL || json.signedUrl;
      if (!signed) {
        const err = new Error('sign_failed');
        err.status = 502;
        throw err;
      }
      return signed.startsWith('http') ? signed : base + '/storage/v1' + signed;
    }
  };
}

function getStore() {
  if (process.env.SPEAKERS_STORE === 'memory') return memoryStore();
  if (process.env.SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY) return supabaseStore();
  return null;
}

module.exports = {getStore, memoryStore, PUBLIC_POSTS_PATH, isPublicPost, SCHEMA, BUCKET};
