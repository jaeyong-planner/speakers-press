// 관리자 API 테스트 공용 도구: 메모리 저장소, 가짜 요청·응답, 로그인.
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';

const require = createRequire(import.meta.url);
export const admin = require('../api/admin/[[...path]].js');
export const {handlePublic, clearPublicCache} = require('../lib/public-blog.js');
export const {memoryStore} = require('../lib/store.js');
const {hashPassword} = require('../lib/password.js');
const {resetRates} = require('../lib/rate.js');

export const PASS = 'test-password-correct';

export function mock() {
  return {
    statusCode: 0,
    headers: {},
    body: '',
    setHeader(key, value) { this.headers[key] = value; },
    end(body) { this.body = Buffer.isBuffer(body) ? body : (body == null ? '' : String(body)); }
  };
}

export async function call(method, url, opts) {
  const options = opts || {};
  const headers = {host: '127.0.0.1', 'x-forwarded-for': options.ip || '203.0.113.70'};
  if (options.origin !== false) headers.origin = options.origin || 'http://127.0.0.1';
  if (options.cookie) headers.cookie = options.cookie;
  if (options.csrf) headers['x-csrf-token'] = options.csrf;
  const res = mock();
  await admin({method, url, headers, body: options.body == null ? '' : JSON.stringify(options.body)}, res);
  const text = Buffer.isBuffer(res.body) ? '' : res.body;
  return {status: res.statusCode, headers: res.headers, json: text.startsWith('{') ? JSON.parse(text) : null};
}

export async function publicPage(kind, url) {
  const res = mock();
  await handlePublic({method: 'GET', url, headers: {}}, res, kind);
  return {status: res.statusCode, body: String(res.body)};
}

export function setup() {
  process.env.ADMIN_PASSWORD_HASH = process.env.ADMIN_PASSWORD_HASH || hashPassword(PASS);
  process.env.SPEAKERS_STORE = 'memory';
  delete process.env.SPEAKERS_DB_PROJECT_REF;
  delete process.env.SPEAKERS_DB_PASSWORD;
  delete process.env.VERCEL;
  memoryStore().reset();
  resetRates();
  clearPublicCache();
}

export async function login(ip) {
  const res = await call('POST', '/api/admin/login', {body: {password: PASS}, ip: ip || '203.0.113.71'});
  assert.equal(res.status, 200, 'login');
  return {cookie: res.headers['Set-Cookie'].split(';')[0], csrf: res.json.csrf};
}

export function livePost(slug, book, ep, title, extra) {
  return Object.assign({
    slug, book, ep, title, status: 'published',
    document: {
      desc: title + ' 설명', answer: title + ' 답', src: '테스트 원고',
      sections: [{h: '첫 절', a: 'first', p: ['본문 문단입니다.']}],
      faq: [['질문', '답']],
      figs: [{file: 'p001.webp', page: 1, alt: '발췌', cap: '발췌'}],
      takeaway: {caption: '정리', head: ['항목', '내용'], rows: [['핵심', '테스트']]}
    }
  }, extra || {});
}

export const LAB_META = {repo: 'https://github.com/jaeyong-planner/cue-atlas', repoName: 'cue-atlas', license: 'MIT', naver: 'https://blog.naver.com/carrotcap', naverDate: '2026년 12월 12일', video: 'https://youtu.be/example', videoLabel: '소개 영상', related: []};

export function labPost(slug, book, ep, title, extra) {
  const post = livePost(slug, book, ep, title, extra);
  post.document.figs = [];
  post.document.lab = Object.assign({}, LAB_META);
  return post;
}
