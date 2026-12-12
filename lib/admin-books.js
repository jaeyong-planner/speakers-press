'use strict';
// 관리자 도서(연재) CRUD: /api/admin/books, /api/admin/books/:id
// 글이 연결된 도서는 삭제하지 않고 409 book_in_use 를 돌려준다(숨김 상태로 바꾸도록 안내).
const {normalizeBook} = require('./book-input');
const {sendJson, readJson, clientIp, ipHash} = require('./http');
const {kstText} = require('./admin-boards');

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

function presentBook(row) {
  if (!row) return null;
  return Object.assign({}, row, {createdAtKst: kstText(row.created_at), updatedAtKst: kstText(row.updated_at)});
}

async function handleBooksRoute(req, res, parts, requireAdmin) {
  if (parts[0] !== 'books') return false;
  const method = req.method || 'GET';
  const id = parts[1];
  if (parts.length === 1 && method === 'GET') {
    const ctx = await requireAdmin(req, res, false);
    if (!ctx) return true;
    const rows = await ctx.store.listBooks();
    sendJson(res, 200, {ok: true, books: rows.map(presentBook)});
    return true;
  }
  if (parts.length === 1 && method === 'POST') {
    const ctx = await requireAdmin(req, res, true);
    if (!ctx) return true;
    const norm = normalizeBook(readJson(req));
    if (norm.error) { sendJson(res, 400, {ok: false, code: norm.error, field: norm.field || null}); return true; }
    const saved = await ctx.store.insertBook(norm.value);
    await ctx.store.audit('book_create', {id: saved.id, slug: saved.slug, ip_hash: ipHash(clientIp(req))});
    sendJson(res, 200, {ok: true, book: presentBook(saved)});
    return true;
  }
  if (parts.length !== 2 || !UUID.test(String(id || ''))) return false;
  if (method === 'GET') {
    const ctx = await requireAdmin(req, res, false);
    if (!ctx) return true;
    const row = await ctx.store.getBook(id);
    if (!row) { sendJson(res, 404, {ok: false, code: 'not_found'}); return true; }
    sendJson(res, 200, {ok: true, book: presentBook(row)});
    return true;
  }
  if (method === 'PATCH') {
    const ctx = await requireAdmin(req, res, true);
    if (!ctx) return true;
    const prev = await ctx.store.getBook(id);
    if (!prev) { sendJson(res, 404, {ok: false, code: 'not_found'}); return true; }
    const norm = normalizeBook(readJson(req));
    if (norm.error) { sendJson(res, 400, {ok: false, code: norm.error, field: norm.field || null}); return true; }
    if (prev.post_count > 0 && norm.value.kind !== prev.kind) {
      sendJson(res, 409, {ok: false, code: 'book_in_use', field: 'kind', postCount: prev.post_count});
      return true;
    }
    const saved = await ctx.store.updateBook(id, norm.value);
    await ctx.store.audit('book_update', {id, slug: saved.slug, from: prev.slug, status: saved.status, ip_hash: ipHash(clientIp(req))});
    sendJson(res, 200, {ok: true, book: presentBook(saved)});
    return true;
  }
  if (method === 'DELETE') {
    const ctx = await requireAdmin(req, res, true);
    if (!ctx) return true;
    const prev = await ctx.store.getBook(id);
    if (!prev) { sendJson(res, 404, {ok: false, code: 'not_found'}); return true; }
    if (prev.post_count > 0) {
      sendJson(res, 409, {ok: false, code: 'book_in_use', postCount: prev.post_count});
      return true;
    }
    const ok = await ctx.store.deleteBook(id);
    if (!ok) { sendJson(res, 404, {ok: false, code: 'not_found'}); return true; }
    await ctx.store.audit('book_delete', {id, slug: prev.slug, ip_hash: ipHash(clientIp(req))});
    sendJson(res, 200, {ok: true});
    return true;
  }
  return false;
}

module.exports = {handleBooksRoute, presentBook};
