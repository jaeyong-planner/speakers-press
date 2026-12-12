'use strict';
const {scryptSync, randomBytes, timingSafeEqual, createHash, createHmac} = require('node:crypto');
const KEY_LEN = 64;

function hashPassword(password) {
  const pw = String(password || '');
  if (pw.length < 12 || pw.length > 200) throw new Error('password_length');
  const salt = randomBytes(16);
  const hash = scryptSync(pw, salt, KEY_LEN, {N: 16384, r: 8, p: 1, maxmem: 64 * 1024 * 1024});
  return 'scrypt$16384$8$1$' + salt.toString('base64url') + '$' + hash.toString('base64url');
}

function verifyPassword(password, encoded) {
  const parts = String(encoded || '').split('$');
  if (parts.length !== 6 || parts[0] !== 'scrypt') return false;
  const N = Number(parts[1]);
  const r = Number(parts[2]);
  const p = Number(parts[3]);
  if (N !== 16384 || r !== 8 || p !== 1) return false;
  let salt, expected;
  try {
    salt = Buffer.from(parts[4], 'base64url');
    expected = Buffer.from(parts[5], 'base64url');
  } catch {
    return false;
  }
  if (salt.length < 8 || expected.length !== KEY_LEN) return false;
  const pw = String(password || '');
  if (pw.length < 1 || pw.length > 200) return false;
  const actual = scryptSync(pw, salt, expected.length, {N, r, p, maxmem: 64 * 1024 * 1024});
  if (actual.length !== expected.length) return false;
  return timingSafeEqual(actual, expected);
}

function sha256(value) {
  return createHash('sha256').update(String(value)).digest('hex');
}

function newSecret() {
  return randomBytes(32).toString('base64url');
}

function fileMac(id, exp) {
  const secret = process.env.ADMIN_PASSWORD_HASH || '';
  if (!secret) return '';
  return createHmac('sha256', secret).update(String(id) + '.' + String(exp)).digest('base64url');
}

function fileMacOk(id, exp, sig) {
  const expN = Number(exp);
  const now = Date.now();
  if (!Number.isFinite(expN) || expN < now || expN > now + 90000) return false;
  const expected = fileMac(id, expN);
  if (!expected || !sig) return false;
  const a = Buffer.from(String(sig));
  const b = Buffer.from(expected);
  if (a.length !== b.length) return false;
  return timingSafeEqual(a, b);
}

module.exports = {hashPassword, verifyPassword, sha256, newSecret, fileMac, fileMacOk};
