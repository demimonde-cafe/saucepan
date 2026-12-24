{
  const root = document.documentElement;
  const base = root.dataset.base || '';

  // Day / night: the calling card
  const setTime = t => {
    root.dataset.time = t;
    try { localStorage.setItem('evernia-time', t); } catch (e) {}
    document.querySelectorAll('.card-switch').forEach(b => {
      b.setAttribute('aria-pressed', t === 'night');
      b.textContent = t === 'night' ? 'Night' : 'Day';
      b.title = t === 'night' ? 'Return the card: back to day' : 'Fold the corner: be received after dark';
    });
    document.querySelectorAll('[data-time-label]').forEach(el => {
      el.textContent = t === 'night' ? el.dataset.night : el.dataset.day;
    });
  };
  setTime(root.dataset.time === 'night' ? 'night' : 'day');
  document.querySelectorAll('.card-switch, [data-toggle-time]').forEach(b =>
    b.addEventListener('click', () => setTime(root.dataset.time === 'night' ? 'day' : 'night')));

  // Menu
  const header = document.querySelector('header.site');
  const menu = document.querySelector('.menubtn');
  if (menu) menu.addEventListener('click', () => {
    const open = header.classList.toggle('open');
    menu.setAttribute('aria-expanded', open);
  });

  // Search
  const idx = window.EVERNIA_INDEX || [];
  document.querySelectorAll('.search').forEach(form => {
    const input = form.querySelector('input');
    const list = form.querySelector('.results');
    let hits = [], active = -1;
    const draw = () => {
      const q = input.value.trim().toLowerCase();
      const night = root.dataset.time === 'night';
      hits = q.length < 2 ? [] : idx.filter(e => (night || !e.n) && (e.t.toLowerCase().includes(q) || (e.a || '').toLowerCase().includes(q))).slice(0, 8);
      list.innerHTML = '';
      hits.forEach((h, i) => {
        const li = document.createElement('li');
        const a = document.createElement('a');
        a.href = base + h.u;
        a.textContent = h.t + ' ';
        const s = document.createElement('small');
        s.textContent = h.k;
        a.append(s);
        if (i === active) a.className = 'active';
        li.append(a); list.append(li);
      });
      if (q.length >= 2 && !hits.length) {
        const li = document.createElement('li');
        li.innerHTML = '<a><small>Nothing by that name in Evernia.</small></a>';
        list.append(li);
      }
      list.classList.toggle('open', q.length >= 2);
    };
    input.addEventListener('input', () => { active = -1; draw(); });
    input.addEventListener('keydown', e => {
      if (e.key === 'ArrowDown') { active = Math.min(active + 1, hits.length - 1); draw(); e.preventDefault(); }
      if (e.key === 'ArrowUp') { active = Math.max(active - 1, 0); draw(); e.preventDefault(); }
      if (e.key === 'Escape') list.classList.remove('open');
    });
    form.addEventListener('submit', e => {
      e.preventDefault();
      const h = hits[Math.max(active, 0)];
      if (h) location.href = base + h.u;
    });
    document.addEventListener('click', e => { if (!form.contains(e.target)) list.classList.remove('open'); });
  });

  // Postcards
  document.querySelectorAll('.pc').forEach(b => b.addEventListener('click', () => {
    b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') !== 'true');
  }));

  // Map controls
  const map = document.querySelector('svg.map.full');
  if (map) {
    document.querySelectorAll('[data-filter]').forEach(b => b.addEventListener('click', () => {
      const on = b.getAttribute('aria-pressed') !== 'true';
      b.setAttribute('aria-pressed', on);
      map.querySelectorAll('[data-c="' + b.dataset.filter + '"]').forEach(p => p.classList.toggle('off', !on));
    }));
    const tram = document.querySelector('[data-tram]');
    if (tram) tram.addEventListener('click', () => {
      const on = tram.getAttribute('aria-pressed') !== 'true';
      tram.setAttribute('aria-pressed', on);
      map.classList.toggle('notram', !on);
    });
    const lab = document.querySelector('[data-labels]');
    if (lab) lab.addEventListener('click', () => {
      const on = lab.getAttribute('aria-pressed') !== 'true';
      lab.setAttribute('aria-pressed', on);
      map.classList.toggle('labels', on);
    });
  }
}

/* places carousel */
document.querySelectorAll('[data-carousel]').forEach(function(c){
  var t=c.querySelector('.track'),prev=c.querySelector('.prev'),next=c.querySelector('.next'),
      cnt=c.querySelector('.count b'),bar=c.querySelector('.bar i'),slides=t.children,n=slides.length;
  function step(){var s=slides[0];if(!s)return 0;var g=parseFloat(getComputedStyle(t).columnGap)||0;return s.getBoundingClientRect().width+g}
  function per(){return Math.max(1,Math.round((t.clientWidth+ (parseFloat(getComputedStyle(t).columnGap)||0))/step()))}
  function update(){
    var st=step(); if(!st)return;
    var first=Math.round(t.scrollLeft/st), k=per(), last=Math.min(n,first+k);
    cnt.textContent=(k>1?(first+1)+'–'+last:(first+1));
    var max=t.scrollWidth-t.clientWidth;
    prev.disabled=t.scrollLeft<4; next.disabled=t.scrollLeft>max-4;
    bar.style.width=(100*Math.min(k,n)/n)+'%'; bar.style.left=(100*first/n)+'%';
  }
  prev.addEventListener('click',function(){t.scrollBy({left:-step()*per()})});
  next.addEventListener('click',function(){t.scrollBy({left:step()*per()})});
  t.addEventListener('keydown',function(e){
    if(e.key==='ArrowRight'){e.preventDefault();t.scrollBy({left:step()})}
    if(e.key==='ArrowLeft'){e.preventDefault();t.scrollBy({left:-step()})}
  });
  var raf;t.addEventListener('scroll',function(){cancelAnimationFrame(raf);raf=requestAnimationFrame(update)},{passive:true});
  window.addEventListener('resize',update);update();
});

/* calendar: one month at a time */
document.querySelectorAll('[data-calendar]').forEach(function(c){
  var tabs=[].slice.call(c.querySelectorAll('.mbtn')),panels=[].slice.call(c.querySelectorAll('.mpanel'));
  function show(i,focus){
    i=(i+12)%12;
    tabs.forEach(function(t,k){t.setAttribute('aria-selected',k===i?'true':'false');t.tabIndex=k===i?0:-1});
    panels.forEach(function(p,k){if(k===i)p.removeAttribute('data-hidden');else p.setAttribute('data-hidden','')});
    if(focus)tabs[i].focus();
  }
  function cur(){return tabs.findIndex(function(t){return t.getAttribute('aria-selected')==='true'})}
  tabs.forEach(function(t,k){
    t.addEventListener('click',function(){show(k)});
    t.addEventListener('keydown',function(e){
      if(e.key==='ArrowRight'){e.preventDefault();show(k+1,true)}
      if(e.key==='ArrowLeft'){e.preventDefault();show(k-1,true)}
    });
  });
  c.querySelectorAll('.dot').forEach(function(d){
    d.addEventListener('click',function(){show(+d.dataset.m)});
    d.addEventListener('keydown',function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();show(+d.dataset.m)}});
  });
  c.querySelectorAll('.mprev').forEach(function(b){b.addEventListener('click',function(){show(cur()-1)})});
  c.querySelectorAll('.mnext').forEach(function(b){b.addEventListener('click',function(){show(cur()+1)})});
  show(cur()<0?10:cur());
});

/* calling cards on Persons of interest */
document.querySelectorAll('.vc').forEach(function(b){b.addEventListener('click',function(){b.setAttribute('aria-pressed',b.getAttribute('aria-pressed')!=='true')})});

/* map: who holds what */
(function(){
  var sel=document.getElementById('powsel'), map=document.querySelector('svg.map.full');
  if(!sel||!map) return;
  var info=document.querySelector('.powinfo'), count={};
  [].forEach.call(sel.options,function(o){(o.dataset.strong||'').split(' ').forEach(function(s){if(s&&o.value!=='mausoleum')count[s]=(count[s]||0)+1})});
  function apply(){
    var o=sel.options[sel.selectedIndex], strong=(o.dataset.strong||'').split(' ').filter(Boolean);
    map.classList.toggle('powered',!!o.value);
    map.querySelectorAll('a.pin').forEach(function(p){
      var s=p.dataset.s, held=strong.indexOf(s)>=0;
      p.classList.toggle('held',held);
      p.classList.toggle('shared',held&&o.value!=='mausoleum'&&count[s]>1);
    });
    if(!o.value){info.innerHTML='';return}
    var shared=strong.filter(function(s){return o.value!=='mausoleum'&&count[s]>1}).length;
    info.innerHTML='<a href="'+o.dataset.url+'">'+o.dataset.name+'</a>: '+strong.length+' strongholds'+(shared?', '+shared+' shared with another power (dashed)':'')+'.'+
      '<span class="only-night"> <b>Lever</b> '+o.dataset.lever+' <b>Presses on</b> '+o.dataset.push+'</span>';
  }
  sel.addEventListener('change',function(){apply();try{history.replaceState(null,'',sel.value?('?power='+sel.value+'#power'):location.pathname)}catch(e){}});
  var q=new URLSearchParams(location.search).get('power'); if(q){sel.value=q}
  apply();
})();
/* vocabulary: search, filter and letter bar */
(function(){
  var list=document.getElementById('vlist'); if(!list) return;
  var q=document.getElementById('vq'), chips=[].slice.call(document.querySelectorAll('.vchip')), g='all';
  var entries=[].slice.call(list.querySelectorAll('.ve')), groups=[].slice.call(list.querySelectorAll('.vgroup'));
  var none=list.querySelector('.vnone');
  function shown(el){return el.offsetParent!==null}
  function apply(){
    var s=(q.value||'').trim().toLowerCase(), any=false;
    entries.forEach(function(e){e.hidden=!((g==='all'||e.dataset.g===g)&&(!s||e.dataset.s.indexOf(s)>-1))});
    groups.forEach(function(sec){
      sec.hidden=false;
      var vis=[].some.call(sec.querySelectorAll('.ve'),function(e){return !e.hidden&&shown(e)});
      sec.hidden=!vis; if(vis) any=true;
      var a=document.querySelector('.az a[href="#'+sec.id+'"]'); if(a) a.classList.toggle('dim',!vis);
    });
    none.hidden=any;
  }
  q.addEventListener('input',apply);
  chips.forEach(function(c){c.addEventListener('click',function(){
    g=c.dataset.g; chips.forEach(function(x){x.classList.toggle('on',x===c)}); apply();
  })});
  new MutationObserver(function(){
    if(g==='night'&&document.documentElement.dataset.time!=='night'){g='all';chips.forEach(function(x){x.classList.toggle('on',x.dataset.g==='all')})}
    apply();
  }).observe(document.documentElement,{attributes:true,attributeFilter:['data-time']});
  apply();
})();
