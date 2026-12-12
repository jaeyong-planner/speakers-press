'use strict';
// 관리자 게시판: 전체 / 도서별 / 연구실(lab) 분리와 날짜 표시(KST).
const {isoToKstInput} = require('./kst');
const {isPublicPost} = require('./visibility');

function kstText(iso) {
  const v = isoToKstInput(iso);
  return v ? v.replace('T', ' ') : '';
}

// 생성일(created_at), 수정일(updated_at), 공개 예정일·공개일(publish_at)을 따로 돌려준다.
function presentDates(row, now) {
  const t = now instanceof Date ? now : new Date(now || Date.now());
  const publishText = kstText(row.publish_at);
  const live = isPublicPost(row, t);
  let publishState;
  let publishLabel;
  if (row.status === 'archived') {
    publishState = 'archived';
    publishLabel = publishText ? '보관 (원래 공개일 ' + publishText + ' KST)' : '보관';
  } else if (row.status === 'draft') {
    publishState = 'draft';
    publishLabel = publishText ? '초고 · 공개 안 됨 (입력된 시각 ' + publishText + ' KST)' : '초고 · 공개 일정 없음';
  } else if (row.status === 'scheduled' && !live) {
    publishState = 'scheduled';
    publishLabel = '예약 · ' + publishText + ' KST 공개 예정';
  } else if (row.status === 'scheduled') {
    publishState = 'live';
    publishLabel = '공개됨 · 예약 시각 ' + publishText + ' KST에 공개';
  } else {
    publishState = 'live';
    publishLabel = publishText ? '공개됨 · 공개일 ' + publishText + ' KST' : '공개됨';
  }
  return {
    createdAtKst: kstText(row.created_at),
    updatedAtKst: kstText(row.updated_at),
    publishAtKst: isoToKstInput(row.publish_at),
    publishAtText: publishText,
    publishState,
    publishLabel
  };
}

// board: 'all'(전체), 'lab'(연구실 글 전체), 또는 도서 슬러그. status 는 선택.
function filterPostsByBoard(posts, query) {
  const board = String((query && query.board) || 'all');
  const status = String((query && query.status) || '');
  return posts.filter(p => {
    if (board === 'lab' && p.kind !== 'lab') return false;
    if (board !== 'all' && board !== 'lab' && p.book !== board) return false;
    if (status && p.status !== status) return false;
    return true;
  });
}

function buildBoards(posts, books) {
  const boards = [
    {key: 'all', label: '전체', kind: 'all', count: posts.length},
    {key: 'lab', label: '연구실 전체', kind: 'lab', count: posts.filter(p => p.kind === 'lab').length}
  ];
  for (const b of books) {
    boards.push({key: b.slug, label: b.title, kind: b.kind, status: b.status, count: posts.filter(p => p.book === b.slug).length});
  }
  return boards;
}

module.exports = {presentDates, filterPostsByBoard, buildBoards, kstText};
