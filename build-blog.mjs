// 기술 블로그 정적 생성기: node build-blog.mjs
// blog-src/posts.mjs 원고로 /blog, /blog/<slug>, /blog/series/<book>, /books/<slug>,
// sitemap.xml, robots.txt, llms.txt를 만들고 app.js의 기술 블로그 목록을 갱신한다.
import {posts} from './blog-src/posts.mjs';
import {createBlog} from './blog-src/engine.mjs';

const blog = await createBlog(posts);
await blog.writeAll();
const xml = blog.sitemapXml();
const urls = (xml.match(/<loc>/g) || []).length;
console.log('built posts='+posts.length+' sitemap urls='+urls);
