// 구매하기: 책 상세와 목록의 구매하기 버튼이 서점 선택 창(데스크톱은 가운데 창, 모바일은 아래 시트)을 연다.
// 서점 정보는 버튼의 data-stores([이름, 주소, 언어, 형식] 목록)에서만 읽는다. 단독으로 동작한다.
(function(){
  var LANG={ko:'한국어',en:'영어',ja:'일본어'},LANG_ORDER=['ko','en','ja'];
  var FORMAT=[['pod','종이책 · POD'],['ebook','전자책 · eBook / 페이퍼백']];
  var layer,dialog,opener,lastPad='';
  function el(tag,cls,text){var n=document.createElement(tag);if(cls)n.className=cls;if(text!=null)n.textContent=text;return n;}
  function safe(u){return /^https:\/\//.test(u);}
  function focusables(){return Array.prototype.slice.call(dialog.querySelectorAll('a[href],button:not([disabled])'));}
  function build(btn){
    var stores=[];try{stores=JSON.parse(btn.getAttribute('data-stores')||'[]');}catch(e){}
    var title=btn.getAttribute('data-title')||'';
    layer=el('div','buy-layer');
    var scrim=el('div','buy-scrim');scrim.setAttribute('data-buy-close','');
    dialog=el('div','buy-dialog');
    dialog.setAttribute('role','dialog');dialog.setAttribute('aria-modal','true');
    dialog.setAttribute('aria-labelledby','buy-title');dialog.tabIndex=-1;
    var head=el('div','buy-head');
    var cover=btn.getAttribute('data-cover');
    if(cover){var img=el('img');img.src=cover;img.alt='';img.width=64;img.decoding='async';head.appendChild(img);}
    var tx=el('div','buy-headtext');
    var h=el('h2','', '『'+title+'』');h.id='buy-title';
    tx.appendChild(h);tx.appendChild(el('p','buy-sub','구매할 서점을 고르세요. 서점은 새 탭에서 열립니다.'));
    head.appendChild(tx);
    var close=el('button','buy-close','닫기');close.type='button';close.setAttribute('data-buy-close','');close.setAttribute('aria-label','구매 창 닫기');
    head.appendChild(close);dialog.appendChild(head);
    FORMAT.forEach(function(f){
      var rows=stores.filter(function(s){return s[3]===f[0]&&safe(s[1]);});
      if(!rows.length)return;
      rows.sort(function(a,b){return LANG_ORDER.indexOf(a[2])-LANG_ORDER.indexOf(b[2]);});
      var g=el('section','buy-group');var gh=el('h3','',f[1]);var gid='buy-g-'+f[0];gh.id=gid;g.setAttribute('aria-labelledby',gid);g.appendChild(gh);
      var ul=el('ul');
      rows.forEach(function(s){
        var li=el('li');var a=el('a','buy-link');a.href=s[1];a.target='_blank';a.rel='noopener noreferrer';
        a.setAttribute('aria-label',s[0]+', '+(LANG[s[2]]||'')+' '+f[1]+', 새 탭에서 열기');
        a.appendChild(el('span','bl-lang',LANG[s[2]]||''));a.appendChild(el('span','bl-store',s[0]));
        li.appendChild(a);ul.appendChild(li);
      });
      g.appendChild(ul);dialog.appendChild(g);
    });
    dialog.appendChild(el('p','buy-note','가격과 구매 조건은 각 서점 페이지의 안내를 따릅니다.'));
    layer.appendChild(scrim);layer.appendChild(dialog);
  }
  function open(btn){
    if(layer)return;
    opener=btn;build(btn);
    var de=document.documentElement,sbw=window.innerWidth-de.clientWidth;
    lastPad=document.body.style.paddingRight;
    if(sbw>0)document.body.style.paddingRight=sbw+'px';
    de.classList.add('buy-lock');
    document.body.appendChild(layer);
    void layer.offsetWidth;
    layer.classList.add('is-open');
    dialog.focus();
  }
  function close(){
    if(!layer)return;
    var l=layer,o=opener;layer=null;dialog=null;opener=null;
    document.documentElement.classList.remove('buy-lock');
    document.body.style.paddingRight=lastPad;
    l.remove();
    if(o&&document.contains(o))o.focus();
  }
  document.addEventListener('click',function(e){
    var t=e.target.closest&&e.target.closest('[data-buy-close]');
    if(t&&layer){e.preventDefault();close();return;}
    var btn=e.target.closest&&e.target.closest('button[data-buy]');
    if(btn){e.preventDefault();open(btn);}
  });
  document.addEventListener('keydown',function(e){
    if(!layer)return;
    if(e.key==='Escape'){e.preventDefault();close();return;}
    if(e.key!=='Tab')return;
    var f=focusables();if(!f.length)return;
    var first=f[0],last=f[f.length-1],cur=document.activeElement;
    if(e.shiftKey&&(cur===first||cur===dialog)){e.preventDefault();last.focus();}
    else if(!e.shiftKey&&cur===last){e.preventDefault();first.focus();}
    else if(!dialog.contains(cur)){e.preventDefault();first.focus();}
  });
  window.addEventListener('hashchange',close);
})();
