'use strict';
const {readFile} = require('node:fs/promises');
const {join} = require('node:path');
const {getStore} = require('./store');
const {rowFromPost, rowToPost} = require('./posts-map');
const {sendBody, sendJson} = require('./http');

let slot = {key: '', at: 0, blog: null};

function normalizePath(pathname) {
  let p = String(pathname || '/');
  try { p = decodeURIComponent(p); } catch { return '/'; }
  p = p.split('?')[0];
  if (p.includes('..')) return '/';
  if (p.endsWith('/index.html')) p = p.slice(0, -'/index.html'.length) || '/';
  if (p.length > 1 && p.endsWith('/')) p = p.slice(0, -1);
  if (!p.startsWith('/')) p = '/' + p;
  return p;
}

// 관리자 도서(speakers.books) 중 공개(active) 도서. DB 가 없으면 null 이고 정적 메타를 쓴다.
async function loadVisibleBooks() {
  const store = getStore();
  if (!store || typeof store.publicBooks !== 'function') return null;
  const rows = await store.publicBooks();
  return rows.map(b => ({slug: b.slug, kind: b.kind, title: b.title, subtitle: b.subtitle, series_title: b.series_title, intro: b.intro,
    isbn: b.isbn, cover: b.cover, lecture_url: b.lecture_url, lecture_label: b.lecture_label, sort_order: b.sort_order, status: b.status}));
}

// 숨김 도서의 글은 공개 목록에서 뺀다(글 자체의 공개 게이트와 함께 적용).
async function loadVisiblePosts(books) {
  const store = getStore();
  if (!store) {
    const mod = await import('../blog-src/posts.mjs');
    return mod.posts.map(p => rowToPost(rowFromPost(p, mod.PUBLISHED)));
  }
  const rows = await store.publicPosts();
  const active = books === undefined ? await loadVisibleBooks() : books;
  const allowed = active ? new Set(active.map(b => b.slug)) : null;
  return rows.filter(r => !allowed || allowed.has(r.book)).map(rowToPost);
}

async function loadPublic() {
  const store = getStore();
  if (store && store.publicCatalog) {
    const {books,posts} = await store.publicCatalog();
    const active = new Set(books.map(b=>b.slug));
    return {books,posts:posts.filter(p=>active.has(p.book)).map(rowToPost)};
  }
  const books = await loadVisibleBooks();
  const posts = await loadVisiblePosts(books);
  return {books, posts};
}

async function blogFor(posts, books) {
  const bookKey = (books || []).map(b => [b.slug, b.title, b.series_title, b.sort_order, b.kind, b.intro, b.lecture_url, b.lecture_label, b.subtitle].join('\t')).join('\n');
  const key = JSON.stringify(posts) + '\n#' + bookKey;
  if (slot.blog && slot.key === key && Date.now() - slot.at < 20000) return slot.blog;
  const {createBlog} = await import('../blog-src/engine.mjs');
  const blog = await createBlog(posts, books && books.length ? {books} : {});
  slot = {key, at: Date.now(), blog};
  return blog;
}

function clearPublicCache() {
  slot = {key: '', at: 0, blog: null};
}

async function renderPath(pathname) {
  const {books, posts} = await loadPublic();
  const blog = await blogFor(posts, books);
  const {seriesOrder, bookOrder} = await import('../blog-src/posts.mjs');
  const path = normalizePath(pathname);
  if (path === '/blog') return {status: 200, type: 'html', body: blog.indexPage()};
  if (path === '/sitemap.xml') return {status: 200, type: 'xml', body: blog.sitemapXml()};
  if (path === '/llms.txt') return {status: 200, type: 'text', body: blog.llmsTxt()};
  const series = /^\/blog\/series\/([a-z0-9-]+)$/.exec(path);
  if (series) {
    const book = series[1];
    const known = books && books.length ? books.some(b => b.slug === book) : seriesOrder.includes(book);
    if (!known && !posts.some(p => p.book === book)) return {status: 404, type: 'html', body: blog.notFound()};
    return {status: 200, type: 'html', body: blog.seriesPage(book)};
  }
  const book = /^\/books\/([a-z0-9-]+)$/.exec(path);
  if (book) {
    if (!bookOrder.includes(book[1])) return {status: 404, type: 'html', body: blog.notFound()};
    return {status: 200, type: 'html', body: blog.bookPage(book[1])};
  }
  const post = /^\/blog\/([a-z0-9-]+)$/.exec(path);
  if (post) {
    const found = posts.find(p => p.slug === post[1]);
    if (!found) return {status: 404, type: 'html', body: blog.notFound()};
    return {status: 200, type: 'html', body: await blog.postPage(found)};
  }
  return {status: 404, type: 'html', body: blog.notFound()};
}

// 정적 생성과 같게, 서버가 만든 HTML의 외부 링크에도 새 탭 속성을 붙인다.
async function renderPublicPath(pathname){
  const r = await renderPath(pathname);
  if (r.type !== 'html') return r;
  const {books, posts} = await loadPublic();
  const blog = await blogFor(posts, books);
  return {...r, body: blog.externalize(r.body)};
}

const TYPES = {html: 'text/html; charset=utf-8', xml: 'application/xml; charset=utf-8', text: 'text/plain; charset=utf-8', js: 'text/javascript; charset=utf-8'};

async function handlePublic(req, res, kind) {
  try {
    if (req.method !== 'GET' && req.method !== 'HEAD') {
      res.statusCode = 405;
      res.setHeader('Allow', 'GET, HEAD');
      res.end();
      return;
    }
    const url = new URL(req.url || '/', 'http://127.0.0.1');
    if (kind === 'blog' && url.searchParams.get('format') === 'json') {
      const {posts} = await loadPublic();
      const slugs = posts.map(p => p.slug);
      sendJson(res, 200, {ok: true, slugs});
      return;
    }
    if (kind === 'search') {
      const {books, posts} = await loadPublic();
      const blog = await blogFor(posts, books);
      sendBody(res, 200, req.method === 'HEAD' ? '' : blog.searchJson(), 'application/json; charset=utf-8', {'Cache-Control': 'public, max-age=60'});
      return;
    }
    if (kind === 'app') {
      const {books, posts} = await loadPublic();
      const blog = await blogFor(posts, books);
      const disk = await readFile(join(__dirname, '..', 'app.js'), 'utf8');
      const body = disk.replace(/\/\* BLOG-LIST:START[\s\S]*?BLOG-LIST:END \*\//, blog.blogListScript());
      sendBody(res, 200, req.method === 'HEAD' ? '' : body, TYPES.js, {'Cache-Control': 'public, max-age=60'});
      return;
    }
    const pathname = kind === 'sitemap' ? '/sitemap.xml' : kind === 'llms' ? '/llms.txt' : (url.searchParams.get('pathname') || '/blog');
    const rendered = await renderPublicPath(pathname);
    const robots = rendered.status === 404 ? {'X-Robots-Tag': 'noindex'} : {};
    sendBody(res, rendered.status, req.method === 'HEAD' ? '' : rendered.body, TYPES[rendered.type], robots);
  } catch (e) {
    console.error('public_blog_failed', String((e && (e.dbCode || e.code)) || ''), String((e && e.message) || '').replace(/password\S*/gi, '').slice(0, 160));
    sendBody(res, 503, '잠시 글을 불러오지 못했습니다.', 'text/plain; charset=utf-8', {'Cache-Control': 'no-store'});
  }
}

module.exports = {handlePublic, renderPath, loadVisiblePosts, loadVisibleBooks, clearPublicCache, normalizePath};
