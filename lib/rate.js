'use strict';
// 인스턴스 메모리 속도 제한. Supabase 가 있으면 store.rateHit 이 전역 창을 맡는다.
const buckets = new Map();

function hit(bucket, limit, windowMs, now) {
  const t = now == null ? Date.now() : now;
  const row = buckets.get(bucket);
  if (!row || t - row.start >= windowMs) {
    buckets.set(bucket, {start: t, count: 1});
    return {ok: true, count: 1};
  }
  row.count += 1;
  return {ok: row.count <= limit, count: row.count};
}

function resetRates() {
  buckets.clear();
}

module.exports = {hit, resetRates};
