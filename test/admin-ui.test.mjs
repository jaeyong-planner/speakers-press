import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {test} from 'node:test';

const kst = v => v.replace(/(\d)T(\d)/g, '$1 $2');

const html = await readFile(new URL('../admin/index.html', import.meta.url), 'utf8');
const js = await readFile(new URL('../admin/admin.js', import.meta.url), 'utf8');

function extract(name) {
  const start = js.indexOf('  function ' + name + '(');
  assert.ok(start >= 0, name);
  const end = js.indexOf('\n  }\n', start);
  return js.slice(start, end + 4);
}

test('admin page has books tab, board navigation and date columns', () => {
  for (const id of ['tab-posts', 'tab-books', 'tab-inquiries', 'boards', 'post-table', 'post-dates', 'book-table', 'book-form', 'book-dates', 'delete-book', 'new-book', 'delete-post', 'pstatus']) {
    assert.ok(html.includes('id="' + id + '"'), id);
  }
  const head = html.slice(html.indexOf('id="post-table"'), html.indexOf('</thead>', html.indexOf('id="post-table"')));
  for (const label of ['게시판', '편', '제목', '상태', '생성일', '수정일', '공개 예정일 · 공개일']) assert.ok(head.includes('>' + label + '<'), label);
  assert.ok(html.includes('공개 예정일 (예약 공개 시각, 한국 표준시)'));
  assert.equal(html.includes('id="book-custom"'), false, 'free-text book input removed');
  assert.equal(/<script(?![^>]*src=)/.test(html), false, 'no inline script for CSP');
});

test('admin script calls book CRUD and board APIs', () => {
  assert.ok(js.includes("api('/api/admin/books')"));
  assert.ok(js.includes("'/api/admin/books/' + bookId, {method: 'DELETE'"));
  assert.ok(js.includes("method: bookId ? 'PATCH' : 'POST'"));
  assert.ok(js.includes("params.set('board', board)"));
  assert.ok(js.includes("method: postId ? 'PATCH' : 'POST'"));
  assert.ok(js.includes("'/api/admin/posts/' + postId, {method: 'DELETE'"));
  assert.ok(js.includes('book_in_use'));
  assert.equal(js.includes('innerHTML'), false, 'text only rendering');
});

test('dateLines shows created, updated and scheduled publish date', () => {
  const dateLines = new Function(extract('dateLines') + '\nreturn dateLines;')();
  const scheduled = dateLines({id: 'x', createdAtKst: kst('2026-12-12T11:00'), updatedAtKst: kst('2026-12-12T12:00'), publishState: 'scheduled', publishLabel: kst('예약 · 2026-12-14T19:30 KST 공개 예정')});
  assert.deepEqual(scheduled, [['생성일', kst('2026-12-12T11:00 KST')], ['수정일', kst('2026-12-12T12:00 KST')], ['공개 예정일', kst('예약 · 2026-12-14T19:30 KST 공개 예정')]]);
  const live = dateLines({id: 'y', createdAtKst: 'a', updatedAtKst: 'b', publishState: 'live', publishLabel: '공개됨'});
  assert.equal(live[2][0], '공개 상태');
  assert.equal(dateLines(null)[0][1], '저장하면 기록됩니다');
});

test('renderBoards and loadBooks exist with real bodies', () => {
  assert.match(extract('renderBoards'), /boardsNav\.append\(button\)/);
  const loader = js.slice(js.indexOf('  async function loadBooks('), js.indexOf('  function fillBook('));
  assert.match(loader, /bookRows\.append\(tr\)/);
  assert.match(loader, /post_count/);
});
