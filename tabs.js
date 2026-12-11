// 책별 글 탭: 전체(최신순) 탭과 책 탭이 같은 목록을 걸러 보여 준다. 단독으로 동작한다.
(function(){
  function select(root,tab,focus){
    var tabs=root.querySelectorAll('[role="tab"]'),key=tab.getAttribute('data-filter');
    for(var i=0;i<tabs.length;i++){var on=tabs[i]===tab;tabs[i].setAttribute('aria-selected',on?'true':'false');tabs[i].tabIndex=on?0:-1;}
    var panel=root.querySelector('[role="tabpanel"]');
    if(panel)panel.setAttribute('aria-labelledby',tab.id);
    var items=root.querySelectorAll('[data-book]'),shown=0;
    for(var j=0;j<items.length;j++){
      var el=items[j];
      if(el.closest('[role="tabpanel"]')!==panel)continue;
      var ok=key==='all'||el.getAttribute('data-book')===key;
      el.hidden=!ok;if(ok)shown++;
    }
    var more=root.querySelectorAll('[data-more]');
    for(var k=0;k<more.length;k++)more[k].hidden=more[k].getAttribute('data-more')!==key;
    var st=root.querySelector('.tab-status');
    if(st){var label=tab.firstChild?tab.firstChild.textContent.trim():'';st.textContent=label+' 글 '+shown+'편을 보여 줍니다';}
    if(focus)tab.focus();
  }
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
