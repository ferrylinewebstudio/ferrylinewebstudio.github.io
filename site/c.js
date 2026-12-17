/* Ferryline 2026: the site picker on the first screen, the mouse trail, the "own look" preview and the before/after slider.
   Forms, reviews, the site check and the quote live in site.js. Nothing here runs on scroll. */
(function(){
'use strict';
var $=function(s,r){return (r||document).querySelector(s)},$$=function(s,r){return [].slice.call((r||document).querySelectorAll(s))};
/* this file's own folder: pictures and fonts sit next to it, wherever the page is */
var B=((document.currentScript&&document.currentScript.src)||'').replace(/[^\/]*$/,'');
var calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
var fine=matchMedia('(hover: hover) and (pointer: fine)').matches;

/* ---------- local time on Staten Island ---------- */
(function(){
  var el=$('[data-clock]'),f;if(!el)return;
  try{f=new Intl.DateTimeFormat('en-US',{timeZone:'America/New_York',hour:'2-digit',minute:'2-digit',hourCycle:'h23'})}catch(e){return}
  function tick(){el.textContent=f.format(new Date())}
  tick();setInterval(tick,20000);
})();

/* ---------- first screen: one site at a time. The list, the framed screen and the phone all change together. ---------- */
(function(){
  var hero=$('.hero'),pop=$('.pop');if(!hero||!pop)return;
  var big=$$('.frame .slides img'),sm=$$('.scr img'),rows=$$('.work button'),now=$('#now'),cnt=$('#cnt'),auto=$('#auto'),hand=$('.hand'),handImg=$('#handImg');
  var cur=0,want=0,hold=0,paused=false,seen=true;
  function pad(n){return (n<10?'0':'')+n}
  function ok(m){return m.complete&&m.naturalWidth>0}
  /* pictures after the first one are fetched only when they are about to be needed */
  function need(k,cb){var left=0;
    [big[k],sm[k]].forEach(function(m){
      if(!m.getAttribute('src')&&m.dataset.src)m.src=m.dataset.src;
      if(!ok(m)){left++;var d=function(){m.removeEventListener('load',d);m.removeEventListener('error',d);if(--left===0&&cb)cb()};m.addEventListener('load',d);m.addEventListener('error',d)}});
    if(!left&&cb)cb()}
  function swap(set,k){var p=set[cur],n=set[k];set.forEach(function(m){m.classList.remove('prev')});p.classList.remove('on');p.classList.add('prev');n.classList.add('on')}
  function show(k,quick){want=k;rows.forEach(function(r,i){r.setAttribute('aria-pressed',i===k?'true':'false')});
    need(k,function(){if(want!==k||k===cur)return;pop.classList.toggle('quick',!!quick);swap(big,k);swap(sm,k);cur=k;
      now.textContent=big[k].dataset.t;cnt.textContent=pad(k+1)+' / '+pad(big.length)})}
  function label(){if(!auto)return;auto.textContent=paused?'Play':'Pause';auto.setAttribute('aria-label',(paused?'Play':'Pause')+' the rotating sites')}
  rows.forEach(function(r,i){
    r.addEventListener('click',function(){paused=true;label();show(i,true)});
    r.addEventListener('pointerenter',function(e){if(e.pointerType==='mouse'){hold=Date.now()+7000;show(i,true)}});
    r.addEventListener('focus',function(){hold=Date.now()+7000;show(i,true)})});
  if(auto)auto.addEventListener('click',function(){paused=!paused;hold=0;label()});
  /* fetch the rest quietly once the page has finished loading */
  function rest(){var k=1;(function next(){if(k>=big.length)return;need(k++,function(){setTimeout(next,150)})})()}
  if(document.readyState==='complete')setTimeout(rest,600);else addEventListener('load',function(){setTimeout(rest,600)});
  if(!calm){
    if(auto){auto.hidden=false;label()}
    if('IntersectionObserver' in window)new IntersectionObserver(function(e){seen=e[0].isIntersecting},{threshold:.15}).observe(pop);
    setInterval(function(){if(!paused&&seen&&!document.hidden&&Date.now()>hold)show((cur+1)%big.length)},3400);
  }
  /* if the hand photo can't load, show the frame on its own instead of a broken picture */
  if(hand&&handImg){var gone=function(){hand.hidden=true;pop.classList.add('nohand')},here=function(){hand.classList.add('ready')};
    handImg.addEventListener('error',gone);handImg.addEventListener('load',here);
    if(handImg.complete){if(handImg.naturalWidth)here();else if(handImg.currentSrc)gone()}}

  if(calm||!fine)return;
  /* the hand leans a little toward the mouse */
  var raf=0,px=0;
  hero.addEventListener('pointermove',function(e){px=e.clientX/innerWidth*2-1;if(!raf)raf=requestAnimationFrame(function(){raf=0;if(hand)hand.style.setProperty('--mx',px.toFixed(3))})},{passive:true});
  /* sites trail the mouse across the color */
  var src=['taj','premium','new','auto','pro','studio','basic','land'],pool=[],n=0,lx=-999,ly=-999;
  function mk(){for(var j=0;j<src.length;j++){var t=new Image();t.className='tr';t.alt='';t.decoding='async';t.width=1280;t.height=800;t.src=B+'img/'+src[j]+'_d.webp?v=3';hero.appendChild(t);pool.push(t)}}
  hero.addEventListener('pointermove',function(e){if(e.pointerType!=='mouse')return;if(!pool.length){mk();return}
    var r=hero.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;
    if(Math.abs(x-lx)+Math.abs(y-ly)<130)return;lx=x;ly=y;var t=pool[n++%pool.length];if(!ok(t))return;
    t.style.setProperty('--x',x.toFixed(0)+'px');t.style.setProperty('--y',y.toFixed(0)+'px');t.style.setProperty('--r',(Math.random()*16-8).toFixed(1)+'deg');
    /* two identical keyframe sets: switching between them restarts the animation without forcing a reflow */
    t.dataset.a=t.dataset.a==='a'?'b':'a';t.style.animation='pop'+t.dataset.a+' 1.15s cubic-bezier(.23,1,.32,1) forwards'},{passive:true});
})();

/* ---------- every business gets its own look: draws the made-up site with the visitor's own name on it ---------- */
(function(){
  var cv=$('#lookCv');if(!cv)return;var g=cv.getContext('2d'),urlEl=$('#lookUrl');
  var SITES={new:{def:'Harbor Lights Bakery',lab:'Made-up bakery website'},auto:{def:'Northshore Auto Body',lab:'Made-up auto body website'},studio:{def:'Low End Studios',lab:'Made-up music studio website'},land:{def:'Greenline Landscaping',lab:'Made-up landscaping website'}};
  /* where each site's own name sits in its picture (1280 wide), and the type it is set in */
  var NAME={new:{x:76.8,y:25.5,f:'400 23px "Young Serif",Georgia,serif',c:'#3A2318',bg:'#FBF3E8'},
    auto:{x:76.8,y:28.2,f:'700 25px "Barlow Condensed","Arial Narrow",Arial,sans-serif',c:'#ffffff',bg:'#101114',up:1,ls:1},
    studio:{x:76.8,y:27.3,f:'700 21px "Space Mono",monospace',c:'#1C1410',bg:'#F3EBDD',up:1,ls:1.7},
    land:{x:76.8,y:26.9,f:'400 23px "Young Serif",Georgia,serif',c:'#2F6B3F',bg:'#F2F6EE'}};
  var FONTS=[['Young Serif','400','fonts/youngserif.woff2'],['Barlow Condensed','700','fonts/barlowcondensed700.woff2'],['Space Mono','700','fonts/spacemono700.woff2']];
  var IMG={},key='new',biz='',asked=false;
  function load(k){return IMG[k]?Promise.resolve(IMG[k]):new Promise(function(r){var i=new Image();i.decoding='async';i.onload=i.onerror=function(){IMG[k]=i;r(i)};i.src=B+'img/'+k+'_d.webp?v=3'})}
  function fonts(){if(asked||!window.FontFace||!document.fonts)return;asked=true;
    FONTS.forEach(function(f){try{new FontFace(f[0],'url('+B+f[2]+') format("woff2")',{weight:f[1]}).load().then(function(x){document.fonts.add(x);draw()},function(){})}catch(e){}})}
  function slug(s){return s.toLowerCase().replace(/[^a-z0-9]+/g,'').slice(0,28)}
  function draw(){var s=SITES[key],im=IMG[key],label=biz||s.def;
    if(im&&im.naturalWidth)g.drawImage(im,0,0,1280,800);else{g.fillStyle='#2B140B';g.fillRect(0,0,1280,800)}
    if(biz&&NAME[key]&&im&&im.naturalWidth){var n=NAME[key];g.font=n.f;g.textBaseline='top';var t=n.up?biz.toUpperCase():biz,base=parseFloat(n.f.match(/(\d+)px/)[1]),fs=base;
      if('letterSpacing' in g)g.letterSpacing=(n.ls||0)+'px';
      while(g.measureText(t).width>470&&fs>12){fs-=1;g.font=n.f.replace(/\d+px/,fs+'px')}
      g.fillStyle=n.bg;g.fillRect(n.x-6,n.y-8,500,fs*1.7);g.fillStyle=n.c;g.fillText(t,n.x,n.y+(base-fs)/2);if('letterSpacing' in g)g.letterSpacing='0px'}
    if(urlEl)urlEl.textContent=(slug(label)||slug(s.def))+'.com';
    cv.setAttribute('aria-label',s.lab+(biz?', showing the name '+biz:''))}
  function show(k){key=k;load(k).then(function(){if(key===k)draw()})}
  var picks=$$('.picks button'),cta=$('#tryCta'),tn=$('#tryName');
  picks.forEach(function(b){b.addEventListener('click',function(){picks.forEach(function(x){x.setAttribute('aria-pressed',x===b?'true':'false')});if(cta)cta.dataset.style=b.dataset.style;show(b.dataset.k)})});
  var tm=0;if(tn)tn.addEventListener('input',function(){biz=tn.value.trim().slice(0,32);if(cta)cta.dataset.biz=biz;clearTimeout(tm);tm=setTimeout(draw,100)});
  draw();
  /* the pictures and the three display faces load only when this part of the page comes near */
  function start(){show(key);fonts();['auto','studio','land'].forEach(function(k,i){setTimeout(function(){load(k)},600+i*200)})}
  if('IntersectionObserver' in window){var io=new IntersectionObserver(function(e){if(e[0].isIntersecting){io.disconnect();start()}},{rootMargin:'700px 0px'});io.observe(cv)}else start();
})();

/* ---------- before / after slider ---------- */
(function(){
  var c=$('#cmp'),r=$('#cmpR');if(!c||!r)return;
  function set(){c.style.setProperty('--x',r.value+'%');r.setAttribute('aria-valuetext','Old site '+r.value+'%, new site '+(100-r.value)+'%')}
  r.addEventListener('input',set);set();
  /* drag anywhere on the picture (touch included); vertical swipes still scroll the page */
  var down=false;
  function at(e){var b=c.getBoundingClientRect();r.value=Math.max(0,Math.min(100,Math.round((e.clientX-b.left)/b.width*100)));set()}
  c.addEventListener('pointerdown',function(e){down=true;at(e)});
  c.addEventListener('pointermove',function(e){if(down)at(e)});
  ['pointerup','pointercancel','pointerleave'].forEach(function(n){c.addEventListener(n,function(){down=false})});
})();
})();
