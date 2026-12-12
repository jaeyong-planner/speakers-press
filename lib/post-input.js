'use strict';
const {kstInputToIso, isoToKstInput} = require('./kst');
const STATUSES = new Set(['draft', 'scheduled', 'published', 'archived']);
const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

function text(value, max) {
  const s = String(value == null ? '' : value).replace(/\u0000/g, '').replace(/\r\n?/g, '\n').trim();
  if (s.length > max) return null;
  return s;
}

function normalizePost(body) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) return {error: 'invalid_body'};
  const docIn = body.document && typeof body.document === 'object' && !Array.isArray(body.document) ? body.document : body;
  const slug = text(body.slug != null ? body.slug : docIn.slug, 80);
  const book = text(body.book != null ? body.book : docIn.book, 40);
  const title = text(body.title != null ? body.title : docIn.title, 180);
  const status = text(body.status || 'draft', 20);
  const ep = Number(body.ep != null ? body.ep : docIn.ep);
  const kind = (body.kind || docIn.kind) === 'lab' ? 'lab' : 'book';
  if (!slug || !SLUG.test(slug)) return {error: 'invalid', field: 'slug'};
  if (!book || !SLUG.test(book)) return {error: 'invalid', field: 'book'};
  if (!title) return {error: 'invalid', field: 'title'};
  if (!STATUSES.has(status)) return {error: 'invalid', field: 'status'};
  if (!Number.isInteger(ep) || ep < 1 || ep > 999) return {error: 'invalid', field: 'ep'};
  let publish_at = null;
  if (body.publishAtKst) {
    try { publish_at = kstInputToIso(body.publishAtKst); } catch { return {error: 'invalid', field: 'publishAtKst'}; }
  } else if (body.publish_at) {
    const d = new Date(body.publish_at);
    if (Number.isNaN(d.getTime())) return {error: 'invalid', field: 'publishAtKst'};
    publish_at = d.toISOString();
  }
  if (status === 'scheduled' && !publish_at) return {error: 'invalid', field: 'publishAtKst'};
  if (status === 'published' && !publish_at) publish_at = new Date().toISOString();
  const desc = text(docIn.desc != null ? docIn.desc : body.desc, 600);
  const answer = text(docIn.answer != null ? docIn.answer : body.answer, 2000);
  const src = text(docIn.src != null ? docIn.src : body.src, 240);
  if (desc == null || answer == null || src == null) return {error: 'invalid', field: 'desc'};
  const sections = Array.isArray(docIn.sections) ? docIn.sections : [];
  const faq = Array.isArray(docIn.faq) ? docIn.faq : [];
  const figs = Array.isArray(docIn.figs) ? docIn.figs : [];
  if (sections.length > 40 || faq.length > 12 || figs.length > 8) return {error: 'invalid', field: 'document'};
  const live = status === 'published' || status === 'scheduled';
  if (live && (!desc || !answer || sections.length < 1 || faq.length < 1)) return {error: 'invalid', field: 'document'};
  if (live && kind !== 'lab' && figs.length < 1) return {error: 'invalid', field: 'figs'};
  const document = Object.assign({}, docIn, {
    slug, book, ep, title, desc, answer, src, sections, faq, figs
  });
  if (kind === 'lab') document.kind = 'lab';
  else delete document.kind;
  if (publish_at) document.date = document.date || isoToKstInput(publish_at).slice(0, 10);
  delete document.status;
  delete document.publish_at;
  delete document.publishAtKst;
  if (JSON.stringify(document).length > 300000) return {error: 'invalid', field: 'document'};
  return {value: {slug, book, ep, title, kind, status, publish_at, document}};
}

module.exports = {normalizePost, STATUSES};
