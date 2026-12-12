// 코드 블록 복사 버튼. 자바스크립트가 있을 때만 버튼을 보여 주고, code의 원문만 복사한다.
(function(){
  function fallback(text){
    return new Promise(function(res,rej){
      var ta=document.createElement('textarea');ta.value=text;ta.setAttribute('readonly','');
      ta.style.position='fixed';ta.style.top='-1000px';ta.style.opacity='0';document.body.appendChild(ta);ta.select();
      var ok=false;try{ok=document.execCommand('copy');}catch(e){}
      document.body.removeChild(ta);ok?res():rej();
    });
  }
  function copy(text){
    if(navigator.clipboard&&navigator.clipboard.writeText)return navigator.clipboard.writeText(text).catch(function(){return fallback(text);});
    return fallback(text);
  }
  document.querySelectorAll('.code-block').forEach(function(fig){
    var btn=fig.querySelector('.code-copy'),code=fig.querySelector('code'),st=fig.querySelector('.code-status');
    if(!btn||!code)return;
    btn.hidden=false;
    btn.addEventListener('click',function(){
      var text=code.textContent.replace(/^\s*\n/,'').replace(/\s+$/,'');
      clearTimeout(btn._t);
      copy(text).then(function(){btn.textContent='복사됨';btn.classList.add('is-done');btn.classList.remove('is-fail');},
        function(){btn.textContent='복사 실패';btn.classList.add('is-fail');btn.classList.remove('is-done');});
      if(st){st.textContent='';setTimeout(function(){st.textContent=btn.textContent==='복사됨'?'코드를 복사했습니다':'복사하지 못했습니다. 코드를 직접 선택해 복사해 주세요';},50);}
      btn._t=setTimeout(function(){btn.textContent='복사';btn.classList.remove('is-done','is-fail');},2000);
    });
  });
})();
