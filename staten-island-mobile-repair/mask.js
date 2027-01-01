/* shared by both previews: menu, form checks, demo send */
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const bg=$('.burger'),nv=$('#nav');
if(bg){const set=o=>{nv.classList.toggle('on',o);bg.setAttribute('aria-expanded',o);bg.textContent=o?'Close':'Menu'};
bg.onclick=()=>set(!nv.classList.contains('on'));addEventListener('keydown',e=>{if(e.key==='Escape'&&nv.classList.contains('on')){set(false);bg.focus()}});document.addEventListener('click',e=>{if(!e.target.closest('.top'))set(false)})}
const form=$('form[data-demo]');
if(form){form.noValidate=true;
const rule={name:v=>v.trim()?'':'Please add your name.',phone:v=>v.replace(/\D/g,'').length>=10?'':'Please add a phone number with the area code.'};
const check=i=>{const m=rule[i.name]?rule[i.name](i.value):'';$('#'+i.id+'-e').textContent=m;i.setAttribute('aria-invalid',!!m);return !m};
const req=$$('[name=name],[name=phone]',form);
req.forEach(i=>i.addEventListener('input',()=>{if(i.getAttribute('aria-invalid')==='true')check(i)}));
form.addEventListener('submit',e=>{e.preventDefault();const bad=req.filter(i=>!check(i));if(bad[0]){bad[0].focus();return}
const d=new FormData(form),L=[];const add=(t,v)=>{if(v&&v.length)L.push(t+': '+v)};
if(window.extra)extra().forEach(x=>add(x[0],x[1]));
add('What happened',d.getAll('what').join(', '));add('Where',d.get('where'));add('Insurance claim',d.get('claim'));add('Car',d.get('car'));add('Name',d.get('name').trim());add('Phone',d.get('phone').trim());add('Note',(d.get('msg')||'').trim());
const s=$('.sent');$('pre',s).textContent=L.join('\n');form.hidden=true;s.hidden=false;s.focus();s.scrollIntoView({block:'center'})});
$('.again').onclick=()=>{form.hidden=false;$('.sent').hidden=true;req[0].focus()}}
