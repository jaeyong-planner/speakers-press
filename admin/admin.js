(function () {
  const gate = document.querySelector('#gate');
  const desk = document.querySelector('#desk');
  const loginForm = document.querySelector('#login');
  const loginMsg = document.querySelector('#login-msg');
  const postForm = document.querySelector('#post-form');
  const postMsg = document.querySelector('#post-msg');
  const postList = document.querySelector('#post-list');
  const inquiryList = document.querySelector('#inquiry-list');
  const inquiryForm = document.querySelector('#inquiry-form');
  const inquiryMsg = document.querySelector('#inquiry-msg');
  const statusLabel = {draft: '초고', scheduled: '예약', published: '공개', archived: '보관'};
  const inquiryLabel = {unread: '안 읽음', read: '읽음', replied: '답장', archived: '보관'};
  const books = ['ai-service-planning', 'against-the-odds', 'vlam', 'aiux', 'carrotcap-lab'];
  let csrf = '';
  let postId = '';
  let inquiryId = '';

  const blankDoc = {
    desc: '',
    answer: '',
    src: '',
    sections: [{h: '', a: '', p: ['']}],
    faq: [['', '']],
    figs: [],
    takeaway: {caption: '', head: ['', ''], rows: [['', '']]}
  };

  function show(el, on) { el.hidden = !on; }

  async function api(path, options) {
    const opts = options || {};
    const headers = {'Content-Type': 'application/json'};
    if (opts.csrf) headers['X-CSRF-Token'] = csrf;
    const res = await fetch(path, {
      method: opts.method || 'GET',
      headers,
      body: opts.body == null ? undefined : JSON.stringify(opts.body),
      credentials: 'same-origin'
    });
    const json = await res.json().catch(function () { return {}; });
    if (res.status === 401 && path !== '/api/admin/login') showLogin();
    return {res, json};
  }

  function showLogin() {
    csrf = '';
    show(gate, true);
    show(desk, false);
  }

  function showDesk() {
    show(gate, false);
    show(desk, true);
  }

  function field(id) { return document.querySelector('#' + id); }

  function postBody() {
    let documentJson;
    try { documentJson = JSON.parse(field('doc').value || '{}'); }
    catch { return {error: '본문 JSON을 읽을 수 없습니다.'}; }
    const custom = field('book-custom').value.trim();
    return {
      body: {
        slug: field('slug').value.trim(),
        book: custom || field('book').value,
        ep: Number(field('ep').value),
        title: field('title').value.trim(),
        kind: field('kind').value,
        status: field('status').value,
        publishAtKst: field('publish-at').value,
        document: documentJson
      }
    };
  }

  function fillPost(post) {
    postId = post && post.id ? post.id : '';
    const doc = post && post.document ? post.document : blankDoc;
    field('slug').value = post ? post.slug : '';
    const book = post ? post.book : 'aiux';
    if (books.indexOf(book) >= 0) {
      field('book').value = book;
      field('book-custom').value = '';
    } else {
      field('book').value = 'aiux';
      field('book-custom').value = book || '';
    }
    field('ep').value = post ? String(post.ep) : '1';
    field('title').value = post ? post.title : '';
    field('kind').value = post && post.kind === 'lab' ? 'lab' : 'book';
    field('status').value = post ? post.status : 'draft';
    field('publish-at').value = post && post.publishAtKst ? post.publishAtKst : '';
    field('doc').value = JSON.stringify(doc, null, 2);
  }

  async function loadPosts() {
    const {json} = await api('/api/admin/posts');
    postList.replaceChildren();
    (json.posts || []).forEach(function (post) {
      const li = document.createElement('li');
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = (statusLabel[post.status] || post.status) + ' · ' + post.title;
      button.addEventListener('click', function () { openPost(post.id); });
      li.append(button);
      postList.append(li);
    });
  }

  async function openPost(id) {
    const {res, json} = await api('/api/admin/posts/' + id);
    if (!res.ok) { postMsg.textContent = '글을 열지 못했습니다.'; return; }
    fillPost(json.post);
    postMsg.textContent = '';
  }

  async function loadInquiries() {
    const params = new URLSearchParams();
    const q = field('iq').value.trim();
    const status = field('istatus').value;
    if (q) params.set('q', q);
    if (status) params.set('status', status);
    const {json} = await api('/api/admin/inquiries?' + params.toString());
    inquiryList.replaceChildren();
    (json.inquiries || []).forEach(function (row) {
      const li = document.createElement('li');
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = (inquiryLabel[row.status] || row.status) + ' · ' + row.subject;
      button.addEventListener('click', function () { openInquiry(row.id); });
      li.append(button);
      inquiryList.append(li);
    });
  }

  async function openInquiry(id) {
    const {res, json} = await api('/api/admin/inquiries/' + id);
    if (!res.ok) { inquiryMsg.textContent = '문의를 열지 못했습니다.'; return; }
    const row = json.inquiry;
    inquiryId = row.id;
    show(inquiryForm, true);
    field('inquiry-subject').textContent = row.subject;
    field('inquiry-meta').textContent = (inquiryLabel[row.status] || row.status) + ' · ' + (row.created_at || '');
    field('inquiry-email').textContent = row.email;
    field('inquiry-message').textContent = row.message;
    field('inquiry-file').textContent = row.attachment_name ? '첨부 ' + row.attachment_name : '첨부 없음';
    field('note').value = row.admin_note || '';
    field('next-status').value = row.status;
    field('download').hidden = !row.attachment_path;
    inquiryMsg.textContent = '';
  }

  loginForm.addEventListener('submit', async function (event) {
    event.preventDefault();
    loginMsg.textContent = '';
    const {res, json} = await api('/api/admin/login', {method: 'POST', body: {password: field('pw').value}});
    if (res.status === 429) { loginMsg.textContent = '시도가 너무 많습니다. 잠시 뒤 다시 해 주세요.'; return; }
    if (res.status === 403) { loginMsg.textContent = '이 주소에서만 들어갈 수 있습니다.'; return; }
    if (!res.ok || !json.csrf) { loginMsg.textContent = '비밀번호가 맞지 않습니다.'; return; }
    csrf = json.csrf;
    field('pw').value = '';
    showDesk();
    fillPost(null);
    await loadPosts();
  });

  document.querySelector('#logout').addEventListener('click', async function () {
    await api('/api/admin/logout', {method: 'POST', csrf: true, body: {}});
    showLogin();
  });

  document.querySelector('#tab-posts').addEventListener('click', function () {
    show(document.querySelector('#posts'), true);
    show(document.querySelector('#inquiries'), false);
    document.querySelector('#tab-posts').setAttribute('aria-pressed', 'true');
    document.querySelector('#tab-inquiries').setAttribute('aria-pressed', 'false');
  });

  document.querySelector('#tab-inquiries').addEventListener('click', async function () {
    show(document.querySelector('#posts'), false);
    show(document.querySelector('#inquiries'), true);
    document.querySelector('#tab-posts').setAttribute('aria-pressed', 'false');
    document.querySelector('#tab-inquiries').setAttribute('aria-pressed', 'true');
    await loadInquiries();
  });

  document.querySelector('#new-post').addEventListener('click', function () {
    fillPost(null);
    postMsg.textContent = '새 초고입니다.';
  });

  postForm.addEventListener('submit', async function (event) {
    event.preventDefault();
    const built = postBody();
    if (built.error) { postMsg.textContent = built.error; return; }
    const path = postId ? '/api/admin/posts/' + postId : '/api/admin/posts';
    const {res, json} = await api(path, {method: postId ? 'PATCH' : 'POST', csrf: true, body: built.body});
    if (!res.ok) { postMsg.textContent = '저장하지 못했습니다. ' + (json.field || json.code || ''); return; }
    postId = json.post.id;
    postMsg.textContent = '저장했습니다.';
    await loadPosts();
  });

  document.querySelector('#preview').addEventListener('click', async function () {
    const built = postBody();
    if (built.error) { postMsg.textContent = built.error; return; }
    const {res, json} = await api('/api/admin/posts/preview', {method: 'POST', csrf: true, body: built.body});
    if (!res.ok || !json.html) { postMsg.textContent = '미리보기를 만들지 못했습니다.'; return; }
    const win = window.open('', 'speakers-preview');
    if (!win) { postMsg.textContent = '미리보기 창이 막혀 있습니다.'; return; }
    win.document.open();
    win.document.write(json.html);
    win.document.close();
  });

  document.querySelector('#delete-post').addEventListener('click', async function () {
    if (!postId) return;
    if (!window.confirm('이 글을 삭제할까요?')) return;
    const {res} = await api('/api/admin/posts/' + postId, {method: 'DELETE', csrf: true, body: {}});
    if (!res.ok) { postMsg.textContent = '삭제하지 못했습니다.'; return; }
    fillPost(null);
    postMsg.textContent = '삭제했습니다.';
    await loadPosts();
  });

  document.querySelector('#inquiry-filter').addEventListener('submit', async function (event) {
    event.preventDefault();
    await loadInquiries();
  });

  inquiryForm.addEventListener('submit', async function (event) {
    event.preventDefault();
    if (!inquiryId) return;
    const {res} = await api('/api/admin/inquiries/' + inquiryId, {
      method: 'PATCH',
      csrf: true,
      body: {status: field('next-status').value, admin_note: field('note').value}
    });
    inquiryMsg.textContent = res.ok ? '저장했습니다.' : '저장하지 못했습니다.';
    if (res.ok) await loadInquiries();
  });

  document.querySelector('#download').addEventListener('click', async function () {
    if (!inquiryId) return;
    const {res, json} = await api('/api/admin/inquiries/' + inquiryId + '/sign', {method: 'POST', csrf: true, body: {}});
    if (!res.ok || !json.url) { inquiryMsg.textContent = '첨부를 열지 못했습니다.'; return; }
    const link = document.createElement('a');
    link.href = json.url;
    link.rel = 'noopener';
    link.click();
  });

  api('/api/admin/session').then(function (result) {
    if (!result.res.ok || !result.json.csrf) { showLogin(); return; }
    csrf = result.json.csrf;
    showDesk();
    fillPost(null);
    loadPosts();
  }).catch(function () { showLogin(); });
})();
