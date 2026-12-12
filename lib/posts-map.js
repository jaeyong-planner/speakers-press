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
  const doc = row.document && typeof row.document === 'object' ? Object.assign({}, row.document) : {};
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
