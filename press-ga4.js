'use strict';
(()=>{
 const id='G-G6FY2BKPVT',origin=location.origin,key='press.analytics.v1';
 if(!['https://spbk.kr','https://www.spbk.kr'].includes(origin)||navigator.globalPrivacyControl||navigator.doNotTrack==='1')return;
 if(window.__pressAnalyticsInstalled)return;
 window.__pressAnalyticsInstalled=true;
 function allowed(){try{return localStorage.getItem(key)==='yes'}catch{return false}}
 const pages={home:'/',books:'/books',book:'/books/detail',blog:'/blog',article:'/blog/article',series:'/blog/series',serial:'/serial',tech:'/tech',about:'/about',faq:'/faq',privacy:'/privacy',terms:'/terms'};
 if(location.pathname==='/press-frame.html'){
   if(window===parent||location.search||location.hash||!allowed())return;
   const layer=window.dataLayer=[];
   function tag(){layer.push(arguments)}
   const meta=page=>({page_title:'Speakers Press · '+page,page_location:'https://spbk.kr'+pages[page],page_referrer:''});
   tag('consent','default',{analytics_storage:'granted',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'});
   tag('js',new Date());
   // Only the first validated screen uses the automatic config view.
   let started=false;
   function start(page){
     started=true;
     tag('config',id,{...meta(page),send_page_view:true,allow_google_signals:false,allow_ad_personalization_signals:false,
       cookie_domain:'spbk.kr',cookie_prefix:'press',cookie_expires:2592000,cookie_update:false});
     const script=document.createElement('script');script.async=true;script.referrerPolicy='no-referrer';
     script.src='https://www.googletagmanager.com/gtag/js?id='+id;document.head.append(script);
   }
   addEventListener('message',e=>{
     if(e.source!==parent||e.origin!==origin||!allowed())return;
     const {page,event}=e.data||{};
     if(typeof page!=='string'||!Object.hasOwn(pages,page)||!['page_view','bookstore_click'].includes(event))return;
     if(!started){
       if(event==='page_view')start(page);
       return;
     }
     tag('event',event,{...meta(page),send_to:id});
   });
   parent.postMessage('press-ready',origin);return;
 }
 const footer=document.querySelector('footer .shell')||document.querySelector('footer');
 if(top!==window||!footer||!/^\/(?:index\.html|books(?:\/|$)|blog(?:\/|$)|about(?:\/|$)|faq(?:\/|$)|$)/.test(location.pathname))return;
 const label=document.createElement('label'),box=document.createElement('input');
 box.type='checkbox';box.checked=allowed();
 label.style.cssText='display:block;padding-block:12px;font-size:13px;line-height:1.6;cursor:pointer';
 label.append(box,' 선택 · Google Analytics로 페이지 방문과 서점 링크 클릭 측정 (쿠키 30일, 언제든 해제 가능)');footer.append(label);
 function current(){
   const p=location.pathname.replace(/\/index\.html$/,'/').replace(/\/$/,'')||location.hash.slice(1)||'/';
   if(p==='/')return 'home';
   if(/^\/books\/[^/]+$/.test(p))return 'book';
   if(p.startsWith('/blog/series/'))return 'series';
   if(p.startsWith('/blog/'))return 'article';
   if(/^\/(serial|tech)\//.test(p))return p.split('/')[1];
   return Object.keys(pages).find(k=>pages[k]===p);
 }
 let frame,ready=false,queue=[],lastRoute=null;
 function stop(){frame?.remove();frame=null;ready=false;queue=[];lastRoute=null}
 function send(event){
   const page=current();if(!allowed()||!page){stop();return}
   if(event==='page_view'){
     // Keep slugs local. Distinct books count separately, anchor-only edits do not.
     const path=location.pathname.replace(/\/index\.html$/,'/').replace(/\/$/,'');
     const route=path||location.hash.slice(1)||'/';
     if(route===lastRoute)return;
     lastRoute=route;
   }
   if(!frame){
     frame=document.createElement('iframe');frame.hidden=true;frame.title='방문 통계';frame.referrerPolicy='no-referrer';
     frame.src='/press-frame.html';document.body.append(frame);
   }
   if(ready)frame.contentWindow.postMessage({event,page},origin);
   else if(queue.length<32)queue.push({event,page});
 }
 addEventListener('message',e=>{
   if(!frame||e.source!==frame.contentWindow||e.origin!==origin||e.data!=='press-ready'||!allowed())return;
   ready=true;for(const msg of queue)frame.contentWindow.postMessage(msg,origin);queue=[];
 });
 function update(){
   box.checked=allowed();if(box.checked)return send('page_view');
   stop();
   for(const name of ['press_ga','press_ga_G6FY2BKPVT'])document.cookie=name+'=; Max-Age=0; Domain=spbk.kr; Path=/; Secure';
 }
 box.onchange=()=>{try{localStorage.setItem(key,box.checked?'yes':'no')}catch{box.checked=false;stop();return}update()};
 addEventListener('storage',e=>{if(!e.key||e.key===key)update()});
 addEventListener('hashchange',()=>send('page_view'));
 document.addEventListener('click',e=>{if(e.target.closest('a.buy-link'))send('bookstore_click')});
 if(box.checked)update();
})();
