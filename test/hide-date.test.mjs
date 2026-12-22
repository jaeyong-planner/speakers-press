// 공개 기술블로그 화면에는 게시물 등록일이 보이지 않고, 관리자 날짜 3종과 SEO 메타는 유지되는지 검사한다.
import assert from 'node:assert/strict';
import {readFileSync, readdirSync, existsSync} from 'node:fs';
import {join} from 'node:path';
import {beforeEach, describe, test} from 'node:test';
import {posts, PUBLISHED} from '../blog-src/posts.mjs';
import {createRequire} from 'node:module';
import {setup, memoryStore, publicPage, clearPublicCache} from './_admin-helpers.mjs';

const require = createRequire(import.meta.url);
const {rowFromPost} = require('../lib/posts-map.js');
import {fileURLToPath} from 'node:url';
const root = fileURLToPath(new URL('..', import.meta.url));

const visible = html => String(html)
  .replace(/<script[\s\S]*?<\/script>/gi, '')
  .replace(/<style[\s\S]*?<\/style>/gi, '')
  .replace(/<!--[\s\S]*?-->/g, '');
const postDates = html => [...new Set(posts.map(p => p.date || PUBLISHED))];
function assertNoPostDate(html, where) {
  const v = visible(html);
  assert.ok(!/<time\b/i.test(v), where + ': time 요소가 보이면 안 됨');
  for (const d of postDates(html)) {
    const [y, m, dd] = d.split('-').map(Number);
    const ko = y + '년 ' + m + '월 ' + dd + '일';
    // 연구실 글의 "근거 네이버 블로그 원문(... 게시)" 출처 표기는 등록일이 아니므로 제외한다.
    // 도서의 출판일(출판일 항목, 소개 페이지의 "출간 · 날짜")은 블로그 글 등록일이 아니므로 제외한다.
    const stripped = v.replace(/원문\([^)]*게시\)/g, '')
      .replace(/<dt>출판일<\/dt>\s*<dd>[^<]*<\/dd>/g, '')
      .replace(/출간 · \d{4}-\d{2}-\d{2}/g, '');
    assert.ok(!stripped.includes(ko), where + ': 등록일 ' + ko + ' 노출');
    assert.ok(!new RegExp('>' + d + '<').test(stripped), where + ': 등록일 ' + d + ' 노출');
  }
}

function htmlFiles(dir) {
  const out = [];
  for (const e of readdirSync(dir, {withFileTypes: true})) {
    const p = join(dir, e.name);
    if (e.isDirectory()) out.push(...htmlFiles(p));
    else if (e.name === 'index.html') out.push(p);
  }
  return out;
}

describe('public blog hides post registration dates', {concurrency: false}, () => {
  beforeEach(() => setup());

  test('static build: blog list, series lists, post pages and book pages show no post date', () => {
    const files = [...htmlFiles(join(root, 'blog')), ...htmlFiles(join(root, 'books'))];
    assert.ok(files.length >= 20);
    for (const f of files) assertNoPostDate(readFileSync(f, 'utf8'), f.slice(root.length));
    assertNoPostDate(readFileSync(join(root, 'index.html'), 'utf8'), 'index.html');
  });

  test('site search results render no date element', () => {
    const js = readFileSync(join(root, 'site-search.js'), 'utf8');
    assert.ok(!/mk\('time'/.test(js) && !/<time/.test(js), '검색 결과에 time 요소 없음');
    assert.ok(!/d\.d\b/.test(js), '검색 결과 날짜 필드 미사용');
  });

  test('dynamic public pages (DB) show no post date but keep JSON-LD datePublished', async () => {
    const store = memoryStore();
    for (const p of posts) await store.insertPost(rowFromPost(p, PUBLISHED));
    clearPublicCache();
    const book = posts.find(p => p.kind !== 'lab');
    const lab = posts.find(p => p.kind === 'lab' || p.book === 'carrotcap-lab');
    const paths = ['/blog', '/blog/series/' + book.book, '/blog/' + book.slug, '/blog/series/carrotcap-lab', '/blog/' + lab.slug];
    for (const path of paths) {
      const r = await publicPage('blog', '/api/public/blog?pathname=' + encodeURIComponent(path));
      assert.equal(r.status, 200, path);
      assertNoPostDate(r.body, path);
    }
    const detail = await publicPage('blog', '/api/public/blog?pathname=' + encodeURIComponent('/blog/' + book.slug));
    assert.match(detail.body, /"datePublished":"\d{4}-\d{2}-\d{2}"/, 'JSON-LD datePublished 유지');
    const app = await publicPage('app', '/api/public/app');
    if (app.status === 200) assertNoPostDate(app.body, 'app');
  });

  test('admin keeps created, updated and scheduled/publish date columns', () => {
    const html = readFileSync(join(root, 'admin/index.html'), 'utf8');
    for (const label of ['생성일', '수정일', '공개 예정일 · 공개일']) assert.ok(html.includes('<th scope="col">' + label + '</th>'), label);
    const js = readFileSync(join(root, 'admin/admin.js'), 'utf8');
    for (const key of ['createdAtKst', 'updatedAtKst']) assert.ok(js.includes(key), key);
    assert.ok(existsSync(join(root, 'lib/admin-boards.js')));
  });
});
