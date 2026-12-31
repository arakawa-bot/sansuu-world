// どの場所でも使う 部品・空・地面・木・入り口。場所ごとの形は place-*.js
import * as THREE from './lib/three.module.js';
import {INK,CR,MU,MUD,VE,BL,TE,GR,PU} from './math.js';
export {THREE};
let sd=20261;export const srnd=()=>{sd=(sd+0x6D2B79F5)|0;let t=Math.imul(sd^sd>>>15,1|sd);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)), ss=(a,b,v)=>{const t=clamp((v-a)/(b-a),0,1);return t*t*(3-2*t)}, lerp=(a,b,t)=>a+(b-a)*t;
export {clamp,ss,lerp};

/* ---------- 部品 ---------- */
const mats={};export const L=(c,o)=>o?new THREE.MeshLambertMaterial({color:c,...o}):mats[c]||(mats[c]=new THREE.MeshLambertMaterial({color:c}));
const M=(g,m,x=0,y=0,z=0,sh=true)=>{const o=new THREE.Mesh(g,typeof m==='string'?L(m):m);o.position.set(x,y,z);o.castShadow=sh;o.receiveShadow=sh;return o};
export {M as mesh};
export function rbox(w,h,d,r=.06){ // 角の丸い箱
  r=Math.min(r,w*.45,h*.45,d*.45);const s=new THREE.Shape(),x=w/2-r,y=h/2-r,q=Math.min(r,x,y);
  s.moveTo(-x+q,-y);s.lineTo(x-q,-y);s.quadraticCurveTo(x,-y,x,-y+q);s.lineTo(x,y-q);s.quadraticCurveTo(x,y,x-q,y);s.lineTo(-x+q,y);s.quadraticCurveTo(-x,y,-x,y-q);s.lineTo(-x,-y+q);s.quadraticCurveTo(-x,-y,-x+q,-y);
  const g=new THREE.ExtrudeGeometry(s,{depth:d-2*r,bevelEnabled:true,bevelSize:r,bevelThickness:r,bevelSegments:2,curveSegments:3});g.translate(0,0,-(d-2*r)/2);return g}
export const cyl=(a,b,h,n=20)=>new THREE.CylinderGeometry(a,b,h,n), sph=(r,n=20)=>new THREE.SphereGeometry(r,n,Math.ceil(n*.7)), cone=(r,h,n=20)=>new THREE.ConeGeometry(r,h,n);
export function canvasTex(w,h,f){const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return t}
export const sign=(lines,w,h,bg=INK,fg=CR)=>M(new THREE.PlaneGeometry(w,h),new THREE.MeshLambertMaterial({map:canvasTex(1024,Math.round(1024*h/w),(g,W,H)=>{g.fillStyle=bg;g.fillRect(0,0,W,H);g.fillStyle=fg;g.textAlign='center';g.textBaseline='middle';
  const z=Math.min(H/lines.length*.7,W*.92/Math.max(...lines.map(t=>t.length)));g.font=`800 ${z}px "Hiragino Sans","Hiragino Kaku Gothic ProN",sans-serif`;lines.forEach((t,i)=>g.fillText(t,W/2,H*(i+.5)/lines.length+z*.04))})}),0,0,0,false);


/* ---------- いまいる場所 ---------- */
export const W={solids:[],tops:[],trees:[],walls:[],pads:[],portals:[],anim:[]};
export let place=null;
export const H=(x,z)=>place.H(x,z);
export const HC=(x,z)=>{let h=H(x,z);for(const w of W.walls)if(x>w.x0-.4&&x<w.x1+.4&&z>w.z0-.4&&z<w.z1+.4)h=Math.max(h,w.y);return h}; // カメラが 中に入らない高さ
export const noise=(x,z)=>.5+.25*Math.sin(x*.11+1.3)*Math.cos(z*.09)+.25*Math.sin(x*.053-z*.071+.6);
/* 道すじ：[x,z,高さ]。near=いちばん近い所（d=はなれ s=道のり h=高さ）、at=道のりの場所 */
export function route(pts){const ls=[0];for(let i=1;i<pts.length;i++)ls.push(ls[i-1]+Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]));
  return{pts,len:ls.at(-1),near(x,z){let d=1e9,s=0,h=0;for(let i=1;i<pts.length;i++){const a=pts[i-1],b=pts[i],dx=b[0]-a[0],dz=b[1]-a[1],t=clamp(((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz),0,1),q=Math.hypot(x-a[0]-dx*t,z-a[1]-dz*t);if(q<d){d=q;s=ls[i-1]+t*(ls[i]-ls[i-1]);h=lerp(a[2]||0,b[2]||0,t)}}return{d,s,h}},
    at(s){s=clamp(s,0,ls.at(-1));let i=1;while(i<ls.length-1&&ls[i]<s)i++;const t=(s-ls[i-1])/(ls[i]-ls[i-1]),a=pts[i-1],b=pts[i];return[lerp(a[0],b[0],t),lerp(a[1],b[1],t)]}}}

/* ---------- 空と光（場所がかわっても 同じものを使う） ---------- */
let scene,root;const add=(...a)=>root.add(...a);
export function setup(sc){scene=sc;scene.fog=new THREE.Fog('#cdebf0',70,270);
  W.sky=new THREE.Mesh(new THREE.SphereGeometry(400,24,16),new THREE.MeshBasicMaterial({side:THREE.BackSide,fog:false,depthWrite:false}));scene.add(W.sky);
  W.hemi=new THREE.HemisphereLight('#fdfbff','#c3dcb4',2.0);scene.add(W.hemi);
  const sun=new THREE.DirectionalLight('#fff0cf',2.1);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);
  Object.assign(sun.shadow.camera,{left:-30,right:30,top:30,bottom:-30,near:5,far:120});sun.shadow.bias=-.0006;sun.shadow.normalBias=.05;scene.add(sun,sun.target);W.sun=sun;return W}
/* 前の場所の部品を捨てて、つぎの場所を作る */
export function enter(p){
  if(root){scene.remove(root);const keep=new Set(Object.values(mats));root.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.dispose)o.dispose();const m=o.material;if(m&&!keep.has(m)){if(m.map)m.map.dispose();m.dispose()}})}
  if(W.sky.material.map)W.sky.material.map.dispose();
  Object.assign(W,{solids:[],tops:[],trees:[],walls:[],pads:[],portals:[],anim:[],seaY:SEA});place=p;sd=p.seed||20261;root=new THREE.Group();scene.add(root);
  const [a,b,c]=p.sky||['#4fa9d6','#8fd0e2','#d3eef2'];W.sky.material.map=canvasTex(8,256,(g,w,h)=>{const q=g.createLinearGradient(0,0,0,h);q.addColorStop(0,a);q.addColorStop(.36,b);q.addColorStop(.5,c);q.addColorStop(1,c);g.fillStyle=q;g.fillRect(0,0,w,h)});W.sky.material.needsUpdate=true;
  W.fog=p.fog||'#cdebf0';scene.fog.color.set(W.fog);W.hemiI=p.hemi||2;W.sunI=p.sun||2.1;W.hemi.color.set(p.hemiC||'#fdfbff');W.hemi.groundColor.set(p.hemiG||'#c3dcb4');W.sun.color.set(p.sunC||'#fff0cf');W.hemi.intensity=W.hemiI;W.sun.intensity=W.sunI;
  p.build();return W}
export const SEA=-.6;
export {add};

/* ---------- 地面・海・まとめて描く物 ---------- */
export const col=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)), mixc=(a,b,t)=>a.map((v,i)=>lerp(v,b[i],t));
/* color(x,z,h,s)=その場所の色（s=かたむき）、paint(g,X,Z,px)=上に描く もよう */
export function land({X0,X1,Z0,Z1,TW=2048,cell=1,color,paint}){
  const TH=Math.round(TW*(Z1-Z0)/(X1-X0)/256)*256,px=TW/(X1-X0),pz=TH/(Z1-Z0),X=x=>(x-X0)*px,Z=z=>(z-Z0)*pz;
  const tex=canvasTex(TW,TH,g=>{const lw=Math.round((X1-X0)*1.25),lh=Math.round((Z1-Z0)*1.25),lo=document.createElement('canvas');lo.width=lw;lo.height=lh;const q=lo.getContext('2d'),im=q.createImageData(lw,lh);
    for(let j=0;j<lh;j++)for(let i=0;i<lw;i++){const x=X0+(i+.5)/lw*(X1-X0),z=Z0+(j+.5)/lh*(Z1-Z0),h=H(x,z),s=Math.hypot(H(x+.6,z)-H(x-.6,z),H(x,z+.6)-H(x,z-.6))/1.2;im.data.set([...color(x,z,h,s),255],(j*lw+i)*4)}
    q.putImageData(im,0,0);g.imageSmoothingQuality='high';g.drawImage(lo,0,0,TW,TH);g.lineCap=g.lineJoin='round';paint(g,X,Z,px)});
  const nx=Math.round((X1-X0)/cell),nz=Math.round((Z1-Z0)/cell),geo=new THREE.PlaneGeometry(X1-X0,Z1-Z0,nx,nz);geo.rotateX(-Math.PI/2);geo.translate((X0+X1)/2,0,(Z0+Z1)/2);
  const p=geo.attributes.position;for(let i=0;i<p.count;i++)p.setY(i,H(p.getX(i),p.getZ(i)));geo.computeVertexNormals();
  const o=new THREE.Mesh(geo,new THREE.MeshLambertMaterial({map:tex}));o.receiveShadow=true;add(o);return o}
export function trail(g,X,Z,px,P,edge='#d9bb79',top='#f0d9a0',w=3.8){for(const [c,k] of [[edge,w+.8],[top,w]]){g.strokeStyle=c;g.lineWidth=k*px;g.beginPath();P.forEach(([x,z],i,A)=>{if(!i)return g.moveTo(X(x),Z(z));const n=A[i+1];if(n)g.quadraticCurveTo(X(x),Z(z),X((x+n[0])/2),Z((z+n[1])/2));else g.lineTo(X(x),Z(z))});g.stroke()}}
export const waterTex=(c='#4fb3c4',d='rgba(30,110,140,.25)')=>{const t=canvasTex(256,256,(g)=>{g.fillStyle=c;g.fillRect(0,0,256,256);g.lineCap='round';for(let i=0;i<16;i++){const x=(i*97)%256,y=(i*61)%256,w=22+i%4*10;g.strokeStyle=i%3?'rgba(255,255,255,.28)':d;g.lineWidth=5;for(const o of [-256,0,256]){g.beginPath();g.moveTo(x+o-w/2,y);g.quadraticCurveTo(x+o,y-9,x+o+w/2,y);g.stroke()}}});t.wrapS=t.wrapT=THREE.RepeatWrapping;return t};
export function sea(z=-60,c,d){const wt=waterTex(c,d);wt.repeat.set(110,110);const o=new THREE.Mesh(new THREE.PlaneGeometry(900,900).rotateX(-Math.PI/2),new THREE.MeshLambertMaterial({map:wt}));o.position.set(0,SEA,z);o.receiveShadow=true;add(o);
  W.anim.push((t)=>{wt.offset.set(t*.03,t*.02);o.position.y=SEA+Math.sin(t*.8)*.05});return o}
export const WH=()=>new THREE.MeshLambertMaterial({color:'#fff'});
export const inst=(geo,mat,list,sh=true)=>{if(!list.length)return;const o=new THREE.InstancedMesh(geo,typeof mat==='string'?L(mat):mat,list.length),d=new THREE.Object3D(),c=new THREE.Color();
  list.forEach((a,i)=>{d.position.set(a.x,a.y,a.z);d.rotation.set(a.rx||0,a.r||0,0);d.scale.set(a.s||1,a.sy||a.s||1,a.s||1);d.updateMatrix();o.setMatrixAt(i,d.matrix);if(a.c)o.setColorAt(i,c.set(a.c))});o.castShadow=sh;o.receiveShadow=sh;o.frustumCulled=false;add(o);return o};
/* 動かない部品を 1つにまとめて、描く回数をへらす（もようの絵がある物は そのまま） */
export function still(g){const p=[],n=[],c=[],keep=[];g.updateMatrixWorld(true);g.traverse(m=>{if(!m.isMesh)return;if(m.material.map||m.material.transparent){keep.push(m);return}
    const q=(m.geometry.index?m.geometry.toNonIndexed():m.geometry.clone()).applyMatrix4(m.matrixWorld),k=m.material.color;for(const v of q.attributes.position.array)p.push(v);for(const v of q.attributes.normal.array)n.push(v);for(let i=0;i<q.attributes.position.count;i++)c.push(k.r,k.g,k.b)});
  const b=new THREE.BufferGeometry();for(const [a,v] of [['position',p],['normal',n],['color',c]])b.setAttribute(a,new THREE.Float32BufferAttribute(v,3));const o=new THREE.Mesh(b,new THREE.MeshLambertMaterial({vertexColors:true}));o.castShadow=o.receiveShadow=true;add(o);
  for(const m of keep){m.matrixWorld.decompose(m.position,m.quaternion,m.scale);add(m)}return o}
export const group=(...a)=>{const g=new THREE.Group();if(a.length)g.add(...a);return g};
export const at=(o,x,y,z,ry=0)=>{o.position.set(x,y,z);o.rotation.y=ry;return o};
export function clouds(cz=-60,y0=44,c='#fffdf6'){const CL=[];for(let i=0;i<16;i++){const a=srnd()*6.28,r=90+srnd()*150,x=r*Math.cos(a),z=cz+r*Math.sin(a),y=y0+srnd()*26,s=4+srnd()*4;for(let k=-1;k<2;k++)CL.push({x:x+k*s*1.1,y:y-(k?s*.2:0),z,s:k?s*.75:s,sy:(k?s*.75:s)*.62})}
  const cl=inst(sph(1,14),new THREE.MeshBasicMaterial({color:c,fog:false}),CL,false);W.anim.push(t=>{cl.position.x=Math.sin(t*.012)*30})}
/* のって あそべる台 */
export const plat=(x,z,w,h,c,round)=>{const y=H(x,z),g=round?cyl(w/2,w/2+.08,h+.3,24):rbox(w,h+.3,w,.12);add(M(g,c,x,y+h/2-.15,z));if(round)add(M(cyl(w/2*.72,w/2*.72,.04,24),CR,x,y+h+.01,z));W.tops.push({x,z,r:w/2,box:!round,y:y+h})};
/* ふむと 高く とびはねる ばねの台 */
export const hop=(x,z,v=15,c=VE)=>{const y=H(x,z),g=group(M(cyl(1.3,1.45,.26,28),INK,0,.06,0)),top=group(M(cyl(1.12,1.12,.2,28),c,0,0,0),M(cyl(.62,.62,.05,28),CR,0,.11,0)),cs=[0,1,2].map(i=>{const r=M(new THREE.TorusGeometry(.8,.09,8,24).rotateX(Math.PI/2),CR);g.add(r);return r});g.add(top);g.position.set(x,y,z);add(g);
  const p={x,z,r:1.1,v,c:[c,CR,MU],t:-9};W.pads.push(p);W.anim.push(t=>{const q=t-p.t,k=q<1.2?1+Math.exp(-q*4)*Math.cos(q*22)*1.1:1+.06*Math.sin(t*2.5+x);cs.forEach((r,i)=>r.position.y=.24+i*.13*k);top.position.y=.32+.3*k})};
/* 入り口の 門と看板 */
export const arch=(z,txt,c1,c2,w=3.4,x=0)=>{const g=group();for(const s of [-1,1]){for(let i=0;i<6;i++)g.add(M(cyl(.42,.42,.8,20),i%2?CR:c1,s*w,.65+i*.8,0));g.add(M(cone(.62,1,20),c2,s*w,5.75,0));W.solids.push([x+s*w,z,.55])}
  g.add(M(rbox(w*2+.2,1.35,.4,.1),INK,0,4.95,0));for(const s of [1,-1]){const q=sign([txt],w*2-.5,1.1);q.position.set(0,4.95,s*.22);if(s<0)q.rotation.y=Math.PI;g.add(q)}g.position.set(x,H(x,z),z);still(g)};
/* 立て札 */
export function board(lines,x,z,w,h,bg=INK,edge=MU,ry=0,up=1.7){const y=H(x,z)+up,g=group(M(rbox(w+.2,h+.2,.12,.04),edge,0,0,-.08),M(cyl(.09,.09,up,8),'#8a5a3c',0,-up/2,-.12),sign(lines,w,h,bg));at(g,x,y,z,ry);add(g);return g}
/* ゴールの旗 */
export function flag(x,z){const fl=group(M(cyl(1.3,1.5,.5,28),CR,0,.2,0),M(cyl(.09,.09,5,12),INK,0,2.7,0),M(sph(.22,14),MU,0,5.3,0));
  const fg=new THREE.PlaneGeometry(2.4,1.4,12,1);fg.translate(1.25,0,0);fl.add(M(fg,new THREE.MeshLambertMaterial({color:VE,side:THREE.DoubleSide}),0,4.4,0));fl.position.set(x,H(x,z),z);add(fl);W.solids.push([x,z,1.5]);
  W.anim.push(t=>{const a=fg.attributes.position;for(let i=0;i<a.count;i++)a.setZ(i,Math.sin(a.getX(i)*2.4-t*5)*.16*a.getX(i)/2);a.needsUpdate=true})}
/* べつの場所へ行く わっか。to=場所の id、ry=正面の向き */
const swirlT=canvasTex(256,256,g=>{g.translate(128,128);for(let i=0;i<12;i++){g.rotate(Math.PI/6);g.fillStyle=i%2?'rgba(255,255,255,.95)':'rgba(255,255,255,.35)';g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(70,10,124,-20);g.lineTo(124,44);g.quadraticCurveTo(60,50,0,0);g.fill()}});
export function portal(to,name,c,x,z,ry=0){const g=group(),y=H(x,z);for(let i=0;i<14;i++){const a=i*Math.PI*2/14;const b=M(rbox(.72,.5,.6,.08),i%2?CR:c,Math.sin(a)*1.75,2.05+Math.cos(a)*1.75,0);b.rotation.z=-a;g.add(b)}
  g.add(M(cyl(2,2.2,.3,28),CR,0,.1,0),M(rbox(4.2,.95,.24,.08),INK,0,4.75,0));const q=sign([name],3.9,.75);q.position.set(0,4.75,.14);g.add(q);const q2=q.clone();q2.rotation.y=Math.PI;q2.position.z=-.14;g.add(q2);
  const sw=new THREE.Mesh(new THREE.CircleGeometry(1.55,40),new THREE.MeshBasicMaterial({map:swirlT.clone(),color:c,side:THREE.DoubleSide,transparent:true,opacity:.92}));sw.position.set(0,2.05,0);g.add(sw);
  const off=M(new THREE.CircleGeometry(1.55,40),L('#7b809c',{side:THREE.DoubleSide}),0,2.05,0,false);const lk=M(rbox(.75,.6,.3,.06),MU,0,1.95,0),lr=M(new THREE.TorusGeometry(.24,.07,8,20,Math.PI),INK,0,2.25,0);g.add(off,lk,lr);
  at(g,x,y,z,ry);add(g);const nx=Math.cos(ry),nz=-Math.sin(ry);W.solids.push([x+nx*1.8,z+nz*1.8,.45],[x-nx*1.8,z-nz*1.8,.45]);
  const p={to,x,z,ry,on:false,k:1,set(v){p.on=v;sw.visible=v;off.visible=lk.visible=lr.visible=!v}};p.set(false);W.portals.push(p);W.anim.push(t=>{if(p.on){sw.rotation.z=-t*1.1;sw.scale.setScalar(p.k*(1+.03*Math.sin(t*3)))}});return p}
/* 海のむこうに見える ほかの場所 */
const N=(g,m,x,y,z)=>M(g,m,x,y,z,false);
const FAR={mul:g=>g.add(N(cone(24,46,6),'#58aab0',0,24,0),N(cone(8.4,16,6),CR,0,39.4,0),N(cone(13,24,5),'#4b9da4',18,13,6)),
 fra:g=>{for(const [x,h,c] of [[-13,20,'#a896cb'],[0,30,'#b9a8d7'],[13,24,'#a896cb']])g.add(N(cyl(6,6.6,h,18),c,x,h/2,0),N(cone(7.6,10,18),VE,x,h+5,0))},
 sub:g=>g.add(N(cone(20,34,7),'#87abd8',-14,17,0),N(cone(17,28,7),'#5b82bd',15,14,2)),
 mix:g=>{for(let i=0;i<6;i++)g.add(N(cyl(8-i*.8,8.4-i*.8,6,16),i%2?'#ecb7a3':'#b9654c',0,5+i*6,0));g.add(N(cone(6,9,16),MU,0,42,0))},
 add:g=>{for(const [x,z,s] of [[-12,0,1],[0,6,1.3],[11,-3,.9],[3,-9,1.1],[-5,10,.8]])g.add(N(cyl(1,1.4,8*s,8),'#8a5a3c',x,4*s,z),N(cone(7*s,12*s,9),'#3f9a6b',x,11*s,z),N(cone(5*s,9*s,9),'#57a85c',x,17*s,z))},
 div:g=>{g.add(N(cyl(17,17,1,28),'#7fd4e0',0,3,0),N(cyl(3,4,9,18),CR,0,6,0),N(cyl(8,2,3,24),'#ecd09a',0,11,0),N(sph(3.4,16),'#a9e6ef',0,15,0))}};
export const far=(k,x,z)=>{const g=group(N(cyl(26,32,5,28),'#7cbd7a',0,0,0));FAR[k](g);g.position.set(x,0,z);still(g).castShadow=false};
/* 木・花・草・石を ちらす。ok=木をおいてよい所か */
export const GREENS=['#3f9a6b','#2f8a72','#57a85c','#2f7d6b'];
export function plant(list,{greens=GREENS,trunk='#8a5a3c',shapes=[.5,.86],accent=MU}={}){const T={tr:[],c1:[],c2:[],c3:[],ba:[],ba2:[],bx:[]};
  for(const [x,z] of list){const h=H(x,z),s=.85+srnd()*.6,k=srnd(),y=h-.1,g=greens[Math.floor(srnd()*greens.length)];T.tr.push({x,y:y+.8*s,z,s});
    if(k<shapes[0]){T.c1.push({x,y:y+2.3*s,z,s,c:g,r:srnd()*6});T.c2.push({x,y:y+3.6*s,z,s,c:g,r:srnd()*6});T.c3.push({x,y:y+4.7*s,z,s,c:srnd()<.12?accent:g,r:srnd()*6})}
    else if(k<shapes[1]){const c=srnd()<.1?MU:srnd()<.1?'#ef8354':g;T.ba.push({x,y:y+2.7*s,z,s,c});T.ba2.push({x:x+.9*s,y:y+3.5*s,z:z+.3*s,s,c})}
    else T.bx.push({x,y:y+2.7*s,z,s,r:srnd()*2,c:g});
    W.trees.push([x,z,1.7*s]);W.solids.push([x,z,.5*s])}
  inst(cyl(.24,.34,1.9,8),trunk,T.tr);const wh=WH();inst(cone(1.7,2.2,9),wh,T.c1);inst(cone(1.35,1.9,9),wh,T.c2);inst(cone(.95,1.6,9),wh,T.c3);
  inst(new THREE.IcosahedronGeometry(1.5,2),wh,T.ba);inst(new THREE.IcosahedronGeometry(.85,2),wh,T.ba2);inst(rbox(2.3,2.3,2.3,.3),wh,T.bx)}
export const spots=(n,max,gap,[X0,X1,Z0,Z1],ok)=>{const put=[];for(let i=0;i<n&&put.length<max;i++){const x=X0+srnd()*(X1-X0),z=Z0+srnd()*(Z1-Z0);if(ok(x,z)&&!put.some(q=>Math.hypot(q[0]-x,q[1]-z)<gap))put.push([x,z])}return put};
export function flowers(list,fc=[CR,MU,VE,'#f3a6b4',PU],gc=['#63ae62','#7cc070'],rate=.2){const F=[],GS=[],wh=WH();for(const [x,z] of list){const h=H(x,z);if(srnd()<rate)F.push({x,y:h+.3,z,s:.8+srnd()*.5,c:fc[Math.floor(srnd()*fc.length)]});else GS.push({x,y:h+.13,z,s:.7+srnd()*.8,r:srnd()*6,c:gc[srnd()<.5?0:1]})}
  inst(cone(.16,.42,4),wh,GS,false);inst(cyl(.025,.025,.34,4),'#3f7d4e',F.map(f=>({...f,y:f.y-.14,c:null})),false);inst(new THREE.IcosahedronGeometry(.15,1),wh,F)}
export function stones(list,cs=['#b6aec6','#cfc8d8'],geo=new THREE.DodecahedronGeometry(1,0)){const ST=[];for(const [x,z] of list){const s=.4+srnd()*.9;ST.push({x,y:H(x,z)+s*.2,z,s,r:srnd()*6,c:cs[srnd()<.5?0:1]});W.solids.push([x,z,s*.9])}inst(geo,WH(),ST)}
