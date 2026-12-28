/* Ferryline: nav shadow, load time, preview request form, reviews, free site check, instant quote. Same endpoints as the previous site. */

(function(){
var reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
var fine=matchMedia('(hover: hover) and (pointer: fine)').matches;
var hdr=document.getElementById('hdr');
function onScroll(){hdr.classList.toggle('solid',scrollY>30)}
addEventListener('scroll',onScroll,{passive:true});onScroll();

/* ---------- real load time ---------- */
addEventListener('load',function(){setTimeout(function(){try{var n=performance.getEntriesByType('navigation')[0];var ms=n?n.loadEventEnd-n.startTime:0;if(ms>0)document.getElementById('speed').innerHTML='This page loaded in <b>'+(ms/1000).toFixed(2)+'s</b> on your connection.'}catch(e){}},0)});


/* ---------- preview request form ---------- */
(function(){var EP='https://script.google.com/macros/s/AKfycbwFqOOlAMbE0lwvaMs8CIgzEzZBNJsDaGHwHkopFp-qmKh-HQ9jZ1SmN20xGrIrUw2l/exec';
  var f=document.getElementById('leadForm'),go=document.getElementById('lf-go'),err=document.getElementById('lf-err'),done=document.getElementById('lf-done');
  var styleMap={'BAKERY':'Bakery: warm and friendly','AUTO BODY':'Auto Body: bold and direct','MUSIC STUDIO':'Music Studio: cream and red','LANDSCAPING':'Landscaping: fresh and natural'};
  var cta=document.getElementById('tryCta');
  if(cta)cta.addEventListener('click',function(){var b=cta.dataset.biz||'';if(b&&!f.business.value)f.business.value=b;var st=styleMap[cta.dataset.style];if(st)f.style.value=st;
    setTimeout(function(){(b?f.name:f.business).focus({preventScroll:true})},700)});
  function setErr(id,msg){var el=document.getElementById(id);el.setAttribute('aria-invalid',msg?'true':'false');var m=document.getElementById(id+'-m');if(m)m.textContent=msg||''}
  function check(){var ok=true,first=null;
    [['lf-name',f.name.value.trim().length>=2,'Add your name.'],['lf-biz',f.business.value.trim().length>=2,'Add your business name.'],
     ['lf-email',/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(f.email.value.trim()),'Add an email we can send your preview to.']].forEach(function(c){setErr(c[0],c[1]?'':c[2]);if(!c[1]){ok=false;first=first||c[0]}});
    if(first)document.getElementById(first).focus();return ok}
  ['lf-name','lf-biz','lf-email'].forEach(function(id){document.getElementById(id).addEventListener('input',function(){if(this.getAttribute('aria-invalid')==='true')setErr(id,'')})});
  function mailto(d){return 'mailto:ferrylinewebstudio@gmail.com?subject='+encodeURIComponent('Free website preview request for '+d.business)+'&body='+encodeURIComponent('Name: '+d.name+'\nBusiness: '+d.business+'\nEmail: '+d.email+'\nPhone: '+d.phone+'\nCurrent website: '+d.site+'\nCity and state: '+d.city+'\nLook I liked: '+d.style+'\n\n'+d.notes)}
  f.addEventListener('submit',function(e){e.preventDefault();err.hidden=true;if(!check())return;
    var src='';try{src=sessionStorage.getItem('fl_src')||''}catch(x){}
    var d={type:'lead',name:f.name.value.trim(),business:f.business.value.trim(),email:f.email.value.trim(),phone:f.phone.value.trim(),site:f.site.value.trim(),city:f.city.value.trim(),style:f.style.value,notes:f.notes.value.trim(),source:src,website_url:f.website_url.value};
    go.disabled=true;go.textContent='Sending...';
    var ctl=new AbortController(),tm=setTimeout(function(){ctl.abort()},15000);
    fetch(EP,{method:'POST',body:JSON.stringify(d),signal:ctl.signal}).then(function(r){return r.json()}).then(function(r){clearTimeout(tm);
      if(!r.ok)throw new Error(r.error||'failed');
      f.hidden=true;document.getElementById('lf-done-p').textContent="We'll email your preview link to "+d.email+". Keep an eye on your spam folder too, just in case.";done.hidden=false;done.focus()
    }).catch(function(){clearTimeout(tm);go.disabled=false;go.textContent='Request my free preview';
      err.innerHTML='That didn\'t go through. Your details are still here, so you can try again, or <a id="lf-mail">send them by email instead</a>.';err.querySelector('a').href=mailto(d);err.hidden=false})
  })})();

/* ---------- reviews ---------- */
var ENDPOINT='https://script.google.com/macros/s/AKfycbwFqOOlAMbE0lwvaMs8CIgzEzZBNJsDaGHwHkopFp-qmKh-HQ9jZ1SmN20xGrIrUw2l/exec';/* Google Apps Script web app URL; when empty, reviews are sent by email */
var sel=document.getElementById('siteSel'),list=document.getElementById('rvList'),form=document.getElementById('rf');
var DATA={projects:[],reviews:[]};
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function bare(u){return String(u).replace(/^https?:\/\//,'').replace(/\/$/,'')}
function addOpt(v,t,id){var o=document.createElement('option');o.value=v;o.textContent=t;if(id)o.dataset.id=id;sel.appendChild(o)}
var STAR='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.8l2.83 5.74 6.33.92-4.58 4.47 1.08 6.31L12 17.26l-5.66 2.98 1.08-6.31L2.84 9.46l6.33-.92z"/></svg>';
function stars(n){return '<span class="st" role="img" aria-label="'+n+' out of 5 stars">'+STAR.repeat(n)+'<span class="off">'+STAR.repeat(5-n)+'</span></span>'}
function fmtDate(d){var t=Date.parse(d);return isNaN(t)?'':new Date(t).toLocaleDateString('en-US',{month:'long',year:'numeric',timeZone:'UTC'})}
function render(){
  var byId={};(DATA.projects||[]).forEach(function(p){byId[p.id]=p});
  var rv=(DATA.reviews||[]).filter(function(x){return x&&x.text&&x.name}).sort(function(a,b){return (Date.parse(b.date)||0)-(Date.parse(a.date)||0)});
  if(!rv.length)return;
  var sum=0;rv.forEach(function(x){sum+=Math.max(1,Math.min(5,Math.round(x.rating)||5))});
  var avg=sum/rv.length;
  list.innerHTML='<div class="rv-sum"><b>'+avg.toFixed(1)+'</b>'+stars(Math.round(avg))+'<span>'+rv.length+' review'+(rv.length>1?'s':'')+' from clients</span></div>'+rv.map(function(x){
    var p=byId[x.project]||null,n=Math.max(1,Math.min(5,Math.round(x.rating)||5)),siteUrl=p&&p.url?p.url:(x.site&&/\./.test(x.site)?'https://'+bare(String(x.site).replace(/^.*\(|\)$/g,'')):'');
    return '<article class="rv">'+stars(n)+'<q>'+esc(x.text)+'</q><div class="who">'+esc(x.name)+'<small>'+esc(x.business)+(x.date?' &middot; '+esc(fmtDate(x.date)):'')+'</small></div>'+
      '<div class="rv-tags">'+(siteUrl?'<a class="site" href="'+esc(siteUrl)+'" target="_blank" rel="noopener nofollow">Review of '+esc(bare(siteUrl))+'</a>':'')+(x.verified?'<span class="ver">Confirmed client</span>':'')+(x.connection?'<span class="disc">'+esc(x.connection)+'</span>':'')+'</div></article>'}).join('');
}
function fillSites(){(DATA.projects||[]).forEach(function(p){addOpt(p.name+' ('+bare(p.url)+')',p.name+', '+bare(p.url),p.id)});addOpt('other','Another website we built')}
fetch('/reviews.json',{cache:'no-cache'}).then(function(r){if(!r.ok)throw 0;return r.json()}).catch(function(){return{projects:[{id:'isthxtaj',name:'isthxtaj?',url:'https://isthxtaj.com'}],reviews:[]}})
  .then(function(d){DATA.projects=d.projects||[];DATA.reviews=d.reviews||[];fillSites();render();
    if(ENDPOINT){fetch(ENDPOINT).then(function(r){return r.json()}).then(function(x){DATA.reviews=DATA.reviews.concat(x.reviews||[]);render()}).catch(function(){})}});
if(ENDPOINT){document.getElementById('rvNote').textContent='Reviews go live right away. We only remove spam or fake reviews, never honest ones, good or bad.';
  document.querySelector('#rf .fine').textContent='For businesses we\'ve built a website for. Your review shows up here as soon as you send it.'}
var otherWrap=document.getElementById('otherWrap'),other=document.getElementById('f-other');
sel.addEventListener('change',function(){otherWrap.hidden=sel.value!=='other';if(!otherWrap.hidden)other.focus();save()});
var words={1:'Bad',2:'Poor',3:'Okay',4:'Good',5:'Excellent'},rateWord=document.getElementById('rateWord');
form.querySelectorAll('input[name=rating]').forEach(function(r){r.addEventListener('change',function(){rateWord.textContent=words[r.value];save()})});
var ta=document.getElementById('f-review'),cnt=document.getElementById('f-count');
function count(){cnt.textContent=ta.value.length+' / 1200'}
ta.addEventListener('input',function(){count();save()});
['f-name','f-biz','f-other'].forEach(function(id){document.getElementById(id).addEventListener('input',save)});

var KEY='ferryline-review-draft';
function save(){try{var fd=new FormData(form),o={};fd.forEach(function(v,k){o[k]=v});localStorage.setItem(KEY,JSON.stringify(o))}catch(e){}}
try{var dr=JSON.parse(localStorage.getItem(KEY)||'null');if(dr){['name','business','other','review'].forEach(function(k){if(dr[k])form.elements[k].value=dr[k]});
  if(dr.rating){var r=document.getElementById('r'+dr.rating);if(r){r.checked=true;rateWord.textContent=words[dr.rating]}}
  if(dr.site){var keep=setInterval(function(){for(var i=0;i<sel.options.length;i++)if(sel.options[i].value===dr.site){sel.value=dr.site;otherWrap.hidden=dr.site!=='other';clearInterval(keep);return}},200);setTimeout(function(){clearInterval(keep)},4000)}
  count()}}catch(e){}

function setErr(id,msg,field){var e=document.getElementById(id);e.textContent=msg||'';if(field){field.setAttribute('aria-invalid',msg?'true':'false')}}
var lastBody='',lastSubject='';
/* a message goes away as soon as the visitor fixes that field, not only on the next send */
[['f-name','e-name'],['f-biz','e-biz'],['f-other','e-other'],['f-review','e-review']].forEach(function(p){var el=document.getElementById(p[0]);el.addEventListener('input',function(){if(el.getAttribute('aria-invalid')==='true')setErr(p[1],'',el)})});
sel.addEventListener('change',function(){if(sel.value)setErr('e-site','',sel)});
form.querySelectorAll('input[name=rating]').forEach(function(r){r.addEventListener('change',function(){setErr('e-rate','',document.getElementById('r5'))})});
form.elements.ok.addEventListener('change',function(){if(form.elements.ok.checked)setErr('e-ok','',form.elements.ok)});
form.addEventListener('submit',function(e){
  e.preventDefault();var fd=new FormData(form),first=null;
  function need(cond,id,msg,field){setErr(id,cond?'':msg,field);if(!cond&&!first)first=field}
  var name=(fd.get('name')||'').trim(),biz=(fd.get('business')||'').trim(),site=fd.get('site'),oth=(fd.get('other')||'').trim(),rating=fd.get('rating'),text=(fd.get('review')||'').trim();
  need(name.length>=2,'e-name','Enter your name.',form.elements.name);
  need(biz.length>=2,'e-biz','Enter your business name.',form.elements.business);
  need(!!site,'e-site','Choose the website we built for you.',sel);
  need(site!=='other'||oth.length>=4,'e-other','Enter your website address.',other);
  need(!!rating,'e-rate','Pick a star rating.',document.getElementById('r5'));
  need(text.length>=20,'e-review','Write at least 20 characters so other businesses know what it was like.',ta);
  need(!!fd.get('ok'),'e-ok','Check the box so we can post your review.',form.elements.ok);
  if(first){first.focus();return}
  var siteText=site==='other'?oth:site;
  if(fd.get('website_url'))return;
  if(ENDPOINT&&!form.dataset.mail){
    var btn=form.querySelector('button[type=submit]');btn.disabled=true;btn.textContent='Posting...';
    var opt=sel.options[sel.selectedIndex],payload={name:name,business:biz,site:siteText,project:(opt&&opt.dataset.id)||'',rating:Number(rating),text:text,related:!!fd.get('related'),consent:true,website_url:''};
    fetch(ENDPOINT,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify(payload)}).then(function(r){return r.json()}).then(function(res){
      if(!res||!res.ok)throw new Error(res&&res.error||'failed');
      if(!res.duplicate){DATA.reviews.push({name:name,business:biz,site:siteText,project:payload.project,rating:payload.rating,text:text,date:new Date().toISOString().slice(0,10),connection:payload.related?'Relative, friend or employee of Ferryline':''});render()}
      form.reset();otherWrap.hidden=true;rateWord.textContent='';count();try{localStorage.removeItem(KEY)}catch(e){}
      btn.disabled=false;btn.textContent='Send my review';var dn=document.getElementById('done');dn.hidden=false;dn.focus();
    }).catch(function(){btn.disabled=false;btn.textContent='Send my review by email';form.dataset.mail='1';
      setErr('e-ok','We couldn\'t post it just now. Press the button again to send it by email instead.')});
    return;
  }
  lastSubject='Ferryline review from '+biz;
  lastBody='Name: '+name+'\nBusiness: '+biz+'\nWebsite: '+siteText+'\nRating: '+rating+' / 5'+(fd.get('related')?'\nConnection: I am a relative, friend or employee of someone at Ferryline.':'')+'\n\nReview:\n'+text+'\n\nI agree that Ferryline Web Studio can post this review, my name and business on its website.';
  document.getElementById('gmailLink').href='https://mail.google.com/mail/?view=cm&fs=1&to=ferrylinewebstudio@gmail.com&su='+encodeURIComponent(lastSubject)+'&body='+encodeURIComponent(lastBody);
  var sent=document.getElementById('sent');sent.hidden=false;sent.focus();
  location.href='mailto:ferrylinewebstudio@gmail.com?subject='+encodeURIComponent(lastSubject)+'&body='+encodeURIComponent(lastBody);
});
document.getElementById('copyBtn').addEventListener('click',function(){var b=this,txt='To: ferrylinewebstudio@gmail.com\nSubject: '+lastSubject+'\n\n'+lastBody;
  function done(){b.textContent='Copied'}
  if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(txt).then(done,fallback)}else fallback();
  function fallback(){var t=document.createElement('textarea');t.value=txt;t.setAttribute('readonly','');t.style.position='fixed';t.style.opacity='0';document.body.appendChild(t);t.select();try{document.execCommand('copy');done()}catch(e){b.textContent='Select and copy manually'}document.body.removeChild(t)}
});
})();


/* ---------- free website check (Google PageSpeed Insights) ---------- */
(function(){
  var KEY='AIzaSyCcCqrJA_T962j4qNq6xTRYACu9C9HeA2g';/* browser key: works only on ferrylinewebstudio.com and only for PageSpeed Insights *//* free Google PageSpeed API key goes here; the section stays hidden until it is set */
  var f=document.getElementById('chkForm');if(!f)return;
  if(!KEY){var sec=document.getElementById('check');if(sec)sec.hidden=true;var nl=document.querySelector('.nav a[href="#check"]');if(nl)nl.parentNode.remove();return}
  document.getElementById('check').hidden=false;var inp=document.getElementById('chkUrl'),go=document.getElementById('chkGo'),card=document.getElementById('chkCard');
  var PLAIN={'render-blocking-resources':'Files that stop the page from showing right away','unused-javascript':'Extra code that slows the page down','unused-css-rules':'Unused styling code that adds weight','uses-optimized-images':'Photos that are heavier than they need to be','modern-image-formats':'Photos in old, heavy formats','uses-responsive-images':'Photos sized for big screens, even on phones','offscreen-images':'Photos loading before anyone scrolls to them','unminified-javascript':'Code that isn\'t compressed','unminified-css':'Styling that isn\'t compressed','server-response-time':'The server is slow to respond','redirects':'Extra redirects before the page loads','uses-text-compression':'Text files sent without compression','uses-long-cache-ttl':'Files that browsers have to download again every visit','total-byte-weight':'The page is very heavy to download','dom-size':'The page is built with too many parts','font-display':'Text stays invisible while fonts load','viewport':'Not set up for phone screens','document-title':'Missing a page title for Google','meta-description':'Missing a description for Google results','is-crawlable':'Google is blocked from reading the page','image-alt':'Images without descriptions for screen readers','color-contrast':'Text that\'s hard to read against its background','tap-targets':'Buttons and links too small to tap','link-name':'Links without readable names','button-name':'Buttons without readable names','is-on-https':'Not fully secure (HTTPS)','errors-in-console':'Errors happening on the page','largest-contentful-paint-element':'The main content shows up late','layout-shift-elements':'Things jump around while the page loads','third-party-summary':'Outside scripts slowing the page down','bootup-time':'Too much code to run on a phone','mainthread-work-breakdown':'The phone has too much work to do','target-size':'Buttons and links too small or too close together to tap','link-in-text-block':'Links only stand out by their color','cache-insight':'Files that browsers have to download again every visit','forced-reflow-insight':'Code that makes the phone redraw the page over and over','render-blocking-insight':'Files that stop the page from showing right away','image-delivery-insight':'Photos that are heavier than they need to be','lcp-discovery-insight':'The main image is found too late','document-latency-insight':'The server is slow to send the page','font-display-insight':'Text stays invisible while fonts load','third-parties-insight':'Outside scripts slowing the page down','dom-size-insight':'The page is built with too many parts','legacy-javascript-insight':'Old code that modern phones don\'t need','network-dependency-tree-insight':'Files loading one after another instead of together','duplicated-javascript-insight':'The same code loaded twice','viewport-insight':'Not set up for phone screens','cls-culprits-insight':'Things jump around while the page loads','label-content-name-mismatch':'Button labels that don\'t match what screen readers hear','heading-order':'Headings out of order for screen readers'};
  function esc(t){return String(t).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
  function norm(v){v=v.trim().replace(/\s+/g,'').replace(/[.,;:]+$/,'');if(!v)return'';if(!/^https?:\/\//i.test(v))v='https://'+v;try{var u=new URL(v);if(!/\./.test(u.hostname))return'';return u.href}catch(e){return''}}
  function gauge(score,label){var v=Math.round(score*100),c=v>=90?'#2FBF71':v>=50?'#F0A21E':'#FF6A4D',r=36,L=2*Math.PI*r;
    return '<div class="gauge"><svg viewBox="0 0 92 92" role="img" aria-label="'+esc(label)+': '+v+' out of 100"><circle cx="46" cy="46" r="'+r+'" fill="none" stroke="#3A1A0C" stroke-width="8"/><circle cx="46" cy="46" r="'+r+'" fill="none" stroke="'+c+'" stroke-width="8" stroke-linecap="round" stroke-dasharray="'+(L*score).toFixed(1)+' '+L.toFixed(1)+'" transform="rotate(-90 46 46)"/><text x="46" y="53" text-anchor="middle" font-size="22" font-weight="700" fill="#FFE7DA" font-family="Inter Tight,Arial,sans-serif">'+v+'</text></svg><b>'+esc(label)+'</b></div>'}
  var steps=['Loading your site like a phone would','Measuring how fast it shows up','Checking accessibility and Google basics','Putting your results together'],timer=0;
  function loading(host){var i=0;card.innerHTML='<div class="chk-load"><div class="chk-site">Checking '+esc(host)+'</div><div class="chk-bar"><i id="chkBar"></i></div><div class="chk-step" id="chkStep">'+steps[0]+'</div></div>';
    var bar=document.getElementById('chkBar'),st=document.getElementById('chkStep'),p=4;clearInterval(timer);
    timer=setInterval(function(){p=Math.min(92,p+(92-p)*.07);bar.style.width=p+'%';var k=Math.min(steps.length-1,Math.floor(p/24));st.textContent=steps[k]},700)}
  function fail(msg){clearInterval(timer);card.innerHTML='<div class="chk-empty"><div><b>We couldn\'t finish that check.</b><span class="chk-err">'+esc(msg)+'</span></div></div>';go.disabled=false;go.textContent='Check my site'}
  function pending(label){return '<div class="gauge"><svg viewBox="0 0 92 92" role="img" aria-label="'+esc(label)+': still checking"><circle cx="46" cy="46" r="36" fill="none" stroke="#3A1A0C" stroke-width="8"/><circle class="spin" cx="46" cy="46" r="36" fill="none" stroke="#FF5A1F" stroke-width="8" stroke-linecap="round" stroke-dasharray="40 200"/><text x="46" y="53" text-anchor="middle" font-size="16" fill="#D2AB99" font-family="Inter Tight,Arial,sans-serif">...</text></svg><b>'+esc(label)+'</b></div>'}
  function na(label){return '<div class="gauge"><svg viewBox="0 0 92 92" role="img" aria-label="'+esc(label)+': not available"><circle cx="46" cy="46" r="36" fill="none" stroke="#3A1A0C" stroke-width="8"/><text x="46" y="53" text-anchor="middle" font-size="18" fill="#D2AB99" font-family="Inter Tight,Arial,sans-serif">n/a</text></svg><b>'+esc(label)+'</b></div>'}
  /* one Google run; retried once if Google hiccups */
  function run(url,cats,tries){var api='https://www.googleapis.com/pagespeedonline/v5/runPagespeed?key='+KEY+'&strategy=mobile&'+cats.map(function(c){return'category='+c}).join('&')+'&url='+encodeURIComponent(url);
    var ctl=window.AbortController?new AbortController():null,to=setTimeout(function(){if(ctl)ctl.abort()},150000);
    return fetch(api,ctl?{signal:ctl.signal}:{}).then(function(r){return r.json().then(function(j){clearTimeout(to);
      if(r.ok&&j.lighthouseResult)return j.lighthouseResult;var m=(j.error&&j.error.message)||'';
      if((r.status>=500||r.status===429)&&tries>0)return new Promise(function(ok){setTimeout(ok,2500)}).then(function(){return run(url,cats,tries-1)});
      throw{msg:r.status===429?'Google\'s checker is busy right now. Please try again in a minute.':/FAILED_DOCUMENT_REQUEST|ERRORED_DOCUMENT_REQUEST|DNS|unreachable|NO_FCP|NOT_HTML/i.test(m)?'Google couldn\'t load that site. Check the address and try again.':'Google couldn\'t finish testing that site. Please try again.'}})},
    function(err){clearTimeout(to);if(err&&err.name==='AbortError')throw{msg:'That site took too long to load for Google to test it.'};if(tries>0)return run(url,cats,tries-1);throw{msg:'We couldn\'t reach Google\'s checker. Check your connection and try again.'}})}
  var job=0,msg=document.getElementById('chkMsg');
  /* on a phone the result card sits below the form, so bring it into view whenever it changes */
  function show(){if(innerWidth>860)return;setTimeout(function(){var r=card.getBoundingClientRect();if(r.top<70||r.top>innerHeight*.5)scrollTo(0,r.top+scrollY-92)},140)}
  f.addEventListener('submit',function(e){e.preventDefault();var url=norm(inp.value);
    if(!url){inp.setAttribute('aria-invalid','true');inp.focus();if(msg){msg.textContent='That doesn\'t look like a website address. Try something like yourbusiness.com.';msg.hidden=false}return}
    inp.removeAttribute('aria-invalid');if(msg)msg.hidden=true;inp.value=url.replace(/^https?:\/\//,'').replace(/\/$/,'');if(innerWidth<=860)inp.blur();var host=new URL(url).hostname,me=++job,P=null,Q=null,pErr=null,qErr=null,t0=Date.now();
    go.disabled=true;go.textContent='Checking...';loading(host);show();
    var slow=setTimeout(function(){var st=document.getElementById('chkStep');if(st&&!P&&!Q)st.textContent='Still working. Slow sites can take up to 2 minutes.'},30000);
    function fixesFrom(){var fixes=[];
      if(P){var A=P.audits;(P.categories.performance.auditRefs||[]).forEach(function(r){var a=A[r.id];if(!a||a.score===null||a.score>=.9||r.group==='metrics'||/^(first-contentful-paint|largest-contentful-paint|total-blocking-time|cumulative-layout-shift|speed-index|interactive|max-potential-fid)$/.test(r.id))return;var sv=(a.details&&a.details.overallSavingsMs)||0;
        if(a.scoreDisplayMode==='informative'&&sv<300)return;if(a.details&&a.details.type==='opportunity'&&sv<150)return;fixes.push({id:r.id,t:a.title,w:sv||r.weight*100||1})});
        if(!/^https:/.test(P.finalDisplayedUrl||P.finalUrl||url))fixes.unshift({id:'is-on-https',w:9999})}
      if(Q){['seo','accessibility','best-practices'].forEach(function(k){var c=Q.categories[k];if(!c)return;(c.auditRefs||[]).forEach(function(r){var a=Q.audits[r.id];if(a&&a.score===0&&r.weight>0)fixes.push({id:r.id,t:a.title,w:r.weight*40})})})}
      fixes.sort(function(a,b){return b.w-a.w});var seen={},list=[];fixes.forEach(function(x){var t=PLAIN[x.id]||x.t;if(t&&!seen[t]&&list.length<5){seen[t]=1;list.push(t)}});return list}
    function score(L,k){return L&&L.categories[k]?L.categories[k].score||0:null}
    function draw(){if(me!==job)return;clearInterval(timer);clearTimeout(slow);var done=(P||pErr)&&(Q||qErr);
      function g(L,err,k,label){var v=score(L,k);return v!==null?gauge(v,label):err?na(label):pending(label)}
      function dv(id){return(P&&P.audits[id]&&P.audits[id].displayValue)||'...'}
      var list=fixesFrom(),hi=(score(P,'performance')||0)>=.9;
      var html='<div class="chk-site">Results for '+esc(host)+', tested as a phone'+(done?'':' <span style="color:var(--amber)">(finishing the rest...)</span>')+'</div><div class="gauges">'+g(P,pErr,'performance','Speed on phones')+g(Q,qErr,'accessibility','Accessibility')+g(Q,qErr,'best-practices','Best practices')+g(Q,qErr,'seo','Google basics')+'</div>'+
        (P?'<div class="metrics"><div><small>Main content shows in</small><strong>'+esc(dv('largest-contentful-paint'))+'</strong></div><div><small>Page fully visible in</small><strong>'+esc(dv('speed-index'))+'</strong></div><div><small>Things jumping around</small><strong>'+esc(dv('cumulative-layout-shift'))+'</strong></div></div>':(pErr?'<p class="chk-err" style="margin:18px 0">We couldn\'t measure speed: '+esc(pErr.msg)+'</p>':''))+
        (list.length?'<h3 style="font-size:1.1rem;margin:18px 0 12px">'+(hi?'Small things we\'d still fix':'What we\'d fix first')+'</h3><ul class="fixes">'+list.map(function(t){return'<li>'+esc(t)+'</li>'}).join('')+'</ul>':(done&&P?'<p style="color:var(--mist);margin:18px 0 22px">Nice work, this site is in good shape. If it still doesn\'t bring in customers, the design and wording may be the problem, and that\'s what a free preview shows.</p>':''))+
        '<a class="btn" href="#contact" id="chkCta">Get a free preview that fixes this</a>';
      card.innerHTML=html;if(done){go.disabled=false;go.textContent='Check another site'}
      document.getElementById('chkCta').addEventListener('click',function(){var s2=document.getElementById('lf-site');if(s2&&!s2.value)s2.value=host;var n=document.getElementById('lf-notes');if(n&&!n.value){var parts=[];[['performance','speed'],['accessibility','accessibility'],['seo','Google basics']].forEach(function(c){var v=score(c[0]==='performance'?P:Q,c[0]);if(v!==null)parts.push(c[1]+' '+Math.round(v*100))});if(parts.length)n.value='From the free site check: '+parts.join(', ')+'.'}})}
    function after(){if(me!==job)return;if(pErr&&qErr){clearTimeout(slow);fail(pErr.msg);show();return}if(P||Q)draw()}
    run(url,['performance'],1).then(function(L){P=L;after()},function(er){pErr=er;after()});
    run(url,['accessibility','best-practices','seo'],1).then(function(L){Q=L;after()},function(er){qErr=er;after()});
  });
})();

/* ---------- instant quote ---------- */
(function(){
  var box=document.getElementById('quote');if(!box)return;
  var boxes=[].slice.call(box.querySelectorAll('input[data-tier]')),care=document.getElementById('qCare'),dom=document.getElementById('qDomain');
  var plan=document.getElementById('qPlan'),price=document.getElementById('qPrice'),split=document.getElementById('qSplit'),extra=document.getElementById('qExtra'),why=document.getElementById('qWhy'),go=document.getElementById('qGo');
  var T=[{n:'Basic',p:'$499',c:'.99',s:'$250 to start, $249.99 at launch',w:'A complete custom website for one business: phone-ready, secure, with tap-to-call and a contact form.'},
         {n:'Professional',p:'$999',c:'.99',s:'$500 to start, $499.99 at launch',w:'Everything in Basic, plus up to 5 pages, a gallery, Google Business Profile and local search setup.'},
         {n:'Premium',p:'$1,999',c:'.99+',s:'Half to start, half at launch. Exact price quoted up front.',w:'Everything in Professional, plus booking, menus or a small store, custom features, up to 10 pages and 3D scenes.'}];
  function upd(){var tier=0,picked=[];boxes.forEach(function(b){if(b.checked){tier=Math.max(tier,+b.dataset.tier);picked.push(b.value)}});
    dom.disabled=care.checked;if(care.checked)dom.checked=false;dom.parentNode.style.opacity=care.checked?.45:1;
    var t=T[tier];plan.textContent=t.n;price.innerHTML=t.p+'<span>'+t.c+'</span>';split.textContent=t.s;
    var cp=tier===2?'from $99.99':tier===1?'$79.99':'$49.99';document.getElementById('qCareL').textContent='Care Plan, '+cp+'/mo';var ex=[];if(care.checked)ex.push('+ '+cp+'/mo Care Plan (domain renewal included)');if(dom.checked)ex.push('+ $20/yr for your domain');
    extra.hidden=!ex.length;extra.innerHTML=ex.map(function(x){return x.replace(/&/g,'&amp;').replace(/</g,'&lt;')}).join('<br>');
    why.textContent=t.w;box.dataset.summary=t.n+(picked.length?' ('+picked.join(', ')+')':'')+(care.checked?' + Care Plan':'')+(dom.checked?' + domain management':'')}
  box.addEventListener('change',upd);upd();
  go.addEventListener('click',function(){var n=document.getElementById('lf-notes');if(n){var line='Quote I built: '+box.dataset.summary+'.';n.value=n.value&&n.value.indexOf('Quote I built:')<0?n.value+'\n'+line:line}});
})();
