// 스피커스 웹 문의 접수 (Vercel Serverless Function, Node.js)
// 검증을 통과한 문의를 Google Apps Script 웹 앱으로 넘겨 구글 드라이브 '스피커스_문의접수' 폴더에 저장한다.
// 필요한 환경 변수: CONTACT_DRIVE_WEBHOOK_URL, CONTACT_WEBHOOK_SECRET (값은 저장소에 두지 않는다)
// 환경 변수가 없으면 503 not_configured를 돌려준다. 저장되지 않은 문의를 접수됐다고 답하지 않는다.
'use strict';
const MAX_FILE = 3 * 1024 * 1024;
const EXT = {pdf:'application/pdf',hwp:'application/x-hwp',hwpx:'application/hwp+zip',doc:'application/msword',docx:'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  xls:'application/vnd.ms-excel',xlsx:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',ppt:'application/vnd.ms-powerpoint',pptx:'application/vnd.openxmlformats-officedocument.presentationml.presentation',
  txt:'text/plain',csv:'text/csv',jpg:'image/jpeg',jpeg:'image/jpeg',png:'image/png',webp:'image/webp',gif:'image/gif',zip:'application/zip'};
const EMAIL = /^[^\s@<>()",;:]{1,64}@[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?(?:\.[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?)+$/;
const clean = s => String(s == null ? '' : s).replace(/\r\n?/g, '\n').replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, '').trim();

function validate(body) {
  if (!body || typeof body !== 'object') return {error: 'invalid_body', field: null};
  if (clean(body.website)) return {error: 'rejected', field: null};
  const elapsed = Number(body.elapsed);
  if (!Number.isFinite(elapsed) || elapsed < 2000) return {error: 'too_fast', field: null};
  const subject = clean(body.subject).replace(/\n/g, ' ');
  const email = clean(body.email);
  const message = clean(body.message);
  if (subject.length < 2 || subject.length > 120) return {error: 'invalid', field: 'subject'};
  if (email.length > 254 || !EMAIL.test(email)) return {error: 'invalid', field: 'email'};
  if (message.length < 5 || message.length > 5000) return {error: 'invalid', field: 'message'};
  let file = null;
  if (body.file) {
    const f = body.file;
    const name = clean(f.name).replace(/[\\/:*?"<>|\n]/g, '_').slice(-120);
    const ext = (name.match(/\.([a-z0-9]+)$/i) || [])[1];
    const data = String(f.data || '');
    if (!name || !ext || !EXT[ext.toLowerCase()]) return {error: 'file_type', field: 'file'};
    if (!/^[A-Za-z0-9+/]+={0,2}$/.test(data)) return {error: 'invalid', field: 'file'};
    const size = Math.floor(data.length * 3 / 4) - (data.endsWith('==') ? 2 : data.endsWith('=') ? 1 : 0);
    if (size <= 0 || size > MAX_FILE) return {error: 'file_size', field: 'file'};
    file = {name, type: EXT[ext.toLowerCase()], size, data};
  }
  return {value: {subject, email, message, file}};
}

async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  const send = (status, obj) => { res.statusCode = status; res.setHeader('Content-Type', 'application/json; charset=utf-8'); res.end(JSON.stringify(obj)); };
  if (req.method !== 'POST') { res.setHeader('Allow', 'POST'); return send(405, {ok: false, code: 'method_not_allowed'}); }
  let body = req.body;
  if (typeof body === 'string') { try { body = JSON.parse(body); } catch { return send(400, {ok: false, code: 'invalid_body'}); } }
  const v = validate(body);
  if (v.error) return send(400, {ok: false, code: v.error, field: v.field});
  const url = process.env.CONTACT_DRIVE_WEBHOOK_URL, secret = process.env.CONTACT_WEBHOOK_SECRET;
  if (!url || !secret) return send(503, {ok: false, code: 'not_configured'});
  try {
    const r = await fetch(url, {method: 'POST', headers: {'Content-Type': 'text/plain;charset=utf-8'}, redirect: 'follow',
      body: JSON.stringify({secret, ...v.value, receivedAt: new Date().toISOString()}), signal: AbortSignal.timeout(25000)});
    const j = await r.json().catch(() => null);
    if (!r.ok || !j || j.ok !== true || !j.id) return send(502, {ok: false, code: 'storage_failed'});
    return send(200, {ok: true, id: String(j.id), file: Boolean(v.value.file)});
  } catch {
    return send(502, {ok: false, code: 'storage_failed'});
  }
}
module.exports = handler;
module.exports.validate = validate;
module.exports.MAX_FILE = MAX_FILE;
module.exports.EXT = EXT;
