'use strict';
// 공개 노출 판정. SQL 뷰 blog_posts_public 의 WHERE 와 같은 조건이다.
// draft, archived, 그리고 publish_at 이 미래인 scheduled 는 공개되지 않는다.
function isPublicPost(row, now) {
  if (!row || typeof row !== 'object') return false;
  const t = now instanceof Date ? now.getTime() : new Date(now || Date.now()).getTime();
  if (!Number.isFinite(t)) return false;
  if (row.status === 'published') return true;
  if (row.status === 'scheduled' && row.publish_at) {
    const p = new Date(row.publish_at).getTime();
    return Number.isFinite(p) && p <= t;
  }
  return false;
}

module.exports = {isPublicPost};
