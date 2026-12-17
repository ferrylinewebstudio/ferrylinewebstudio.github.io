/* MONI Capital: the crown, cast in solid gold. Built from the MONI emblem; gold coins stack with the amount. */
import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';

const MC=window.MC=window.MC||{};
const EMB={"L": [[106, 505], [127, 160], [376, 505], [376, 536.2], [317.1, 572.0], [156, 334], [150, 519], [134, 522], [112, 512]], "R": [[376, 505.0], [643, 155], [659, 360], [666, 585], [686, 600], [748, 606], [752, 614], [558, 616], [562, 606], [584, 590], [580, 369], [577, 322], [457.5, 486.7], [376, 536.2]], "V": [[317.1, 572.0], [355, 628], [457.5, 486.7]], "T": [["left", 281, 329, 216, 470, -30, 44], ["center", 369, 416, 134, 470, -12, 46], ["front", 344, 392, 276, 470, 16, 40], ["right", 455, 522, 220, 470, -24, 48]], "SB": [[386, 414, 100, 134], [396, 412, 86, 100]], "SPIRE": [408.5, 8, 86], "SW": [[67, 440, 1], [44, 474, 5], [46, 514, 9], [80, 546, 11], [150, 544, 12], [225, 526, 12], [300, 506, 12], [375, 481, 12], [450, 455, 12], [525, 432, 11], [600, 413, 10], [675, 402, 8], [740, 404, 5], [796, 416, 1]], "SW2": [[5, 500, 1], [14, 545, 4], [35, 580, 6], [90, 603, 7], [140, 596, 6], [186, 562, 1.5]]};
const cv=document.getElementById('gl');
const coarse=matchMedia('(pointer:coarse)').matches||innerWidth<700;
const reduce=matchMedia('(prefers-reduced-motion:reduce)').matches;
const pause=()=>new Promise(r=>setTimeout(r,0));
let renderer;
try{renderer=new THREE.WebGLRenderer({canvas:cv,antialias:true,alpha:true,powerPreference:'high-performance'});if(!renderer.getContext())throw 0}
catch(e){MC.fail&&MC.fail();throw e}
cv.addEventListener('webglcontextlost',function(ev){ev.preventDefault();MC.fail&&MC.fail();try{dead=1}catch(_){}},false);
renderer.setClearColor(0x000000,0);
renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.05;
const scene=new THREE.Scene();
const FOV=26,DIST=22;
const cam=new THREE.PerspectiveCamera(FOV,1,1,80);cam.position.set(0,0,DIST);cam.lookAt(0,0,0);
const VIS_H=2*DIST*Math.tan(THREE.MathUtils.degToRad(FOV/2));

/* ---------- studio: soft boxes that the gold reflects ---------- */
const pm=new THREE.PMREMGenerator(renderer);
function studio(rim){const s=new THREE.Scene();s.background=new THREE.Color(0x040405);
  const box=(w,h,x,y,z,k,c)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({side:THREE.DoubleSide}));m.material.color.setRGB(c[0]*k,c[1]*k,c[2]*k);m.position.set(x,y,z);m.lookAt(0,0,0);s.add(m)};
  box(9,3.2,0,8,3,7,[1,.93,.82]);          /* key, overhead */
  box(1.4,10,-8,1,3,5.5,[1,.95,.88]);      /* left strip */
  box(1.2,10,8,-.5,2,4,[1,.9,.78]);        /* right strip */
  box(12,.9,0,-4,8,2.2,[1,.86,.7]);        /* low front sweep */
  box(4,7,6,2,-7,4.5,rim);                 /* rim from behind */
  box(4,7,-6,-1,-7,2.5,[1,.82,.6]);
  /* a big soft wall behind the camera, bright at the top: this is what the flat gold faces mirror */
  {const c=document.createElement('canvas');c.width=8;c.height=256;const x=c.getContext('2d');const g=x.createLinearGradient(0,0,0,256);
   g.addColorStop(0,'#fff');g.addColorStop(.35,'#cdc6bb');g.addColorStop(.62,'#2a3150');g.addColorStop(.8,'#7f8fb8');g.addColorStop(1,'#0a0e1c');x.fillStyle=g;x.fillRect(0,0,8,256);
   const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;const m=new THREE.Mesh(new THREE.PlaneGeometry(26,16),new THREE.MeshBasicMaterial({map:t,side:THREE.DoubleSide}));
   m.material.color.setRGB(3.1,3,2.9);m.position.set(0,1,14);m.lookAt(0,0,0);s.add(m)}
  const t=pm.fromScene(s,.035,.1,60).texture;s.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material)o.material.dispose()});return t}
scene.environment=studio([1,.75,.5]);
await pause();

/* ---------- materials ---------- */
function canvasTex(w,h,draw,srgb){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);if(srgb)t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());return t}
/* fine polishing marks so the gold is not a perfect mirror */
const rough=canvasTex(256,256,(x,w,h)=>{const d=x.createImageData(w,h);let s=9;const r=()=>(s=(s*16807)%2147483647)/2147483647;
  for(let j=0;j<h;j++){let row=r()*20;for(let i=0;i<w;i++){const v=150+row+r()*40;const k=(j*w+i)*4;d.data[k]=d.data[k+1]=d.data[k+2]=v;d.data[k+3]=255}}x.putImageData(d,0,0)});
const GOLD=new THREE.Color().setRGB(1,.6,.28);
const gold=new THREE.MeshStandardMaterial({color:GOLD,metalness:1,roughness:.22,roughnessMap:rough,envMapIntensity:1.15});
const goldDark=gold.clone();goldDark.color.setRGB(.9,.5,.22);goldDark.roughness=.3;
const GOLDD=goldDark.color.clone(),PLAT=new THREE.Color().setRGB(.9,.91,.94),PLATD=new THREE.Color().setRGB(.72,.74,.79);
const glass=new THREE.MeshPhysicalMaterial({color:0x0b0b0e,metalness:0,roughness:.06,clearcoat:1,clearcoatRoughness:.04,envMapIntensity:1.6});
/* window lines for the towers */
const fins=canvasTex(128,256,(x,w,h)=>{x.fillStyle='rgb(128,128,255)';x.fillRect(0,0,w,h);
  for(let i=0;i<w;i+=16){x.fillStyle='rgb(96,128,235)';x.fillRect(i,0,2,h);x.fillStyle='rgb(160,128,235)';x.fillRect(i+2,0,2,h)}
  for(let j=0;j<h;j+=18){x.fillStyle='rgb(128,150,240)';x.fillRect(0,j,w,1)}});
const tower=gold.clone();tower.normalMap=fins;tower.normalScale=new THREE.Vector2(.35,.35);tower.roughness=.26;

/* ---------- the emblem ---------- */
const S=100,YC=318,XC=400;
const P=(x,y)=>new THREE.Vector2((x-XC)/S,(YC-y)/S);
const emb=new THREE.Group();scene.add(emb);
const inner=new THREE.Group();emb.add(inner);
const DEPTH=.42;
function slab(poly,mat,depth=DEPTH,bevel=.05){const sh=new THREE.Shape(poly.map(p=>P(p[0],p[1])));
  const g=new THREE.ExtrudeGeometry(sh,{depth,bevelEnabled:true,bevelThickness:bevel,bevelSize:bevel*.8,bevelSegments:4,curveSegments:8});
  g.translate(0,0,-depth/2);g.computeBoundingBox();const c=new THREE.Vector3();g.boundingBox.getCenter(c);g.translate(-c.x,-c.y,0);
  const m=new THREE.Mesh(g,mat);const piv=new THREE.Group();piv.position.set(c.x,c.y,0);piv.add(m);piv.userData.home=piv.position.clone();inner.add(piv);return piv}
const partL=slab(EMB.L,gold),partR=slab(EMB.R,gold),partV=slab(EMB.V,glass,.3,.03);
partV.position.z-=.02;partV.userData.home.z-=.02;
/* towers: real boxes that rise out of the M */
const towers=new THREE.Group();inner.add(towers);const towerList=[];
const BASE=(YC-470)/S;
function tw(x0,x1,top,base,z,d,parent,mat=tower){const w=(x1-x0)/S,h=(base-top)/S;
  const g=new RoundedBoxGeometry(w,h,d/S,2,.012);g.translate(0,h/2,0);const m=new THREE.Mesh(g,mat);
  m.position.set(((x0+x1)/2-XC)/S,(YC-base)/S,z/S);parent.add(m);return m}
EMB.T.forEach(t=>{const g=new THREE.Group();g.position.y=BASE;towers.add(g);const m=tw(t[1],t[2],t[3],470,t[5],t[6],g);m.position.y=0;
  if(t[0]==='center'){EMB.SB.forEach(b=>{const s=tw(b[0],b[1],b[2],b[3],t[5],t[6]*.8,g);s.position.y=(470-b[3])/S});
    const sp=new THREE.Mesh(new THREE.ConeGeometry(.028,(EMB.SPIRE[2]-EMB.SPIRE[1])/S,10),gold);sp.position.set((EMB.SPIRE[0]-XC)/S,(470-(EMB.SPIRE[1]+EMB.SPIRE[2])/2)/S,t[5]/S);g.add(sp)}
  towerList.push(g)});
towers.position.z=-.02;
/* the swoosh: a gold ribbon that bows toward you */
function ribbon(pts,zf,th,mat){const n=pts.length,c3=[],wd=[];
  pts.forEach((p,i)=>{const u=i/(n-1);const v=P(p[0],p[1]);c3.push(new THREE.Vector3(v.x,v.y,zf(u)));wd.push(p[2]/S)});
  const curve=new THREE.CatmullRomCurve3(c3,false,'centripetal');const SEG=coarse?120:200,RAD=14;
  const pos=[],idx=[],t=new THREE.Vector3(),nrm=new THREE.Vector3(),bin=new THREE.Vector3(),Z=new THREE.Vector3(0,0,1);
  for(let i=0;i<=SEG;i++){const u=i/SEG;const c=curve.getPointAt(u);curve.getTangentAt(u,t);
    nrm.crossVectors(t,Z).normalize();bin.crossVectors(nrm,t).normalize();
    const f=u*(n-1),k=Math.min(n-2,Math.floor(f)),w=wd[k]+(wd[k+1]-wd[k])*(f-k),tt=th*Math.min(1,w/.05+.25);
    for(let j=0;j<RAD;j++){const a=j/RAD*Math.PI*2;pos.push(c.x+nrm.x*Math.cos(a)*w+bin.x*Math.sin(a)*tt,c.y+nrm.y*Math.cos(a)*w+bin.y*Math.sin(a)*tt,c.z+nrm.z*Math.cos(a)*w+bin.z*Math.sin(a)*tt)}}
  for(let i=0;i<SEG;i++)for(let j=0;j<RAD;j++){const a=i*RAD+j,b=i*RAD+(j+1)%RAD,c=a+RAD,d=b+RAD;idx.push(a,c,b,b,c,d)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();
  const m=new THREE.Mesh(g,mat);m.userData.full=idx.length;inner.add(m);return m}
const sw1=ribbon(EMB.SW.map(p=>[p[0],p[1],p[2]*1.35]),u=>-.15+1.05*Math.pow(Math.sin(Math.PI*u),.55),.085,gold);
const sw2=ribbon(EMB.SW2.map(p=>[p[0],p[1],p[2]*1.3]),u=>.1+.35*Math.sin(Math.PI*u),.06,gold);
await pause();

/* ---------- coins ---------- */
const coinGeo=new THREE.CylinderGeometry(.62,.62,.1,96,1);
const reed=canvasTex(512,8,(x,w,h)=>{for(let i=0;i<w;i++){const v=Math.round(128+100*Math.sin(i/w*Math.PI*2*6));x.fillStyle=`rgb(${v},128,255)`;x.fillRect(i,0,1,h)}});reed.repeat.set(16,1);
const coinSide=gold.clone();coinSide.roughnessMap=null;coinSide.roughness=.24;coinSide.normalMap=reed;coinSide.normalScale=new THREE.Vector2(.32,.32);
const coinFace=gold.clone();coinFace.roughness=.16;coinFace.roughnessMap=null;
const flatN=new THREE.DataTexture(new Uint8Array([128,128,255,255]),1,1);flatN.needsUpdate=true;coinFace.normalMap=flatN;
const coin=new THREE.InstancedMesh(coinGeo,[coinSide,coinFace,coinFace],60);coin.count=0;coin.frustumCulled=false;
const coins=new THREE.Group();coins.add(coin);scene.add(coins);
/* the face: a raised rim and the MONI crown, pressed in */
{const im=new Image();im.onload=()=>{const N=512,c=document.createElement('canvas');c.width=c.height=N;const x=c.getContext('2d');
  x.fillStyle='#000';x.fillRect(0,0,N,N);const g=x.createRadialGradient(N/2,N/2,N*.43,N/2,N/2,N*.5);g.addColorStop(0,'#000');g.addColorStop(.25,'#fff');g.addColorStop(.85,'#fff');g.addColorStop(1,'#888');
  x.fillStyle=g;x.beginPath();x.arc(N/2,N/2,N*.5,0,7);x.fill();x.strokeStyle='#bbb';x.lineWidth=3;x.beginPath();x.arc(N/2,N/2,N*.4,0,7);x.stroke();
  const w=N*.62,h=w*im.height/im.width;x.save();x.translate(N/2,N/2);x.rotate(-Math.PI/2);x.globalCompositeOperation='lighter';
  const t=document.createElement('canvas');t.width=w;t.height=h;const tx=t.getContext('2d');tx.drawImage(im,0,0,w,h);tx.globalCompositeOperation='source-in';tx.fillStyle='#d8d8d8';tx.fillRect(0,0,w,h);
  x.drawImage(t,-w/2,-h/2);x.restore();
  const src=x.getImageData(0,0,N,N).data,out=x.createImageData(N,N),H=(i,j)=>src[((Math.min(N-1,Math.max(0,j)))*N+Math.min(N-1,Math.max(0,i)))*4]/255;
  for(let j=0;j<N;j++)for(let i=0;i<N;i++){const dx=(H(i+1,j)-H(i-1,j))*2.2,dy=(H(i,j+1)-H(i,j-1))*2.2;const l=Math.hypot(dx,dy,1),k=(j*N+i)*4;
    out.data[k]=(-dx/l*.5+.5)*255;out.data[k+1]=(dy/l*.5+.5)*255;out.data[k+2]=(1/l*.5+.5)*255;out.data[k+3]=255}
  x.putImageData(out,0,0);const tex=new THREE.CanvasTexture(c);tex.anisotropy=8;renderer.initTexture(tex);coinFace.normalMap=tex;coinFace.normalScale=new THREE.Vector2(1,1);MC.coinFace=1};
  im.src=(MC.base||'./')+'img/emblem-sm.png'}
const STACKS=[0,-1,1,-2,2],CAP=12,PITCH=.104;
const cs=[];for(let i=0;i<60;i++){let s=9;const r=()=>(s=(s*16807+i*131)%2147483647)/2147483647;
  const st=STACKS[Math.min(4,Math.floor(i/CAP))],lv=i%CAP;cs.push({x:st*1.42+(r()-.5)*.05,z:Math.abs(st)*-.35+(r()-.5)*.05,ty:lv*PITCH,y:6,v:0,rot:(r()-.5)*.5,tilt:(r()-.5)*.03,sc:0})}
let coinN=0;const _m=new THREE.Matrix4(),_q=new THREE.Quaternion(),_e=new THREE.Euler(),_p=new THREE.Vector3(),_s=new THREE.Vector3();
function coinsTick(dt,target){let live=false;const want=Math.round(target);
  for(let i=0;i<60;i++){const c=cs[i],on=i<want;
    if(on){if(c.sc<1){c.sc=Math.min(1,c.sc+dt*6);live=true}
      if(c.y>c.ty+1e-4||c.v){c.v-=dt*26;c.y+=c.v*dt;if(c.y<=c.ty){c.y=c.ty;c.v=Math.abs(c.v)>1.2?-c.v*.18:0}live=true}}
    else if(c.sc>0){c.sc=Math.max(0,c.sc-dt*7);if(c.sc===0){c.y=c.ty+2.2+i*.03;c.v=0}live=true}}
  if(!live&&coinN===want)return;coinN=want;let n=0;
  for(let i=0;i<60;i++){const c=cs[i];if(c.sc<=0)continue;_e.set(c.tilt,c.rot,c.tilt*.6);_q.setFromEuler(_e);_p.set(c.x,c.y,c.z);_s.setScalar(c.sc);_m.compose(_p,_q,_s);coin.setMatrixAt(n++,_m)}
  coin.count=n;coin.instanceMatrix.needsUpdate=true}
cs.forEach((c,i)=>{c.y=c.ty+2.2+i*.03});

/* ---------- light ---------- */
const key=new THREE.DirectionalLight(0xfff1dc,1.6);key.position.set(-3,5,8);scene.add(key);
const rim=new THREE.DirectionalLight(0x9dbbff,0);rim.position.set(4,2,-6);scene.add(rim);
const jewel=new THREE.DirectionalLight(0xffffff,0);jewel.position.set(-5,-1,-4);scene.add(jewel);

/* ---------- state (the page sets S, the scene eases C toward it) ---------- */
const St=MC.S={bw:1,sx:.72,sy:.5,k:.62,ry:-.35,rx:.05,rz:0,es:1,ey:0,coins:0,cy:-.18,cs:1,ex:0,a1:1,a2:1,a3:1,a4:1,flash:0,pink:0,jr:1,jg:.8,jb:.5,jw:0,spin:0,plat:0};
const C=MC.C=Object.assign({},St);
const lerp=(a,b,t)=>a+(b-a)*t,cl=(v,a,b)=>v<a?a:v>b?b:v;
const HOME={L:partL.userData.home.clone(),R:partR.userData.home.clone(),V:partV.userData.home.clone()};
let W=1,H=1,dpr=1,T=0,coinFit=.1;
function size(force){const w=cv.clientWidth||innerWidth,h=cv.clientHeight||innerHeight;if(!force&&w===W&&Math.abs(h-H)<120)return;W=w;H=h;renderer.setPixelRatio(dpr);renderer.setSize(W,H,false);cam.aspect=W/H;cam.updateProjectionMatrix()}
function apply(){
  const visW=VIS_H*cam.aspect,base=C.k*VIS_H/6.4;
  const bx=(C.sx-.5)*visW,by=(.5-C.sy)*VIS_H;
  /* the crown */
  const bob=reduce?0:Math.sin(T*.9)*.05;
  emb.scale.setScalar(Math.max(1e-3,base*C.es));
  emb.position.set(bx,by+C.ey*C.k*VIS_H+bob*base,0);
  emb.rotation.set(C.rx+(reduce?0:Math.sin(T*.5)*.03),C.ry+C.spin,C.rz);
  /* coming apart and coming together */
  const e=C.ex,a=(v)=>1-e*(1-v),xs=cam.aspect<1?.62:1;
  const a1=a(C.a1),a2=a(C.a2),a3=a(C.a3),a4=a(C.a4);
  towerList.forEach((g,i)=>{const d=cl(a1*1.25-i*.08,0,1);g.scale.y=Math.max(.001,d*d*(3-2*d));g.visible=d>.002});
  const o2=1-a2,o3=1-a3,o4=1-a4;
  partL.position.set(HOME.L.x-1.9*xs*o2,HOME.L.y-.5*o2,HOME.L.z+.5*o2);partL.rotation.set(0,.5*o2,.3*o2);partL.scale.setScalar(Math.max(.001,1-o2*.25));
  partR.position.set(HOME.R.x+1.9*xs*o3,HOME.R.y+.5*o3,HOME.R.z+.5*o3);partR.rotation.set(0,-.5*o3,-.3*o3);partR.scale.setScalar(Math.max(.001,1-o3*.25));
  partV.position.set(HOME.V.x,HOME.V.y-1.4*o4,HOME.V.z+.5*o4);partV.scale.setScalar(Math.max(.001,1-o4));partV.visible=o4<.98;
  const dr=a4;[sw1,sw2].forEach(m=>{const n=Math.floor(m.userData.full*dr/6)*6;m.geometry.setDrawRange(0,n);m.visible=n>0});
  /* coins */
  const nst=Math.min(5,Math.max(1,Math.ceil((St.coinN||1)/CAP))),cw=nst*1.42+.9;coinFit+=((Math.min(base*1.05*C.cs,(C.bw||1)*VIS_H*.9/cw))-coinFit)*.08;const cb=coinFit;coins.scale.setScalar(Math.max(1e-3,cb));coins.position.set(bx,by+C.cy*C.k*VIS_H,0);coins.rotation.set(.32,-.25+(reduce?0:Math.sin(T*.25)*.08),0);
  coins.visible=C.coins>.02;
  /* light: pink rim for partners, a jewel tone per product, a flash when funded */
  rim.intensity=C.pink*5;jewel.color.setRGB(C.jr,C.jg,C.jb);jewel.intensity=C.jw*4;
  gold.color.lerpColors(GOLD,PLAT,C.plat);goldDark.color.lerpColors(GOLDD,PLATD,C.plat);
  key.intensity=1.6+C.flash*3.5;scene.environmentIntensity=1+C.flash*.9;
}
let drops=0,acc=0,fr=0,warm=20,slowN=0,lite=0,dead=0;const force=/[?&]3d=1/.test(location.search);
function frame(now){raf=0;const dt=Math.min(.05,(now-(frame.l||now))/1000);frame.l=now;T+=dt;
  if(MC.tick)MC.tick(dt,St);
  const q=1-Math.exp(-dt*(MC.snap?60:5.2));for(const k in St)C[k]+=(St[k]-C[k])*q;MC.snap=0;C.sx=St.sx;C.sy=St.sy;C.k=St.k;C.bw=St.bw
  coinsTick(dt,C.coins>.5?St.coinN||0:0);
  apply();renderer.render(scene,cam);
  if(warm>0)warm--;else if(!force){acc+=dt;fr++;if(fr===24){const avg=acc/24;
    if(avg>.0215){if(++slowN>=2){if(dpr>1&&drops<4){dpr=Math.max(1,dpr-(avg>.03?.5:.25));drops++;slowN=0;size(true)}else if(avg>.036&&slowN>=4){dead=1;MC.fail&&MC.fail();return}}}else slowN=0;acc=0;fr=0}}
  if(!MC.ready){MC.ready=1;MC.onready&&MC.onready()}
  if(vis&&!dead&&!MC.manual)raf=requestAnimationFrame(frame)}
let raf=0,vis=true;
function kick(){if(!raf&&vis&&!dead&&!MC.manual)raf=requestAnimationFrame(frame)}
MC.kick=kick;MC.view=()=>({W,H,dpr});
MC.draw=o=>{Object.assign(St,o||{});Object.assign(C,St);if(o&&o.T!==undefined)T=o.T;size(true);for(let i=0;i<80;i++)coinsTick(.05,C.coins>.5?St.coinN||0:0);apply();renderer.render(scene,cam)};
document.addEventListener('visibilitychange',()=>{vis=!document.hidden;frame.l=0;kick()});
addEventListener('resize',()=>{size();kick()});
dpr=Math.min(devicePixelRatio||1,matchMedia('(pointer:coarse)').matches?1.5:2);size(true);
coin.count=1;coin.setMatrixAt(0,new THREE.Matrix4());renderer.compile(scene,cam);coin.count=0;
if(MC.manual){MC.ready=1;MC.onready&&MC.onready()}else kick();
