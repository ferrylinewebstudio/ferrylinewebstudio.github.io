/* Ferryline 2026 (light): a deck of real website cards floats beside the words.
   Sections deal the deck into new layouts: a fan of sites we built, a site built in front of you, four businesses
   with four different looks, your own name on a preview, a card that flips from the old bakery to the new one.
   Layout changes are short tweens, the flip follows the scroll, and nothing draws unless something changed. */
import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';

const root=document.documentElement,$=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const phone=()=>innerWidth<=820;
function noGL(){root.classList.add('nogl','ready');const c=$('#scene');if(c)c.remove()}
let R=null;
if(!window.gsap||!window.ScrollTrigger)noGL();
else{try{R=new THREE.WebGLRenderer({canvas:$('#scene'),antialias:true,alpha:true,powerPreference:'high-performance'})}catch(e){R=null}R?start():noGL()}

function start(){
gsap.registerPlugin(ScrollTrigger);
R.setPixelRatio(Math.min(devicePixelRatio||1,1.75));R.outputColorSpace=THREE.SRGBColorSpace;R.toneMapping=THREE.NeutralToneMapping;
const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(28,1,1,1200);
scene.add(new THREE.HemisphereLight(0xffffff,0xd9d3c8,1.6));const sun=new THREE.DirectionalLight(0xffffff,1.4);sun.position.set(-20,30,40);scene.add(sun);
let dirty=true;const D=()=>{dirty=true};

/* ---------- the site pictures and what each card says in its address bar ---------- */
const SITES={
  premium:{img:'premium',url:'ferrylinewebstudio.com/examples/premium'},pro:{img:'pro',url:'ferrylinewebstudio.com/examples/professional'},
  basic:{img:'basic',url:'ferrylinewebstudio.com/examples/basic'},taj:{img:'taj',url:'isthxtaj.com'},
  old:{img:'old',url:'harborlightsbakery.com',bad:1},wire:{img:'wire',url:'preview',nm:'new',raw:1},
  new:{img:'new',nm:'new',def:'Harbor Lights Bakery'},live:{img:'new',nm:'new',def:'Harbor Lights Bakery',live:1},
  auto:{img:'auto',nm:'auto',def:'Northshore Auto Body'},studio:{img:'studio',nm:'studio',def:'Low End Studios'},land:{img:'land',nm:'land',def:'Greenline Landscaping'}};
/* where each made-up site writes its own name, so a visitor's name can take its place (measured at 1280 wide) */
const NAME={new:{x:76.8,y:25.5,f:'400 23px "Young Serif",Georgia,serif',c:'#3A2318',bg:'#FBF3E8'},
  auto:{x:76.8,y:28.2,f:'700 25px "Barlow Condensed",Arial,sans-serif',c:'#ffffff',bg:'#101114',up:1,ls:1},
  studio:{x:76.8,y:27.3,f:'700 21px "Space Mono",monospace',c:'#1C1410',bg:'#F3EBDD',up:1,ls:1.7},
  land:{x:76.8,y:26.9,f:'400 23px "Young Serif",Georgia,serif',c:'#2F6B3F',bg:'#F2F6EE'}};
const IMG={},TEX={};let biz='';
const loadImg=k=>IMG[k]?Promise.resolve():new Promise(r=>{const i=new Image();i.decoding='async';i.onload=i.onerror=()=>{IMG[k]=i;r()};i.src=`img/${k}_d.webp?v=2`});
const slug=s=>s.toLowerCase().replace(/[^a-z0-9]+/g,'').slice(0,28);
function compose(key){const s=SITES[key],c=document.createElement('canvas');c.width=1280;c.height=800;const g=c.getContext('2d'),im=IMG[s.img];
  const named=biz&&s.nm,label=(named?biz:s.def)||'';
  const url=s.url==='preview'?'ferrylinewebstudio.com/preview/'+slug(biz||'harbor lights bakery'):s.url||(slug(label)+'.com');
  g.fillStyle='#EFEDE8';g.fillRect(0,0,1280,40);g.fillStyle='#DDD9D1';g.fillRect(0,39,1280,1);
  ['#FF5F57','#FEBC2E','#28C840'].forEach((col,i)=>{g.fillStyle=col;g.beginPath();g.arc(22+i*19,20,6,0,7);g.fill()});
  g.fillStyle='#E2DED6';g.beginPath();g.roundRect(390,7,500,26,8);g.fill();
  g.font='500 14px "Host Grotesk",Arial,sans-serif';g.textBaseline='middle';
  const w=g.measureText(url).width+(s.bad?88:18);let x=640-w/2;
  if(s.bad){g.fillStyle='#C5221F';g.fillText('Not secure',x,21);x+=88}else{g.strokeStyle=g.fillStyle='#57534C';g.lineWidth=1.5;g.beginPath();g.arc(x+4.5,17,3,Math.PI,0);g.stroke();g.fillRect(x,17,9,7);x+=18}
  g.fillStyle='#2B2A27';g.fillText(url,x,21);
  if(s.live){g.fillStyle='#1E9E57';g.beginPath();g.roundRect(1176,9,88,22,11);g.fill();g.fillStyle='#fff';g.font='600 12.5px "Host Grotesk",Arial';g.fillText('●  Live',1190,21)}
  if(im&&im.naturalWidth)g.drawImage(im,0,0,1280,760,0,40,1280,760);else{g.fillStyle='#E8E4DC';g.fillRect(0,40,1280,760)}
  if(named&&!s.raw&&NAME[s.nm]){const n=NAME[s.nm];g.font=n.f;g.textBaseline='top';const t=n.up?biz.toUpperCase():biz;
    if('letterSpacing' in g)g.letterSpacing=(n.ls||0)+'px';let fs=parseFloat(n.f.match(/(\d+)px/)[1]);
    while(g.measureText(t).width>470&&fs>12){fs-=1;g.font=n.f.replace(/\d+px/,fs+'px')}
    g.fillStyle=n.bg;g.fillRect(n.x-6,40+n.y-8,500,fs*1.7);g.fillStyle=n.c;g.fillText(t,n.x,40+n.y+(parseFloat(n.f.match(/(\d+)px/)[1])-fs)/2);if('letterSpacing' in g)g.letterSpacing='0px'}
  const t=new THREE.CanvasTexture(c);t.anisotropy=R.capabilities.getMaxAnisotropy();t.minFilter=THREE.LinearMipmapLinearFilter;
  if(TEX[key])TEX[key].dispose();TEX[key]=t;return t}
const tex=k=>TEX[k]||compose(k);
const backTex=(()=>{const c=document.createElement('canvas');c.width=512;c.height=320;const g=c.getContext('2d');g.fillStyle='#ECE9E2';g.fillRect(0,0,512,320);
  g.fillStyle='#0F0F0D';g.font='700 34px "Host Grotesk",Arial';g.textAlign='center';g.textBaseline='middle';g.fillText('Ferryline',256,160);return new THREE.CanvasTexture(c)})();

/* ---------- cards ---------- */
const CW=16,CH=10;
const shadowTex=(()=>{const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d'),gr=g.createRadialGradient(64,64,0,64,64,64);
  gr.addColorStop(0,'rgba(40,32,20,.55)');gr.addColorStop(.5,'rgba(40,32,20,.18)');gr.addColorStop(1,'rgba(40,32,20,0)');g.fillStyle=gr;g.fillRect(0,0,128,128);return new THREE.CanvasTexture(c)})();
function face(){return new THREE.ShaderMaterial({uniforms:{tA:{value:backTex},tB:{value:backTex},p:{value:0},a:{value:1}},transparent:false,
  vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`uniform sampler2D tA,tB;uniform float p,a;varying vec2 vUv;
  float rr(vec2 q,vec2 b,float r){vec2 d=abs(q)-b+r;return length(max(d,0.))+min(max(d.x,d.y),0.)-r;}
  void main(){vec3 c=mix(texture2D(tA,vUv).rgb,texture2D(tB,vUv).rgb,p);vec2 q=(vUv-.5)*vec2(1.6,1.);if(rr(q,vec2(.8,.5),.03)>0.)discard;gl_FragColor=vec4(mix(vec3(.953,.945,.925),c,a),1.);}`})}
const body=new THREE.MeshStandardMaterial({color:0xffffff,roughness:.5});
const cards=[];
for(let i=0;i<5;i++){
  const g=new THREE.Group();scene.add(g);
  g.add(new THREE.Mesh(new RoundedBoxGeometry(CW+.24,CH+.24,.16,4,.08),body));
  const fm=face(),bm=face();const f=new THREE.Mesh(new THREE.PlaneGeometry(CW,CH),fm);f.position.z=.082;g.add(f);
  const b=new THREE.Mesh(new THREE.PlaneGeometry(CW,CH),bm);b.position.z=-.082;b.rotation.y=Math.PI;g.add(b);
  const sh=new THREE.Mesh(new THREE.PlaneGeometry(CW*1.5,CH*1.3),new THREE.MeshBasicMaterial({map:shadowTex,transparent:true,depthWrite:false,opacity:0}));sh.rotation.x=-Math.PI/2;scene.add(sh);
  cards.push({g,fm,bm,sh,key:null,st:{x:0,y:-14,z:-6,rx:-.5,ry:0,rz:0,s:.8,o:0}});
}
function setTex(i,k,dur=.55){const c=cards[i];if(c.key===k)return;const from=c.key?tex(c.key):backTex,to=tex(k);c.key=k;
  gsap.killTweensOf(c.fm.uniforms.p);c.fm.uniforms.tA.value=from;c.fm.uniforms.tB.value=to;c.fm.uniforms.p.value=0;
  gsap.to(c.fm.uniforms.p,{value:1,duration:reduce?0:dur,ease:'power2.inOut',onUpdate:D,onComplete:()=>{c.fm.uniforms.tA.value=to}})}
function refreshKey(k){cards.forEach(c=>{if(c.key===k){c.fm.uniforms.tA.value=c.fm.uniforms.tB.value=TEX[k];c.fm.uniforms.p.value=1}});if(flipCard.bm.uniforms.tB.value&&k==='old')flipCard.bm.uniforms.tA.value=flipCard.bm.uniforms.tB.value=TEX.old;D()}
const flipCard=cards[4];

/* ---------- layouts: where the five cards go, and what they show ---------- */
/* a hand of cards: the front one in the middle, the rest fanned out behind it to both sides */
function fan(keys){const P=[[7.4,-.6,-1.4],[-7.4,-.6,-1.4],[3.9,.1,.6],[-3.9,.1,.6],[0,.4,2.6]];
  return keys.map((k,i)=>{const [x,y,z]=P[i];return{k,st:{x,y,z,rx:-.1,ry:-.3-x*.012,rz:-x*.016,s:i===4?1:.94,o:1}}})}
function focus(front,behind){const b=behind.map((k,i)=>({k,st:{x:2.6+i*1.7,y:1.4+i*.55,z:-2.4-i*1.3,rx:-.08,ry:-.32,rz:.03*(i-1.5),s:.9,o:1}}));
  return [...b,{k:front,st:{x:-.6,y:-.4,z:2.4,rx:-.06,ry:-.2,rz:0,s:1.1,o:1}}]}
function grid(keys,extra){const pos=[[-5.6,3.7],[5.6,3.7],[-5.6,-3.6],[5.6,-3.6]];
  return [{k:extra,st:{x:0,y:0,z:-7,rx:0,ry:-.2,rz:0,s:.5,o:0}},...keys.map((k,i)=>({k,st:{x:pos[i][0],y:pos[i][1],z:i%2?-.6:.6,rx:-.05,ry:-.18,rz:(i%2?-.02:.02),s:.62,o:1}}))]}
const STYLES=['new','auto','studio','land'];let style='new';
const POSE={top:{side:.27,py:0,d:1.06},tour:{side:.25,py:0,d:1},look:{side:-.25,py:0,d:1},board:{side:.25,py:0,d:1.06},work:{side:-.25,py:0,d:1},before:{side:.25,py:0,d:1},contact:{side:-.25,py:0,d:1}};
function layoutFor(name){switch(name){
  case 'top':case 'board':return fan(['taj','basic','pro','new','premium']);
  case 'tour0':return focus('wire',['premium','pro','basic','taj']);
  case 'tour1':return grid(['new','auto','studio','land'],'premium');
  case 'tour2':return focus('live',['premium','pro','basic','taj']);
  case 'look':return focus(style,[...STYLES.filter(s=>s!==style),'premium']);
  case 'work':return focus('taj',['premium','pro','basic','new']);
  case 'before':return focus('new',['premium','pro','basic','taj']);
  case 'contact':return focus('new',['premium','pro','basic','taj']);}}
let current='',flipOn=false;
const S={side:.27,py:0,d:.98,flip:0};
function deal(name,pose){if(name===current)return;current=name;const L=layoutFor(name);flipOn=name==='before';
  L.forEach((c,i)=>{setTex(i,c.k);gsap.to(cards[i].st,{...c.st,duration:reduce?0:1.05,delay:reduce?0:i*.04,ease:'power3.inOut',overwrite:true,onUpdate:D})});
  if(name==='tour0'){gsap.delayedCall(reduce?0:.95,()=>{if(current==='tour0')setTex(4,'new',.8)})}
  if(name==='before'){flipCard.bm.uniforms.tA.value=flipCard.bm.uniforms.tB.value=tex('old');flipCard.bm.uniforms.p.value=1}
  gsap.to(S,{...POSE[pose],duration:reduce?0:1.05,ease:'power3.inOut',overwrite:'auto',onUpdate:D})}

/* ---------- size, framing, drawing ---------- */
let W=0,H=0,fitD=80;
function size(){const w=innerWidth,h=Math.max(innerHeight,document.documentElement.clientHeight);if(w===W&&Math.abs(h-H)<140&&W)return;W=w;H=h;R.setSize(w,h,false);cam.aspect=w/h;
  const a=w/h,t=Math.tan(14*Math.PI/180);fitD=phone()?Math.max(15.5/(.9*t*a),8.5/(t*.4)):Math.max(15.5/(.46*t*a),8.5/(t*.62));D()}
addEventListener('resize',size);size();
const e=new THREE.Euler();
function render(){const P=phone(),d=fitD*S.d;cam.position.set(0,d*Math.sin(.1),d*Math.cos(.1));cam.lookAt(0,0,0);
  cam.setViewOffset(W,H,-(P?0:S.side)*W,(P?.27:S.py)*H,W,H);cam.updateProjectionMatrix();
  cards.forEach((c,i)=>{const s=c.st;c.g.position.set(s.x,s.y,s.z);let ry=s.ry;if(i===4&&flipOn)ry+=Math.PI*(1-S.flip);c.g.rotation.set(s.rx,ry,s.rz);c.g.scale.setScalar(Math.max(.001,s.s));c.g.visible=s.o>.02;
    c.fm.uniforms.a.value=c.bm.uniforms.a.value=1;
    c.sh.position.set(s.x,-9.5,s.z+1);c.sh.scale.setScalar(Math.max(.001,s.s));c.sh.material.opacity=.55*s.o*Math.max(0,1-(s.y+9.5)/26)});
  R.render(scene,cam);dirty=false}
const visible=new Set();
const io=new IntersectionObserver(es=>{es.forEach(x=>x.isIntersecting?visible.add(x.target):visible.delete(x.target));const on=live();$('#scene').style.visibility=on?'visible':'hidden';if(on)D()},{rootMargin:'10% 0px'});
const live=()=>[...visible].some(s=>!(s.id==='contact'&&phone()));
$$('.open').forEach(s=>io.observe(s));
gsap.ticker.add(()=>{sync();if(dirty&&live())render()});
document.addEventListener('visibilitychange',()=>document.hidden?gsap.ticker.sleep():gsap.ticker.wake());

/* ---------- scroll ---------- */
const scrub=reduce?true:.8;
const tourT=gsap.timeline({defaults:{ease:'none'},scrollTrigger:{trigger:'#tour',start:'top top',end:'+=240%',pin:true,scrub,
  onUpdate:st=>{const p=st.progress*3;$$('.ticks i').forEach((t,i)=>t.style.setProperty('--f',Math.min(1,Math.max(0,p-i))))}}});
tourT.to('.s1',{autoAlpha:0,y:-14,duration:.12},.9).fromTo('.s2',{autoAlpha:0,y:14},{autoAlpha:1,y:0,duration:.12},1.02)
     .to('.s2',{autoAlpha:0,y:-14,duration:.12},1.9).fromTo('.s3',{autoAlpha:0,y:14},{autoAlpha:1,y:0,duration:.12},2.02).to({},{duration:.86},2.14);
const flipT=ScrollTrigger.create({trigger:'#before',start:'top 30%',end:'top -30%',scrub:true,onUpdate:st=>{S.flip=st.progress;D()}});
const secs=$$('main section');let lastY=-1,ready=false;
function sync(){if(!ready)return;const y=scrollY;if(y===lastY)return;lastY=y;const mid=innerHeight*.5;
  const sec=secs.find(el=>{const r=el.getBoundingClientRect();return r.top<=mid&&r.bottom>mid});if(!sec||!POSE[sec.id]&&sec.id!=='tour')return;
  if(sec.id==='tour'){const i=Math.min(2,Math.floor(tourT.scrollTrigger.progress*3));deal('tour'+i,'tour')}
  else deal(sec.id,sec.id)}

/* ---------- first load: the deck deals itself out ---------- */
const fonts=Promise.race([document.fonts.ready,new Promise(r=>setTimeout(r,1500))]);
/* the words come in right away; the deck deals as soon as its pictures are in (never waits more than 2.5 s) */
if(!reduce)gsap.from('.hero h1,.hero .copy>*',{y:24,autoAlpha:0,duration:.9,stagger:.07,ease:'power3.out',onStart:()=>root.classList.add('ready')});else root.classList.add('ready');
Promise.race([Promise.all(['taj','basic','pro','new','premium'].map(loadImg).concat(fonts)),new Promise(r=>setTimeout(r,2500))]).then(()=>{
  ready=true;lastY=-1;sync();
  ['taj','basic','pro','new','premium'].forEach(k=>loadImg(k).then(()=>{if(TEX[k]){compose(k);refreshKey(k)}}));
  ['wire','old','auto','studio','land'].reduce((p,k)=>p.then(()=>loadImg(k)),Promise.resolve()).then(()=>{['wire','old','auto','studio','land','live'].forEach(k=>{if(TEX[k]){compose(k);refreshKey(k)}})});
});

/* ---------- pick a look, and your own name ---------- */
const picks=$$('.picks button'),cta=$('#tryCta');
picks.forEach(b=>b.addEventListener('click',()=>{picks.forEach(x=>x.setAttribute('aria-pressed',x===b));style=b.dataset.k;if(cta)cta.dataset.style=b.dataset.style;
  if(current==='look'){current='';deal('look','look')}}));
let tm=0;
function setBiz(v){biz=v.trim().slice(0,32);clearTimeout(tm);tm=setTimeout(()=>{['new','live','wire','auto','studio','land'].forEach(k=>{if(TEX[k]){compose(k);refreshKey(k)}});D()},120)}
const tn=$('#tryName'),lb=$('#lf-biz');
tn&&tn.addEventListener('input',()=>{setBiz(tn.value);if(cta)cta.dataset.biz=tn.value.trim()});
lb&&lb.addEventListener('input',()=>setBiz(lb.value||(tn&&tn.value)||''));
addEventListener('load',()=>ScrollTrigger.refresh());
window.__fw={S,cards,get current(){return current},render:D,ST:ScrollTrigger};
}
