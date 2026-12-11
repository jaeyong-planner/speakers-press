// 도서 공유하기: 모바일은 기기 공유창, 그 밖에는 링크 복사. 단독으로 동작한다.
(function(){
  var timers=new WeakMap();
  function copy(text){
    if(navigator.clipboard&&navigator.clipboard.writeText&&window.isSecureContext)return navigator.clipboard.writeText(text);
    return new Promise(function(res,rej){
      var t=document.createElement('textarea');t.value=text;t.setAttribute('readonly','');t.style.cssText='position:fixed;top:0;left:0;opacity:0';
      document.body.appendChild(t);t.select();t.setSelectionRange(0,text.length);
      var ok=false;try{ok=document.execCommand('copy');}catch(e){}
      t.remove();ok?res():rej(new Error('copy failed'));
    });
  }
  function done(btn){
    var st=btn.parentNode.querySelector('.share-status');
    btn.textContent='링크 복사됨';btn.classList.add('is-done');
    if(st)st.textContent='링크가 복사되었습니다';
    clearTimeout(timers.get(btn));
    timers.set(btn,setTimeout(function(){btn.textContent='공유하기';btn.classList.remove('is-done');if(st)st.textContent='';},2200));
  }
  document.addEventListener('click',function(e){
    var btn=e.target.closest&&e.target.closest('button[data-share]');
    if(!btn)return;
    e.preventDefault();e.stopPropagation();
    var url=btn.getAttribute('data-url'),title=btn.getAttribute('data-title'),text=btn.getAttribute('data-text');
    var coarse=window.matchMedia&&window.matchMedia('(pointer: coarse)').matches;
    var fallback=function(){copy(url).then(function(){done(btn);},function(){window.prompt('링크를 복사하세요',url);});};
    if(coarse&&navigator.share){
      navigator.share({title:title,text:text,url:url}).catch(function(err){if(!err||err.name!=='AbortError')fallback();});
    }else fallback();
  });
})();
