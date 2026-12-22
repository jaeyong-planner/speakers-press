// speakers DB(carrot-office Supabase)가 연결된 배포에서만 공개 블로그를 서버 함수로 보낸다.
// 환경 변수가 없으면 정적 파일(posts.mjs 폴백)을 그대로 둔다.
export const config = {
  matcher: ['/blog', '/blog/:path*', '/books/:path*', '/sitemap.xml', '/llms.txt', '/app.js', '/blog-search.json']
};

function rewrite(request, pathname, search) {
  const dest = new URL(pathname, request.url);
  if (search) dest.search = search;
  if (typeof Response.rewrite === 'function') return Response.rewrite(dest);
  return new Response(null, {headers: {'x-middleware-rewrite': dest.pathname + dest.search}});
}

export default function middleware(request) {
  const db = Boolean(process.env.SPEAKERS_DB_PROJECT_REF && process.env.SPEAKERS_DB_PASSWORD && process.env.SPEAKERS_DB_HOSTS);
  // Emergency static public-content mode. Keep admin/database settings intact.
  // Opt into dynamic public pages only after the database is healthy.
  if (process.env.SPEAKERS_PUBLIC_DB_ENABLED !== '1' || (!db && process.env.SPEAKERS_STORE !== 'redis')) return;
  const url = new URL(request.url);
  const path = url.pathname;
  if (path === '/sitemap.xml') return rewrite(request, '/api/public/sitemap');
  if (path === '/llms.txt') return rewrite(request, '/api/public/llms');
  if (path === '/app.js') return rewrite(request, '/api/public/app');
  if (path === '/blog-search.json') return rewrite(request, '/api/public/search');
  if (path === '/blog' || path.startsWith('/blog/') || path.startsWith('/books/')) {
    return rewrite(request, '/api/public/blog', '?pathname=' + encodeURIComponent(path));
  }
}
