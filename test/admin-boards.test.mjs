import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {beforeEach, describe, test} from 'node:test';
import {call, login, setup, livePost, labPost} from './_admin-helpers.mjs';

const kst = v => v.replace(/(\d)T(\d)/g, '$1 $2');

const require = createRequire(import.meta.url);
const {presentDates, filterPostsByBoard, buildBoards} = require('../lib/admin-boards.js');

describe('board helpers', () => {
  test('presentDates labels created, updated and publish dates in KST', () => {
    const now = new Date('2026-12-12T03:00:00Z');
    const base = {created_at: '2026-12-10T01:02:00Z', updated_at: '2026-12-11T15:30:00Z'};
    const future = presentDates(Object.assign({status: 'scheduled', publish_at: '2026-12-14T10:30:00Z'}, base), now);
    assert.equal(future.createdAtKst, kst('2026-12-10T10:02'));
    assert.equal(future.updatedAtKst, kst('2026-12-12T00:30'));
    assert.equal(future.publishAtKst, '2026-12-14T19:30');
    assert.equal(future.publishState, 'scheduled');
    assert.equal(future.publishLabel, kst('예약 · 2026-12-14T19:30 KST 공개 예정'));
    const passed = presentDates(Object.assign({status: 'scheduled', publish_at: '2026-12-11T10:30:00Z'}, base), now);
    assert.equal(passed.publishState, 'live');
    assert.match(passed.publishLabel, /예약 시각 2026-12-11 19:30 KST에 공개/);
    const live = presentDates(Object.assign({status: 'published', publish_at: '2026-12-11T15:00:00Z'}, base), now);
    assert.equal(live.publishLabel, kst('공개됨 · 공개일 2026-12-12T00:00 KST'));
    const draft = presentDates(Object.assign({status: 'draft', publish_at: null}, base), now);
    assert.equal(draft.publishState, 'draft');
    assert.equal(draft.publishLabel, '초고 · 공개 일정 없음');
    assert.equal(presentDates(Object.assign({status: 'archived'}, base), now).publishState, 'archived');
  });

  test('filterPostsByBoard separates all, lab and each book', () => {
    const rows = [
      {slug: 'a', book: 'aiux', kind: 'book', status: 'draft'},
      {slug: 'b', book: 'vlam', kind: 'book', status: 'published'},
      {slug: 'c', book: 'carrotcap-lab', kind: 'lab', status: 'published'}
    ];
    assert.deepEqual(filterPostsByBoard(rows, {board: 'all'}).map(p => p.slug), ['a', 'b', 'c']);
    assert.deepEqual(filterPostsByBoard(rows, {board: 'lab'}).map(p => p.slug), ['c']);
    assert.deepEqual(filterPostsByBoard(rows, {board: 'vlam'}).map(p => p.slug), ['b']);
    assert.deepEqual(filterPostsByBoard(rows, {board: 'all', status: 'published'}).map(p => p.slug), ['b', 'c']);
    const boards = buildBoards(rows, [{slug: 'aiux', title: 'AIUX', kind: 'book', status: 'active'}]);
    assert.deepEqual(boards.map(b => [b.key, b.count]), [['all', 3], ['lab', 1], ['aiux', 1]]);
  });
});

describe('admin boards and post CRUD', {concurrency: false}, () => {
  beforeEach(() => setup());

  test('posts list is split by board and carries the three dates', async () => {
    const s = await login();
    const add = body => call('POST', '/api/admin/posts', {cookie: s.cookie, csrf: s.csrf, body});
    assert.equal((await add(livePost('test-board-aiux', 'aiux', 11, 'AIUX 테스트'))).status, 200);
    const sched = await add(livePost('test-board-vlam', 'vlam', 12, 'VLAM 예약 테스트', {status: 'scheduled', publishAtKst: '2030-01-05T19:30'}));
    assert.equal(sched.status, 200, JSON.stringify(sched.json));
    assert.equal(sched.json.post.publishState, 'scheduled');
    assert.equal(sched.json.post.publishLabel, kst('예약 · 2030-01-05T19:30 KST 공개 예정'));
    const lab = labPost('test-board-lab', 'carrotcap-lab', 13, '연구실 테스트', {kind: 'book'});
    const labSaved = await add(lab);
    assert.equal(labSaved.status, 200, JSON.stringify(labSaved.json));
    assert.equal(labSaved.json.post.kind, 'lab');

    const all = await call('GET', '/api/admin/posts', {cookie: s.cookie});
    assert.equal(all.status, 200);
    assert.equal(all.json.board, 'all');
    assert.equal(all.json.posts.length, 3);
    const keys = all.json.boards.map(b => b.key);
    assert.deepEqual(keys, ['all', 'lab', 'ai-service-planning', 'against-the-odds', 'vlam', 'aiux', 'carrotcap-lab']);
    for (const p of all.json.posts) {
      assert.match(p.createdAtKst, /^\d{4}-\d{2}-\d{2} \d{2}:\d{2}$/);
      assert.match(p.updatedAtKst, /^\d{4}-\d{2}-\d{2} \d{2}:\d{2}$/);
      assert.equal(typeof p.publishLabel, 'string');
    }
    const labBoard = await call('GET', '/api/admin/posts?board=lab', {cookie: s.cookie});
    assert.deepEqual(labBoard.json.posts.map(p => p.slug), ['test-board-lab']);
    const vlamBoard = await call('GET', '/api/admin/posts?board=vlam', {cookie: s.cookie});
    assert.deepEqual(vlamBoard.json.posts.map(p => p.slug), ['test-board-vlam']);
    const scheduled = await call('GET', '/api/admin/posts?board=all&status=scheduled', {cookie: s.cookie});
    assert.deepEqual(scheduled.json.posts.map(p => p.slug), ['test-board-vlam']);
  });

  test('live posts without a takeaway table are rejected before they can break public pages', async () => {
    const s = await login();
    const bare = livePost('test-no-takeaway', 'aiux', 31, '요약 표 없음');
    delete bare.document.takeaway;
    const res = await call('POST', '/api/admin/posts', {cookie: s.cookie, csrf: s.csrf, body: bare});
    assert.equal(res.status, 400);
    assert.equal(res.json.field, 'takeaway');
    const draft = Object.assign({}, bare, {status: 'draft'});
    assert.equal((await call('POST', '/api/admin/posts', {cookie: s.cookie, csrf: s.csrf, body: draft})).status, 200);
  });

  test('post create, update and delete work and reject unknown books', async () => {
    const s = await login();
    const unknown = await call('POST', '/api/admin/posts', {cookie: s.cookie, csrf: s.csrf, body: livePost('test-unknown', 'no-such-book', 1, '없는 도서')});
    assert.equal(unknown.status, 400);
    assert.equal(unknown.json.field, 'book');
    const made = await call('POST', '/api/admin/posts', {cookie: s.cookie, csrf: s.csrf, body: livePost('test-crud-post', 'aiux', 21, '처음 제목', {status: 'draft'})});
    assert.equal(made.status, 200);
    const id = made.json.post.id;
    const created = made.json.post.createdAtKst;
    await new Promise(r => setTimeout(r, 5));
    const edited = await call('PATCH', '/api/admin/posts/' + id, {cookie: s.cookie, csrf: s.csrf, body: livePost('test-crud-post', 'vlam', 21, '고친 제목', {status: 'scheduled', publishAtKst: '2031-02-03T09:15'})});
    assert.equal(edited.status, 200, JSON.stringify(edited.json));
    assert.equal(edited.json.post.title, '고친 제목');
    assert.equal(edited.json.post.book, 'vlam');
    assert.equal(edited.json.post.createdAtKst, created);
    assert.equal(edited.json.post.publishAtKst, '2031-02-03T09:15');
    const noCsrf = await call('DELETE', '/api/admin/posts/' + id, {cookie: s.cookie, body: {}});
    assert.equal(noCsrf.status, 403);
    const del = await call('DELETE', '/api/admin/posts/' + id, {cookie: s.cookie, csrf: s.csrf, body: {}});
    assert.equal(del.status, 200);
    assert.equal((await call('GET', '/api/admin/posts/' + id, {cookie: s.cookie})).status, 404);
    assert.equal((await call('DELETE', '/api/admin/posts/' + id, {cookie: s.cookie, csrf: s.csrf, body: {}})).status, 404);
  });
});
