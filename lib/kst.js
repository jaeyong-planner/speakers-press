'use strict';
// 관리 화면의 datetime-local 값은 한국 표준시(Asia/Seoul)로 해석하고 UTC 로 저장한다.
const KST_RE = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})$/;

function kstInputToIso(value) {
  const m = KST_RE.exec(String(value || ''));
  if (!m) {
    const err = new Error('bad_publish_at');
    err.status = 400;
    throw err;
  }
  const d = new Date(m[1] + '-' + m[2] + '-' + m[3] + 'T' + m[4] + ':' + m[5] + ':00+09:00');
  if (Number.isNaN(d.getTime())) {
    const err = new Error('bad_publish_at');
    err.status = 400;
    throw err;
  }
  return d.toISOString();
}

function isoToKstInput(iso) {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Seoul',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23'
  }).formatToParts(d);
  const g = type => parts.find(p => p.type === type).value;
  return g('year') + '-' + g('month') + '-' + g('day') + 'T' + g('hour') + ':' + g('minute');
}

module.exports = {kstInputToIso, isoToKstInput};
