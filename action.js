// けんのアクション：ふる・とぶ しょうげきは・草をかる・かかげる
import {THREE,W,place,H,add,inst,WH,cone,mesh as M,lerp} from './world.js';
import {CR,MU} from './math.js';
/* ---------- 決まりごと ---------- */
const SWING=.3, REACH=2.3, WIDE=1.25;   // ふる時間（秒）、とどく長さ、左右の広さ（ラジアン）
const FLY=8, FAST=17;                   // しょうげきはの とぶ長さと はやさ
const BUSH=90, PER=3;                   // 1つの場所の 草のかたまりの数、いくつ かるごとに 1コイン
const GRASS=['#4f9f55','#63ae62','#7cc070'];

let X=null,sw=null,side=1,bush=[],bo=null,cut=0,beam=null,hold=0;
export function init(x){X=x; // x={P,scene,mons,burst,tone,sfx,okAt,coin,hit}
  const g=new THREE.RingGeometry(1.0,2.1,28,1,-WIDE,WIDE*2).rotateX(-Math.PI/2).rotateY(-Math.PI/2),n=g.attributes.position.count,c=new Float32Array(n*4);
  for(let i=0;i<n;i++){const t=(i%29)/28;c.set([1,1,1,(i<29?.12:1)*Math.sin(t*Math.PI)**.5],i*4)}g.setAttribute('color',new THREE.BufferAttribute(c,4));
  const mk=c=>new THREE.Mesh(g,new THREE.MeshBasicMaterial({color:c,vertexColors:true,transparent:true,depthWrite:false,side:THREE.DoubleSide,fog:false}));
  X.arc=mk('#fffbe6');X.wave=mk('#ffc93c');X.arc.visible=X.wave.visible=false;X.scene.add(X.arc,X.wave)}

/* 草のかたまりを 道のわきに はやす。はやす所は いつも同じ */
export function grow(){
  if(bo&&bo.parent)bo.parent.remove(bo);bo=null;bush=[];beam=null;sw=null;if(X.wave)X.wave.visible=X.arc.visible=false;
  let q=place.id.charCodeAt(0)*977+place.id.charCodeAt(1);const rnd=()=>{q=(q*16807)%2147483647;return q/2147483647};rnd();rnd();
  const R=place.path,free=(x,z)=>{const h=H(x,z);if(h<.06||place.lawn&&!place.lawn(x,z)||place.id==='add'&&Math.hypot(x,z)<14.5||[[0,0],[1,1]].some(o=>place.over(x,z,o)!==null)||place.block(x,z,[1,1]))return false;
    for(const [a,b] of [[.6,0],[-.6,0],[0,.6],[0,-.6]])if(Math.abs(H(x+a,z+b)-h)>.4)return false;
    return !W.solids.some(s=>Math.hypot(s[0]-x,s[1]-z)<s[2]+.7)&&!W.tops.some(t=>Math.hypot(t.x-x,t.z-z)<t.r*1.4+.7)&&!W.pads.some(t=>Math.hypot(t.x-x,t.z-z)<2)&&!W.portals.some(t=>Math.hypot(t.x-x,t.z-z)<3.4)&&!W.walls.some(w=>x>w.x0-1&&x<w.x1+1&&z>w.z0-1&&z<w.z1+1)&&!bush.some(b=>Math.hypot(b.x-x,b.z-z)<.95)};
  for(let n=0;n<900&&bush.length<BUSH;n++){ // 3〜5こずつ かたまって はえる
    const [a,b]=R.at(rnd()*R.len),t=rnd()*6.28,r=2.2+rnd()*4,cx=a+Math.cos(t)*r,cz=b+Math.sin(t)*r;if(R.near(cx,cz).d<1.9||!free(cx,cz))continue;
    for(let i=0,k=3+Math.floor(rnd()*3);i<k&&bush.length<BUSH;i++){const x=cx+(i%3-1)*1.05+(rnd()-.5)*.2,z=cz+Math.floor(i/3)*1.05+(rnd()-.5)*.2;if(free(x,z)&&R.near(x,z).d>1.5)bush.push({x,y:H(x,z),z,s:.9+rnd()*.35,r:rnd()*6,c:GRASS[Math.floor(rnd()*3)]})}}
  if(!bush.length)return;
  bo=inst(tuft(),WH(),bush);bo.instanceMatrix.setUsage(THREE.DynamicDrawUsage)}
let tg=null;function tuft(){ // とがった葉を まとめた 1つの形
  const p=[],n=[],L=[[0,0,0,0,.86],[.2,.1,.35,.1,.66],[-.2,.08,-.35,.1,.68],[.04,.22,0,.4,.6],[0,-.2,.05,-.4,.64],[.17,-.17,.3,-.3,.5],[-.17,.19,-.3,.32,.52]];
  for(const [x,z,rz,rx,h] of L){const g=cone(.15,h,4).toNonIndexed();g.translate(0,h/2,0);g.rotateZ(-rz);g.rotateX(rx);g.translate(x,-.04,z);p.push(...g.attributes.position.array);n.push(...g.attributes.normal.array)}
  tg=new THREE.BufferGeometry();tg.setAttribute('position',new THREE.Float32BufferAttribute(p,3));tg.setAttribute('normal',new THREE.Float32BufferAttribute(n,3));return tg}
const Z0=new THREE.Matrix4().makeScale(0,0,0);
function mow(test){let any=0;bush.forEach((b,i)=>{if(b.off||!test(b))return;b.off=1;any=1;bo.setMatrixAt(i,Z0);X.burst(b.x,b.y+.35,b.z,7,2.6,[b.c,'#8fd07f','#3f7d4e'],.55);if(++cut%PER===0)X.coin(b)});
  if(any){bo.instanceMatrix.needsUpdate=true;X.tone(1500,0,.07,'sawtooth',.03,500);X.tone(900,.03,.06,'square',.018,300)}}

/* ふる */
export function swing(){if(sw&&sw.t<SWING*.72)return;side=-side;sw={t:0,s:side,hit:0};X.P.sq=-.08;X.tone(420,0,.11,'sawtooth',.035,1250);X.tone(900,.02,.09,'triangle',.05,260)}
export function clear(){sw=null;beam=null;hold=0;X.arc.visible=X.wave.visible=false;const u=X.P.o.userData;u.ar.rotation.z=.28;u.al.rotation.z=-.28;u.b.rotation.y=0;u.pc.scale.setScalar(1);u.pc.rotation.x=1.9;u.pc.position.y=-.4}
const front=(x,z,r,w)=>{const P=X.P,dx=x-P.x,dz=z-P.z,d=Math.hypot(dx,dz),a=Math.atan2(dx,dz)-P.ry;return d<r&&(d<.8||Math.abs(Math.atan2(Math.sin(a),Math.cos(a)))<w)};
/* かかげる：ぶきを 高く上げて きらきら */
export const lift=s=>hold=s;
export function step(dt,walking){
  const P=X.P,u=P.o.userData;
  if(hold>0){hold-=dt;const k=Math.min(1,hold*5);u.ar.rotation.x=lerp(u.ar.rotation.x,-3.05,k);u.ar.rotation.z=lerp(.28,.5,k);u.pc.rotation.x=lerp(1.9,Math.PI,k);u.pc.position.y=lerp(-.4,-.75,k);u.pc.scale.setScalar(1+.7*k);if(Math.random()<dt*14)X.burst(P.x+Math.sin(P.ry+1.6)*-.35,P.y+2.6,P.z+Math.cos(P.ry+1.6)*-.35,1,1.6,[MU,CR,'#ffd24a'],.5);if(hold<=0)clear()}
  else if(sw){sw.t+=dt;const q=Math.min(1,sw.t/SWING),e=1-Math.pow(1-q,3),a=lerp(WIDE,-WIDE,e)*sw.s;
    u.ar.rotation.x=-1.5;u.ar.rotation.z=.1;u.pc.rotation.x=2.9;u.b.rotation.y=a*.95;u.pc.scale.setScalar(1.45); // からだごと ふりぬく
    X.arc.visible=true;X.arc.position.set(P.x,P.y+.85,P.z);X.arc.rotation.set(0,P.ry,0);X.arc.scale.set((.85+e*.35)*sw.s,1,.85+e*.35);X.arc.material.opacity=.95*(1-q*q);
    if(!sw.hit&&q>.25){sw.hit=1;mow(b=>front(b.x,b.z,REACH,WIDE)&&Math.abs(b.y-P.y)<1.6);
      const m=walking&&X.mons.find(m=>!m.gone&&m.pop>=1&&front(m.x,m.z,REACH+m.o.userData.r,WIDE)&&Math.abs(H(m.x,m.z)-P.y)<2.2);
      if(m){clear();X.hit(m);return}
      if(!beam){beam={x:P.x+Math.sin(P.ry)*.6,z:P.z+Math.cos(P.ry)*.6,y:P.y,a:P.ry,d:0}}}
    if(q>=1){sw=null;X.arc.visible=false;u.ar.rotation.z=.28;u.b.rotation.y=0;u.pc.scale.setScalar(1);u.pc.rotation.x=1.9}}
  if(beam){const v=FAST*dt,b=beam,x=b.x+Math.sin(b.a)*v,z=b.z+Math.cos(b.a)*v,y=H(x,z);b.d+=v;
    if(b.d>FLY||y>b.y+1||W.solids.some(s=>Math.hypot(s[0]-x,s[1]-z)<s[2])||W.walls.some(w=>b.y<w.y-.3&&x>w.x0&&x<w.x1&&z>w.z0&&z<w.z1)){X.burst(b.x,b.y+.8,b.z,5,2.2,[CR,MU],.45);beam=null;X.wave.visible=false}
    else{b.x=x;b.z=z;X.wave.visible=true;X.wave.position.set(x-Math.sin(b.a)*1.1,b.y+.72,z-Math.cos(b.a)*1.1);X.wave.rotation.set(0,b.a,0);const k=b.d/FLY;X.wave.scale.setScalar(.8);X.wave.material.opacity=.85*(1-k*k);
      mow(c=>Math.hypot(c.x-x,c.z-z)<1&&Math.abs(c.y-b.y)<1.6);
      for(const m of X.mons)if(!m.gone&&walking&&!(m.zap>X.now())&&Math.hypot(m.x-x,m.z-z)<m.o.userData.r+.5&&Math.abs(H(m.x,m.z)-b.y)<2.2){ // 遠くの敵は おどろいて、こちらに気づく
        m.zap=X.now()+1.2;m.hurt=.8;m.hop=1;m.cool=0;const nx=m.x+Math.sin(b.a)*.7,nz=m.z+Math.cos(b.a)*.7;if(H(nx,nz)>.1&&X.okAt(nx,nz,m.x,m.z)){m.x=nx;m.z=nz}
        X.tone(190,0,.14,'square',.05,90);X.burst(m.x,H(m.x,m.z)+.9,m.z,10,4);beam=null;X.wave.visible=false;break}}}
}
export const look=()=>({bush,cut,sw,beam,hold});
