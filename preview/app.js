/* Ferryline 2026: one 3D scene behind the open sections.
   A laptop and a phone show real sites we built; scrolling moves them between sections (GSAP ScrollTrigger),
   the bakery section wipes the old site into the new one, and "How it works" steps through preview, notes, final and live.
   Renders only when something changed, and not at all while a solid panel covers the scene. */
import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';

const root=document.documentElement,$=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const phone=()=>innerWidth<=820;
function noGL(){root.classList.add('nogl','ready');const c=$('#scene');if(c)c.remove()}

let R=null;
if(!window.gsap||!window.ScrollTrigger){noGL()}else{
  try{R=new THREE.WebGLRenderer({canvas:$('#scene'),antialias:true,alpha:true,powerPreference:'high-performance'})}catch(e){R=null}
  if(!R)noGL();else start();
}

function start(){
gsap.registerPlugin(ScrollTrigger);
const DPR=Math.min(devicePixelRatio||1,phone()?2:1.75);R.setPixelRatio(DPR);
R.toneMapping=THREE.NeutralToneMapping;R.outputColorSpace=THREE.SRGBColorSpace;
const scene=new THREE.Scene();
const pm=new THREE.PMREMGenerator(R);scene.environment=pm.fromScene(new RoomEnvironment(),.04).texture;scene.environmentIntensity=.55;
const cam=new THREE.PerspectiveCamera(30,1,1,1000);
/* cool key light from the upper left, warm sunset rim from below right: the glow behind the page */
const key=new THREE.DirectionalLight(0xD9CCFF,1.6);key.position.set(-30,50,40);scene.add(key);
const rim=new THREE.DirectionalLight(0xFF8A48,2.4);rim.position.set(40,-12,-30);scene.add(rim);
const fill=new THREE.HemisphereLight(0xB9A8E8,0x2A1530,.6);scene.add(fill);

/* ---------- materials ---------- */
const alu=new THREE.MeshPhysicalMaterial({color:0x4A4456,metalness:.86,roughness:.33,clearcoat:.15,clearcoatRoughness:.4});
const ti=new THREE.MeshPhysicalMaterial({color:0x8B8494,metalness:.92,roughness:.26});
const glassBlack=new THREE.MeshPhysicalMaterial({color:0x050407,metalness:.2,roughness:.16,clearcoat:1});
const pad=new THREE.MeshPhysicalMaterial({color:0x544E5F,metalness:.75,roughness:.42});
function kbTex(){const c=document.createElement('canvas');c.width=1024;c.height=400;const g=c.getContext('2d');g.fillStyle='#1A1720';g.fillRect(0,0,1024,400);
  const rows=[[14,1],[14,1],[13,1],[12,1],[11,1],[9,1]],kh=52,gap=9;let y=20;
  rows.forEach((r,ri)=>{const n=r[0],h=ri===0?30:kh,w=(1024-40-gap*(n-1))/n;for(let i=0;i<n;i++){let x=20+i*(w+gap),ww=w;
      if(ri===5){const sizes=[1,1,1,1.4,5,1.4,1,1,1];const tot=sizes.reduce((a,b)=>a+b,0),unit=(1024-40-gap*8)/tot;x=20+sizes.slice(0,i).reduce((a,b)=>a+b,0)*unit+i*gap;ww=sizes[i]*unit;if(i>8)break}
      g.fillStyle='#2B2734';g.beginPath();g.roundRect(x,y,ww,h,7);g.fill();g.fillStyle='rgba(255,255,255,.05)';g.fillRect(x+4,y+2,ww-8,2)}
    y+=h+gap});
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=R.capabilities.getMaxAnisotropy();return t}

/* ---------- screen shader: crossfade or a wipe with a glowing edge, rounded corners for the phone ---------- */
function screenMat(rad,asp){return new THREE.ShaderMaterial({uniforms:{tA:{value:null},tB:{value:null},p:{value:0},mode:{value:0},rad:{value:rad},asp:{value:asp},glow:{value:0}},
  vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`uniform sampler2D tA,tB;uniform float p,mode,rad,asp,glow;varying vec2 vUv;
  float rr(vec2 q,vec2 b,float r){vec2 d=abs(q)-b+r;return length(max(d,0.))+min(max(d.x,d.y),0.)-r;}
  void main(){vec2 uv=vUv;vec3 a=texture2D(tA,uv).rgb,b=texture2D(tB,uv).rgb,c;
    if(mode<.5){c=mix(a,b,p);}else{float e=p*1.08-.04;float k=smoothstep(e-.002,e+.002,uv.x);c=mix(b,a,k);
      c+=vec3(1.,.5,.24)*exp(-abs(uv.x-e)*220.)*step(.002,p)*step(p,.998);}
    c*=glow;
    if(rad>0.){vec2 q=(uv-.5)*vec2(asp,1.);if(rr(q,vec2(asp*.5,.5),rad)>0.)discard;}
    gl_FragColor=vec4(c,1.);}`})}

/* ---------- laptop ---------- */
const rig=new THREE.Group();scene.add(rig);
const lap=new THREE.Group();rig.add(lap);
const base=new THREE.Mesh(new RoundedBoxGeometry(32,1.1,22,5,.5),alu);base.position.y=.55;lap.add(base);
const kb=new THREE.Mesh(new THREE.PlaneGeometry(28.2,11),new THREE.MeshStandardMaterial({map:kbTex(),roughness:.8,metalness:.1}));kb.rotation.x=-Math.PI/2;kb.position.set(0,1.104,-3.6);lap.add(kb);
const tp=new THREE.Mesh(new RoundedBoxGeometry(12.6,.06,7.6,2,.03),pad);tp.position.set(0,1.1,6.4);lap.add(tp);
const hinge=new THREE.Group();hinge.position.set(0,1.1,-10.7);lap.add(hinge);
const shell=new THREE.Mesh(new RoundedBoxGeometry(31.8,21,.56,5,.26),alu);shell.position.set(0,10.5,-.29);hinge.add(shell);
const bezel=new THREE.Mesh(new THREE.PlaneGeometry(31.2,20.4),glassBlack);bezel.position.set(0,10.5,.0);hinge.add(bezel);
const LS=screenMat(0,1.6);const lscr=new THREE.Mesh(new THREE.PlaneGeometry(29.6,18.5),LS);lscr.position.set(0,10.85,.012);hinge.add(lscr);
/* ---------- phone ---------- */
const ph=new THREE.Group();rig.add(ph);
const body=new THREE.Mesh(new RoundedBoxGeometry(7.5,15.8,.78,5,.38),ti);ph.add(body);
const front=new THREE.Mesh(new THREE.PlaneGeometry(7.36,15.66),glassBlack);front.position.z=.392;ph.add(front);
const PS=screenMat(.115,.462);const pscr=new THREE.Mesh(new THREE.PlaneGeometry(6.9,14.94),PS);pscr.position.z=.396;ph.add(pscr);
ph.position.set(18.8,8.4,7.5);ph.rotation.set(-.04,-.5,.02);

/* ---------- what the screens show ---------- */
const IMG={},TEX={};let biz='';
const SITES={
  premium:{img:'premium',url:'ferrylinewebstudio.com/examples/premium'},pro:{img:'pro',url:'ferrylinewebstudio.com/examples/professional'},
  basic:{img:'basic',url:'ferrylinewebstudio.com/examples/basic'},taj:{img:'taj',url:'isthxtaj.com'},
  old:{img:'old',url:'harborlightsbakery.com',bad:1},wire:{img:'wire',url:'preview',pv:1},notes:{img:'notes',url:'preview',pv:1,name:1},
  new:{img:'new',url:'own',name:1},live:{img:'new',url:'own',name:1,live:1}};
const slug=()=>(biz||'Harbor Lights Bakery').toLowerCase().replace(/[^a-z0-9]+/g,'').slice(0,26)||'yourbusiness';
const load=k=>IMG[k+'_d']?Promise.resolve():Promise.all(['d','m'].map(v=>new Promise(r=>{const i=new Image();i.decoding='async';i.onload=i.onerror=()=>{IMG[k+'_'+v]=i;r()};i.src=`img/${k}_${v}.webp?v=1`})));
function lockIcon(g,x,y,col){g.strokeStyle=col;g.fillStyle=col;g.lineWidth=1.6;g.beginPath();g.arc(x+4.5,y+4,3.2,Math.PI,0);g.stroke();g.fillRect(x,y+4,9,7)}
function nameOver(g,w,x,y,bw,fs,lh,bg,maxW){g.fillStyle=bg;g.fillRect(x-6,y-6,bw,lh*2+14);g.fillStyle='#3A2318';g.font=`${fs}px "Young Serif",Georgia,serif`;g.textBaseline='top';
  const words=biz.split(/\s+/),lines=[];let cur='';words.forEach(wd=>{const t=cur?cur+' '+wd:wd;if(g.measureText(t).width>maxW&&cur){lines.push(cur);cur=wd}else cur=t});lines.push(cur);
  lines.slice(0,2).forEach((l,i)=>g.fillText(l,x,y+i*lh))}
function compose(key){const s=SITES[key],own=slug()+'.com',url=s.url==='own'?own:s.url==='preview'?'ferrylinewebstudio.com/preview/'+slug():s.url;const out={};
  /* laptop: a browser bar, then the site */
  {const c=document.createElement('canvas');c.width=1280;c.height=800;const g=c.getContext('2d'),im=IMG[s.img+'_d'];
    g.fillStyle='#EFECF3';g.fillRect(0,0,1280,46);g.fillStyle='#D8D3DF';g.fillRect(0,45,1280,1);
    ['#FF5F57','#FEBC2E','#28C840'].forEach((col,i)=>{g.fillStyle=col;g.beginPath();g.arc(24+i*20,23,6.5,0,7);g.fill()});
    g.fillStyle='#E1DDE7';g.beginPath();g.roundRect(380,9,520,28,9);g.fill();
    g.font='600 14.5px Overpass,Arial,sans-serif';g.textBaseline='middle';g.textAlign='left';
    let tx=0;const tw=g.measureText(url).width+(s.bad?92:18);tx=640-tw/2;
    if(s.bad){g.fillStyle='#D93025';g.fillText('Not secure',tx,24);tx+=80;g.fillStyle='#9A94A3';g.fillText('|',tx-8,24)}else{lockIcon(g,tx,17,'#5E5868');tx+=18}
    g.fillStyle='#3B3646';g.fillText(url,tx,24);
    if(s.live){g.fillStyle='#1E9E57';g.beginPath();g.roundRect(1166,12,92,22,11);g.fill();g.fillStyle='#fff';g.font='700 12.5px Overpass,Arial';g.fillText('●  Live',1180,24)}
    if(im&&im.naturalWidth)g.drawImage(im,0,0,1280,754,0,46,1280,754);
    if(s.name&&biz)nameOver(g,1280,76.8,46+25.5,470,23,28,'#FBF3E8',440);
    out.d=c}
  /* phone */
  {const c=document.createElement('canvas');c.width=585;c.height=1266;const g=c.getContext('2d'),im=IMG[s.img+'_m'];
    if(im&&im.naturalWidth)g.drawImage(im,0,0,585,1266);else{g.fillStyle='#222';g.fillRect(0,0,585,1266)}
    if(s.name&&biz)nameOver(g,585,35,40,395,39,46,'#FBF3E8',380);
    g.fillStyle='#000';g.beginPath();g.roundRect(292-62,16,124,36,18);g.fill();
    out.m=c}
  const mk=cv=>{const t=new THREE.CanvasTexture(cv);t.anisotropy=R.capabilities.getMaxAnisotropy();t.generateMipmaps=true;t.minFilter=THREE.LinearMipmapLinearFilter;return t};
  if(TEX[key]){TEX[key].d.dispose();TEX[key].m.dispose()}
  TEX[key]={d:mk(out.d),m:mk(out.m)};return TEX[key]}
const tex=k=>TEX[k]||compose(k);

/* the screens remember what they show; show() crossfades, wipe() hands the progress to the scroll */
let shown='premium',fade=null;
function setPair(a,b,p,mode){LS.uniforms.tA.value=a.d;LS.uniforms.tB.value=b.d;PS.uniforms.tA.value=a.m;PS.uniforms.tB.value=b.m;LS.uniforms.p.value=PS.uniforms.p.value=p;LS.uniforms.mode.value=PS.uniforms.mode.value=mode;D()}
function show(k,dur=.65){if(k===shown&&!wiping)return;if(!IMG[SITES[k].img+'_d']){load(SITES[k].img).then(()=>{if(shown===k){compose(k);setPair(TEX[k],TEX[k],0,0)}})}wiping=false;fade&&fade.kill();
  const from=tex(cur),to=tex(k);shown=k;const o={p:0};setPair(from,to,0,0);
  fade=gsap.to(o,{p:1,duration:reduce?0:dur,ease:'power2.inOut',onUpdate:()=>{LS.uniforms.p.value=PS.uniforms.p.value=o.p;D()},onComplete:()=>{cur=k;setPair(to,to,0,0)}})}
let cur='premium',wiping=false;
function wipe(p){fade&&fade.kill();wiping=true;const a=tex('old'),b=tex('new');setPair(a,b,p,1);cur=p>.5?'new':'old';shown='wipe'}

/* ---------- size and framing ---------- */
let W=0,H=0,fitD=90,dirty=true;const D=()=>{dirty=true};
function size(){const w=innerWidth,h=Math.max(innerHeight,document.documentElement.clientHeight);
  if(w===W&&Math.abs(h-H)<140&&W)return;W=w;H=h;R.setSize(w,h,false);cam.aspect=w/h;
  const a=w/h,t=Math.tan(Math.PI/12);fitD=phone()?Math.max(27/(.86*t*a),24/(2*t*.40)):Math.max(27/(.58*t*a),24/(2*t*.66));D()}
addEventListener('resize',size);size();

const S={th:.42,ph:.2,m:1.06,side:1,open:0,lift:-2.2,glow:0};
const POSE={top:{th:.42,ph:.2,m:1.06,side:1},before:{th:-.34,ph:.17,m:1,side:-1},how:{th:.2,ph:.24,m:1,side:1},how2:{th:.52,ph:.2,m:1,side:1},work:{th:-.42,ph:.15,m:1,side:-1},contact:{th:-.22,ph:.2,m:1.04,side:-1}};
const tgt=new THREE.Vector3(2.6,8.2,0);
function render(){
  const P=phone(),d=fitD*S.m;
  cam.position.set(tgt.x+d*Math.cos(S.ph)*Math.sin(S.th),tgt.y+d*Math.sin(S.ph),tgt.z+d*Math.cos(S.ph)*Math.cos(S.th));cam.lookAt(tgt);
  const px=P?0:S.side*.25,py=P?.27:0;cam.setViewOffset(W,H,-px*W,py*H,W,H);cam.updateProjectionMatrix();
  hinge.rotation.x=THREE.MathUtils.lerp(Math.PI/2-.012,-.24,S.open);rig.position.y=S.lift;
  LS.uniforms.glow.value=PS.uniforms.glow.value=S.glow;
  R.render(scene,cam);dirty=false}
/* draw only when something changed and while an open section is on screen */
const visible=new Set();
const io=new IntersectionObserver(es=>{es.forEach(e=>e.isIntersecting?visible.add(e.target):visible.delete(e.target));const on=[...visible].some(s=>!(s.id==='contact'&&phone()));$('#scene').style.visibility=on?'visible':'hidden';if(on)D()},{rootMargin:'10% 0px'});
$$('.open').forEach(s=>io.observe(s));
let last='';
gsap.ticker.add(()=>{if(![...visible].some(s=>!(s.id==='contact'&&phone())))return;const k=`${S.th}|${S.ph}|${S.m}|${S.side}|${S.open}|${S.lift}|${S.glow}`;if(dirty||k!==last){last=k;render()}});
document.addEventListener('visibilitychange',()=>document.hidden?gsap.ticker.sleep():gsap.ticker.wake());

/* ---------- first load: the laptop opens on a real site we built ---------- */
const fontsReady=Promise.race([document.fonts.ready,new Promise(r=>setTimeout(r,1500))]);
Promise.all([load('premium'),fontsReady]).then(()=>{
  setPair(tex('premium'),tex('premium'),0,0);
  const tl=gsap.timeline({defaults:{ease:'power2.inOut',onUpdate:D}});
  if(reduce){Object.assign(S,{open:1,lift:0,glow:1});root.classList.add('ready');D()}
  else{tl.to(S,{lift:0,duration:1.2},0).to(S,{open:1,duration:1.5,ease:'power3.inOut'},.15).to(S,{glow:1,duration:.8,ease:'power1.out'},.95)
       .from('.hero .copy>*',{y:20,autoAlpha:0,duration:.8,stagger:.08,ease:'power2.out',onStart:()=>root.classList.add('ready')},.3)}
  ['old','new','wire','notes','taj','pro','basic'].reduce((p,k)=>p.then(()=>load(k)),Promise.resolve()).then(()=>{Object.keys(TEX).forEach(k=>compose(k));D()});
});

/* ---------- scroll: poses between sections ---------- */
const scrub=reduce?true:.9;
const hop=(sel,a,b,end='top top')=>gsap.fromTo(S,{...a},{...b,ease:'none',immediateRender:false,scrollTrigger:{trigger:sel,start:'top bottom',end,scrub}});
hop('#before',POSE.top,POSE.before,'top 40%');
hop('#how',POSE.before,POSE.how);
/* how it works holds still while the four stops play on the screens */
const stops=$$('.stops li'),states=['wire','notes','new','live'];let stopI=-1;
function stop(i){if(i!==stopI){stopI=i;stops.forEach((li,j)=>li.classList.toggle('on',j===i))}show(states[i])}
const pinT=gsap.timeline({scrollTrigger:{trigger:'#how',start:'top top',end:'+=260%',pin:true,scrub}}).to(S,{...POSE.how2,ease:'none',duration:1});
hop('#work',POSE.how2,POSE.work,'top 35%');
hop('#contact',POSE.work,POSE.contact);

/* what the screens show is worked out from where the page is, so jumping around (links, the back button) always lands right */
const wipeT=ScrollTrigger.create({trigger:'#before',start:'top 40%',end:'top -35%'});
const secs=$$('main section');let lastY=-1;
function sync(){const y=scrollY;if(y===lastY)return;lastY=y;const mid=innerHeight*.5;
  const sec=secs.find(el=>{const r=el.getBoundingClientRect();return r.top<=mid&&r.bottom>mid});if(!sec)return;
  switch(sec.id){
    case 'top':show('premium');break;
    case 'before':{const p=wipeT.progress;if(p<=0)show('old',.4);else if(p>=1)show('new',.4);else wipe(p);break}
    case 'how':stop(Math.min(3,Math.floor(pinT.scrollTrigger.progress*4)));break;
    case 'work':show('taj');break;
    case 'contact':show('new');break;
  }}
gsap.ticker.add(sync);

/* ---------- your business name, on the new site ---------- */
let tmr=0;
function setBiz(v){biz=v.trim().slice(0,32);clearTimeout(tmr);tmr=setTimeout(()=>{Promise.all([load('new'),load('notes'),load('wire')]).then(()=>{['new','notes','live','wire'].forEach(compose);
    const k=shown==='wipe'?null:shown;if(shown==='wipe')setPair(tex('old'),tex('new'),LS.uniforms.p.value,1);else if(k&&TEX[k])setPair(TEX[k],TEX[k],0,0);D()})},120)}
const tn=$('#tryName'),lb=$('#lf-biz'),cta=$('#tryCta');
tn&&tn.addEventListener('input',()=>{setBiz(tn.value);if(cta)cta.dataset.biz=tn.value.trim();});
lb&&lb.addEventListener('input',()=>setBiz(lb.value||(tn&&tn.value)||''));
addEventListener('load',()=>ScrollTrigger.refresh());
window.__fw={S,show,render:D,ST:ScrollTrigger,get shown(){return shown}};
}
