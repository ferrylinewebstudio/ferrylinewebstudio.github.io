/* Cafe Gianna concept preview — shared script */
(function(){
  // hours: Google lists 6:30 AM–8 PM daily; their own Instagram says Sundays close at 6 PM
  var HOURS=[[6.5,18],[6.5,20],[6.5,20],[6.5,20],[6.5,20],[6.5,20],[6.5,20]]; // Sun..Sat
  function nyNow(){
    var p=new Intl.DateTimeFormat('en-US',{timeZone:'America/New_York',weekday:'short',hour:'numeric',minute:'numeric',hour12:false}).formatToParts(new Date());
    var o={};p.forEach(function(x){o[x.type]=x.value});
    var d=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].indexOf(o.weekday);
    return {day:d,h:(+o.hour%24)+(+o.minute)/60};
  }
  function fmt(h){var hh=Math.floor(h),m=Math.round((h-hh)*60),ap=hh>=12?'PM':'AM';hh=hh%12||12;return hh+(m?':'+(m<10?'0':'')+m:'')+' '+ap}
  var n=nyNow();
  document.querySelectorAll('[data-status]').forEach(function(el){
    var t=HOURS[n.day],open=n.h>=t[0]&&n.h<t[1],txt;
    if(open) txt='Open now · until '+fmt(t[1]);
    else if(n.h<t[0]) txt='Closed · opens '+fmt(t[0])+' today';
    else {var nx=HOURS[(n.day+1)%7];txt='Closed · opens '+fmt(nx[0])+' tomorrow'}
    el.classList.toggle('closed',!open);
    el.querySelector('span').textContent=txt;
  });
  document.querySelectorAll('.hours tr[data-day]').forEach(function(tr){if(+tr.dataset.day===n.day)tr.classList.add('today')});

  // menu button
  var nav=document.querySelector('.nav'),mb=document.querySelector('.menu-btn'),nc=document.querySelector('.nav-close');
  function setNav(o){nav.classList.toggle('open',o);mb.setAttribute('aria-expanded',o);document.body.style.overflow=o?'hidden':'';if(o)nav.querySelector('a').focus();else mb.focus()}
  if(mb){mb.addEventListener('click',function(){setNav(true)});nc.addEventListener('click',function(){setNav(false)});
    document.addEventListener('keydown',function(e){if(e.key==='Escape'&&nav.classList.contains('open'))setNav(false)})}

  // demo-only actions
  var toast=document.querySelector('.toast'),tt;
  function say(msg){toast.textContent=msg;toast.classList.add('on');clearTimeout(tt);tt=setTimeout(function(){toast.classList.remove('on')},3600)}
  window.cgSay=say;
  document.querySelectorAll('[data-demo]').forEach(function(b){b.addEventListener('click',function(e){e.preventDefault();say(b.dataset.demo)})});

  // gallery lightbox
  var lb=document.querySelector('.lb');
  if(lb){
    var btns=[].slice.call(document.querySelectorAll('.gal button')),img=lb.querySelector('img'),cur=0,last;
    function show(i){cur=(i+btns.length)%btns.length;var s=btns[cur].querySelector('img');img.src=s.src;img.alt=s.alt}
    btns.forEach(function(b,i){b.addEventListener('click',function(){last=b;show(i);lb.classList.add('on');lb.querySelector('.lb-x').focus()})});
    function close(){lb.classList.remove('on');if(last)last.focus()}
    lb.querySelector('.lb-x').addEventListener('click',close);
    lb.querySelector('.lb-p').addEventListener('click',function(){show(cur-1)});
    lb.querySelector('.lb-n').addEventListener('click',function(){show(cur+1)});
    lb.addEventListener('click',function(e){if(e.target===lb)close()});
    document.addEventListener('keydown',function(e){if(!lb.classList.contains('on'))return;if(e.key==='Escape')close();if(e.key==='ArrowLeft')show(cur-1);if(e.key==='ArrowRight')show(cur+1)});
  }

  // drink builder (their counter board: size, hot or iced, milk)
  var bf=document.getElementById('builder');
  if(bf){
    var out={drink:bf.querySelector('.drink'),spec:bf.querySelector('.spec'),price:bf.querySelector('.price b')};
    function upd(){
      var d=bf.querySelector('[name=drink]:checked'),s=bf.querySelector('[name=size]:checked'),m=bf.querySelector('[name=milk]:checked');
      var icedOnly=/Iced coffee|Shaken espresso/.test(d.value),hot=bf.querySelector('[name=temp][value=Hot]');hot.disabled=icedOnly;if(icedOnly)bf.querySelector('[name=temp][value=Iced]').checked=true;var t=bf.querySelector('[name=temp]:checked');
      out.drink.textContent=(t.value==='Iced'&&!/Iced/.test(d.value)?'Iced ':'')+d.value;
      out.spec.textContent=s.value+' · '+t.value+' · '+m.value+' milk';out.drink.textContent=(t.value==='Iced'&&!icedOnly?'Iced ':'')+d.value;
      out.price.textContent=d.dataset.price;
    }
    bf.addEventListener('change',upd);upd();
  }

  // demo contact form
  var cf=document.getElementById('msg');
  if(cf){
    function check(el){var bad=!el.value.trim()||(el.type==='email'&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(el.value));el.setAttribute('aria-invalid',bad);document.getElementById(el.id+'-e').textContent=bad?el.dataset.msg:'';return !bad}
    cf.querySelectorAll('[required]').forEach(function(el){el.addEventListener('input',function(){if(el.getAttribute('aria-invalid')==='true')check(el)})});
    cf.addEventListener('submit',function(e){e.preventDefault();var ok=true,first;cf.querySelectorAll('[required]').forEach(function(el){if(!check(el)){ok=false;first=first||el}});
      if(!ok){first.focus();return}
      cf.hidden=true;document.querySelector('.sent').classList.add('on');});
  }
})();
