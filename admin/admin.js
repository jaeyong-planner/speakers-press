(function () {
  const gate = document.querySelector('#gate');
  const desk = document.querySelector('#desk');
  const loginForm = document.querySelector('#login');
  const loginMsg = document.querySelector('#login-msg');
  const postForm = document.querySelector('#post-form');
  const postMsg = document.querySelector('#post-msg');
  const postRows = document.querySelector('#post-rows');
  const boardsNav = document.querySelector('#boards');
  const bookForm = document.querySelector('#book-form');
  const bookMsg = document.querySelector('#book-msg');
  const bookRows = document.querySelector('#book-rows');
  const inquiryList = document.querySelector('#inquiry-list');
  const inquiryForm = document.querySelector('#inquiry-form');
  const inquiryMsg = document.querySelector('#inquiry-msg');
  const statusLabel = {draft: '초고', scheduled: '예약', published: '공개', archived: '보관'};
  const stateLabel = {live: '공개 중', scheduled: '예약 대기', draft: '초고', archived: '보관'};
  const inquiryLabel = {unread: '안 읽음', read: '읽음', replied: '답장', archived: '보관'};
  const bookStatusLabel = {active: '공개', hidden: '숨김'};
  const kindLabel = {book: '책 연재', lab: '연구실'};
  const errorLabel = {
    book_in_use: '이 도서에 글이 남아 있어 지울 수 없습니다. 글을 다른 도서로 옮기거나 지운 뒤 다시 하세요. 공개 블로그에서만 내리려면 상태를 숨김으로 바꾸세요.',
    conflict: '같은 슬러그가 이미 있습니다.',
    unknown_book: '등록되지 않은 도서입니다.',
    csrf: '보안 확인이 끝났습니다. 새로고침 뒤 다시 하세요.'
  };
  let csrf = '';
  let postId = '';
  let bookId = '';
  let inquiryId = '';
  let board = 'all';
  let books = [];

  const blankDoc = {
    desc: '',
    answer: '',
    src: '',
    sections: [{h: '', a: '', p: ['']}],
    faq: [['', '']],
    figs: [],
    takeaway: {caption: '', head: ['', ''], rows: [['', '']]}
  };

  const labTemplate = {repo: '', repoName: '', license: 'MIT', naver: '', naverDate: '', video: '', videoLabel: '', related: []};

  function show(el, on) { el.hidden = !on; }
  function field(id) { return document.querySelector('#' + id); }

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

  const fieldLabel = {
    takeaway: '공개·예약 글에는 요약 표(takeaway: caption, head, rows)가 필요합니다.',
    lab: '연구실 글에는 원문·저장소·영상 링크(document.lab)가 필요합니다.',
    figs: '책 연재 글에는 본문 발췌 이미지(figs)가 1개 이상 필요합니다.',
    book: '등록된 도서(게시판)를 고르세요.',
    document: '공개·예약 글에는 설명, 핵심 요약, 본문 절, 자주 묻는 질문이 모두 필요합니다.',
    publishAtKst: '예약 글에는 공개 예정일이 필요합니다.'
  };

  function failText(json) {
    if (json && errorLabel[json.code]) return errorLabel[json.code];
    if (json && fieldLabel[json.field]) return '저장하지 못했습니다. ' + fieldLabel[json.field];
    return '저장하지 못했습니다. ' + ((json && (json.field || json.code)) || '');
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

  function selectTab(name) {
    ['posts', 'books', 'inquiries'].forEach(function (key) {
      show(document.querySelector('#' + key), key === name);
      document.querySelector('#tab-' + key).setAttribute('aria-pressed', key === name ? 'true' : 'false');
    });
  }

  // 목록과 상세에 같은 이름으로 날짜 세 가지를 보여 준다(모두 KST).
  function dateLines(row) {
    if (!row || !row.id) return [['생성일', '저장하면 기록됩니다'], ['수정일', '-'], ['공개 예정일', '-']];
    const lines = [['생성일', (row.createdAtKst || '-') + ' KST'], ['수정일', (row.updatedAtKst || '-') + ' KST']];
    if (row.publishLabel !== undefined) lines.push([row.publishState === 'scheduled' ? '공개 예정일' : '공개 상태', row.publishLabel]);
    return lines;
  }

  function renderDates(el, row) {
    el.replaceChildren();
    dateLines(row).forEach(function (pair) {
      const dt = document.createElement('dt');
      dt.textContent = pair[0];
      const dd = document.createElement('dd');
      dd.textContent = pair[1];
      el.append(dt, dd);
    });
  }

  function cell(text, cls) {
    const td = document.createElement('td');
    td.textContent = text;
    if (cls) td.className = cls;
    return td;
  }

  function bookTitle(slug) {
    const b = books.find(function (x) { return x.slug === slug; });
    return b ? b.title : slug;
  }

  // 게시판 버튼: 전체, 연구실 전체, 도서마다 하나.
  function renderBoards(list) {
    boardsNav.replaceChildren();
    (list || []).forEach(function (item) {
      const button = document.createElement('button');
      button.type = 'button';
      button.dataset.board = item.key;
      button.setAttribute('aria-pressed', item.key === board ? 'true' : 'false');
      button.textContent = item.label + (item.status === 'hidden' ? ' (숨김)' : '') + ' ' + item.count;
      button.addEventListener('click', function () {
        board = item.key;
        loadPosts();
      });
      boardsNav.append(button);
    });
  }

  function fillBookSelect(selected) {
    const select = field('book');
    select.replaceChildren();
    books.forEach(function (b) {
      const option = document.createElement('option');
      option.value = b.slug;
      option.textContent = b.title + ' · ' + (kindLabel[b.kind] || b.kind) + (b.status === 'hidden' ? ' (숨김)' : '');
      select.append(option);
    });
    if (selected && books.some(function (b) { return b.slug === selected; })) select.value = selected;
    else if (board !== 'all' && board !== 'lab' && books.some(function (b) { return b.slug === board; })) select.value = board;
  }

  function postBody() {
    let documentJson;
    try { documentJson = JSON.parse(field('doc').value || '{}'); }
    catch (err) { return {error: '본문 JSON을 읽을 수 없습니다.'}; }
    const slug = field('book').value;
    const picked = books.find(function (b) { return b.slug === slug; });
    return {
      body: {
        slug: field('slug').value.trim(),
        book: slug,
        ep: Number(field('ep').value),
        title: field('title').value.trim(),
        kind: picked && picked.kind === 'lab' ? 'lab' : 'book',
        status: field('status').value,
        publishAtKst: field('publish-at').value,
        document: documentJson
      }
    };
  }

  function fillPost(post) {
    postId = post && post.id ? post.id : '';
    const labBoard = board === 'lab' || books.some(function (b) { return b.slug === board && b.kind === 'lab'; });
    const doc = post && post.document ? post.document : (labBoard ? Object.assign({}, blankDoc, {lab: labTemplate}) : blankDoc);
    field('post-form-title').textContent = post ? '글 수정 · ' + post.title : '새 글';
    fillBookSelect(post ? post.book : '');
    field('slug').value = post ? post.slug : '';
    field('ep').value = post ? String(post.ep) : '1';
    field('title').value = post ? post.title : '';
    field('status').value = post ? post.status : 'draft';
    field('publish-at').value = post && post.publishAtKst ? post.publishAtKst : '';
    field('doc').value = JSON.stringify(doc, null, 2);
    field('delete-post').disabled = !postId;
    renderDates(field('post-dates'), post);
  }

  async function loadPosts() {
    const params = new URLSearchParams();
    params.set('board', board);
    const status = field('pstatus').value;
    if (status) params.set('status', status);
    const {res, json} = await api('/api/admin/posts?' + params.toString());
    if (!res.ok) return;
    renderBoards(json.boards);
    const list = json.posts || [];
    const current = (json.boards || []).find(function (b) { return b.key === board; });
    field('board-summary').textContent = (current ? current.label : '전체') + ' 게시판 · ' + list.length + '편';
    postRows.replaceChildren();
    list.forEach(function (post) {
      const tr = document.createElement('tr');
      tr.dataset.state = post.publishState || '';
      const titleCell = document.createElement('td');
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'link';
      button.textContent = post.title;
      button.addEventListener('click', function () { openPost(post.id); });
      titleCell.append(button);
      tr.append(
        cell(bookTitle(post.book)),
        cell(String(post.ep)),
        titleCell,
        cell((statusLabel[post.status] || post.status) + ' · ' + (stateLabel[post.publishState] || ''), 'state'),
        cell(post.createdAtKst || '-'),
        cell(post.updatedAtKst || '-'),
        cell(post.publishState === 'scheduled' ? '예정 ' + post.publishAtText : (post.publishAtText ? (post.publishState === 'live' ? '공개 ' : '입력 ') + post.publishAtText : '-'))
      );
      postRows.append(tr);
    });
  }

  async function openPost(id) {
    const {res, json} = await api('/api/admin/posts/' + id);
    if (!res.ok) { postMsg.textContent = '글을 열지 못했습니다.'; return; }
    fillPost(json.post);
    postMsg.textContent = '';
    postForm.scrollIntoView({block: 'start'});
  }

  async function loadBooks() {
    const {res, json} = await api('/api/admin/books');
    if (!res.ok) return;
    books = json.books || [];
    bookRows.replaceChildren();
    books.forEach(function (b) {
      const tr = document.createElement('tr');
      const titleCell = document.createElement('td');
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'link';
      button.textContent = b.title;
      button.addEventListener('click', function () { fillBook(b); });
      titleCell.append(button);
      tr.append(
        cell(String(b.sort_order)),
        titleCell,
        cell(b.slug),
        cell(kindLabel[b.kind] || b.kind),
        cell(bookStatusLabel[b.status] || b.status),
        cell(String(b.post_count || 0)),
        cell(b.createdAtKst || '-'),
        cell(b.updatedAtKst || '-')
      );
      bookRows.append(tr);
    });
    fillBookSelect(field('book').value);
  }

  function fillBook(b) {
    bookId = b && b.id ? b.id : '';
    field('book-form-title').textContent = b ? '도서 수정 · ' + b.title : '새 도서';
    field('b-title').value = b ? b.title : '';
    field('b-slug').value = b ? b.slug : '';
    field('b-kind').value = b ? b.kind : 'book';
    field('b-status').value = b ? b.status : 'active';
    field('b-order').value = b ? String(b.sort_order) : '100';
    field('b-subtitle').value = b ? b.subtitle : '';
    field('b-series').value = b ? b.series_title : '';
    field('b-intro').value = b ? b.intro : '';
    field('b-isbn').value = b ? b.isbn : '';
    field('b-cover').value = b ? b.cover : '';
    field('b-lecture-url').value = b ? b.lecture_url : '';
    field('b-lecture-label').value = b ? b.lecture_label : '';
    field('delete-book').disabled = !bookId;
    renderDates(field('book-dates'), b ? {id: b.id, createdAtKst: b.createdAtKst, updatedAtKst: b.updatedAtKst} : null);
    bookMsg.textContent = b && b.post_count ? '연결된 글 ' + b.post_count + '편' : '';
  }

  function bookBody() {
    return {
      title: field('b-title').value.trim(),
      slug: field('b-slug').value.trim(),
      kind: field('b-kind').value,
      status: field('b-status').value,
      sort_order: Number(field('b-order').value || 100),
      subtitle: field('b-subtitle').value.trim(),
      series_title: field('b-series').value.trim(),
      intro: field('b-intro').value.trim(),
      isbn: field('b-isbn').value.trim(),
      cover: field('b-cover').value.trim(),
      lecture_url: field('b-lecture-url').value.trim(),
      lecture_label: field('b-lecture-label').value.trim()
    };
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

  async function enterDesk() {
    showDesk();
    selectTab('posts');
    await loadBooks();
    fillPost(null);
    fillBook(null);
    await loadPosts();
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
    await enterDesk();
  });

  document.querySelector('#logout').addEventListener('click', async function () {
    await api('/api/admin/logout', {method: 'POST', csrf: true, body: {}});
    showLogin();
  });

  document.querySelector('#tab-posts').addEventListener('click', async function () {
    selectTab('posts');
    await loadPosts();
  });

  document.querySelector('#tab-books').addEventListener('click', async function () {
    selectTab('books');
    await loadBooks();
  });

  document.querySelector('#tab-inquiries').addEventListener('click', async function () {
    selectTab('inquiries');
    await loadInquiries();
  });

  field('pstatus').addEventListener('change', function () { loadPosts(); });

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
    if (!res.ok) { postMsg.textContent = failText(json); return; }
    fillPost(json.post);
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
    if (!window.confirm('이 글을 삭제할까요? 되돌릴 수 없습니다.')) return;
    const {res, json} = await api('/api/admin/posts/' + postId, {method: 'DELETE', csrf: true, body: {}});
    if (!res.ok) { postMsg.textContent = failText(json); return; }
    fillPost(null);
    postMsg.textContent = '삭제했습니다.';
    await loadPosts();
  });

  document.querySelector('#new-book').addEventListener('click', function () {
    fillBook(null);
    bookMsg.textContent = '새 도서입니다.';
  });

  bookForm.addEventListener('submit', async function (event) {
    event.preventDefault();
    const path = bookId ? '/api/admin/books/' + bookId : '/api/admin/books';
    const {res, json} = await api(path, {method: bookId ? 'PATCH' : 'POST', csrf: true, body: bookBody()});
    if (!res.ok) { bookMsg.textContent = failText(json); return; }
    await loadBooks();
    fillBook(json.book);
    bookMsg.textContent = '저장했습니다.';
  });

  document.querySelector('#delete-book').addEventListener('click', async function () {
    if (!bookId) return;
    if (!window.confirm('이 도서를 삭제할까요? 글이 남은 도서는 지워지지 않습니다.')) return;
    const {res, json} = await api('/api/admin/books/' + bookId, {method: 'DELETE', csrf: true, body: {}});
    if (!res.ok) { bookMsg.textContent = failText(json); return; }
    fillBook(null);
    bookMsg.textContent = '삭제했습니다.';
    await loadBooks();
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

  api('/api/admin/session?optional=1').then(function (result) {
    if (!result.res.ok || !result.json.csrf) { showLogin(); return; }
    csrf = result.json.csrf;
    enterDesk();
  }).catch(function () { showLogin(); });
})();
