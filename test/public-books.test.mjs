import assert from 'node:assert/strict';
import {beforeEach, describe, test} from 'node:test';
import {applyDbBooks} from '../blog-src/engine.mjs';
import {posts, PUBLISHED, books as staticBooks, labs} from '../blog-src/posts.mjs';
import {createRequire} from 'node:module';
import {setup, memoryStore, publicPage, clearPublicCache} from './_admin-helpers.mjs';

const require = createRequire(import.meta.url);
const {rowFromPost} = require('../lib/posts-map.js');
const {loadVisibleBooks} = require('../lib/public-blog.js');

describe('public blog uses books from the database', {concurrency: false}, () => {
  beforeEach(() => setup());

  test('applyDbBooks orders by sort_order, drops hidden books and overrides titles', () => {
    const out = applyDbBooks({...staticBooks, ...labs}, [
      {slug: 'vlam', title: 'VLAM 새 제목', series_title: 'VLAM 새 연재', sort_order: 5, status: 'active', kind: 'book'},
      {slug: 'aiux', title: 'AIUX', sort_order: 1, status: 'hidden', kind: 'book'},
      {slug: 'brand-new', title: '새 도서', sort_order: 7, status: 'active', kind: 'book', lecture_url: 'https://example.org/x', lecture_label: '강의'}
    ]);
    assert.deepEqual(out.order, ['vlam', 'brand-new']);
    assert.equal(out.meta.vlam.title, 'VLAM 새 제목');
    assert.equal(out.meta.vlam.series, 'VLAM 새 연재');
    assert.equal(out.meta.vlam.og, staticBooks.vlam.og);
    assert.deepEqual(out.meta['brand-new'].lecture, ['https://example.org/x', '강의']);
  });

  test('renamed and reordered DB books show up in /blog filters and series pages', async () => {
    const store = memoryStore();
    const vlamPost = posts.find(p => p.book === 'vlam');
    await store.insertPost(rowFromPost(vlamPost, PUBLISHED));
    const vlam = (await store.listBooks()).find(b => b.slug === 'vlam');
    await store.updateBook(vlam.id, Object.assign({}, vlam, {title: 'VLAM DB 제목', sort_order: 1}));
    const fresh = await store.insertBook({slug: 'db-only-book', kind: 'book', title: 'DB 전용 도서', subtitle: '', series_title: 'DB 전용 도서 연재', intro: '', isbn: '', cover: '', lecture_url: '', lecture_label: '', sort_order: 95, status: 'active'});
    assert.ok(fresh.id);
    const visible = await loadVisibleBooks();
    assert.equal(visible[0].slug, 'vlam');
    clearPublicCache();
    const index = await publicPage('blog', '/api/public/blog?pathname=' + encodeURIComponent('/blog'));
    assert.equal(index.status, 200, index.body.slice(0, 120));
    assert.ok(index.body.includes('VLAM DB 제목'));
    assert.ok(index.body.includes('DB 전용 도서'));
    const tabs = index.body.slice(index.body.indexOf('role="tablist"'), index.body.indexOf('</div>', index.body.indexOf('role="tablist"')));
    assert.ok(tabs.indexOf('VLAM DB 제목') > 0 && tabs.indexOf('VLAM DB 제목') < tabs.indexOf('AI 서비스 기획'), 'sort order');
    const series = await publicPage('blog', '/api/public/blog?pathname=' + encodeURIComponent('/blog/series/vlam'));
    assert.equal(series.status, 200);
    assert.ok(series.body.includes('VLAM DB 제목'));
    const newSeries = await publicPage('blog', '/api/public/blog?pathname=' + encodeURIComponent('/blog/series/db-only-book'));
    assert.equal(newSeries.status, 200);
    const missing = await publicPage('blog', '/api/public/blog?pathname=' + encodeURIComponent('/blog/series/not-a-book'));
    assert.equal(missing.status, 404);
    const post = await publicPage('blog', '/api/public/blog?pathname=' + encodeURIComponent('/blog/' + vlamPost.slug));
    assert.equal(post.status, 200);
    assert.ok(post.body.includes('VLAM DB 제목'));
  });
});
