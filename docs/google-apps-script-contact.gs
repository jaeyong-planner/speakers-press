/**
 * 스피커스 웹 문의 → 구글 드라이브 저장 (Google Apps Script 웹 앱)
 * 스크립트 속성(프로젝트 설정 > 스크립트 속성)에 두 값을 넣는다.
 *   FOLDER_ID : '스피커스_문의접수' 폴더 ID
 *   SECRET    : Vercel의 CONTACT_WEBHOOK_SECRET과 같은 긴 임의 문자열
 *   NOTIFY    : (선택) off로 두면 알림 메일을 보내지 않는다
 * 문의 한 건마다 하위 폴더를 만들고 '문의.txt'와 첨부 파일을 저장한다. 폴더 공유 설정은 바꾸지 않는다.
 */
function doPost(e) {
  try {
    var props = PropertiesService.getScriptProperties();
    var d = JSON.parse(e.postData.contents);
    if (!d.secret || d.secret !== props.getProperty('SECRET')) return out_({ ok: false, code: 'forbidden' });
    if (!d.subject || !d.email || !d.message) return out_({ ok: false, code: 'invalid' });
    var root = DriveApp.getFolderById(props.getProperty('FOLDER_ID'));
    var stamp = Utilities.formatDate(new Date(), 'Asia/Seoul', 'yyyyMMdd-HHmmss');
    var id = stamp + '-' + Utilities.getUuid().slice(0, 6);
    var folder = root.createFolder(id + ' ' + String(d.subject).slice(0, 60));
    var text = '제목: ' + d.subject + '\n회신 이메일: ' + d.email + '\n접수 시각(한국 시간): ' +
      Utilities.formatDate(new Date(), 'Asia/Seoul', 'yyyy-MM-dd HH:mm:ss') + '\n접수번호: ' + id + '\n\n' + d.message + '\n';
    folder.createFile('문의.txt', text, MimeType.PLAIN_TEXT);
    var attached = '';
    if (d.file && d.file.data) {
      var blob = Utilities.newBlob(Utilities.base64Decode(d.file.data), d.file.type || 'application/octet-stream', d.file.name);
      attached = folder.createFile(blob).getName();
    }
    if (props.getProperty('NOTIFY') !== 'off') {
      MailApp.sendEmail({
        to: Session.getEffectiveUser().getEmail(),
        replyTo: d.email,
        subject: '[스피커스 문의] ' + d.subject,
        body: text + (attached ? '\n첨부: ' + attached : '') + '\n드라이브: ' + folder.getUrl()
      });
    }
    return out_({ ok: true, id: id });
  } catch (err) {
    return out_({ ok: false, code: 'error' });
  }
}
function out_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
