// 기술 블로그와 자주 묻는 질문 즉시 검색. 입력하는 대로 걸러 보여 주고, 공백으로 나눈 단어가 모두 들어 있는 글만 남긴다.
(function(){
  var form=document.querySelector('form[data-search]');
  if(!form)return;
  var kind=form.getAttribute('data-search'),scope=form.getAttribute('data-scope')||'';
  var input=form.querySelector('.search-input'),clear=form.querySelector('.search-clear'),status=form.querySelector('.search-status');
  var total=parseInt(status.getAttribute('data-total'),10)||0;
  var hideEls=document.querySelectorAll('[data-search-hide]');
  var norm=function(s){return String(s||'').normalize('NFC').toLowerCase().replace(/\s+/g,' ').trim();};
  var tokens=function(q){var n=norm(q);return n?n.split(' '):[];};
  var allIn=function(hay,toks){for(var i=0;i<toks.length;i++)if(hay.indexOf(toks[i])<0)return false;return true;};
  var setUrl=function(q){
    try{var u=new URL(location.href);if(q)u.searchParams.set('q',q);else u.searchParams.delete('q');history.replaceState(null,'',u.pathname+(u.search||'')+u.hash);}catch(e){if(window.console&&console.debug)console.debug('검색어 주소 갱신 생략',e&&e.name);}
  };
  var setStatus=function(t){status.textContent=t;};

  var run;
  if(kind==='faq'){
    var groups=Array.prototype.slice.call(document.querySelectorAll('[data-faq-group]'));
    var empty=document.querySelector('[data-search-empty]');
    var items=[];
    groups.forEach(function(g){
      var gt=norm(g.querySelector('h2').textContent);
      Array.prototype.forEach.call(g.querySelectorAll('details'),function(d){
        var parts=[d.querySelector('summary').textContent];
        Array.prototype.forEach.call(d.querySelectorAll('.faq-answer,.faq-steps li,.faq-links li'),function(n){parts.push(n.textContent);});
        items.push({d:d,g:g,hay:norm(gt+' '+parts.join(' ')),open0:d.hasAttribute('open')});
      });
    });
    run=function(q){
      var toks=tokens(q),n=0;
      var shown=new Map();
      items.forEach(function(it){
        var ok=!toks.length||allIn(it.hay,toks);
        it.d.hidden=!ok;it.d.setAttribute('data-hit',ok?'1':'0');
        if(toks.length)it.d.open=ok;else it.d.open=it.open0;
        if(ok){n++;shown.set(it.g,(shown.get(it.g)||0)+1);}
      });
      groups.forEach(function(g){g.hidden=toks.length>0&&!shown.get(g);});
      hideEls.forEach(function(e){e.hidden=toks.length>0;});
      if(empty)empty.hidden=!(toks.length&&n===0);
      setStatus(toks.length?'검색 결과 '+n+'건':'전체 '+total+'개 질문');
    };
  }else{
    var box=document.querySelector('[data-search-results]'),list=box.querySelector('.search-list'),emptyB=box.querySelector('[data-search-empty]');
    var docs=null,loading=null;
    var load=function(){
      if(docs)return Promise.resolve(docs);
      if(!loading)loading=fetch('/blog-search.json').then(function(r){if(!r.ok)throw new Error(r.status);return r.json();}).then(function(j){
        docs=j.filter(function(x){return !scope||x.b===scope;}).map(function(x,i){x.i=i;x.th=norm(x.t);x.dh=norm(x.x+' '+x.s+' '+x.k);x.hay=x.th+' '+x.dh+' '+norm(x.c);return x;});return docs;
      });
      return loading;
    };
    var mk=function(tag,cls,text){var e=document.createElement(tag);if(cls)e.className=cls;if(text!=null)e.textContent=text;return e;};
    var mark=function(text,toks){
      var frag=document.createDocumentFragment(),low=norm(text),lowRaw=text.toLowerCase();
      if(low.length!==lowRaw.replace(/\s+/g,' ').length){frag.appendChild(document.createTextNode(text));return frag;}
      var spans=[];
      toks.forEach(function(t){var p=0,i;while((i=lowRaw.indexOf(t,p))>=0){spans.push([i,i+t.length]);p=i+t.length;}});
      spans.sort(function(a,b){return a[0]-b[0];});
      var pos=0;spans.forEach(function(sp){
        if(sp[0]<pos)return;
        if(sp[0]>pos)frag.appendChild(document.createTextNode(text.slice(pos,sp[0])));
        frag.appendChild(mk('mark',null,text.slice(sp[0],sp[1])));pos=sp[1];
      });
      if(pos<text.length)frag.appendChild(document.createTextNode(text.slice(pos)));
      return frag;
    };
    var snippet=function(d,toks){
      var c=d.c,lc=c.toLowerCase(),at=-1;
      for(var i=0;i<toks.length;i++){var k=lc.indexOf(toks[i]);if(k>=0&&(at<0||k<at))at=k;}
      if(at<0)return d.x;
      var s=Math.max(0,at-42),e=Math.min(c.length,at+110);
      return (s>0?'… ':'')+c.slice(s,e).trim()+(e<c.length?' …':'');
    };
    var render=function(res,toks){
      list.textContent='';
      res.forEach(function(d){
        var li=mk('li'),a=mk('a');a.href=d.u;
        var se=mk('span','pi-series');se.appendChild(document.createTextNode(d.s));
        var ti=mk('span','pi-title');ti.appendChild(mark(d.t,toks));
        var de=mk('span','pi-desc');de.appendChild(mark(snippet(d,toks),toks));
        a.appendChild(se);a.appendChild(ti);a.appendChild(de);li.appendChild(a);list.appendChild(li);
      });
    };
    run=function(q){
      var toks=tokens(q);
      if(!toks.length){box.hidden=true;document.dispatchEvent(new CustomEvent('speakers:search',{detail:{active:false}}));hideEls.forEach(function(e){e.hidden=false;});setStatus((scope?'이 연재 ':'전체 ')+total+'편');return;}
      load().then(function(all){
        if(norm(input.value)!==norm(q))return;
        var res=all.filter(function(d){return allIn(d.hay,toks);}).map(function(d){
          var sc=0;toks.forEach(function(t){sc+=d.th.indexOf(t)>=0?3:d.dh.indexOf(t)>=0?2:1;});return {d:d,sc:sc};
        }).sort(function(a,b){return b.sc-a.sc||a.d.i-b.d.i;}).map(function(x){return x.d;});
        hideEls.forEach(function(e){e.hidden=true;});
        box.hidden=false;render(res,toks);document.dispatchEvent(new CustomEvent('speakers:search',{detail:{active:true}}));
        emptyB.hidden=res.length>0;
        setStatus('검색 결과 '+res.length+'건');
      }).catch(function(){setStatus('검색 데이터를 불러오지 못했습니다. 잠시 뒤 다시 시도해 주세요.');});
    };
    input.addEventListener('focus',function(){load().catch(function(){setStatus('검색 데이터를 불러오지 못했습니다. 잠시 뒤 다시 시도해 주세요.');});},{once:true});
  }

  var sync=function(){var v=input.value;clear.hidden=!norm(v);run(v);setUrl(norm(v)?v.trim():'');};
  input.addEventListener('input',sync);
  form.addEventListener('submit',function(e){e.preventDefault();sync();});
  var doClear=function(){input.value='';sync();input.focus();};
  clear.addEventListener('click',doClear);
  input.addEventListener('keydown',function(e){if(e.key==='Escape'&&input.value){e.preventDefault();doClear();}});
  var q0=new URLSearchParams(location.search).get('q');
  if(q0){input.value=q0;clear.hidden=!norm(q0);run(q0);}
})();
