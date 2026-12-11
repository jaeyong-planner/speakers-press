// 본문 발췌 이미지 크게 보기. 자바스크립트가 없으면 링크가 이미지 파일을 직접 연다.
document.addEventListener('click',e=>{
  const a=e.target.closest('a[data-zoom]');
  if(!a||e.metaKey||e.ctrlKey||e.shiftKey||typeof HTMLDialogElement==='undefined')return;
  e.preventDefault();
  const img=a.querySelector('img'),cap=a.closest('figure').querySelector('figcaption');
  const d=document.createElement('dialog');d.className='zoom';d.setAttribute('aria-label','본문 발췌 크게 보기');
  d.innerHTML='<div class="zoom-inner"><button type="button" class="zoom-close">닫기</button><img alt=""><p></p></div>';
  d.querySelector('img').src=a.getAttribute('href');d.querySelector('img').alt=img.alt;d.querySelector('p').textContent=cap?cap.textContent:'';
  const close=()=>{d.close();d.remove();a.focus();};
  d.querySelector('.zoom-close').addEventListener('click',close);
  d.addEventListener('click',ev=>{if(ev.target===d||ev.target.classList.contains('zoom-inner'))close();});
  d.addEventListener('cancel',ev=>{ev.preventDefault();close();});
  document.body.append(d);d.showModal();d.querySelector('.zoom-close').focus();
});
