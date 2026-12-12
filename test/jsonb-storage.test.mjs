import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createRequire} from 'node:module';
const require = createRequire(import.meta.url);
const {rowToPost} = require('../lib/posts-map.js');

test('postgres store는 JSON 문자열 파라미터를 text로 받아 jsonb 객체로 저장한다', () => {
  const src = readFileSync(new URL('../lib/store.js', import.meta.url), 'utf8');
  const jsonbCasts = src.match(/\$\d+::(?:text::)?jsonb/g) || [];
  assert.ok(jsonbCasts.length >= 3);
  for (const c of jsonbCasts) assert.match(c, /::text::jsonb$/, c + ' 는 이중 인코딩 위험');
});

test('rowToPost는 문자열로 저장된 문서도 객체로 복원한다', () => {
  const doc = {sections: [{h: 'a', p: ['b']}], faq: [['q', 'a']], desc: 'd'};
  const post = rowToPost({slug: 's', book: 'b', ep: 1, title: 't', kind: 'book', status: 'published', publish_at: '2026-12-01T00:00:00Z', document: JSON.stringify(doc)});
  assert.ok(Array.isArray(post.sections));
  assert.equal(post.sections[0].h, 'a');
  const bad = rowToPost({slug: 's', book: 'b', ep: 1, title: 't', document: 'not json'});
  assert.ok(bad && typeof bad === 'object');
});
