/* Ferryline harbor world: real sky, real water, the city across the bay, and the phone that carries your site over. */
import * as THREE from 'three';
import {Water} from 'three/addons/objects/Water.js';
import {Sky} from 'three/addons/objects/Sky.js';

const FW=window.FW=window.FW||{};
const cv=document.getElementById('world');
const coarse=matchMedia('(pointer:coarse)').matches||innerWidth<700;
const reduce=matchMedia('(prefers-reduced-motion:reduce)').matches;
let renderer;
try{
  renderer=new THREE.WebGLRenderer({canvas:cv,antialias:!coarse,powerPreference:'high-performance',alpha:false});
  if(!renderer.getContext())throw new Error('no gl');
}catch(e){FW.fail&&FW.fail('nogl');throw e}
renderer.toneMapping=THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure=.5;
const scene=new THREE.Scene();
const cam=new THREE.PerspectiveCamera(38.2,1,.5,40000);
const EYE=new THREE.Vector3(0,2.3,18),HOVER=new THREE.Vector3(0,2.72,0);
cam.position.copy(EYE);cam.lookAt(HOVER);

const pause=()=>new Promise(r=>setTimeout(r,0)); /* setup is split into short steps so the page never freezes while it loads */

/* ---------- sky ---------- */
const sky=new Sky();sky.scale.setScalar(30000);scene.add(sky);
sky.onBeforeRender=(r,sc,c)=>{sky.material.uniforms.showSunDisc.value=c===cam?1:0}; /* no mirrored sun disc: the water shows a glitter path instead */
const SU=sky.material.uniforms;
SU.turbidity.value=10;SU.rayleigh.value=3.2;SU.mieCoefficient.value=.006;SU.mieDirectionalG.value=.82;
SU.cloudCoverage.value=.34;SU.cloudDensity.value=.5;SU.cloudElevation.value=.55;SU.cloudScale.value=.00022;
const sun=new THREE.Vector3();
const lerp=(a,b,t)=>a+(b-a)*t,cl=(v,a,b)=>v<a?a:v>b?b:v,ss=(a,b,v)=>{v=cl((v-a)/(b-a),0,1);return v*v*(3-2*v)};
const AZ=180-(FW.sunAz!==undefined?FW.sunAz:9.5);
/* the evening, from sun-on-the-water (0) to night (1) */
function evening(t,U){const D=FW.dbg||{};
  /* one mood all the way down: the sunset slowly deepens into dark purple. No bright peach or pink stages in between */
  const el=D.el!==undefined?D.el:lerp(.62,-1.6,ss(0,.5,t));
  sun.setFromSphericalCoords(1,THREE.MathUtils.degToRad(90-el),THREE.MathUtils.degToRad(AZ));U.sunPosition.value.copy(sun);
  const n=D.n!==undefined?D.n:ss(0,.6,t),g=D.g!==undefined?D.g:ss(.04,.34,t)*(1-ss(.5,1,t)*.72);
  U.uDim.value=D.dim!==undefined?D.dim:1-ss(.03,.5,t)*.997;
  const tz=D.tz||[.5,.4,1.5];U.uTint.value.set(tz[0],tz[1],tz[2]);
  U.uNightA.value.set(.017,.009,.052).multiplyScalar(n*(D.na||1));U.uNightB.value.set(.055,.024,.105).multiplyScalar(n*(D.nb||1));
  U.uGlow.value.set(1,lerp(.34,.2,ss(.4,1,t)),lerp(.1,.22,ss(.4,1,t))).multiplyScalar(g*(D.gs||1.25));
  return{el,n,day:1-ss(.1,.6,t)}}
/* ---------- water ---------- */
const wn=new THREE.TextureLoader().load(FW.base+'img/waternormals.jpg',t=>{t.wrapS=t.wrapT=THREE.RepeatWrapping;FW._wn=1});
wn.wrapS=wn.wrapT=THREE.RepeatWrapping;
const water=new Water(new THREE.PlaneGeometry(12000,12000,12,12),{textureWidth:coarse?384:768,textureHeight:coarse?384:768,waterNormals:wn,sunDirection:new THREE.Vector3(0,1,0),sunColor:0xffffff,waterColor:0x06202a,distortionScale:.9});
water.rotation.x=-Math.PI/2;scene.add(water);
const WU=water.material.uniforms;WU.size.value=11;

/* ---------- stars ---------- */
const stars=(()=>{const n=coarse?700:1400,p=new Float32Array(n*3),c=new Float32Array(n*3);let s=7;const r=()=>(s=(s*16807)%2147483647)/2147483647;
  for(let i=0;i<n;i++){const u=r(),v=r()*.9+.06,th=u*Math.PI*2,y=v,q=Math.sqrt(1-y*y);p[i*3]=Math.cos(th)*q*20000;p[i*3+1]=y*20000;p[i*3+2]=Math.sin(th)*q*20000;const b=.35+r()*r()*.9,w=r();c[i*3]=b*(.9+w*.1);c[i*3+1]=b*.93;c[i*3+2]=b*(1-w*.12)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(p,3));g.setAttribute('color',new THREE.BufferAttribute(c,3));
  const m=new THREE.PointsMaterial({size:coarse?1.6:1.9,sizeAttenuation:false,vertexColors:true,transparent:true,opacity:0,depthWrite:false,toneMapped:false,fog:false});
  const o=new THREE.Points(g,m);o.frustumCulled=false;scene.add(o);return o})();

/* ---------- the city across the water (drawn once, far away, in haze) ---------- */
const city=(()=>{
  const W=4096,H=512,a=document.createElement('canvas'),b=document.createElement('canvas');a.width=b.width=W;a.height=b.height=H;
  const g=a.getContext('2d'),l=b.getContext('2d');let s=11;const r=()=>(s=(s*16807)%2147483647)/2147483647;
  const tone=v=>'rgb('+Math.round(v*255)+',0,0)';
  const WARM=['#ffd9a0','#ffc978','#fff1d6','#ffe2b0','#cfe4ff','#ffb860'];
  function win(x,y,w,h,den,cw,ch){den*=.35+r()*.9;for(let yy=y+3;yy<y+h-3;yy+=ch)for(let xx=x+2;xx<x+w-2;xx+=cw){if(r()<den){l.fillStyle=WARM[(r()*WARM.length)|0];l.globalAlpha=.45+r()*.55;l.fillRect(xx,yy,cw-1.4,ch-1.8)}}l.globalAlpha=1}
  function beacon(x,y){l.fillStyle='#ff3b30';l.beginPath();l.arc(x,y,2.2,0,7);l.fill()}
  function bld(x,w,h,v,den,top){const y=H-h;g.fillStyle=tone(v);g.fillRect(x,y,w,h);
    if(top===1){g.fillRect(x+w*.2,y-h*.06,w*.6,h*.06);g.fillRect(x+w*.4,y-h*.1,w*.2,h*.05)}
    if(top===2){g.beginPath();g.moveTo(x,y);g.lineTo(x+w*.5,y-w*.9);g.lineTo(x+w,y);g.fill();g.fillRect(x+w*.5-1,y-w*.9-h*.12,2,h*.12);beacon(x+w*.5,y-w*.9-h*.12)}
    if(top===3){g.beginPath();g.moveTo(x,y);g.lineTo(x+w,y-w*.45);g.lineTo(x+w,y);g.fill()}
    if(top===4){g.fillRect(x+w*.5-1.5,y-h*.16,3,h*.16);beacon(x+w*.5,y-h*.16)}
    win(x,y,w,h,den,v>.8?5:4,v>.8?7:6)}
  /* far shore, low and long */
  for(let x=0;x<W;){const w=7+r()*20,h=5+r()*r()*30;bld(x,w,h,.14,.12,0);x+=w*(.8+r()*.9)}
  for(let x=0;x<W;){const w=9+r()*26,h=8+r()*r()*r()*74;bld(x,w,h,.32,.2,r()<.08?4:0);x+=w*(.7+r()*.8)}
  /* mid city */
  for(let x=1500;x<3950;){const w=13+r()*26,c=1-Math.abs((x-2750)/1300),h=26+r()*120*Math.max(.2,c)+c*46;bld(x,w,h,.6,.3,r()<.22?1:r()<.1?4:0);x+=w*(.7+r()*.55)}
  /* downtown */
  const T=[[2330,44,236,1],[2392,52,300,0],[2456,40,262,3],[2512,58,342,1],[2590,46,286,0],[2700,60,318,4],[2776,42,250,0],[2832,54,372,2],[2900,48,292,1],[2966,40,226,0],[3020,56,266,3],[3096,44,214,0],[2250,50,196,0],[3160,48,182,1]];
  T.forEach(t=>bld(t[0],t[1],t[2],1,.34,t[3]));
  /* the tall one: tapered, with a spire */
  (()=>{const x=2634,w=58,h=408,y=H-h;g.fillStyle=tone(1);g.beginPath();g.moveTo(x,H);g.lineTo(x+w*.1,y+h*.5);g.lineTo(x+w*.22,y);g.lineTo(x+w*.78,y);g.lineTo(x+w*.9,y+h*.5);g.lineTo(x+w,H);g.fill();g.fillRect(x+w*.5-1.6,y-78,3.2,78);win(x+6,y+8,w-12,h-8,.38,5,7);beacon(x+w*.5,y-78)})();
  /* the bridge on the left: two towers, one long cable */
  (()=>{const deck=H-44,t1=560,t2=1340,top=H-156,tw=24;g.fillStyle=tone(.86);g.strokeStyle=tone(.86);
    g.fillRect(0,deck,1720,7);
    [t1,t2].forEach(x=>{g.fillRect(x-tw/2,top,7,H-top);g.fillRect(x+tw/2-7,top,7,H-top);g.fillRect(x-tw/2,top,tw,10);g.fillRect(x-tw/2,top+40,tw,7);g.fillRect(x-tw/2,deck-24,tw,7);
      beacon(x-tw/2+4,top-2);beacon(x+tw/2-4,top-2)});
    const cab=(x0,y0,x1,y1,sag)=>{const pts=[];for(let i=0;i<=60;i++){const u=i/60,x=x0+(x1-x0)*u,y=y0+(y1-y0)*u+sag*4*u*(1-u);pts.push([x,y])}return pts};
    const drawC=pts=>{g.lineWidth=2.6;g.beginPath();pts.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.stroke();g.lineWidth=1;pts.forEach((p,i)=>{if(i%2===0){g.beginPath();g.moveTo(p[0],p[1]);g.lineTo(p[0],deck);g.stroke()}
      if(i%3===0){l.fillStyle='#fff3d2';l.beginPath();l.arc(p[0],p[1]-1,1.7,0,7);l.fill()}})};
    drawC(cab(t1,top+4,t2,top+4,deck-top-18));drawC(cab(60,deck-6,t1,top+4,30));drawC(cab(t2,top+4,1720,deck-4,28));
    for(let x=20;x<1720;x+=13){l.fillStyle=r()<.5?'#ffe9b8':'#ffd08a';l.globalAlpha=.8;l.fillRect(x,deck-2,2.2,2.2)}l.globalAlpha=1})();
  /* soften both ends into haze */
  g.globalCompositeOperation='destination-out';let gr=g.createLinearGradient(0,0,170,0);gr.addColorStop(0,'#000');gr.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=gr;g.fillRect(0,0,170,H);
  gr=g.createLinearGradient(W-170,0,W,0);gr.addColorStop(0,'rgba(0,0,0,0)');gr.addColorStop(1,'#000');g.fillStyle=gr;g.fillRect(W-170,0,170,H);g.globalCompositeOperation='source-over';
  /* glow pass for lights */
  const b2=document.createElement('canvas');b2.width=W;b2.height=H;const l2=b2.getContext('2d');l2.fillStyle='#000';l2.fillRect(0,0,W,H);l2.filter='blur(3px)';l2.globalAlpha=.75;l2.drawImage(b,0,0);l2.filter='none';l2.globalAlpha=1;l2.drawImage(b,0,0);
  const ts=new THREE.CanvasTexture(a),tl=new THREE.CanvasTexture(b2);ts.colorSpace=THREE.NoColorSpace;tl.colorSpace=THREE.SRGBColorSpace;
  [ts,tl].forEach(t=>{t.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());t.generateMipmaps=true;t.minFilter=THREE.LinearMipmapLinearFilter});
  const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,uniforms:{tS:{value:ts},tL:{value:tl},cFar:{value:new THREE.Color()},cNear:{value:new THREE.Color()},cHaze:{value:new THREE.Color()},uSunU:{value:.6},uLit:{value:0},uSweep:{value:0}},
    vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
    fragmentShader:`uniform sampler2D tS,tL;uniform vec3 cFar,cNear,cHaze;uniform float uSunU;uniform float uLit,uSweep;varying vec2 vUv;
      void main(){vec4 s=texture2D(tS,vUv);if(s.a<.01)discard;float sp=1.0-clamp(abs(vUv.x-uSunU)*2.6,0.0,1.0);sp=sp*sp*(3.0-2.0*sp);vec3 col=mix(cFar*(.3+.7*sp),cNear,s.r);col=mix(col,cHaze,pow(1.0-vUv.y,5.0)*.55*(.18+.82*sp));
      float on=smoothstep(0.0,.18,uSweep*1.25-abs(vUv.x-.66)*1.1-.02*sin(vUv.x*700.0));
      col+=texture2D(tL,vUv).rgb*uLit*on*2.6;gl_FragColor=vec4(col,s.a);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      }`});
  m.uniforms.uSunU.value=.5-(Math.tan((AZ-180)*-1*Math.PI/180)*6400-1756)/6800;
  const o=new THREE.Mesh(new THREE.PlaneGeometry(6800,850),m);o.position.set(1756,425-6,-6400);o.scale.x=-1; /* bridge to the right of downtown, open water to the left */o.renderOrder=-1;scene.add(o);return o})();

await pause();

/* ---------- the phone ---------- */
const PH={w:2.44,h:5,t:.27,r:.42};
function rr(w,h,r){const s=new THREE.Shape(),x=-w/2,y=-h/2;s.moveTo(x+r,y);s.lineTo(x+w-r,y);s.absarc(x+w-r,y+r,r,-Math.PI/2,0);s.lineTo(x+w,y+h-r);s.absarc(x+w-r,y+h-r,r,0,Math.PI/2);s.lineTo(x+r,y+h);s.absarc(x+r,y+h-r,r,Math.PI/2,Math.PI);s.lineTo(x,y+r);s.absarc(x+r,y+r,r,Math.PI,Math.PI*1.5);return s}
function uv01(g,w,h){const p=g.attributes.position,u=g.attributes.uv;for(let i=0;i<p.count;i++)u.setXY(i,p.getX(i)/w+.5,p.getY(i)/h+.5);u.needsUpdate=true;return g}
const G={
  body:(()=>{const b=.055,g=new THREE.ExtrudeGeometry(rr(PH.w-2*b,PH.h-2*b,PH.r-b),{depth:PH.t-2*b,bevelEnabled:true,bevelThickness:b,bevelSize:b,bevelSegments:5,curveSegments:20});g.translate(0,0,-(PH.t-2*b)/2);return g})(),
  glass:new THREE.ShapeGeometry(rr(PH.w-.07,PH.h-.07,PH.r-.035),20),
  screen:uv01(new THREE.ShapeGeometry(rr(PH.w-.2,PH.h-.2,PH.r-.1),20),PH.w-.2,PH.h-.2),
  island:new THREE.ShapeGeometry(rr(.62,.19,.095),10),
  btn:new THREE.BoxGeometry(.035,.5,.09),
  bump:(()=>{const g=new THREE.ExtrudeGeometry(rr(1.02,1.02,.3),{depth:.03,bevelEnabled:true,bevelThickness:.025,bevelSize:.025,bevelSegments:3,curveSegments:12});return g})(),
  lens:new THREE.CylinderGeometry(.19,.19,.05,32),ring:new THREE.CylinderGeometry(.215,.215,.04,32),lensGlass:new THREE.CircleGeometry(.15,28)};
const M={
  frame:new THREE.MeshStandardMaterial({color:0x8d8f96,metalness:1,roughness:.3}),
  glass:new THREE.MeshStandardMaterial({color:0x040406,metalness:0,roughness:.06}),
  back:new THREE.MeshStandardMaterial({color:0x1c1e25,metalness:.2,roughness:.42}),
  bump:new THREE.MeshStandardMaterial({color:0x23262e,metalness:.3,roughness:.3}),
  ring:new THREE.MeshStandardMaterial({color:0x9a9ca3,metalness:1,roughness:.25}),
  lens:new THREE.MeshStandardMaterial({color:0x05060a,metalness:.1,roughness:.04}),
  sheen:new THREE.MeshStandardMaterial({color:0x000000,metalness:0,roughness:.07,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,envMapIntensity:.55})};
const SW=540,SH=1108;
function mkPhone(){
  const g=new THREE.Group(),o={g,layers:[],cv:[],tx:[]};
  g.add(new THREE.Mesh(G.body,M.frame));
  const fz=PH.t/2+.002;
  const gl=new THREE.Mesh(G.glass,M.glass);gl.position.z=fz;g.add(gl);
  const bk=new THREE.Mesh(G.glass,M.back);bk.rotation.y=Math.PI;bk.position.z=-fz;g.add(bk);
  for(let i=0;i<4;i++){const c=document.createElement('canvas');c.width=SW;c.height=SH;const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());
    /* 0 background + picture, 1 words, 2 buttons and cards, 3 the blueprint */
    const m=new THREE.MeshBasicMaterial({map:t,toneMapped:false,transparent:i>0,depthWrite:i===0});const s=new THREE.Mesh(G.screen,m);s.position.z=fz+.004;s.renderOrder=2+(i===3?.5:i);g.add(s);o.layers.push(s);o.cv.push(c);o.tx.push(t)}
  o.layers[3].visible=false;
  const sh=new THREE.Mesh(G.screen,M.sheen);sh.position.z=fz+.016;sh.renderOrder=8;g.add(sh);o.sheen=sh;
  const isl=new THREE.Mesh(G.island,new THREE.MeshBasicMaterial({color:0x020203}));isl.position.set(0,PH.h/2-.36,fz+.018);isl.renderOrder=9;g.add(isl);o.isl=isl;
  [[PH.w/2+.01,.75,.5],[-PH.w/2-.01,1.15,.3],[-PH.w/2-.01,.6,.5]].forEach(b=>{const m=new THREE.Mesh(G.btn,M.frame);m.position.set(b[0],b[1],0);m.scale.y=b[2]/.5;g.add(m)});
  const bp=new THREE.Mesh(G.bump,M.bump);bp.rotation.y=Math.PI;bp.position.set(.52,PH.h/2-.74,-fz);g.add(bp);
  [[.3,.22],[-.22,-.24],[.3,-.24]].forEach((p,i)=>{if(i===2){const f=new THREE.Mesh(new THREE.CircleGeometry(.07,16),new THREE.MeshStandardMaterial({color:0xf3e9c8,roughness:.5}));f.rotation.y=Math.PI;f.position.set(.52+.24,PH.h/2-.74+.24,-fz-.058);g.add(f)}
    const x=.52+(i===0?-.24:i===1?.22:-.24),y=PH.h/2-.74+(i===0?.22:i===1?-.2:-.22);if(i===2)return;
    const rg=new THREE.Mesh(G.ring,M.ring);rg.rotation.x=Math.PI/2;rg.position.set(x,y,-fz-.07);g.add(rg);
    const ln=new THREE.Mesh(G.lens,M.lens);ln.rotation.x=Math.PI/2;ln.position.set(x,y,-fz-.085);g.add(ln)});
  return o}
const phones=[mkPhone(),mkPhone(),mkPhone(),mkPhone()];
const rig=new THREE.Group();scene.add(rig);phones.forEach(p=>rig.add(p.g));
FW.phones=phones;FW.SW=SW;FW.SH=SH;
FW.paint=i=>{phones[i].tx.forEach(t=>t.needsUpdate=true)};

await pause();

/* ---------- light ---------- */
const sunL=new THREE.DirectionalLight(0xffffff,1);scene.add(sunL);
const hemi=new THREE.HemisphereLight(0x8fa6d8,0x0a1020,.5);scene.add(hemi);
const fill=new THREE.DirectionalLight(0xbfd0ff,.5);fill.position.set(-4,5,12);scene.add(fill);
/* sky-lit reflections for four times of the evening */
const pm=new THREE.PMREMGenerator(renderer),envScene=new THREE.Scene();
const envs=[];
{const sk=new Sky();sk.scale.setScalar(1000);const u=sk.material.uniforms;['turbidity','rayleigh','mieCoefficient','mieDirectionalG','cloudCoverage','cloudDensity','cloudElevation','cloudScale'].forEach(k=>u[k].value=SU[k].value);envScene.add(sk);const gd=new THREE.Mesh(new THREE.CircleGeometry(900,24),new THREE.MeshBasicMaterial());gd.rotation.x=-Math.PI/2;gd.position.y=-6;envScene.add(gd);
  for(const [t,c] of [[0,[1.5,.62,.24]],[.3,[.6,.2,.16]],[.55,[.14,.06,.14]],[1,[.03,.02,.07]]]){gd.material.color.setRGB(c[0],c[1],c[2]);evening(t,u);envs.push(pm.fromScene(envScene,0,.1,2000).texture);await pause()}
  sk.material.dispose();sk.geometry.dispose();gd.geometry.dispose()}
let envI=-1;

/* ---------- state ---------- */
const S=FW.S={tod:0,k:1.2,sx:.5,sy:.5,ry:-.5,rx:.06,rz:0,wire:0,l1:1,l2:1,ring:0,sel:0,lit:1,sweep:0,depart:0,dip:0};
const C=FW.C=Object.assign({},S);
const cA=new THREE.Color(),cB=new THREE.Color();
let W=1,H=1,dpr=1,T=0;
function size(force){const w=cv.clientWidth||innerWidth,h=cv.clientHeight||innerHeight;if(!force&&w===W)return;W=w;H=h;renderer.setPixelRatio(dpr);renderer.setSize(W,H,false);cam.aspect=W/H}
function apply(dt){
  const D=FW.dbg||{};if(D.cc!==undefined)SU.cloudCoverage.value=D.cc;if(D.ray)SU.rayleigh.value=D.ray;if(D.tur)SU.turbidity.value=D.tur;if(D.ws)WU.size.value=D.ws;if(D.wd)WU.distortionScale.value=D.wd;
  const ev=evening(C.tod,SU),day=ev.day,night=ev.n;
  WU.sunDirection.value.copy(sun).normalize();
  cA.setRGB(1,.5,.26);cB.setRGB(.8,.42,.6);WU.sunColor.value.copy(cA).lerp(cB,1-day).multiplyScalar(lerp(.04,1,day));
  cA.set(0x14121f);cB.set(0x06030b);WU.waterColor.value.copy(cA).lerp(cB,night);
  renderer.toneMappingExposure=D.exp||lerp(.27,.46,ss(.1,.7,C.tod));
  stars.material.opacity=ss(.5,.9,C.tod)*.95;
  sunL.position.copy(sun).multiplyScalar(50);cA.setRGB(1,.6,.36);sunL.color.copy(cA);sunL.intensity=day*4.2;
  hemi.intensity=lerp(.9,.2,night);fill.intensity=lerp(.9,.5,night);
  const ei=C.tod<.16?0:C.tod<.42?1:C.tod<.7?2:3;if(ei!==envI){envI=ei;scene.environment=envs[ei]}
  scene.environmentIntensity=lerp(2.2,2.2,night);
  const cu=city.material.uniforms,dk=ss(.08,.5,C.tod),nt=ss(.45,1,C.tod);cA.setRGB(.62,.26,.2);cB.setRGB(.12,.055,.14);cA.lerp(cB,dk);cB.setRGB(.022,.014,.045);cu.cFar.value.copy(cA).lerp(cB,nt);
  cA.setRGB(.16,.07,.085);cB.setRGB(.04,.022,.06);cA.lerp(cB,dk);cB.setRGB(.008,.006,.018);cu.cNear.value.copy(cA).lerp(cB,nt);
  cA.setRGB(1.5,.55,.22);cB.setRGB(.5,.14,.16);cA.lerp(cB,dk);cB.setRGB(.06,.03,.09);cu.cHaze.value.copy(cA).lerp(cB,nt);cu.uLit.value=C.lit;cu.uSweep.value=C.sweep;
  /* framing: ONE view of the harbor for the whole story. The page sets it once (FW.cam) and it never pans, zooms or changes light */
  const F=FW.cam||{k:C.k,sx:C.sx,sy:C.sy};view(F.k,F.sx,F.sy);
  /* phones: one in front, the others fan out behind it when the ring opens */
  const bob=reduce?0:Math.sin(T*.6)*.028,R=FW.ringR||4.6,xm=FW.ringX||1;
  const gone=C.depart>.985;
  phones.forEach((p,i)=>{let sl=((i-C.sel+2)%4+4)%4-2;const ab=Math.abs(sl),w=cl(1-ab,0,1);
    const on=!gone&&(C.ring>.012?ab<1.8:ab<.5);p.g.visible=on;if(!on)return;
    const a=sl*.8*C.ring,fade=1-ss(1.35,1.8,ab);
    p.g.position.set(R*Math.sin(a)*xm,bob*(i%2?-1:1)*(1-w*.0),-R*(1-Math.cos(a))*1.5-(1-w)*.02-C.dip*w*1.4);
    p.g.rotation.set(C.rx*w,C.ry*w-a*.42,C.rz*w);p.g.scale.setScalar(Math.max(.001,fade));
    const L=p.layers,z0=PH.t/2+.006,e1=(1-C.l1)*w,e2=(1-C.l2)*w,wv=C.wire*w;
    L[1].position.z=z0+.003+e1*1.05;L[2].position.z=z0+.006+e2*2.1;L[3].position.z=z0+.0015;
    L[3].visible=wv>.004;L[3].material.opacity=wv;
    L[1].material.opacity=1-w*(1-ss(.02,.5,C.l1));L[2].material.opacity=1-w*(1-ss(.02,.5,C.l2));
    const open=e1>.01||e2>.01||wv>.01;p.sheen.visible=!open;p.isl.visible=true});
  /* docked, the phone changes size by itself (the harbor keeps its scale). Drawn on top (floating), the second pass frames it */
  rig.position.set(0,HOVER.y,0);rig.scale.setScalar(floating?1:Math.min(1.06,Math.max(.001,C.k/F.k)));
}
function view(k,sx,sy){const fw=W*k,fh=H*k;cam.setViewOffset(fw,fh,fw/2-sx*W,fh/2-sy*H,W,H)}
let floating=false,mis=0;
const BG=[sky,water,city,stars];
function paint(){
  if(!floating){rig.visible=true;renderer.render(scene,cam);return}
  rig.visible=false;renderer.render(scene,cam);
  rig.visible=true;BG.forEach(o=>o.visible=false);view(C.k,C.sx,C.sy);renderer.autoClear=false;renderer.clearDepth();renderer.render(scene,cam);renderer.autoClear=true;BG.forEach(o=>o.visible=true)}
let drops=0,acc=0,fr=0,warm=14,lite=0,slowN=0,dead=0;const force=/[?&]3d=1/.test(location.search);
function frame(now){
  raf=0;const dt=Math.min(.05,(now-(frame.l||now))/1000);frame.l=now;T+=dt;
  if(FW.tick)FW.tick(dt,S);
  const sn=FW.snap,q=1-Math.exp(-dt*(sn?60:5.5));for(const k in S)C[k]+=(S[k]-C[k])*q;FW.snap=0;if(S.k<.04&&C.k<.06){C.sx=S.sx;C.sy=S.sy}
  /* the phone only changes between docked and floating while it is too small to see */
  const want=!!FW.float;if(want!==floating){mis+=dt;if(sn||C.k<.07||mis>.35){floating=want;mis=0}}else mis=0;
  WU.time.value+=dt*(reduce?0:.3);SU.time.value+=dt*(reduce?0:.55);
  apply(dt);paint();
  /* stay smooth: if frames run long, lower the sharpness first, then drop the clouds */
  if(warm>0)warm--;else if(!force){acc+=dt;fr++;if(fr===24){const avg=acc/24;
    if(avg>.0215){slowN++;if(slowN>=2){
      if(dpr>1&&drops<4){dpr=Math.max(1,dpr-(avg>.03?.6:.3));drops++;slowN=0;size(true)}
      else if(!lite){lite=1;slowN=0;SU.cloudCoverage.value=0}
      else if(avg>.036&&slowN>=4){dead=1;FW.fail&&FW.fail('slow');return} /* still too slow for this device: show the still harbor instead of a laggy one */}}else slowN=0;
    acc=0;fr=0}}
  if(!FW.ready){FW.ready=1;FW.onready&&FW.onready()}
  if(!FW.manual&&vis&&!FW.sleep)raf=requestAnimationFrame(frame)}
let raf=0,vis=true;
function kick(){if(!raf&&vis&&!dead&&!FW.manual&&!FW.sleep)raf=requestAnimationFrame(frame)}
FW.draw=o=>{if(o&&o.dbg)FW.dbg=o.dbg;Object.assign(S,o||{});Object.assign(C,S);T=(o&&o.T)||T;WU.time.value=T*.3;floating=!!FW.float;size();apply(0);paint()};
FW.size=size;
document.addEventListener('visibilitychange',()=>{vis=!document.hidden;frame.l=0;kick()});
addEventListener('resize',()=>{size();kick()});
dpr=Math.min(devicePixelRatio||1,coarse?2:2);size(true);
FW.view=()=>({W,H,dpr,lite});
FW.kick=kick;
if(FW.manual){FW.draw();FW.ready=1;FW.onready&&FW.onready()}else kick();
