/* Ferryline v3: hero film, the changing still beside the three promises, the style picker preview and the before/after slider. No scroll-driven animation. */
(function(){
var $=function(s,r){return (r||document).querySelector(s)},$$=function(s,r){return [].slice.call((r||document).querySelectorAll(s))};
var reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- hero film: plays once, holds on the last frame ---------- */
(function(){
  var v=$('#film'),box=v&&v.parentNode,rp=$('#replay'),F=window.FILM||{};if(!v)return;
  var phone=matchMedia('(max-width:760px)').matches;
  var src=phone?F.s:F.w,first=phone?F.ps:F.pw,last=phone?F.ls:F.lw;
  box.style.backgroundImage='url("'+(reduce?last:first)+'")';
  if(reduce){v.hidden=true;return}
  v.poster=first;v.preload='auto';v.src=src;
  function play(){var p=v.play();if(p&&p.catch)p.catch(function(){v.poster=last;v.removeAttribute('src');v.load()})}
  v.addEventListener('ended',function(){if(rp)rp.hidden=false});
  rp&&rp.addEventListener('click',function(){rp.hidden=true;v.currentTime=0;play()});
  /* pause when off screen or the tab is hidden, resume where it was */
  var vis=true;
  if('IntersectionObserver' in window)new IntersectionObserver(function(e){vis=e[0].isIntersecting;if(!vis&&!v.paused)v.pause();else if(vis&&v.paused&&!v.ended&&v.currentTime>0)play()}).observe(box);
  document.addEventListener('visibilitychange',function(){if(document.hidden)v.pause();else if(vis&&!v.ended&&v.currentTime>0)play()});
  play();
})();

/* ---------- three promises: swap the still as each step reaches the middle ---------- */
(function(){
  var imgs=$$('.tour-fig img'),steps=$$('.tour-steps .step');if(!imgs.length||!('IntersectionObserver' in window))return;
  var io=new IntersectionObserver(function(es){es.forEach(function(e){if(!e.isIntersecting)return;var s=e.target.dataset.s;imgs.forEach(function(i){i.classList.toggle('on',i.dataset.s===s)})})},{rootMargin:'-45% 0px -45% 0px'});
  steps.forEach(function(s){io.observe(s)});
})();

/* ---------- pick a look: draws the made-up site with the visitor's own name ---------- */
(function(){
  var cv=$('#lookCv');if(!cv)return;var g=cv.getContext('2d');
  var SITES={new:{def:'Harbor Lights Bakery',lab:'Made-up bakery website'},auto:{def:'Northshore Auto Body',lab:'Made-up auto body website'},studio:{def:'Low End Studios',lab:'Made-up music studio website'},land:{def:'Greenline Landscaping',lab:'Made-up landscaping website'}};
  var NAME={new:{x:76.8,y:25.5,f:'400 23px "Young Serif",Georgia,serif',c:'#3A2318',bg:'#FBF3E8'},
    auto:{x:76.8,y:28.2,f:'700 25px "Barlow Condensed",Arial,sans-serif',c:'#ffffff',bg:'#101114',up:1,ls:1},
    studio:{x:76.8,y:27.3,f:'700 21px "Space Mono",monospace',c:'#1C1410',bg:'#F3EBDD',up:1,ls:1.7},
    land:{x:76.8,y:26.9,f:'400 23px "Young Serif",Georgia,serif',c:'#2F6B3F',bg:'#F2F6EE'}};
  var IMG={},key='new',biz='',inview=false,queued=false;
  function load(k){return IMG[k]?Promise.resolve(IMG[k]):new Promise(function(r){var i=new Image();i.decoding='async';i.onload=i.onerror=function(){IMG[k]=i;r(i)};i.src='img/'+k+'_d.webp?v=2'})}
  function slug(s){return s.toLowerCase().replace(/[^a-z0-9]+/g,'').slice(0,28)}
  function draw(){var s=SITES[key],im=IMG[key],label=biz||s.def,url=slug(label)+'.com';
    g.fillStyle='#EFEDE8';g.fillRect(0,0,1280,40);g.fillStyle='#DDD9D1';g.fillRect(0,39,1280,1);
    ['#FF5F57','#FEBC2E','#28C840'].forEach(function(col,i){g.fillStyle=col;g.beginPath();g.arc(22+i*19,20,6,0,7);g.fill()});
    g.fillStyle='#E2DED6';g.beginPath();g.roundRect?g.roundRect(390,7,500,26,8):g.rect(390,7,500,26);g.fill();
    g.font='600 14px Figtree,Arial,sans-serif';g.textBaseline='middle';var w=g.measureText(url).width+18,x=640-w/2;
    g.strokeStyle=g.fillStyle='#57534C';g.lineWidth=1.5;g.beginPath();g.arc(x+4.5,17,3,Math.PI,0);g.stroke();g.fillRect(x,17,9,7);
    g.fillStyle='#2B2A27';g.fillText(url,x+18,21);
    if(im&&im.naturalWidth)g.drawImage(im,0,0,1280,760,0,40,1280,760);else{g.fillStyle='#E8E4DC';g.fillRect(0,40,1280,760)}
    if(biz&&NAME[key]){var n=NAME[key];g.font=n.f;g.textBaseline='top';var t=n.up?biz.toUpperCase():biz,base=parseFloat(n.f.match(/(\d+)px/)[1]),fs=base;
      if('letterSpacing' in g)g.letterSpacing=(n.ls||0)+'px';
      while(g.measureText(t).width>470&&fs>12){fs-=1;g.font=n.f.replace(/\d+px/,fs+'px')}
      g.fillStyle=n.bg;g.fillRect(n.x-6,40+n.y-8,500,fs*1.7);g.fillStyle=n.c;g.fillText(t,n.x,40+n.y+(base-fs)/2);if('letterSpacing' in g)g.letterSpacing='0px'}
    cv.setAttribute('aria-label',s.lab+(biz?', showing the name '+biz:''));}
  function show(k){key=k;load(k).then(draw)}
  var picks=$$('.picks button'),cta=$('#tryCta'),tn=$('#tryName');
  picks.forEach(function(b){b.addEventListener('click',function(){picks.forEach(function(x){x.setAttribute('aria-pressed',x===b)});if(cta)cta.dataset.style=b.dataset.style;show(b.dataset.k)})});
  var tm=0;tn&&tn.addEventListener('input',function(){biz=tn.value.trim().slice(0,32);if(cta)cta.dataset.biz=biz;clearTimeout(tm);tm=setTimeout(draw,100)});
  draw();
  /* load the pictures only when the section comes near */
  function start(){show(key);(document.fonts&&document.fonts.ready||Promise.resolve()).then(draw);['auto','studio','land'].forEach(function(k){setTimeout(function(){load(k)},600)})}
  if('IntersectionObserver' in window){var io=new IntersectionObserver(function(e){if(e[0].isIntersecting){io.disconnect();start()}},{rootMargin:'600px 0px'});io.observe(cv)}else start();
})();

/* ---------- before / after slider ---------- */
(function(){
  var c=$('#cmp'),r=$('#cmpR');if(!c||!r)return;
  function set(){c.style.setProperty('--x',r.value+'%')}
  r.addEventListener('input',set);set();
  /* drag anywhere on the picture (touch included); vertical swipes still scroll the page */
  var down=false;function at(e){var b=c.getBoundingClientRect();r.value=Math.max(0,Math.min(100,Math.round((e.clientX-b.left)/b.width*100)));set()}
  c.addEventListener('pointerdown',function(e){down=true;at(e)});
  c.addEventListener('pointermove',function(e){if(down)at(e)});
  ['pointerup','pointercancel','pointerleave'].forEach(function(n){c.addEventListener(n,function(){down=false})});
})();
})();
