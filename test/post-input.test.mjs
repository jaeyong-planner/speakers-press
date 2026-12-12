import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {test} from 'node:test';
import {posts} from '../blog-src/posts.mjs';
import {LAB_META} from './_admin-helpers.mjs';

const require = createRequire(import.meta.url);
const {normalizePost, takeawayOk, labMetaOk} = require('../lib/post-input.js');

test('every existing post passes the render-safety checks', () => {
  for (const p of posts) {
    const out = normalizePost(Object.assign({}, p, {status: 'published', document: p}));
    assert.equal(out.error, undefined, p.slug + ' ' + (out.field || ''));
  }
});

test('takeawayOk and labMetaOk reject incomplete documents', () => {
  assert.equal(takeawayOk(null), false);
  assert.equal(takeawayOk({caption: '표', head: [], rows: [['a']]}), false);
  assert.equal(takeawayOk({caption: '표', head: ['a'], rows: [['a', 'b']]}), true);
  assert.equal(labMetaOk(undefined), false);
  assert.equal(labMetaOk(Object.assign({}, LAB_META, {repo: 'javascript:alert(1)'})), false);
  assert.equal(labMetaOk(Object.assign({}, LAB_META, {related: [['only-one']]})), false);
  assert.equal(labMetaOk(LAB_META), true);
});
