'use strict';
const {isoToKstInput} = require('./kst');

function rowFromPost(post, fallbackDate) {
  const date = post.date || fallbackDate;
  const publish_at = new Date(date + 'T00:00:00+09:00').toISOString();
  return {
    slug: post.slug,
    book: post.book,
    ep: post.ep,
    title: post.title,
    kind: post.kind === 'lab' ? 'lab' : 'book',
    status: 'published',
    publish_at,
    document: post
  };
}

function rowToPost(row) {
  // 과거 이중 인코딩(jsonb 문자열)으로 저장된 문서도 객체로 읽는다.
  let raw = row.document;
  if (typeof raw === 'string') { try { raw = JSON.parse(raw); } catch { raw = null; } }
  const doc = raw && typeof raw === 'object' && !Array.isArray(raw) ? Object.assign({}, raw) : {};
  const kst = row.publish_at ? isoToKstInput(row.publish_at).slice(0, 10) : '';
  const post = Object.assign({}, doc, {
    slug: row.slug || doc.slug,
    book: row.book || doc.book,
    ep: row.ep != null ? row.ep : doc.ep,
    title: row.title || doc.title,
    figs: Array.isArray(doc.figs) ? doc.figs : []
  });
  if (row.kind === 'lab' || doc.kind === 'lab') post.kind = 'lab';
  if (!post.date && kst) post.date = kst;
  return post;
}

module.exports = {rowFromPost, rowToPost};
