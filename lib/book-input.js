'use strict';
// 관리자 도서(연재) 입력 검증. DB 제약(speakers.books)과 같은 규칙을 먼저 적용해 400 으로 돌려준다.
const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const KINDS = new Set(['book', 'lab']);
const BOOK_STATUS = new Set(['active', 'hidden']);

function clean(value, max) {
  const s = String(value == null ? '' : value).replace(/\u0000/g, '').replace(/\r\n?/g, '\n').trim();
  return s.length > max ? null : s;
}

function normalizeBook(body) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) return {error: 'invalid_body'};
  const slug = clean(body.slug, 40);
  if (!slug || !SLUG.test(slug)) return {error: 'invalid', field: 'slug'};
  const kind = clean(body.kind || 'book', 10);
  if (!KINDS.has(kind)) return {error: 'invalid', field: 'kind'};
  const title = clean(body.title, 120);
  if (!title) return {error: 'invalid', field: 'title'};
  const status = clean(body.status || 'active', 10);
  if (!BOOK_STATUS.has(status)) return {error: 'invalid', field: 'status'};
  const subtitle = clean(body.subtitle, 200);
  if (subtitle == null) return {error: 'invalid', field: 'subtitle'};
  const seriesTitle = clean(body.series_title, 120);
  if (seriesTitle == null) return {error: 'invalid', field: 'series_title'};
  const intro = clean(body.intro, 1000);
  if (intro == null) return {error: 'invalid', field: 'intro'};
  const isbn = clean(body.isbn, 13);
  if (isbn == null || !/^(?:\d{10}|\d{13})?$/.test(isbn)) return {error: 'invalid', field: 'isbn'};
  const cover = clean(body.cover, 240);
  if (cover == null || (cover && !/^\/assets\/[A-Za-z0-9._\/-]+$/.test(cover))) return {error: 'invalid', field: 'cover'};
  const lectureUrl = clean(body.lecture_url, 300);
  if (lectureUrl == null || (lectureUrl && !/^https:\/\/[^\s<>"]+$/.test(lectureUrl))) return {error: 'invalid', field: 'lecture_url'};
  const lectureLabel = clean(body.lecture_label, 120);
  if (lectureLabel == null) return {error: 'invalid', field: 'lecture_label'};
  const order = body.sort_order == null || body.sort_order === '' ? 100 : Number(body.sort_order);
  if (!Number.isInteger(order) || order < 0 || order > 9999) return {error: 'invalid', field: 'sort_order'};
  return {value: {
    slug, kind, title, status,
    subtitle, series_title: seriesTitle || title + (kind === 'lab' ? '' : ' 연재'), intro,
    isbn, cover, lecture_url: lectureUrl, lecture_label: lectureLabel, sort_order: order
  }};
}

module.exports = {normalizeBook, BOOK_STATUS, KINDS};
