import {createRequire} from 'node:module';
import {posts, PUBLISHED} from '../blog-src/posts.mjs';

const {rowFromPost} = createRequire(import.meta.url)('../lib/posts-map.js');

const base = String(process.env.SUPABASE_URL || '').replace(/\/$/, '');
const key = process.env.SUPABASE_SERVICE_ROLE_KEY || '';
if (!base || !key) {
  process.stderr.write('SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are required\n');
  process.exit(1);
}

const rows = posts.map(post => rowFromPost(post, PUBLISHED));
const res = await fetch(base + '/rest/v1/blog_posts?on_conflict=slug', {
  method: 'POST',
  headers: {
    apikey: key,
    Authorization: 'Bearer ' + key,
    'Content-Type': 'application/json',
    'Accept-Profile': 'speakers',
    'Content-Profile': 'speakers',
    Prefer: 'resolution=ignore-duplicates,return=minimal'
  },
  body: JSON.stringify(rows)
});

if (!res.ok) {
  process.stderr.write('import failed status=' + res.status + '\n');
  process.exit(1);
}
process.stdout.write('imported posts=' + rows.length + '\n');
