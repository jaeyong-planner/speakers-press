// 목록 페이지 나누기: 한 목록에 10개가 넘으면 10개씩 나눠 보여 준다. 자바스크립트가 없으면 모든 항목이 그대로 보인다.
(function(){
  var SIZE=10;
  var lists=[];
  function mk(tag,cls,text){var e=document.createElement(tag);if(cls)e.className=cls;if(text!=null)e.textContent=text;return e;}
  function headH(){var h=document.querySelector('header');return h&&getComputedStyle(h).position==='sticky'||h&&getComputedStyle(h).position==='fixed'?h.getBoundingClientRect().height:0;}
  function readPage(){var p=parseInt(new URLSearchParams(location.search).get('page'),10);return p>0?p:1;}
  function writePage(p){try{var u=new URL(location.href);if(p>1)u.searchParams.set('page',String(p));else u.searchParams.delete('page');history.replaceState(null,'',u.pathname+(u.search||'')+u.hash);}catch(e){}}

  function Pager(o){
    this.o=o;this.page=o.syncUrl?readPage():1;this.key=null;this.query='';
    this.nav=mk('nav','pager');this.nav.setAttribute('aria-label','목록 페이지 이동');this.nav.hidden=true;
    this.status=mk('p','pager-status');this.status.setAttribute('aria-live','polite');
    this.row=mk('div','pager-row');
    this.nav.appendChild(this.status);this.nav.appendChild(this.row);
    o.anchor.parentNode.insertBefore(this.nav,o.anchor.nextSibling);
    var self=this;
    this.nav.addEventListener('click',function(e){
      var b=e.target.closest('button[data-page]');if(!b||b.disabled)return;
      self.go(parseInt(b.getAttribute('data-page'),10),true);
    });
    lists.push(this);
  }
  Pager.prototype.eligible=function(){return this.o.items().filter(this.o.ok||function(){return true;});};
  Pager.prototype.go=function(p,scroll){
    this.page=p;this.apply();
    if(this.o.syncUrl)writePage(this.page);
    if(scroll){
      var top=this.o.scrollTarget||this.o.anchor;
      var y=top.getBoundingClientRect().top-headH();
      if(y<0||y>window.innerHeight*0.6)window.scrollTo({top:window.scrollY+y-24,behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});
      var cur=this.nav.querySelector('[aria-current="page"]');if(cur)cur.focus({preventScroll:true});
    }
  };
  // 탭이나 검색어가 바뀌면 1페이지로 돌아간다.
  Pager.prototype.reset=function(){this.page=1;if(this.o.syncUrl)writePage(1);this.apply();};
  Pager.prototype.apply=function(){
    var o=this.o,all=o.items(),list=this.eligible(),n=list.length,pages=Math.max(1,Math.ceil(n/SIZE));
    if(this.page>pages)this.page=pages;if(this.page<1)this.page=1;
    var from=(this.page-1)*SIZE,to=Math.min(n,from+SIZE);
    var inPage=new Set(list.slice(from,to));
    all.forEach(function(el){
      if(list.indexOf(el)<0){if(o.ownsHidden)el.hidden=true;return;}
      el.hidden=pages>1&&!inPage.has(el);
    });
    if(o.after)o.after(list,inPage,pages);
    if(pages<=1){this.nav.hidden=true;this.row.textContent='';return;}
    this.nav.hidden=false;
    this.status.textContent=this.page+' / '+pages+' 페이지 ('+(from+1)+'–'+to+' / '+n+(o.unit||'개')+')';
    this.row.textContent='';
    var self=this;
    var btn=function(label,p,opts){
      var b=mk('button','pager-btn'+(opts&&opts.num?' pager-num':''),label);b.type='button';b.setAttribute('data-page',String(p));
      if(opts&&opts.disabled)b.disabled=true;
      if(opts&&opts.current)b.setAttribute('aria-current','page');
      if(opts&&opts.label)b.setAttribute('aria-label',opts.label);
      self.row.appendChild(b);
    };
    btn('이전',this.page-1,{disabled:this.page===1});
    for(var i=1;i<=pages;i++)btn(String(i),i,{num:true,current:i===this.page,label:i+'페이지'});
    btn('다음',this.page+1,{disabled:this.page===pages});
  };
  function find(p){for(var i=0;i<lists.length;i++)if(lists[i].o.name===p)return lists[i];return null;}

  // 기술 블로그 목록(/blog 탭 목록, 연재 페이지, 홈의 #/tech)
  function blogList(panel,tabsRoot,name,syncUrl){
    var selected=function(){var t=tabsRoot&&tabsRoot.querySelector('[role="tab"][aria-selected="true"]');return t?t.getAttribute('data-filter'):'all';};
    var p=new Pager({name:name,anchor:panel,syncUrl:syncUrl,unit:'편',ownsHidden:true,scrollTarget:tabsRoot||panel,
      items:function(){return Array.prototype.slice.call(panel.querySelectorAll('[data-book]'));},
      ok:function(el){var k=selected();return k==='all'||el.getAttribute('data-book')===k;}});
    p.key=selected();
    if(tabsRoot)tabsRoot.addEventListener('click',function(e){if(e.target.closest('[role="tab"]'))setTimeout(function(){p.reset();},0);});
    if(tabsRoot)tabsRoot.addEventListener('keydown',function(e){if(e.target.closest('[role="tab"]'))setTimeout(function(){p.reset();},0);});
    p.apply();
    return p;
  }

  function initStatic(){
    var listPager=null;
    var panel=document.getElementById('panel-blog');
    if(panel)listPager=blogList(panel,panel.closest('[data-tabs]'),'blog',true);
    else{
      var wrap=document.querySelector('.blog-index [data-search-hide] .post-index');
      if(wrap){
      var p=new Pager({name:'series',anchor:wrap,syncUrl:true,unit:'편',ownsHidden:true,items:function(){return Array.prototype.slice.call(wrap.querySelectorAll('li'));}});p.apply();listPager=p;}
    }
    document.addEventListener('speakers:search',function(e){if(listPager){listPager.nav.hidden=e.detail.active||listPager.nav.hidden;if(!e.detail.active)listPager.apply();}});
    var faq=document.querySelector('.faq-page');
    if(faq)initFaq(faq);
  }

  // 자주 묻는 질문: 모든 질문을 한 목록으로 보고 10개씩 나눈다. 검색 중에는 검색 결과를 나눈다.
  function initFaq(faq){
    var groups=Array.prototype.slice.call(faq.querySelectorAll('[data-faq-group]'));
    var input=faq.querySelector('.search-input');
    var searching=function(){return !!(input&&input.value.trim());};
    var p=new Pager({name:'faq',anchor:groups[groups.length-1],syncUrl:true,unit:'개',ownsHidden:false,scrollTarget:faq.querySelector('.faq-jump')||groups[0],
      items:function(){return Array.prototype.slice.call(faq.querySelectorAll('[data-faq-group] details'));},
      ok:function(d){return !searching()||d.getAttribute('data-hit')!=='0';},
      after:function(list,inPage,pages){
        groups.forEach(function(g){
          var ds=Array.prototype.slice.call(g.querySelectorAll('details'));
          var any=ds.some(function(d){return list.indexOf(d)>=0&&(pages<=1||inPage.has(d));});
          var noneMatch=searching()&&!ds.some(function(d){return d.getAttribute('data-hit')!=='0';});
          g.hidden=noneMatch||!any;
        });
      }});
    p.query=input?input.value.trim():'';
    p.apply();
    if(input)input.addEventListener('input',function(){setTimeout(function(){var q=input.value.trim();if(q!==p.query){p.query=q;p.reset();}},0);});
    faq.addEventListener('click',function(e){
      if(e.target.closest('.search-clear'))setTimeout(function(){p.query='';p.reset();},0);
      var a=e.target.closest('.faq-jump a[href^="#faq-g"]');if(!a)return;
      var g=document.getElementById(a.getAttribute('href').slice(1));if(!g)return;
      e.preventDefault();
      var all=p.eligible(),first=g.querySelector('details'),idx=all.indexOf(first);
      if(idx<0){var ds=Array.prototype.slice.call(g.querySelectorAll('details'));for(var i=0;i<ds.length;i++){idx=all.indexOf(ds[i]);if(idx>=0)break;}}
      p.go(idx<0?1:Math.floor(idx/SIZE)+1,false);
      if(p.o.syncUrl)writePage(p.page);
      try{history.replaceState(null,'',location.pathname+location.search+'#'+g.id);}catch(x){}
      var h=g.querySelector('h2')||g;
      window.scrollTo({top:window.scrollY+h.getBoundingClientRect().top-headH()-24,behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});
    });
    if(/^#faq-g\d$/.test(location.hash)){var g0=document.getElementById(location.hash.slice(1));if(g0){var a0=faq.querySelector('.faq-jump a[href="'+location.hash+'"]');if(a0)a0.click();}}
  }

  // 검색 결과(기술 블로그): 결과가 10건을 넘으면 나눈다.
  function initSearchResults(){
    var box=document.querySelector('[data-search-results]');if(!box)return;
    var list=box.querySelector('.search-list');
    var p=new Pager({name:'search',anchor:box,syncUrl:false,unit:'건',ownsHidden:true,scrollTarget:box,items:function(){return Array.prototype.slice.call(list.children);}});
    var input=document.querySelector('form[data-search] .search-input');
    var last=input?input.value:'';
    var upd=function(){var q=input?input.value:'';if(q!==last){last=q;p.page=1;}p.apply();if(box.hidden||!q.trim())p.nav.hidden=true;};
    document.addEventListener('speakers:search',function(){setTimeout(upd,0);});
    new MutationObserver(upd).observe(list,{childList:true});
    if(input)input.addEventListener('input',function(){setTimeout(upd,0);});
  }

  // 홈 SPA(#/tech, #/books, #/serial)
  function initSpa(){
    lists=lists.filter(function(p){return p.nav.isConnected;});
    var h=(location.hash||'').replace(/^#\/?/,'');
    if(h==='tech'){var panel=document.getElementById('panel-tech');if(panel)blogList(panel,panel.closest('[data-tabs]'),'spa',false);}
    else if(h==='books'||h==='serial'){
      var ul=document.querySelector('main '+(h==='books'?'ol.catalog':'ul.list'));
      if(ul){var p=new Pager({name:'spa',anchor:ul,syncUrl:false,unit:h==='books'?'권':'편',ownsHidden:true,items:function(){return Array.prototype.slice.call(ul.children);}});p.apply();}
    }
  }

  function start(){initStatic();initSearchResults();if(document.querySelector('script[src$="app.js"]')){initSpa();window.addEventListener('hashchange',function(){setTimeout(initSpa,0);});}}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start();
})();

// Load the first-party preferences UI on public pages only.
;(()=>{
 if(!['spbk.kr','www.spbk.kr'].includes(location.hostname)||!document.querySelector('footer'))return;
 const script=document.createElement('script');script.src='/press-ga4.js';document.head.append(script);
})();
