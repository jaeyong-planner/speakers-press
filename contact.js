// 문의 페이지: 주소 복사, 첨부 미리보기, 검증, 전송 상태. 저장이 확인된 응답에만 접수 완료를 표시한다.
(() => {
  const EMAIL = 'good1621@gmail.com';
  const started = Date.now();
  const fmt = n => n >= 1048576 ? (n / 1048576).toFixed(1) + 'MB' : Math.max(1, Math.round(n / 1024)) + 'KB';
  const exts = ['pdf','hwp','hwpx','doc','docx','xls','xlsx','ppt','pptx','txt','csv','jpg','jpeg','png','webp','gif','zip'];

  document.querySelectorAll('[data-copy]').forEach(btn => {
    const status = btn.parentElement.querySelector('.copy-status');
    btn.addEventListener('click', async () => {
      let ok = false;
      try { await navigator.clipboard.writeText(btn.dataset.copy); ok = true; } catch {
        const t = document.createElement('textarea'); t.value = btn.dataset.copy; t.setAttribute('readonly', ''); t.style.position = 'fixed'; t.style.opacity = '0';
        document.body.append(t); t.select(); try { ok = document.execCommand('copy'); } catch {} t.remove();
      }
      btn.textContent = ok ? '복사됨' : '복사 실패';
      status.textContent = ok ? '메일 주소를 복사했습니다.' : '복사하지 못했습니다. 주소를 직접 선택해 주세요.';
      clearTimeout(btn._t); btn._t = setTimeout(() => { btn.textContent = '주소 복사'; status.textContent = ''; }, 2200);
    });
  });

  const form = document.getElementById('contact-form');
  if (!form) return;
  const MAX = Number(form.dataset.max);
  const $ = s => form.querySelector(s);
  const fileInput = $('#cf-file'), chosen = $('.file-chosen'), msg = $('.form-msg'), submit = $('.submit-btn'), count = $('[data-count]');
  const fields = {subject: $('#cf-subject'), email: $('#cf-email'), message: $('#cf-message'), file: fileInput};

  const setErr = (name, text) => {
    const el = fields[name], err = $('#cf-' + name + '-err');
    if (text) { err.textContent = text; err.hidden = false; el.setAttribute('aria-invalid', 'true'); }
    else { err.textContent = ''; err.hidden = true; el.removeAttribute('aria-invalid'); }
  };
  const fileProblem = f => {
    if (!f) return '';
    const ext = (f.name.split('.').pop() || '').toLowerCase();
    if (!f.name.includes('.') || !exts.includes(ext)) return '이 형식의 파일은 받을 수 없습니다. 안내된 형식으로 바꿔 주세요.';
    if (f.size === 0) return '빈 파일입니다.';
    if (f.size > MAX) return '파일이 ' + fmt(f.size) + '입니다. 3MB 이하로 줄이거나 메일로 보내 주세요.';
    return '';
  };
  const check = name => {
    const el = fields[name], v = name === 'file' ? null : el.value.trim();
    let t = '';
    if (name === 'subject') t = v.length < 2 ? '제목을 두 글자 이상 적어 주세요.' : '';
    if (name === 'email') t = !v ? '회신받을 이메일을 적어 주세요.' : (!el.checkValidity() || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) ? '이메일 형식을 확인해 주세요.' : '';
    if (name === 'message') t = v.length < 5 ? '내용을 다섯 글자 이상 적어 주세요.' : '';
    if (name === 'file') t = fileProblem(el.files[0]);
    setErr(name, t);
    return !t;
  };
  ['subject', 'email', 'message'].forEach(n => {
    fields[n].addEventListener('blur', () => { if (fields[n].value) check(n); });
    // 오류가 표시된 칸은 입력하는 즉시 다시 검사해, 고친 오류가 다른 곳을 누를 때 사라지며 화면이 밀리지 않게 한다.
    fields[n].addEventListener('input', () => { if (fields[n].getAttribute('aria-invalid') === 'true') check(n); });
  });
  fields.message.addEventListener('input', () => { count.textContent = fields.message.value.length.toLocaleString('ko-KR'); });

  const showFile = () => {
    const f = fileInput.files[0];
    if (!f) { chosen.hidden = true; setErr('file', ''); return; }
    chosen.querySelector('.file-name').textContent = f.name;
    chosen.querySelector('.file-size').textContent = fmt(f.size);
    chosen.hidden = false;
    check('file');
  };
  fileInput.addEventListener('change', showFile);
  chosen.querySelector('.file-remove').addEventListener('click', () => { fileInput.value = ''; showFile(); fileInput.focus(); });

  const mailtoHref = () => {
    const body = fields.message.value.trim() + '\n\n회신받을 이메일: ' + fields.email.value.trim();
    return 'mailto:' + EMAIL + '?subject=' + encodeURIComponent('[스피커스 문의] ' + fields.subject.value.trim()) + '&body=' + encodeURIComponent(body);
  };
  const say = (kind, html) => { msg.className = 'form-msg is-' + kind; msg.innerHTML = html; if (kind !== 'busy') msg.focus(); };
  const fallback = reason => {
    const a = '<a href="' + mailtoHref().replace(/"/g, '&quot;') + '">같은 내용으로 메일 쓰기</a>';
    say('error', reason + ' 문의는 저장되지 않았습니다. ' + a + (fileInput.files[0] ? ' (첨부 파일은 메일 창에서 직접 붙여 주세요.)' : ''));
  };
  const readFile = f => new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(String(r.result).split(',')[1] || ''); r.onerror = () => rej(r.error); r.readAsDataURL(f); });

  let busy = false;
  form.addEventListener('submit', async e => {
    e.preventDefault();
    if (busy) return;
    const okAll = ['subject', 'email', 'message', 'file'].map(check).every(Boolean);
    if (!okAll) { const first = form.querySelector('[aria-invalid="true"]'); if (first) first.focus(); say('error', '표시된 항목을 확인해 주세요.'); return; }
    busy = true; submit.disabled = true; submit.textContent = '보내는 중'; form.setAttribute('aria-busy', 'true');
    say('busy', '문의를 보내고 있습니다. 창을 닫지 말고 잠시 기다려 주세요.');
    try {
      const f = fileInput.files[0];
      const payload = {subject: fields.subject.value, email: fields.email.value, message: fields.message.value, website: form.querySelector('#cf-website').value, elapsed: Date.now() - started};
      if (f) payload.file = {name: f.name, type: f.type, data: await readFile(f)};
      const r = await fetch('/api/contact', {method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify(payload)});
      const j = await r.json().catch(() => ({}));
      if (r.ok && j.ok === true && j.id) {
        say('ok', '문의가 접수되었습니다. 접수번호 <strong>' + String(j.id).replace(/[<>&"]/g, '') + '</strong>' + (j.file ? ', 첨부 파일도 함께 저장했습니다.' : '.') + ' 적어 주신 이메일로 답을 드리겠습니다.');
        form.reset(); showFile(); count.textContent = '0';
      } else if (r.status === 429 || j.code === 'rate_limited') say('error', '같은 주소에서 문의가 너무 많이 들어왔습니다. 한 시간 뒤에 다시 보내 주세요.');
      else if (j.code === 'not_configured') fallback('지금은 웹 문의 저장소가 아직 연결되지 않아 웹으로 보낼 수 없습니다.');
      else if (r.status === 400 && j.field) { setErr(j.field, j.code === 'file_size' ? '파일은 3MB 이하만 보낼 수 있습니다.' : j.code === 'file_type' ? '이 형식의 파일은 받을 수 없습니다.' : '이 항목을 다시 확인해 주세요.'); fields[j.field].focus(); say('error', '표시된 항목을 확인해 주세요.'); }
      else if (r.status === 413) fallback('첨부 파일이 너무 커서 보내지 못했습니다.');
      else if (j.code === 'too_fast') say('error', '너무 빨리 보내졌습니다. 잠시 뒤 다시 눌러 주세요.');
      else fallback('저장 중 문제가 생겨 보내지 못했습니다.');
    } catch {
      fallback('네트워크 문제로 보내지 못했습니다.');
    } finally {
      busy = false; submit.disabled = false; submit.textContent = '문의 보내기'; form.removeAttribute('aria-busy');
    }
  });
})();
