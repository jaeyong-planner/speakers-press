import assert from 'node:assert/strict';
import {readFile, readdir} from 'node:fs/promises';
import {test} from 'node:test';

const file = new URL('../supabase/migrations/20261212150000_speakers_books.sql', import.meta.url);

test('books migration keeps speakers-only least privilege', async () => {
  const sql = await readFile(file, 'utf8');
  assert.match(sql, /create table if not exists speakers\.books/);
  assert.match(sql, /alter table speakers\.books enable row level security;/);
  assert.match(sql, /alter table speakers\.books force row level security;/);
  assert.match(sql, /create policy books_deny_clients on speakers\.books as restrictive for all to anon, authenticated using \(false\) with check \(false\);/);
  assert.match(sql, /grant select, insert, update, delete on table speakers\.books to speakers_app;/);
  assert.match(sql, /create policy books_app on speakers\.books for all to speakers_app/);
  assert.match(sql, /revoke all on table speakers\.books from public, anon, authenticated;/);
  assert.match(sql, /foreign key \(book\) references speakers\.books \(slug\)\s+on update cascade on delete restrict/);
  assert.equal(/grant[^;]*to (anon|authenticated)/i.test(sql), false, 'no client grants');
  assert.equal(/\b(public|kms)\.[a-z_]+/i.test(sql), false, 'no public or kms objects');
  for (const slug of ['ai-service-planning', 'against-the-odds', 'vlam', 'aiux', 'carrotcap-lab']) {
    assert.ok(sql.includes("('" + slug + "'"), 'seed ' + slug);
  }
});

test('every migration only creates tables inside speakers', async () => {
  const dir = new URL('../supabase/migrations/', import.meta.url);
  const names = (await readdir(dir)).filter(n => n.endsWith('.sql'));
  assert.ok(names.length >= 3);
  for (const name of names) {
    const sql = await readFile(new URL(name, dir), 'utf8');
    const tables = [...sql.matchAll(/create table (?:if not exists )?([a-z_]+)\.([a-z_]+)/g)].map(m => m[1]);
    for (const schema of tables) assert.equal(schema, 'speakers', name);
    const forced = [...sql.matchAll(/create table (?:if not exists )?speakers\.([a-z_]+)/g)].map(m => m[1]);
    for (const t of forced) assert.match(sql, new RegExp('alter table speakers\\.' + t + ' force row level security'), name + ' ' + t);
  }
});
