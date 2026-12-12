'use strict';
const {createHash} = require('node:crypto');

// 스크립트는 같은 출처만 허용한다. 스타일은 책 기울기와 복사 칸이 element.style 을 쓰므로 style-src 에만 unsafe-inline 을 둔다.
const CSP = "default-src 'self'; img-src 'self' data:; style-src 'self' 'unsafe-inline'; font-src 'self'; script-src 'self'; connect-src 'self'; frame-ancestors 'none'; base-uri 'self'; form-action 'self'; object-src 'none'";

function securityHeaders(extra) {
  const headers = {
    'X-Content-Type-Options': 'nosniff',
    'X-Frame-Options': 'DENY',
    'Referrer-Policy': 'strict-origin-when-cross-origin',
    'Content-Security-Policy': CSP
  };
  if (process.env.VERCEL) headers['Strict-Transport-Security'] = 'max-age=63072000; includeSubDomains; preload';
  if (extra) Object.assign(headers, extra);
  return headers;
}

function applyHeaders(res, headers) {
  for (const [key, value] of Object.entries(headers)) {
    if (value != null) res.setHeader(key, value);
  }
}

function sendJson(res, status, obj, extra) {
  const headers = securityHeaders(Object.assign({
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    'X-Robots-Tag': 'noindex, nofollow, noarchive'
  }, extra || {}));
  res.statusCode = status;
  applyHeaders(res, headers);
  res.end(JSON.stringify(obj));
}

function sendBody(res, status, body, contentType, extra) {
  const headers = securityHeaders(Object.assign({
    'Content-Type': contentType,
    'Cache-Control': status === 200 ? 'public, max-age=60' : 'no-store'
  }, extra || {}));
  res.statusCode = status;
  applyHeaders(res, headers);
  res.end(body);
}

function readJson(req) {
  let body = req.body;
  if (Buffer.isBuffer(body)) body = body.toString('utf8');
  if (typeof body === 'string') {
    if (body.length > 400000) {
      const err = new Error('too_large');
      err.status = 413;
      throw err;
    }
    if (!body) return {};
    try { return JSON.parse(body); } catch {
      const err = new Error('invalid_body');
      err.status = 400;
      throw err;
    }
  }
  if (body && typeof body === 'object') return body;
  return {};
}

function cookies(req) {
  const out = {};
  const raw = req.headers && (req.headers.cookie || req.headers.Cookie) || '';
  for (const part of String(raw).split(';')) {
    const i = part.indexOf('=');
    if (i < 1) continue;
    const k = part.slice(0, i).trim();
    try { out[k] = decodeURIComponent(part.slice(i + 1).trim()); } catch { out[k] = ''; }
  }
  return out;
}

function originOk(req) {
  const host = String((req.headers && req.headers.host) || '').split(',')[0].trim().toLowerCase();
  const origin = req.headers && (req.headers.origin || req.headers.Origin);
  if (!host || !origin) return false;
  try { return new URL(origin).host.toLowerCase() === host; } catch { return false; }
}

function clientIp(req) {
  const xf = req.headers && (req.headers['x-forwarded-for'] || req.headers['X-Forwarded-For']);
  if (xf) return String(xf).split(',')[0].trim().slice(0, 80);
  const real = req.headers && req.headers['x-real-ip'];
  if (real) return String(real).slice(0, 80);
  return String((req.socket && req.socket.remoteAddress) || 'local').slice(0, 80);
}

function ipHash(ip) {
  const salt = process.env.IP_HASH_SALT || 'speakers-press-ip';
  return createHash('sha256').update(salt + '|' + ip).digest('hex');
}

function sessionCookie(token, clear) {
  const secure = process.env.VERCEL ? '; Secure' : '';
  const value = clear ? '' : encodeURIComponent(token);
  const max = clear ? 'Max-Age=0' : 'Max-Age=43200';
  return 'sp_admin=' + value + '; HttpOnly; SameSite=Strict; Path=/; ' + max + secure;
}

module.exports = {
  CSP, securityHeaders, applyHeaders, sendJson, sendBody, readJson, cookies, originOk, clientIp, ipHash, sessionCookie
};
