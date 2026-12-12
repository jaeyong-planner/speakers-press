import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {beforeEach, describe, test} from 'node:test';
import {call, login, setup, memoryStore, livePost, labPost, publicPage, clearPublicCache} from './_admin-helpers.mjs';

const require = createRequire(import.meta.url);
const {normalizeBook} = require('../lib/book-input.js');
const ID = '11111111-2222-4333-8444-555555555555';

const sample = {slug: 'test-new-book', title: '테스트 도서', kind: 'book', status: 'active', sort_order: 50, subtitle: '부제', isbn: '9791122365108', cover: '/assets/cover-aiux.jpg', lecture_url: 'https://www.youtube.com/@PMLife-e5e', lecture_label: '강의'};

describe('book input', () => {
  test('normalizeBook accepts a valid book and fills the series name', () => {
    const out = normalizeBook(sample);
    assert.equal(out.error, undefined);
    assert.equal(out.value.slug, 'test-new-book');
    assert.equal(out.value.series_title, '테스트 도서 연재');
    assert.equal(out.value.sort_order, 50);
  });
  test('normalizeBook rejects bad fields', () => {
    assert.equal(normalizeBook(Object.assign({}, sample, {slug: 'Bad Slug'})).field, 'slug');
    assert.equal(normalizeBook(Object.assign({}, sample, {title: ''})).field, 'title');
    assert.equal(normalizeBook(Object.assign({}, sample, {kind: 'video'})).field, 'kind');
    assert.equal(normalizeBook(Object.assign({}, sample, {status: 'gone'})).field, 'status');
    assert.equal(normalizeBook(Object.assign({}, sample, {isbn: '12-34'})).field, 'isbn');
    assert.equal(normalizeBook(Object.assign({}, sample, {lecture_url: 'javascript:alert(1)'})).field, 'lecture_url');
    assert.equal(normalizeBook(Object.assign({}, sample, {cover: 'https://evil.invalid/x.png'})).field, 'cover');
    assert.equal(normalizeBook(Object.assign({}, sample, {sort_order: 10001})).field, 'sort_order');
    assert.equal(normalizeBook([]).error, 'invalid_body');
  });
});

describe('admin books API', {concurrency: false}, () => {
  beforeEach(() => setup());

  test('book routes need a session and a csrf token', async () => {
    for (const [method, url] of [['GET', '/api/admin/books'], ['POST', '/api/admin/books'], ['GET', '/api/admin/books/' + ID], ['PATCH', '/api/admin/books/' + ID], ['DELETE', '/api/admin/books/' + ID]]) {
      const res = await call(method, url, {body: sample});
      assert.equal(res.status, 401, method + ' ' + url);
    }
    const s = await login();
    const noCsrf = await call('POST', '/api/admin/books', {cookie: s.cookie, body: sample});
    assert.equal(noCsrf.status, 403);
    const badOrigin = await call('POST', '/api/admin/books', {cookie: s.cookie, csrf: s.csrf, origin: 'http://evil.invalid', body: sample});
    assert.equal(badOrigin.status, 403);
    const list = await call('GET', '/api/admin/books', {cookie: s.cookie});
    assert.equal(list.status, 200);
    assert.deepEqual(list.json.books.map(b => b.slug), ['ai-service-planning', 'against-the-odds', 'vlam', 'aiux', 'carrotcap-lab']);
    assert.match(list.json.books[0].createdAtKst, /^\d{4}-\d{2}-\d{2} \d{2}:\d{2}$/);
  });

  test('create, read, update, delete a book', async () => {
    const s = await login();
    const made = await call('POST', '/api/admin/books', {cookie: s.cookie, csrf: s.csrf, body: sample});
    assert.equal(made.status, 200, JSON.stringify(made.json));
    const id = made.json.book.id;
    assert.equal(made.json.book.post_count, 0);
    const dup = await call('POST', '/api/admin/books', {cookie: s.cookie, csrf: s.csrf, body: sample});
    assert.equal(dup.status, 409);
    assert.equal(dup.json.code, 'conflict');
    const bad = await call('POST', '/api/admin/books', {cookie: s.cookie, csrf: s.csrf, body: Object.assign({}, sample, {slug: 'x y'})});
    assert.equal(bad.status, 400);
    assert.equal(bad.json.field, 'slug');
    const got = await call('GET', '/api/admin/books/' + id, {cookie: s.cookie});
    assert.equal(got.json.book.title, '테스트 도서');
    const edited = await call('PATCH', '/api/admin/books/' + id, {cookie: s.cookie, csrf: s.csrf, body: Object.assign({}, sample, {title: '고친 도서', status: 'hidden'})});
    assert.equal(edited.status, 200);
    assert.equal(edited.json.book.title, '고친 도서');
    assert.equal(edited.json.book.status, 'hidden');
    const gone = await call('DELETE', '/api/admin/books/' + id, {cookie: s.cookie, csrf: s.csrf, body: {}});
    assert.equal(gone.status, 200);
    assert.equal((await call('GET', '/api/admin/books/' + id, {cookie: s.cookie})).status, 404);
    assert.equal((await call('DELETE', '/api/admin/books/' + id, {cookie: s.cookie, csrf: s.csrf, body: {}})).status, 404);
    const events = (await memoryStore().listAudits()).map(a => a.event);
    for (const e of ['book_create', 'book_update', 'book_delete']) assert.ok(events.includes(e), e);
  });

  test('a book with posts cannot be deleted and a slug change moves its posts', async () => {
    const s = await login();
    const made = await call('POST', '/api/admin/books', {cookie: s.cookie, csrf: s.csrf, body: sample});
    const id = made.json.book.id;
    const post = await call('POST', '/api/admin/posts', {cookie: s.cookie, csrf: s.csrf, body: livePost('test-book-post', 'test-new-book', 1, '테스트 도서 글')});
    assert.equal(post.status, 200, JSON.stringify(post.json));
    const blocked = await call('DELETE', '/api/admin/books/' + id, {cookie: s.cookie, csrf: s.csrf, body: {}});
    assert.equal(blocked.status, 409);
    assert.equal(blocked.json.code, 'book_in_use');
    assert.equal(blocked.json.postCount, 1);
    const kindFlip = await call('PATCH', '/api/admin/books/' + id, {cookie: s.cookie, csrf: s.csrf, body: Object.assign({}, sample, {kind: 'lab'})});
    assert.equal(kindFlip.status, 409);
    const moved = await call('PATCH', '/api/admin/books/' + id, {cookie: s.cookie, csrf: s.csrf, body: Object.assign({}, sample, {slug: 'test-renamed-book'})});
    assert.equal(moved.status, 200);
    const again = await call('GET', '/api/admin/posts/' + post.json.post.id, {cookie: s.cookie});
    assert.equal(again.json.post.book, 'test-renamed-book');
    assert.equal(memoryStore().kind, 'memory');
  });

  test('hiding a book hides its posts and series page on the public blog', async () => {
    const s = await login();
    const labBook = Object.assign({}, sample, {kind: 'lab'});
    const made = await call('POST', '/api/admin/books', {cookie: s.cookie, csrf: s.csrf, body: labBook});
    const noMeta = livePost('test-hidden-book-post', 'test-new-book', 1, '숨김 확인 글');
    noMeta.document.figs = [];
    const rejected = await call('POST', '/api/admin/posts', {cookie: s.cookie, csrf: s.csrf, body: noMeta});
    assert.equal(rejected.status, 400);
    assert.equal(rejected.json.field, 'lab');
    const savedPost = await call('POST', '/api/admin/posts', {cookie: s.cookie, csrf: s.csrf, body: labPost('test-hidden-book-post', 'test-new-book', 1, '숨김 확인 글')});
    assert.equal(savedPost.status, 200, JSON.stringify(savedPost.json));
    assert.equal(savedPost.json.post.kind, 'lab');
    clearPublicCache();
    let index = await publicPage('blog', '/api/public/blog?pathname=' + encodeURIComponent('/blog'));
    assert.equal(index.status, 200, index.body.slice(0, 120));
    assert.ok(index.body.includes('숨김 확인 글'));
    assert.ok(index.body.includes('테스트 도서'));
    const page = await publicPage('blog', '/api/public/blog?pathname=' + encodeURIComponent('/blog/test-hidden-book-post'));
    assert.equal(page.status, 200, page.body.slice(0, 80));
    assert.ok(page.body.includes('숨김 확인 글'));
    const hid = await call('PATCH', '/api/admin/books/' + made.json.book.id, {cookie: s.cookie, csrf: s.csrf, body: Object.assign({}, labBook, {status: 'hidden'})});
    assert.equal(hid.status, 200);
    clearPublicCache();
    index = await publicPage('blog', '/api/public/blog?pathname=' + encodeURIComponent('/blog'));
    assert.equal(index.body.includes('숨김 확인 글'), false);
    const post = await publicPage('blog', '/api/public/blog?pathname=' + encodeURIComponent('/blog/test-hidden-book-post'));
    assert.equal(post.status, 404);
    const series = await publicPage('blog', '/api/public/blog?pathname=' + encodeURIComponent('/blog/series/test-new-book'));
    assert.equal(series.status, 404);
  });
});
