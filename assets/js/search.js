(function(){
  var data=null,loading=null,labels={'Fiil':'Fiil','Sıfat':'Sıfat','Phrasal verb':'Phrasal verb','Konuşma kalıbı':'Kalıp','Deyim':'Deyim'};
  function norm(s){return (s||'').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/ı/g,'i').replace(/['’`]/g,'').replace(/[^a-z0-9]+/g,' ').trim()}
  function load(){if(data)return Promise.resolve(data);if(!loading)loading=fetch('/search.json').then(function(r){return r.json()}).then(function(j){data=j.map(function(p){p.nk=norm(p.k);p.nt=norm(p.t);p.nd=norm(p.d);return p});return data});return loading}
  function score(p,q,toks){
    var k=p.nk;
    if(k===q)return 100;
    if(k.indexOf(q)===0)return 80;
    if((' '+k).indexOf(' '+q)>=0)return 60;
    if(k.indexOf(q)>=0)return 50;
    if((' '+p.nt).indexOf(' '+q)>=0)return 35;
    if((' '+p.nd).indexOf(' '+q)>=0)return 25;
    var all=k+' '+p.nt+' '+p.nd;
    all=' '+all;for(var i=0;i<toks.length;i++)if(all.indexOf(' '+toks[i])<0)return 0;
    return toks.length>1?10:5;
  }
  function esc(s){return s.replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
  function wire(box){
    var input=box.querySelector('input'),list=box.querySelector('.sres'),active=-1,items=[];
    function close(){list.hidden=true;active=-1;input.setAttribute('aria-expanded','false')}
    function setActive(i){var lis=list.querySelectorAll('a');if(!lis.length)return;active=(i+lis.length)%lis.length;[].forEach.call(lis,function(a,n){a.classList.toggle('on',n===active);a.setAttribute('aria-selected',n===active)});lis[active].scrollIntoView({block:'nearest'})}
    function render(){
      var q=norm(input.value);
      if(!q){close();return}
      load().then(function(d){
        if(norm(input.value)!==q)return;
        var toks=q.split(' ');
        items=d.map(function(p){return{p:p,s:score(p,q,toks)}}).filter(function(x){return x.s>0}).sort(function(a,b){return b.s-a.s||a.p.k.length-b.p.k.length}).slice(0,8);
        if(!items.length){list.innerHTML='<li class="sempty">“'+esc(input.value.trim())+'” için yazı bulunamadı. <a href="https://wa.me/447828796574?text='+encodeURIComponent('Merhaba, "'+input.value.trim()+'" hakkında sormak istiyorum.')+'" target="_blank" rel="noopener">WhatsApp’tan bize sorun →</a></li>'}
        else list.innerHTML=items.map(function(x){var p=x.p,lab=labels[p.s]||p.c;return '<li><a role="option" href="'+p.u+'"><span class="tag">'+esc(lab)+'</span><b>'+esc(p.k)+'</b><small>'+esc(p.d)+'</small></a></li>'}).join('');
        list.hidden=false;active=-1;input.setAttribute('aria-expanded','true');
      });
    }
    input.addEventListener('focus',function(){load();if(input.value)render()});
    input.addEventListener('input',render);
    input.addEventListener('keydown',function(e){
      if(e.key==='ArrowDown'){e.preventDefault();setActive(active+1)}
      else if(e.key==='ArrowUp'){e.preventDefault();setActive(active-1)}
      else if(e.key==='Enter'){var lis=list.querySelectorAll('a[role=option]');if(lis.length){e.preventDefault();location.href=lis[Math.max(active,0)].getAttribute('href')}}
      else if(e.key==='Escape'&&!list.hidden){e.stopPropagation();e.preventDefault();close()}
    });
    document.addEventListener('click',function(e){if(!box.contains(e.target))close()});
  }
  [].forEach.call(document.querySelectorAll('.search'),wire);
  var dlg=document.getElementById('sdlg');
  if(dlg){
    [].forEach.call(document.querySelectorAll('[data-search-open]'),function(b){b.addEventListener('click',function(){if(dlg.showModal)dlg.showModal();else dlg.setAttribute('open','');var i=dlg.querySelector('input');i.value='';i.dispatchEvent(new Event('input'));i.focus()})});
    dlg.addEventListener('click',function(e){if(e.target===dlg)dlg.close()});
    dlg.querySelector('.sclose').addEventListener('click',function(){dlg.close()});
    document.addEventListener('keydown',function(e){if(e.key==='/'&&!/input|textarea/i.test(document.activeElement.tagName)&&!dlg.open){e.preventDefault();dlg.querySelector('input')&&document.querySelector('[data-search-open]').click()}});
  }
})();
