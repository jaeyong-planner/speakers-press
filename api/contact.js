// 스피커스 웹 문의 접수 (Vercel Serverless Function, Node.js)
// Supabase 가 설정되어 있으면 contact_inquiries 와 비공개 버킷에 저장한다.
// 없으면 기존 Google Apps Script 웹 앱으로 넘긴다. 둘 다 없으면 503 not_configured.
// 환경 변수 값은 저장소에 두지 않는다.
'use strict';
const {randomUUID} = require('node:crypto');
const {getStore} = require('../lib/store');
const {sendJson, clientIp, ipHash} = require('../lib/http');
const {hit} = require('../lib/rate');

const MAX_FILE = 3 * 1024 * 1024;
const EXT = {pdf:'application/pdf',hwp:'application/x-hwp',hwpx:'application/hwp+zip',doc:'application/msword',docx:'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  xls:'application/vnd.ms-excel',xlsx:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',ppt:'application/vnd.ms-powerpoint',pptx:'application/vnd.openxmlformats-officedocument.presentationml.presentation',
  txt:'text/plain',csv:'text/csv',jpg:'image/jpeg',jpeg:'image/jpeg',png:'image/png',webp:'image/webp',gif:'image/gif',zip:'application/zip'};
const EMAIL = /^[^\s@<>()",;:]{1,64}@[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?(?:\.[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?)+$/;
const clean = s => String(s == null ? '' : s).replace(/\r\n?/g, '\n').replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, '').trim();
const plain = s => clean(s).replace(/[<>]/g, ch => ch === '<' ? '‹' : '›');

function validate(body) {
  if (!body || typeof body !== 'object') return {error: 'invalid_body', field: null};
  if (clean(body.website)) return {error: 'rejected', field: null};
  const elapsed = Number(body.elapsed);
  if (!Number.isFinite(elapsed) || elapsed < 2000) return {error: 'too_fast', field: null};
  const subject = plain(body.subject).replace(/\n/g, ' ');
  const email = clean(body.email);
  const message = plain(body.message);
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
    const mime = String(f.type || '').split(';')[0].trim().toLowerCase();
    const allowed = new Set(Object.values(EXT));
    if (mime && mime !== 'application/octet-stream' && !allowed.has(mime)) return {error: 'file_type', field: 'file'};
    if (!/^[A-Za-z0-9+/]+={0,2}$/.test(data)) return {error: 'invalid', field: 'file'};
    const buf = Buffer.from(data, 'base64');
    const head = buf.subarray(0, 24).toString('utf8').toLowerCase();
    if (head.startsWith('<') || head.startsWith('mz') || head.includes('<?php') || head.includes('<script') || head.includes('<html') || head.includes('<svg')) return {error: 'file_type', field: 'file'};
    if (buf.length <= 0 || buf.length > MAX_FILE) return {error: 'file_size', field: 'file'};
    file = {name, type: EXT[ext.toLowerCase()], size: buf.length, data};
  }
  return {value: {subject, email, message, file}};
}

async function saveInquiry(value, hash) {
  const store = getStore();
  if (!store) return null;
  const id = randomUUID();
  let attachment_path = null;
  if (value.file) {
    attachment_path = id + '/' + value.file.name;
    await store.putAttachment(attachment_path, Buffer.from(value.file.data, 'base64'), value.file.type);
  }
  const row = await store.insertInquiry({
    id,
    subject: value.subject,
    email: value.email,
    message: value.message,
    status: 'unread',
    admin_note: '',
    attachment_path,
    attachment_name: value.file ? value.file.name : null,
    attachment_mime: value.file ? value.file.type : null,
    attachment_bytes: value.file ? value.file.size : null,
    ip_hash: hash
  });
  return String(row.id);
}

async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return sendJson(res, 405, {ok: false, code: 'method_not_allowed'});
  }
  const limit = Number(process.env.CONTACT_RATE_LIMIT || 8);
  const ip = ipHash(clientIp(req));
  const local = hit('contact:' + ip, limit, 60 * 60 * 1000);
  if (!local.ok) return sendJson(res, 429, {ok: false, code: 'rate_limited'});
  let body = req.body;
  if (typeof body === 'string' || Buffer.isBuffer(body)) {
    try { body = JSON.parse(Buffer.isBuffer(body) ? body.toString('utf8') : body); } catch { return sendJson(res, 400, {ok: false, code: 'invalid_body'}); }
  }
  const v = validate(body);
  if (v.error) return sendJson(res, 400, {ok: false, code: v.error, field: v.field});
  const store = getStore();
  if (store) {
    try {
      const n = await store.rateHit('contact:' + ip, 3600);
      if (n > limit) return sendJson(res, 429, {ok: false, code: 'rate_limited'});
      const id = await saveInquiry(v.value, ip);
      if (!id) return sendJson(res, 502, {ok: false, code: 'storage_failed'});
      return sendJson(res, 200, {ok: true, id, file: Boolean(v.value.file)});
    } catch {
      return sendJson(res, 502, {ok: false, code: 'storage_failed'});
    }
  }
  const url = process.env.CONTACT_DRIVE_WEBHOOK_URL, secret = process.env.CONTACT_WEBHOOK_SECRET;
  if (!url || !secret) return sendJson(res, 503, {ok: false, code: 'not_configured'});
  try {
    const r = await fetch(url, {method: 'POST', headers: {'Content-Type': 'text/plain;charset=utf-8'}, redirect: 'follow',
      body: JSON.stringify({secret, ...v.value, receivedAt: new Date().toISOString()}), signal: AbortSignal.timeout(25000)});
    const j = await r.json().catch(() => null);
    if (!r.ok || !j || j.ok !== true || !j.id) return sendJson(res, 502, {ok: false, code: 'storage_failed'});
    return sendJson(res, 200, {ok: true, id: String(j.id), file: Boolean(v.value.file)});
  } catch {
    return sendJson(res, 502, {ok: false, code: 'storage_failed'});
  }
}
module.exports = handler;
module.exports.validate = validate;
module.exports.plain = plain;
module.exports.MAX_FILE = MAX_FILE;
module.exports.EXT = EXT;
