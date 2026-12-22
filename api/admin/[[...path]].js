'use strict';
const {getStore} = require('../../lib/store');
const {sendJson, readJson, cookies, originOk, clientIp, ipHash, sessionCookie} = require('../../lib/http');
const {verifyPassword, sha256, newSecret, fileMac, fileMacOk} = require('../../lib/password');
const {normalizePost} = require('../../lib/post-input');
const {rowToPost} = require('../../lib/posts-map');
const {presentDates, filterPostsByBoard, buildBoards} = require('../../lib/admin-boards');
const {handleBooksRoute} = require('../../lib/admin-books');
const {timingSafeEqual} = require('node:crypto');

const INQUIRY_STATUS = new Set(['unread', 'read', 'replied', 'archived']);
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

function segmentsOf(req) {
  const url = new URL(req.url || '/', 'http://127.0.0.1');
  // Vercel only routes one segment to this file; vercel.json rewrites deeper paths to ?__p=a/b/c.
  const forced = (req.query && req.query.__p) || url.searchParams.get('__p');
  if (forced) {
    const parts = (Array.isArray(forced) ? forced.join('/') : String(forced)).split('/').filter(Boolean);
    return {parts, url};
  }
  if (req.query && req.query.path) {
    const p = req.query.path;
    const parts = Array.isArray(p) ? p : String(p).split('/').filter(Boolean);
    return {parts, url};
  }
  const bits = url.pathname.split('/').filter(Boolean);
  const i = bits.lastIndexOf('admin');
  return {parts: i >= 0 ? bits.slice(i + 1) : [], url};
}

function plain(value, max) {
  return String(value == null ? '' : value).replace(/\u0000/g, '').replace(/[<>]/g, ch => ch === '<' ? '‹' : '›').trim().slice(0, max);
}

function csrfOk(session, req) {
  const got = String((req.headers && (req.headers['x-csrf-token'] || req.headers['X-CSRF-Token'])) || '');
  const exp = Buffer.from(String(session.csrf_token || ''));
  const g = Buffer.from(got);
  if (!got || g.length !== exp.length) return false;
  return timingSafeEqual(g, exp);
}

async function requireAdmin(req, res, needCsrf) {
  const store = getStore();
  if (!store) {
    sendJson(res, 503, {ok: false, code: 'not_configured'});
    return null;
  }
  const token = cookies(req).sp_admin || '';
  if (token.length < 20) {
    sendJson(res, 401, {ok: false, code: 'unauthorized'});
    return null;
  }
  const session = await store.getSession(sha256(token));
  if (!session) {
    sendJson(res, 401, {ok: false, code: 'unauthorized'});
    return null;
  }
  if (needCsrf) {
    if (!originOk(req) || !csrfOk(session, req)) {
      sendJson(res, 403, {ok: false, code: 'csrf'});
      return null;
    }
  }
  return {store, session};
}

function presentPost(row) {
  if (!row) return null;
  return Object.assign({}, row, presentDates(row));
}

// 검증 전에 도서 종류(연구실이면 lab)를 본문에 맞춘다. 연구실 글은 발췌 이미지 없이도 공개할 수 있다.
async function presetKind(store, raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return raw;
  const slug = raw.book != null ? raw.book : raw.document && raw.document.book;
  if (typeof slug !== 'string') return raw;
  const book = await store.getBookBySlug(slug);
  if (book) raw.kind = book.kind === 'lab' ? 'lab' : 'book';
  return raw;
}

// 글의 도서가 등록된 도서인지 확인하고, 연구실 도서에 붙은 글은 kind 를 lab 으로 맞춘다.
async function bindBook(store, value) {
  const book = await store.getBookBySlug(value.book);
  if (!book) return {error: 'invalid', field: 'book'};
  value.kind = book.kind === 'lab' ? 'lab' : 'book';
  if (value.kind === 'lab') value.document.kind = 'lab';
  else delete value.document.kind;
  return {value};
}

function eventFor(status, created) {
  if (!created && status === 'scheduled') return 'post_schedule';
  if (!created && status === 'published') return 'post_publish';
  if (!created) return 'post_create';
  if (status === 'scheduled') return 'post_schedule';
  if (status === 'published') return 'post_publish';
  return 'post_update';
}

async function handler(req, res) {
  try {
    const {parts, url} = segmentsOf(req);
    const method = req.method || 'GET';
    const store = getStore();

    if (parts[0] === 'inquiries' && parts[2] === 'file' && method === 'GET') {
      if (!store) return sendJson(res, 503, {ok: false, code: 'not_configured'});
      const id = parts[1];
      if (!UUID.test(id) || !fileMacOk(id, url.searchParams.get('exp'), url.searchParams.get('sig'))) {
        return sendJson(res, 401, {ok: false, code: 'unauthorized'});
      }
      const inquiry = await store.getInquiry(id);
      if (!inquiry || !inquiry.attachment_path) return sendJson(res, 404, {ok: false, code: 'not_found'});
      const file = await store.readAttachment(inquiry.attachment_path);
      if (!file) return sendJson(res, 404, {ok: false, code: 'not_found'});
      res.statusCode = 200;
      res.setHeader('Content-Type', file.mime || 'application/octet-stream');
      const filename = encodeURIComponent(String(inquiry.attachment_name || 'file')).replace(/'/g, '%27');
      res.setHeader('Content-Disposition', "attachment; filename=\"file\"; filename*=UTF-8''" + filename);
      res.setHeader('Cache-Control', 'no-store');
      res.setHeader('X-Content-Type-Options', 'nosniff');
      res.setHeader('X-Robots-Tag', 'noindex, nofollow, noarchive');
      res.end(file.buffer);
      return;
    }

    if (parts[0] === 'login' && method === 'POST') {
      if (!store) return sendJson(res, 503, {ok: false, code: 'not_configured'});
      if (!originOk(req)) return sendJson(res, 403, {ok: false, code: 'csrf'});
      const body = readJson(req);
      const hash = ipHash(clientIp(req));
      const windowSec = 15 * 60;
      const ipLimit = Number(process.env.ADMIN_LOGIN_IP_LIMIT || 5);
      const globalLimit = Number(process.env.ADMIN_LOGIN_GLOBAL_LIMIT || 20);
      const ipCount = await store.ratePeek('login:ip:' + hash, windowSec);
      const globalCount = await store.ratePeek('login:global', windowSec);
      if (ipCount >= ipLimit || globalCount >= globalLimit) {
        await store.audit('login_failure', {reason: 'locked', ip_hash: hash});
        return sendJson(res, 429, {ok: false, code: 'rate_limited'});
      }
      if (body.company) {
        await store.rateHit('login:ip:' + hash, windowSec);
        await store.audit('login_failure', {reason: 'honeypot', ip_hash: hash});
        return sendJson(res, 401, {ok: false, code: 'unauthorized'});
      }
      const encoded = process.env.ADMIN_PASSWORD_HASH || '';
      if (!encoded) return sendJson(res, 503, {ok: false, code: 'not_configured'});
      if (!verifyPassword(body.password, encoded)) {
        await store.rateHit('login:ip:' + hash, windowSec);
        await store.rateHit('login:global', windowSec);
        await store.audit('login_failure', {ip_hash: hash});
        return sendJson(res, 401, {ok: false, code: 'unauthorized'});
      }
      const token = newSecret();
      const csrf = newSecret();
      await store.createSession({
        token_hash: sha256(token),
        csrf_token: csrf,
        expires_at: new Date(Date.now() + 12 * 60 * 60 * 1000).toISOString(),
        ip_hash: hash,
        user_agent: String((req.headers && req.headers['user-agent']) || '').slice(0, 200)
      });
      await store.audit('login_success', {ip_hash: hash});
      return sendJson(res, 200, {ok: true, csrf}, {'Set-Cookie': sessionCookie(token, false)});
    }

    if (parts[0] === 'logout' && method === 'POST') {
      const ctx = await requireAdmin(req, res, true);
      if (!ctx) return;
      await ctx.store.revokeSession(sha256(cookies(req).sp_admin));
      await ctx.store.audit('logout', {ip_hash: ipHash(clientIp(req))});
      return sendJson(res, 200, {ok: true}, {'Set-Cookie': sessionCookie('', true)});
    }

    if (parts[0] === 'session' && method === 'GET') {
      if (url.searchParams.get('optional') === '1') {
        const token = cookies(req).sp_admin || '';
        const session = token.length >= 20 && store && await store.getSession(sha256(token));
        return sendJson(res, 200, session ? {ok:true, csrf:session.csrf_token} : {ok:true, authenticated:false});
      }
      const ctx = await requireAdmin(req, res, false);
      if (!ctx) return;
      return sendJson(res, 200, {ok: true, csrf: ctx.session.csrf_token});
    }

    if (parts[0] === 'posts' && parts[1] === 'preview' && method === 'POST') {
      const ctx = await requireAdmin(req, res, true);
      if (!ctx) return;
      const norm = normalizePost(await presetKind(ctx.store, readJson(req)));
      if (norm.error) return sendJson(res, 400, {ok: false, code: norm.error, field: norm.field || null});
      const post = rowToPost(norm.value);
      if (post.kind !== 'lab' && (!Array.isArray(post.figs) || !post.figs.length)) {
        return sendJson(res, 400, {ok: false, code: 'invalid', field: 'figs'});
      }
      const {createBlog} = await import('../../blog-src/engine.mjs');
      const blog = await createBlog([post], {allowMissing: true});
      const html = await blog.postPage(post);
      return sendJson(res, 200, {ok: true, html});
    }

    if (await handleBooksRoute(req, res, parts, requireAdmin)) return;

    if (parts[0] === 'posts' && parts.length === 1 && method === 'GET') {
      const ctx = await requireAdmin(req, res, false);
      if (!ctx) return;
      const rows = await ctx.store.adminPosts();
      const books = await ctx.store.listBooks();
      const board = url.searchParams.get('board') || 'all';
      const status = url.searchParams.get('status') || '';
      const list = filterPostsByBoard(rows, {board, status});
      return sendJson(res, 200, {ok: true, board, status, boards: buildBoards(rows, books), posts: list.map(presentPost)});
    }

    if (parts[0] === 'posts' && parts.length === 1 && method === 'POST') {
      const ctx = await requireAdmin(req, res, true);
      if (!ctx) return;
      const norm = normalizePost(await presetKind(ctx.store, readJson(req)));
      if (norm.error) return sendJson(res, 400, {ok: false, code: norm.error, field: norm.field || null});
      const bound = await bindBook(ctx.store, norm.value);
      if (bound.error) return sendJson(res, 400, {ok: false, code: bound.error, field: bound.field});
      const saved = await ctx.store.insertPost(bound.value);
      await ctx.store.audit(eventFor(norm.value.status, false), {id: saved.id, slug: saved.slug, status: saved.status, ip_hash: ipHash(clientIp(req))});
      return sendJson(res, 200, {ok: true, post: presentPost(saved)});
    }

    if (parts[0] === 'posts' && parts.length === 2 && UUID.test(parts[1])) {
      if (method === 'GET') {
        const ctx = await requireAdmin(req, res, false);
        if (!ctx) return;
        const row = await ctx.store.getPost(parts[1]);
        if (!row) return sendJson(res, 404, {ok: false, code: 'not_found'});
        return sendJson(res, 200, {ok: true, post: presentPost(row)});
      }
      if (method === 'PATCH') {
        const ctx = await requireAdmin(req, res, true);
        if (!ctx) return;
        const prev = await ctx.store.getPost(parts[1]);
        if (!prev) return sendJson(res, 404, {ok: false, code: 'not_found'});
        const norm = normalizePost(await presetKind(ctx.store, readJson(req)));
        if (norm.error) return sendJson(res, 400, {ok: false, code: norm.error, field: norm.field || null});
        const bound = await bindBook(ctx.store, norm.value);
        if (bound.error) return sendJson(res, 400, {ok: false, code: bound.error, field: bound.field});
        const saved = await ctx.store.updatePost(parts[1], bound.value);
        const changed = prev.status !== norm.value.status;
        await ctx.store.audit(changed ? eventFor(norm.value.status, true) : 'post_update', {id: parts[1], slug: norm.value.slug, status: norm.value.status, ip_hash: ipHash(clientIp(req))});
        return sendJson(res, 200, {ok: true, post: presentPost(saved)});
      }
      if (method === 'DELETE') {
        const ctx = await requireAdmin(req, res, true);
        if (!ctx) return;
        const ok = await ctx.store.deletePost(parts[1]);
        if (!ok) return sendJson(res, 404, {ok: false, code: 'not_found'});
        await ctx.store.audit('post_delete', {id: parts[1], ip_hash: ipHash(clientIp(req))});
        return sendJson(res, 200, {ok: true});
      }
    }

    if (parts[0] === 'inquiries' && parts.length === 1 && method === 'GET') {
      const ctx = await requireAdmin(req, res, false);
      if (!ctx) return;
      const status = url.searchParams.get('status') || '';
      const q = url.searchParams.get('q') || '';
      const rows = await ctx.store.listInquiries({status: status || undefined, q});
      return sendJson(res, 200, {ok: true, inquiries: rows});
    }

    if (parts[0] === 'inquiries' && parts.length === 2 && UUID.test(parts[1]) && method === 'GET') {
      const ctx = await requireAdmin(req, res, false);
      if (!ctx) return;
      const row = await ctx.store.getInquiry(parts[1]);
      if (!row) return sendJson(res, 404, {ok: false, code: 'not_found'});
      return sendJson(res, 200, {ok: true, inquiry: row});
    }

    if (parts[0] === 'inquiries' && parts.length === 2 && UUID.test(parts[1]) && method === 'PATCH') {
      const ctx = await requireAdmin(req, res, true);
      if (!ctx) return;
      const body = readJson(req);
      if (body.status && !INQUIRY_STATUS.has(body.status)) return sendJson(res, 400, {ok: false, code: 'invalid', field: 'status'});
      const patch = {};
      if (body.status) patch.status = body.status;
      if (body.admin_note != null) patch.admin_note = plain(body.admin_note, 4000);
      const saved = await ctx.store.updateInquiry(parts[1], patch);
      if (!saved) return sendJson(res, 404, {ok: false, code: 'not_found'});
      await ctx.store.audit('inquiry_status', {id: parts[1], status: saved.status, ip_hash: ipHash(clientIp(req))});
      return sendJson(res, 200, {ok: true, inquiry: saved});
    }

    if (parts[0] === 'inquiries' && parts[2] === 'sign' && method === 'POST') {
      const ctx = await requireAdmin(req, res, true);
      if (!ctx) return;
      const id = parts[1];
      if (!UUID.test(id)) return sendJson(res, 400, {ok: false, code: 'invalid'});
      const inquiry = await ctx.store.getInquiry(id);
      if (!inquiry || !inquiry.attachment_path) return sendJson(res, 404, {ok: false, code: 'not_found'});
      let fileUrl;
      if (ctx.store.kind === 'supabase') fileUrl = await ctx.store.signedUrl(inquiry.attachment_path);
      else {
        const exp = Date.now() + 60000;
        fileUrl = '/api/admin/inquiries/' + id + '/file?exp=' + exp + '&sig=' + fileMac(id, exp);
      }
      await ctx.store.audit('attachment_signed_url', {id, ip_hash: ipHash(clientIp(req))});
      return sendJson(res, 200, {ok: true, url: fileUrl, expiresIn: 60});
    }

    if (!store) return sendJson(res, 503, {ok: false, code: 'not_configured'});
    return sendJson(res, 401, {ok: false, code: 'unauthorized'});
  } catch (err) {
    const status = err && err.status && err.status >= 400 && err.status < 500 ? err.status : 500;
    const known = ['conflict', 'book_in_use', 'unknown_book'];
    const code = err && known.includes(err.code) ? err.code : status === 409 ? 'conflict' : status === 400 ? 'invalid' : 'error';
    return sendJson(res, status, {ok: false, code});
  }
}

module.exports = handler;
