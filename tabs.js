// 책별 글 탭: 전체(최신순) 탭과 책 탭이 같은 목록을 걸러 보여 준다. 단독으로 동작한다.
(function(){
  function select(root,tab,focus){
    var tabs=root.querySelectorAll('[role="tab"]'),key=tab.getAttribute('data-filter');
    for(var i=0;i<tabs.length;i++){var on=tabs[i]===tab;tabs[i].setAttribute('aria-selected',on?'true':'false');tabs[i].tabIndex=on?0:-1;}
    var panel=root.querySelector('[role="tabpanel"]');
    if(panel)panel.setAttribute('aria-labelledby',tab.id);
    var items=root.querySelectorAll('[data-book]'),shown=0,seen=0,limit=parseInt(root.getAttribute('data-limit')||'0',10)||0;
    for(var j=0;j<items.length;j++){
      var el=items[j];
      if(el.closest('[role="tabpanel"]')!==panel)continue;
      var ok=key==='all'||el.getAttribute('data-book')===key;
      // data-limit이 있으면(홈) 탭마다 최신 글만 그 개수까지 보여 준다.
      if(ok&&limit&&seen>=limit)ok=false;
      if(ok)seen++;
      el.hidden=!ok;if(ok)shown++;
    }
    var more=root.querySelectorAll('[data-more]');
    for(var k=0;k<more.length;k++)more[k].hidden=more[k].getAttribute('data-more')!==key;
    var st=root.querySelector('.tab-status');
    if(st){var label=tab.firstChild?tab.firstChild.textContent.trim():'';st.textContent=label+' 글 '+shown+'편을 보여 줍니다';}
    if(focus)tab.focus();
  }
  function init(){var roots=document.querySelectorAll('[data-tabs][data-limit]');for(var i=0;i<roots.length;i++){var sel=roots[i].querySelector('[role="tab"][aria-selected="true"]');if(sel)select(roots[i],sel,false);}}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
  if(window.MutationObserver&&document.querySelector('main'))new MutationObserver(init).observe(document.querySelector('main'),{childList:true});
  document.addEventListener('click',function(e){
    var tab=e.target.closest&&e.target.closest('[data-tabs] [role="tab"]');
    if(!tab)return;
    select(tab.closest('[data-tabs]'),tab,false);
  });
  document.addEventListener('keydown',function(e){
    var tab=e.target.closest&&e.target.closest('[data-tabs] [role="tab"]');
    if(!tab)return;
    var list=Array.prototype.slice.call(tab.closest('[role="tablist"]').querySelectorAll('[role="tab"]'));
    var i=list.indexOf(tab),n=null;
    if(e.key==='ArrowRight'||e.key==='ArrowDown')n=list[(i+1)%list.length];
    else if(e.key==='ArrowLeft'||e.key==='ArrowUp')n=list[(i-1+list.length)%list.length];
    else if(e.key==='Home')n=list[0];
    else if(e.key==='End')n=list[list.length-1];
    if(!n)return;
    e.preventDefault();select(tab.closest('[data-tabs]'),n,true);
  });
})();
