import {createRequire} from 'node:module';
import {posts, PUBLISHED} from '../blog-src/posts.mjs';

const {rowFromPost} = createRequire(import.meta.url)('../lib/posts-map.js');

const ref = process.env.SPEAKERS_DB_PROJECT_REF || '';
const password = process.env.SPEAKERS_DB_PASSWORD || '';
if (!ref || !password) {
  process.stderr.write('SPEAKERS_DB_PROJECT_REF and SPEAKERS_DB_PASSWORD are required\n');
  process.exit(1);
}

const {default: postgres} = await import('postgres');
const rawHosts = process.env.SPEAKERS_DB_HOSTS;
const hosts = rawHosts ? rawHosts.split(',').map(item => item.trim()).filter(Boolean) : [];
if (!hosts.length) {
  process.stderr.write('SPEAKERS_DB_HOSTS is required (comma-separated Supabase pooler hosts)
');
  process.exit(1);
}
let sql = null;
for (const host of hosts) {
  const client = postgres({
    host,
    port: Number(process.env.SPEAKERS_DB_PORT || 6543),
    database: 'postgres',
    username: 'speakers_app.' + ref,
    password,
    ssl: 'require',
    prepare: false,
    max: 1,
    connect_timeout: 10
  });
  try {
    await client.unsafe('select 1');
    sql = client;
    break;
  } catch {
    await client.end({timeout: 1}).catch(() => {});
  }
}
if (!sql) {
  process.stderr.write('import failed to connect\n');
  process.exit(1);
}

const rows = posts.map(post => rowFromPost(post, PUBLISHED));
try {
  for (const row of rows) {
    await sql.unsafe(
      'insert into speakers.blog_posts (slug, book, ep, title, kind, status, publish_at, document) values ($1, $2, $3::int, $4, $5, $6, $7::timestamptz, $8::jsonb) on conflict (slug) do nothing',
      [row.slug, row.book, row.ep, row.title, row.kind, row.status, row.publish_at, JSON.stringify(row.document)]
    );
  }
} catch {
  process.stderr.write('import failed\n');
  process.exitCode = 1;
} finally {
  await sql.end({timeout: 2});
}
if (process.exitCode) process.exit(process.exitCode);
process.stdout.write('imported posts=' + rows.length + '\n');
