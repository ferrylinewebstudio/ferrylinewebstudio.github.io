/* Ferryline visit counter: one anonymous page view per load. No cookies, no IP, no personal data. Skips Do Not Track and Global Privacy Control. */
(function(){
  try{
    if(/^(localhost|127\.|\[::1\])/.test(location.hostname)||navigator.webdriver||navigator.doNotTrack==='1'||navigator.globalPrivacyControl===true||window.doNotTrack==='1')return;
    var EP='https://script.google.com/macros/s/AKfycbwFqOOlAMbE0lwvaMs8CIgzEzZBNJsDaGHwHkopFp-qmKh-HQ9jZ1SmN20xGrIrUw2l/exec';
    var ref='';if(document.referrer){var h=new URL(document.referrer).hostname;if(h!==location.hostname)ref=h}
    var q=new URLSearchParams(location.search),camp=q.get('utm_source')||q.get('ref')||'';
    try{if(!sessionStorage.getItem('fl_src')&&(ref||camp))sessionStorage.setItem('fl_src',[camp,ref].filter(Boolean).join(' via '))}catch(e){}
    var body=JSON.stringify({type:'hit',page:location.pathname,ref:ref,device:matchMedia('(max-width:760px)').matches?'mobile':'desktop',campaign:camp});
    if(navigator.sendBeacon)navigator.sendBeacon(EP,body);else fetch(EP,{method:'POST',body:body,mode:'no-cors',keepalive:true});
  }catch(e){}
})();
