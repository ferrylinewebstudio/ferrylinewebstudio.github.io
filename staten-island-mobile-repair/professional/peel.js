/* three sheets of masking paper over a pair of photos */
$$('.stage').forEach(root=>{
const win=$('.win',root),sh=$$('.sheets button',root),go=$('.go',root),tag=$('.tag',root),say=$('.say1',root),a=$('.pa',root),b=$('.pb',root),altA=a.alt,altB=b.dataset.alt;let st=0,T=[],auto=0;
const later=(f,t)=>T.push(setTimeout(f,t)),label=()=>go.textContent=['Tape it up','Pull it all off','Start over'][st];
const end=()=>{st=2;label();tag.textContent='after';b.alt=altB;b.removeAttribute('aria-hidden');a.setAttribute('aria-hidden','true');say.textContent=auto?'':'After. '+altB};
const peel=x=>{x.classList.remove('on');x.tabIndex=-1;if(!sh.some(y=>y.classList.contains('on')))end()};
const cover=()=>{go.disabled=true;sh.forEach((x,i)=>later(()=>{x.classList.add('on');x.tabIndex=0},i*190));later(()=>{win.classList.add('done');st=1;tag.textContent='after';label();go.disabled=false;if(!auto)say.textContent='Covered in masking paper. Pull the sheets off.'},900)};
const off=()=>{go.disabled=true;const on=sh.filter(x=>x.classList.contains('on'));on.forEach((x,i)=>later(()=>peel(x),i*260));later(()=>go.disabled=false,on.length*260+50)};
const stop=()=>{if(auto){auto=0;T.forEach(clearTimeout);T=[];go.disabled=false}};
sh.forEach(x=>x.onclick=()=>{stop();peel(x);const n=sh.find(y=>y.classList.contains('on'));(n||go).focus({preventScroll:true})});
go.onclick=()=>{stop();if(st===0)cover();else if(st===1)off();else{win.classList.remove('done');st=0;label();tag.textContent='before';a.removeAttribute('aria-hidden');b.alt='';b.setAttribute('aria-hidden','true');say.textContent='Before. '+altA}};
/* shows itself once on the first screen, then it's the visitor's */
if(root.hasAttribute('data-auto')&&!matchMedia('(prefers-reduced-motion:reduce)').matches){const run=()=>{if(scrollY>200||st||document.hidden)return;auto=1;cover();later(()=>{if(auto)off()},3600);later(()=>{auto=0},4700)};const ready=b.decode?b.decode().catch(()=>{}):Promise.resolve();ready.then(()=>later(run,1500))}
});
