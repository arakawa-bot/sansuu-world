// なかま：たおした敵が 小さい子になって ついて来る。かさねると、たした数の子になる（もりだけ）
import {THREE,W,H,place,mesh as M,rbox,cyl,sph,cone,canvasTex,clamp} from './world.js';
import {fuse,slab} from './actors.js';
import {INK,CR,MU,VE,BL,TE,GR,PU,pick} from './math.js';
/* ---------- 決まりごと（仮） ---------- */
export const MAX=9, TOP=99;                       // つれて歩ける数、いちばん大きい数
export const KID=[3,5,2,6,3,5,4,4,1,7,6,2,9,3];   // 敵の番号ごとの、なかまになったときの数。大きい敵は 10
export const DOOR=8, GIFT=50;                     // とびらが ひらく数、たからばこの コイン
const NEAR=3.4, GAP=.85, SIDE=.95, TALL=2.2;     // 2れつの まえうしろの間・左右の開き、ついて来るときの いちばん高い せたけ

const $=i=>document.getElementById(i);
export const clean=a=>Array.isArray(a)?a.map(Number).filter(n=>Number.isInteger(n)&&n>0&&n<=TOP).slice(0,MAX):[];
/* 形：一のくらいは かどの数（3＝三角、8＝八角）、10ごとに 円ばんを1まい 下にかさねる */
const COL=[CR,'#ef8354',MU,VE,BL,'#3a8fb7',PU,'#c2477f',GR,'#b9654c'], R=.46, DISC=.27;
const tag={};const num=(n,ink)=>tag[n]||(tag[n]=new THREE.MeshBasicMaterial({transparent:true,depthWrite:false,map:canvasTex(160,128,g=>{g.fillStyle=ink;g.textAlign='center';g.textBaseline='middle';g.font='700 112px Futura,"Avenir Next",sans-serif';g.fillText(n,80,70)})}));
const plate=new THREE.PlaneGeometry(.45,.36);
const lid=new THREE.Mesh(sph(.075,14),new THREE.MeshLambertMaterial({color:CR}));
export function model(n){
  const u=n%10,t=(n-u)/10,o=new THREE.Group(),b=new THREE.Group(),y0=.2+t*DISC,cy=y0+R*(u===3?.62:.95);o.add(b);
  b.add(fuse('kid'+n,()=>{const g=new THREE.Group();
    for(let i=0;i<t;i++){g.add(M(cyl(.56,.56,DISC-.03,20),i%2?'#6cc7bf':TE,0,.2+(i+.5)*DISC,0));for(let k=0;k<10;k++){const a=k*Math.PI/5;g.add(M(rbox(.07,DISC-.08,.05,.02),CR,Math.sin(a)*.555,.2+(i+.5)*DISC,Math.cos(a)*.555));g.children.at(-1).rotation.y=a}}
    const pts=[],k=u||24;if(u===1){for(let i=0;i<=20;i++){const a=-Math.PI*.5-2.5+5*i/20;pts.push([R*.86*Math.cos(a),R*.86*Math.sin(a)])}pts.push([0,R*1.45])}
    else if(u===2)for(const s of [1,-1])for(let i=0;i<10;i++){const q=i/10;pts.push([s*R*1.25*Math.cos(q*Math.PI),s*R*.86*Math.sin(q*Math.PI)**.8])}
    else for(let i=0;i<k;i++){const a=(u===4?Math.PI/4:Math.PI/2+(u%2||!u?0:Math.PI/u))+i*2*Math.PI/k,r=u===3?R*1.3:u===4?R*1.2:R*1.04;pts.push([r*Math.cos(a),r*Math.sin(a)])}
    if(u===2)pts.splice(0,pts.length,...Array.from({length:24},(_,i)=>{const a=i*Math.PI/12,c=Math.cos(a),s=Math.sin(a);return[R*1.3*c,R*.92*s*(1-Math.abs(c)**3*.75)]}));
    g.add(M(slab(pts,.42,.05),COL[u],0,cy,0));for(const s of [-1,1])g.add(M(rbox(.17,.22,.24,.05),INK,s*.2,.1,.03));
    return g}));
  const e=new THREE.Group(),fy=u===3?cy+.13:cy+.16;for(const s of [-1,1]){const w=M(lid.geometry,CR,s*.115,0,0,false);w.scale.setScalar(1.25);w.add(M(sph(.042,10),INK,-.005,-.005,.045,false));e.add(w)}e.position.set(0,fy,.215);b.add(e);
  const p=new THREE.Mesh(plate,num(n,u===0||u===2?INK:CR));p.position.set(0,cy-.14,.222);b.add(p);
  const h=cy+R*1.1;Object.assign(o.userData,{b,e,h,r:.6});return o}

let X=null,S=null,list=[],road=[],told=0,busy=false;
export function init(x){X=x;$('palb').onclick=()=>{if(S&&X.open())openPal()};const g=$('palg');g.addEventListener('pointerdown',grab);addEventListener('pointermove',drag);for(const n of ['pointerup','pointercancel'])addEventListener(n,letGo)}
const inForest=()=>S&&place.id==='add';
const born=(n,x,z,pop=0)=>{const o=model(n);X.scene.add(o);return{n,o,x,z,y:H(x,z),ry:0,ph:Math.random()*6,pop,hop:0}};
/* 場所に入ったとき。もり（ひろば）だけ、つれている子を出す */
export function enter(s){S=s;list.forEach(k=>X.scene.remove(k.o));list=[];road=[];told=0;busy=false;const on=inForest();$('palb').hidden=!on||!S.fr.length;
  if(on){const P=X.P,a=P.ry;list=S.fr.map((n,i)=>{const d=1.05+(i>>1)*GAP+(i%2)*.3,w=i%2?-SIDE:SIDE,s=Math.sin(a),c=Math.cos(a);return born(n,P.x-s*d+c*w,P.z-c*d-s*w)});}hut()}
/* 敵を たおしたとき。いっぱいなら ついて来ない */
export function join(m,n){if(S.fr.length>=MAX)return'\nなかまが いっぱい。がったいしよう';S.fr.push(n);$('palb').hidden=false;const k=born(n,m.x,m.z);k.hop=1;list.push(k);X.burst(m.x,H(m.x,m.z)+.8,m.z,16,4,[COL[n%10],CR]);return`\n${n}の こが なかまに なった！`}

export function step(dt,mode,B){clear(dt);
  if(!S||!list.length&&!inForest())return;const P=X.P,t=X.now(),l=road[0];
  if(!l||Math.hypot(P.x-l[0],P.z-l[1])>.2){if(l&&Math.hypot(P.x-l[0],P.z-l[1])>6)road=[];road.unshift([P.x,P.z]);if(road.length>90)road.pop()}
  const hide=mode==='dex'||mode==='wear'||mode==='who';
  list.forEach((k,i)=>{let tx=k.x,tz=k.z,run=true;k.o.visible=!hide;
    if(k.go){tx=k.go[0];tz=k.go[1]}
    else if(B){ // たたかいの間は 主人公のうしろで おうえん
      const dx=(B.m.x-B.hx),dz=(B.m.z-B.hz),d=Math.hypot(dx,dz)||1,q=Math.floor(i/3),w=(i%3)*.95+.75+q*.3,b=.35+q*.95+(i%3)*.35;tx=B.hx-dx/d*b+B.fx*w;tz=B.hz-dz/d*b+B.fz*w;if(B.m.hurt>.9)k.hop=1}
    else{let need=1.05+(i>>1)*GAP+(i%2)*.3,a=[P.x,P.z];run=false; // 道の左右に 1れつずつ。まん中は あけて、主人公が かくれないようにする
      for(const p of road){const s=Math.hypot(p[0]-a[0],p[1]-a[1]);if(s>=need){const ux=(p[0]-a[0])/s,uz=(p[1]-a[1])/s,w=i%2?-SIDE:SIDE;tx=a[0]+ux*need;tz=a[1]+uz*need;if(Math.abs(X.ground(tx-uz*w,tz+ux*w,k.y+.3)-X.ground(tx,tz,k.y+.3))<.9){tx-=uz*w;tz+=ux*w}run=true;break}need-=s;a=p}}
    const dx=tx-k.x,dz=tz-k.z,d=Math.hypot(dx,dz);let v=0;if(run&&d>.08){v=Math.min(d*5,9.5);const s=Math.min(d,v*dt);k.x+=dx/d*s;k.z+=dz/d*s}
    if(d>14){k.x=tx;k.z=tz}
    const aim=v>.5?Math.atan2(dx,dz):Math.atan2((B?B.m.x:P.x)-k.x,(B?B.m.z:P.z)-k.z),da=Math.atan2(Math.sin(aim-k.ry),Math.cos(aim-k.ry));k.ry+=da*Math.min(1,dt*9);
    k.pop=Math.min(1,k.pop+dt*2.2);k.hop=Math.max(0,k.hop-dt*2);k.ph+=dt*(4+Math.min(v,6)*1.6);const g=X.ground(k.x,k.z,k.y+.3);k.y+=(g-k.y)*Math.min(1,dt*16);
    const j=v>.4?Math.abs(Math.sin(k.ph))*.2:0,e=1-Math.pow(1-k.pop,3)*Math.cos(k.pop*9),q=v>.4?Math.sin(k.ph*2)*.06:Math.sin(k.ph*.6)*.02;
    k.o.position.set(k.x,k.y+j+Math.sin(k.hop*Math.PI)*.75,k.z);k.o.rotation.y=k.ry;const z=e*Math.min(1,TALL/k.o.userData.h);k.o.scale.set(z*(1+q*.6),z*(1-q),z*(1+q*.6));k.o.userData.e.scale.y=(t+i*.9)%3.9<.12?.1:1});
  if(mode==='walk')door()}

/* ---------- 8の とびら（より道） ---------- */
function hut(){const h=place&&place.id==='add'&&W.hut;if(!h)return;const s=S?S.hk||0:0;h.door.visible=!s;h.door.position.y=0;h.chest.visible=s<2;W.walls=W.walls.filter(w=>!w.hut);W.walls.push(...(s?h.open:h.shut).map(w=>({...w,hut:1})))}
/* カメラと 見ている所の あいだに 小屋が入ったら、すける */
let thin=0;
function through(a,b,w){let lo=0,hi=1;for(const [p,q,m,n] of [[a.x,b.x,w.x0,w.x1],[a.z,b.z,w.z0,w.z1],[a.y,b.y,w.b??-99,w.y]]){const d=q-p;if(Math.abs(d)<1e-6){if(p<m||p>n)return false;continue}const s=(m-p)/d,t=(n-p)/d;lo=Math.max(lo,Math.min(s,t));hi=Math.min(hi,Math.max(s,t))}return lo<hi}
function clear(dt){const h=place&&place.id==='add'&&W.hut;if(!h)return;if(!h.mat){h.mat=[];const c=new Map();h.g.traverse(o=>{if(o.isMesh){if(!c.has(o.material)){const m=o.material.clone();h.mat.push([m,m.depthWrite]);m.transparent=true;c.set(o.material,m)}o.material=c.get(o.material)}});thin=0}
  const a=X.cam.position,b=X.look,on=[...W.walls.filter(w=>w.hut),h.roof].some(w=>through(a,b,w));if(!on&&!thin)return;thin=on?Math.min(1,thin+dt*6):Math.max(0,thin-dt*4);
  for(const [m,w] of h.mat){m.opacity=1-.84*thin;m.depthWrite=w&&!thin}}
function door(){const h=W.hut;if(!h||!inForest()||busy||S.hk>1)return;const P=X.P,d=Math.hypot(P.x-h.x,P.z-h.z);
  if(S.hk===1){if(Math.hypot(P.x-h.cx,P.z-h.cz)<1.5){S.hk=2;h.chest.visible=false;X.sfx.rare();X.burst(h.cx,H(h.cx,h.cz)+1,h.cz,40,7,[MU,'#ffd24a',CR]);X.say('たからばこを あけた！');X.coin(GIFT,h.cx,h.cz)}return}
  if(d>NEAR+2.5)told=0;if(d>NEAR)return;const k=list.find(k=>k.n===DOOR);
  if(!k){if(!told){told=1;X.tone(392,0,.14,'sine',.1);X.say(`${DOOR}の こが いると ひらくよ`)}return}
  busy=true;k.go=[h.x-.4,h.z];k.hop=1;const w=place;setTimeout(()=>{if(place!==w||!S)return;k.hop=1;X.tone(90,0,1.1,'triangle',.2,60);X.burst(h.x,H(h.x,h.z)+1.4,h.z,24,5,[COL[DOOR],CR,MU]);
    X.tween(1100,q=>{h.door.position.y=-3.4*q*q}).then(()=>{if(place!==w||!S)return;S.hk=1;X.save();hut();k.go=null;k.hop=1;busy=false;X.sfx.win();X.say(`${DOOR}の とびらが ひらいた！`)})},900)}

/* ---------- なかまの画面：かさねて がったい ---------- */
let sel=0,hold=null,mixing=false;const TIP='ゆびで うごかして かさねると<br>がったい するよ';
function openPal(){sel=S.fr.length-1;mixing=false;view();tip()}
const tip=(h,eq)=>{const e=$('palt');e.className=eq?'eq':'';e.innerHTML=h||(S.fr.length>1?TIP:'なかまが ふえると<br>がったい できるよ')};
const view=()=>{X.show(model(S.fr[sel]));draw()};
function draw(){$('paln').textContent=`${S.fr.length}／${MAX}`;$('palg').innerHTML=Array.from({length:MAX},(_,i)=>{const n=S.fr[i];return n?`<button class="it${i===sel?' on':''}" data-i="${i}" aria-label="${n}の こ"><img alt="" draggable="false" src="${X.pic('kid'+n,()=>model(n),.25)}"></button>`:'<div class="it nil"></div>'}).join('')}
const cell=(x,y)=>{const e=document.elementFromPoint(x,y);return e&&e.closest('#palg [data-i]')};
function grab(e){const b=e.target.closest('[data-i]');if(!b||hold||mixing)return;e.preventDefault();hold={id:e.pointerId,i:+b.dataset.i,b,x:e.clientX,y:e.clientY,g:null};X.sfx.key()}
function drag(e){if(!hold||e.pointerId!==hold.id)return;const h=hold;if(!h.g&&Math.hypot(e.clientX-h.x,e.clientY-h.y)>8){h.g=h.b.querySelector('img').cloneNode();h.g.id='ghost';document.body.append(h.g);h.b.classList.add('hold')}
  if(h.g){h.g.style.transform=`translate(${e.clientX}px,${e.clientY}px)`;const c=cell(e.clientX,e.clientY);document.querySelectorAll('#palg .over').forEach(x=>x!==c&&x.classList.remove('over'));if(c&&c!==h.b)c.classList.add('over')}}
function letGo(e){if(!hold||e.pointerId!==hold.id)return;const h=hold;hold=null;if(h.g)h.g.remove();h.b.classList.remove('hold');document.querySelectorAll('#palg .over').forEach(x=>x.classList.remove('over'));if(e.type==='pointercancel'||!S)return;
  if(!h.g){sel=h.i;view();return}const c=cell(e.clientX,e.clientY);if(c&&+c.dataset.i!==h.i)mix(h.i,+c.dataset.i)}
async function mix(i,j){const a=S.fr[i],b=S.fr[j],n=a+b;if(n>TOP){tip(`${TOP}より おおきく なれないよ`);X.sfx.miss();return}
  mixing=true;const s=S;S.fr[j]=n;S.fr.splice(i,1);sel=j-(i<j?1:0);X.save();const P=X.P,ob=model(b),oa=model(a);X.show(ob);X.scene.add(oa);tip(`${b}＋${a}`,1);X.sfx.fly();
  await X.tween(X.calm?60:620,q=>{const d=2.1*(1-q*q),r=P.ry;oa.position.set(P.x+Math.cos(r)*d,P.y+Math.sin(q*Math.PI)*.8,P.z-Math.sin(r)*d);oa.rotation.y=r});
  X.scene.remove(oa);if(S!==s)return;const o=model(n);if(ob.parent)X.show(o);X.sfx.rare();X.burst(P.x,P.y+1,P.z,34,6,[COL[n%10],COL[a%10],COL[b%10],CR]);tip(`${b}＋${a}＝${n}`,1);draw();
  // ついて来る子も 入れかえる
  const kb=list[j],ka=list[i];if(ka&&kb){X.scene.remove(ka.o);X.scene.remove(kb.o);list[j]=born(n,kb.x,kb.z);list.splice(i,1)}
  await X.tween(X.calm?60:420,q=>o.scale.setScalar(1+.35*Math.sin(q*Math.PI)));mixing=false}
export const look=()=>({list,road,get S(){return S}});
