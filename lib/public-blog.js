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

async function loadVisiblePosts() {
  const store = getStore();
  if (!store) {
    const mod = await import('../blog-src/posts.mjs');
    return mod.posts.map(p => rowToPost(rowFromPost(p, mod.PUBLISHED)));
  }
  const rows = await store.publicPosts();
  return rows.map(rowToPost);
}

async function blogFor(posts) {
  const key = posts.map(p => [p.slug, p.date, p.ep, p.title, p.book].join('\t')).join('\n');
  if (slot.blog && slot.key === key && Date.now() - slot.at < 20000) return slot.blog;
  const {createBlog} = await import('../blog-src/engine.mjs');
  const blog = await createBlog(posts);
  slot = {key, at: Date.now(), blog};
  return blog;
}

function clearPublicCache() {
  slot = {key: '', at: 0, blog: null};
}

async function renderPath(pathname) {
  const posts = await loadVisiblePosts();
  const blog = await blogFor(posts);
  const {seriesOrder, bookOrder} = await import('../blog-src/posts.mjs');
  const path = normalizePath(pathname);
  if (path === '/blog') return {status: 200, type: 'html', body: blog.indexPage()};
  if (path === '/sitemap.xml') return {status: 200, type: 'xml', body: blog.sitemapXml()};
  if (path === '/llms.txt') return {status: 200, type: 'text', body: blog.llmsTxt()};
  const series = /^\/blog\/series\/([a-z0-9-]+)$/.exec(path);
  if (series) {
    const book = series[1];
    if (!seriesOrder.includes(book) && !posts.some(p => p.book === book)) return {status: 404, type: 'html', body: blog.notFound()};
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
      const posts = await loadVisiblePosts();
      const slugs = posts.map(p => p.slug);
      sendJson(res, 200, {ok: true, slugs});
      return;
    }
    if (kind === 'search') {
      const posts = await loadVisiblePosts();
      const blog = await blogFor(posts);
      sendBody(res, 200, req.method === 'HEAD' ? '' : blog.searchJson(), 'application/json; charset=utf-8', {'Cache-Control': 'public, max-age=60'});
      return;
    }
    if (kind === 'app') {
      const posts = await loadVisiblePosts();
      const blog = await blogFor(posts);
      const disk = await readFile(join(__dirname, '..', 'app.js'), 'utf8');
      const body = disk.replace(/\/\* BLOG-LIST:START[\s\S]*?BLOG-LIST:END \*\//, blog.blogListScript());
      sendBody(res, 200, req.method === 'HEAD' ? '' : body, TYPES.js, {'Cache-Control': 'public, max-age=60'});
      return;
    }
    const pathname = kind === 'sitemap' ? '/sitemap.xml' : kind === 'llms' ? '/llms.txt' : (url.searchParams.get('pathname') || '/blog');
    const rendered = await renderPath(pathname);
    const robots = rendered.status === 404 ? {'X-Robots-Tag': 'noindex'} : {};
    sendBody(res, rendered.status, req.method === 'HEAD' ? '' : rendered.body, TYPES[rendered.type], robots);
  } catch (e) {
    console.error('public_blog_failed', String((e && (e.dbCode || e.code)) || ''), String((e && e.message) || '').replace(/password\S*/gi, '').slice(0, 160));
    sendBody(res, 503, '잠시 글을 불러오지 못했습니다.', 'text/plain; charset=utf-8', {'Cache-Control': 'no-store'});
  }
}

module.exports = {handlePublic, renderPath, loadVisiblePosts, clearPublicCache, normalizePath};
