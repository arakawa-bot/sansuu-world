// ミックスの とう：夕やけの くもの上。まん中の とうの まわりに うかぶ 円い床を ぐるっと のぼる。床は 前の5つの場所の 色と形。てっぺんで 5つの かけらが あつまって ほしになる
import {THREE,W,mesh as M,rbox,cyl,sph,cone,canvasTex,srnd,clamp,ss,lerp,add,inst,hop,plat,flag,portal,far,route,board,plant,flowers,WH,group,still,sign} from './world.js';
import {monster} from './actors.js';
import {PL,INK,CR,MU,MUD,VE,BL,TE,GR,PU} from './math.js';
const PI=Math.PI, D=PI/180, CZ=-50, RR=35, TOP=21.5, TR=12, VOID=-9, BR=2.7; // RR=床が ならぶ円の はんけい、BR=かいだんの 半分のはば
const pol=(a,r)=>[Math.sin(a*D)*r,CZ+Math.cos(a*D)*r];
// 床：x,z,はんけい,高さ,角度,色2つ
const F=[[0,23,17,2,0,'#e9b39c','#f6d3bd'],...[[0,11,4.5,'#8fcf96','#b7e2ac'],[50,10,7,'#86b4e6','#b4d2f2'],[101,11,9.5,'#f3cf6e','#fae5a6'],[153,10,12.5,'#83cfd8','#b5e5e6'],[205,10,15,'#b7a3dd','#d6c9ee'],[258,13,17.5,'#e59a7c','#f3c0a2']].map(([a,r,y,c,e])=>[...pol(a,RR),r,y,a,c,e]),[0,CZ,TR,TOP,0,'#f7e3b8','#fff3d6']];
const loc=(i,t,o)=>{const [x,z,,,a]=F[i],s=Math.sin(a*D),c=Math.cos(a*D);return[x+c*t+s*o,z-s*t+c*o]}; // t=すすむ むき、o=外がわ
const PATH=[[0,39],...F.map(f=>[f[0],f[1]])], R=route(PATH);
// 床と床を つなぐ かいだん。n=だんの数（さいごの だんは つぎの床）
const LK=F.slice(1).map((b,i)=>{const a=F[i],dx=b[0]-a[0],dz=b[1]-a[1],d=Math.hypot(dx,dz),n=Math.round((b[3]-a[3])/.5);return{i,ux:dx/d,uz:dz/d,d,s0:a[2]-.15,s1:d-b[2]+.15,n,x:a[0],z:a[1],y0:a[3],y1:b[3],ry:Math.atan2(-dx,-dz)}});
const G1=3,G2=6;
const onLk=(l,x,z,e=0)=>{const px=x-l.x,pz=z-l.z,s=px*l.ux+pz*l.uz,v=pz*l.ux-px*l.uz;if(Math.abs(v)>BR||s<l.s0-e||s>l.s1+e)return null;const k=(s-l.s0)/(l.s1-l.s0)*(l.n-1);return s<l.s0?l.y0:s>l.s1?l.y1:l.y0+.5*clamp(Math.floor(k)+1,1,l.n-1)};
const inF=(x,z)=>F.findIndex(f=>Math.hypot(x-f[0],z-f[1])<f[2]);
function H(x,z){const i=inF(x,z);if(i>=0)return F[i][3];for(const l of LK)if(l.i!==G1&&l.i!==G2){const h=onLk(l,x,z);if(h!==null)return h}return VOID}
const OPS=['＋','−','×','÷','½'], SC=['#4fae6a','#3f7fd0',MU,'#45b8c8','#8d74cf'], WHO=['28+5','32-5','5x3','12/3','p3/4'];
const EQ=['2 + 4','9 − 3','2 × 3','12 ÷ 2','12の ½'];
const ISL=[[135,70],[165,-95],[80,-235],[-175,-190],[-185,-10]]; // 遠くの 5つの場所
const [ux,uz]=pol(258,1).map((v,i)=>v-(i?CZ:0)), top=(f,s)=>[ux*f-uz*s,CZ+uz*f+ux*s]; // てっぺんから 見て f=かいだんの むき、s=よこ
const flat=(t,w,h,c=INK,bg)=>new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshLambertMaterial({transparent:true,map:canvasTex(512,Math.round(512*h/w),(g,W,H)=>{if(bg){g.fillStyle=bg;g.fillRect(0,0,W,H)}g.fillStyle=c;g.textAlign='center';g.textBaseline='middle';g.font=`800 ${Math.min(H*.86,W*1.5/t.length)}px "Hiragino Sans",sans-serif`;g.fillText(t,W/2,H*.54)})}));
const LAMP=[];let lampM,winM,bands,slabs,arm,say,star,ghost,pals,night,cloudM,puffM,highM,sunM,glowM,shells,fest=0,dusk=0,next=0;

/* ---------- 円い床 ---------- */
function floor(i){
  const [x,z,r,y,a,c1,c2]=F[i],g=group(M(cyl(r,r,.5,72),CR,0,-.26,0),M(cyl(r-.25,r-.7,.8,72),c1,0,-.9,0),M(cyl(r*.86,r*.7,1,56),c2,0,-1.75,0),M(cyl(r*.62,r*.42,1.3,48),c1,0,-2.85,0));
  if(i<7)g.add(M(cone(r*.34,r*.42,40).rotateX(PI),c2,0,-3.5-r*.21,0),M(sph(.55,18),MU,0,-3.7-r*.42,0));
  const T=canvasTex(1024,1024,(q,w)=>{const k=w/2/r,m=w/2,ring=(d,c,l)=>{q.strokeStyle=c;q.lineWidth=l*k;q.beginPath();q.arc(m,m,d*k,0,7);q.stroke()},pie=(d,n,cs,rot=0,al=1)=>{q.globalAlpha=al;for(let j=0;j<n;j++){q.fillStyle=cs[j%cs.length];q.beginPath();q.moveTo(m,m);q.arc(m,m,d*k,rot+j/n*2*PI,rot+(j+1)/n*2*PI);q.fill()}q.globalAlpha=1};
    q.fillStyle=c2;q.fillRect(0,0,w,w);pie(r-.9,[24,20,20,18,16,16,30,10][i],[c1,c2],0,.5);ring(r-.5,CR,.6);ring(r-1.05,c1,.22);
    if(i===7){pie(r-2.4,5,SC,-PI/2-PI/5,.55);ring(r-2.4,CR,.3);q.fillStyle=CR;q.beginPath();for(let j=0;j<10;j++){const e=-PI/2+j*PI/5,d=(j%2?2.6:6.2)*k;q.lineTo(m+Math.cos(e)*d,m+Math.sin(e)*d)}q.fill();q.fillStyle=INK;q.textAlign='center';q.textBaseline='middle';q.font=`800 ${1.7*k}px "Hiragino Sans",sans-serif`;OPS.forEach((t,j)=>{const e=-PI/2+(j+.5)*2*PI/5;q.fillText(t,m+Math.cos(e)*6.9*k,m+Math.sin(e)*6.9*k)})}
    else{q.fillStyle=c2;q.beginPath();q.arc(m,m,r*.56*k,0,7);q.fill();ring(r*.56,CR,.26);
      if(i===6){pie(r*.5,12,SC,0,.5);q.fillStyle=c2;q.beginPath();q.arc(m,m,r*.3*k,0,7);q.fill();ring(r*.3,CR,.22)}
      else if(i){q.save();q.translate(m,m);q.rotate(-Math.atan2(-Math.cos(a*D),Math.sin(a*D)));q.fillStyle=c1;q.textAlign='center';q.textBaseline='middle';q.font=`800 ${r*.8*k}px "Hiragino Sans",sans-serif`;q.fillText(OPS[i-1],0,.03*r*k);q.restore()}
      else{ring(r*.36,c1,.5);ring(r*.18,c1,.5)}}});
  const t=M(new THREE.CircleGeometry(r-.02,72).rotateX(-PI/2),new THREE.MeshLambertMaterial({map:T}),0,.005,0);t.castShadow=false;g.add(t);g.position.set(x,y,z);still(g);
  // ふちの まるい あかり（かいだんの所は あける）
  const n=Math.round(r*2*PI/2.1);for(let j=0;j<n;j++){const e=j/n*2*PI,px=x+Math.sin(e)*(r-.42),pz=z+Math.cos(e)*(r-.42);if(LK.some(l=>onLk(l,px,pz,2)!==null))continue;LAMP.push({x:px,y:y+.34,z:pz,s:.3})}
}
/* ---------- かいだん ---------- */
const slabG=l=>{const m=l.n-1,w=(l.s1-l.s0)/m;return[...Array(m)].map((_,k)=>({s:l.s0+(k+.5)*w,y:l.y0+.5*(k+1),w:w-.1}))};
const step=(w,c,e=CR)=>[M(rbox(BR*2,.5,w,.12),c,0,-.25,0),M(rbox(BR*2-.7,.3,w*.7,.1),e,0,-.62,0)];
function stairs(l){const c=[F[l.i][5],F[l.i+1][5]],g=group();slabG(l).forEach((q,k)=>{const o=group(...step(q.w,k%2?c[1]:CR,c[0]));o.position.set(l.x+l.ux*q.s,q.y,l.z+l.uz*q.s);o.rotation.y=l.ry;g.add(o);for(const s of [-1,1])LAMP.push({x:o.position.x+s*l.uz*(BR-.25),y:q.y+.2,z:o.position.z-s*l.ux*(BR-.25),s:.2})});still(g)}
/* ---------- ほし・花火 ---------- */
const spike=(R1,r1,h)=>{const s=new THREE.Shape(),q=(a,r)=>[Math.sin(a)*r,Math.cos(a)*r];s.moveTo(0,.12);s.lineTo(...q(-PI/5+.04,r1));s.lineTo(...q(0,R1));s.lineTo(...q(PI/5-.04,r1));s.closePath();const g=new THREE.ExtrudeGeometry(s,{depth:h-.24,bevelEnabled:true,bevelSize:.1,bevelOffset:-.1,bevelThickness:.12,bevelSegments:2});g.translate(0,0,-(h-.24)/2);return g};
const SY=TOP+11.2;
const dotT=()=>canvasTex(64,64,g=>{const q=g.createRadialGradient(32,32,0,32,32,32);q.addColorStop(0,'rgba(255,255,255,1)');q.addColorStop(.32,'rgba(255,255,255,.95)');q.addColorStop(.5,'rgba(255,255,255,.28)');q.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=q;g.fillRect(0,0,64,64)});
const outline=(n,star)=>{const v=[...Array(n)].map((_,i)=>{const a=i/n*2*PI,r=star&&i%2?.45:1;return[Math.sin(a)*r,Math.cos(a)*r]});return t=>{const u=t*n,i=Math.floor(u)%n,k=u%1,a=v[i],b=v[(i+1)%n];return[lerp(a[0],b[0],k),lerp(a[1],b[1],k),0]}};
const SHP=[t=>[Math.sin(t*2*PI),Math.cos(t*2*PI),0],outline(10,1),outline(4),outline(3)]; // まる・ほし・しかく・さんかく
function fire(x,y,z,k,c,s=9,t=0){const f=shells.reduce((a,b)=>a.t0<b.t0?a:b);const p=f.geometry.attributes.position,N=p.count;for(let i=0;i<N;i++){let v;if(k<0){const u=srnd()*2-1,a=srnd()*6.283,q=Math.sqrt(1-u*u);v=[q*Math.cos(a),u,q*Math.sin(a)]}else{const m=i<N*.68;v=SHP[k](m?i/(N*.68):(i-N*.68)/(N*.32)).map(e=>e*(m?1:.5))}p.setXYZ(i,...v)}p.needsUpdate=true;f.material.color.set(c);Object.assign(f,{t0:t,sz:s});f.position.set(x,y,z);f.userData.y=y;f.lookAt(W.sky.position)}

function build(){
  LAMP.length=0;fest=dusk=0;next=0;
  lampM=new THREE.MeshLambertMaterial({color:'#fff1cf',emissive:'#ffb347',emissiveIntensity:.12});winM=new THREE.MeshLambertMaterial({color:'#ffd98a',emissive:'#ffb040',emissiveIntensity:.35});
  // 夕日・くもの海・夜の空
  const S=group();glowM=new THREE.MeshBasicMaterial({transparent:true,fog:false,depthWrite:false,map:canvasTex(256,256,g=>{const q=g.createRadialGradient(128,128,0,128,128,128);q.addColorStop(0,'rgba(255,244,205,.8)');q.addColorStop(.35,'rgba(255,214,150,.38)');q.addColorStop(1,'rgba(255,190,140,0)');g.fillStyle=q;g.fillRect(0,0,256,256)})});sunM=new THREE.MeshBasicMaterial({color:'#fff2c4',fog:false,transparent:true,depthWrite:false});
  S.add(new THREE.Mesh(new THREE.PlaneGeometry(210,210),glowM),new THREE.Mesh(new THREE.CircleGeometry(25,64),sunM));S.children[1].position.z=1;S.position.set(-120,36,-345);S.lookAt(0,10,0);S.children.forEach((o,i)=>o.renderOrder=i-3);add(S);
  cloudM=new THREE.MeshLambertMaterial({color:'#ffffff'});const pl=M(new THREE.PlaneGeometry(1400,1400).rotateX(-PI/2),new THREE.MeshLambertMaterial({color:'#f2b9ae'}),0,-11,-50,false);add(pl);puffM=pl.material;
  const CL=[],pc=['#ffe3d3','#ffd3c4','#f9c3bd','#fff0dc'];for(let i=0;i<330;i++){const a=srnd()*6.283,r=16+Math.pow(srnd(),.8)*230,s=7+srnd()*10+r*.03;CL.push({x:Math.sin(a)*r,y:-11.5-srnd()*1.6,z:CZ+Math.cos(a)*r,s,sy:s*(.24+srnd()*.13),c:pc[Math.floor(srnd()*4)]})}
  const cl=inst(sph(1,16),cloudM,CL,false);W.anim.push(t=>{cl.position.x=Math.sin(t*.05)*5;cl.position.y=Math.sin(t*.35)*.25});
  const HC=[];for(let i=0;i<14;i++){const a=srnd()*6.283,r=120+srnd()*130,x=r*Math.sin(a),z=CZ+r*Math.cos(a),y=58+srnd()*30,s=5+srnd()*4;for(let k=-1;k<2;k++)HC.push({x:x+k*s*1.1,y:y-(k?s*.2:0),z,s:k?s*.75:s,sy:s*(k?.42:.58)})}
  highM=new THREE.MeshBasicMaterial({color:'#ffe0cf',fog:false});const hc=inst(sph(1,14),highM,HC,false);W.anim.push(t=>{hc.position.x=Math.sin(t*.012)*30});
  night=new THREE.Mesh(new THREE.SphereGeometry(395,32,20),new THREE.MeshBasicMaterial({side:THREE.BackSide,fog:false,depthWrite:false,transparent:true,opacity:0,map:canvasTex(2048,1024,(g,w,h)=>{const q=g.createLinearGradient(0,0,0,h);q.addColorStop(0,'#1c2160');q.addColorStop(.3,'#3a3d8e');q.addColorStop(.46,'#8a6bb4');q.addColorStop(.52,'#d596a8');q.addColorStop(1,'#d596a8');g.fillStyle=q;g.fillRect(0,0,w,h);for(let i=0;i<620;i++){const x=srnd()*w,y=Math.pow(srnd(),.75)*h*.45,r=.9+srnd()*1.7;g.fillStyle=`rgba(255,${240+srnd()*15|0},${205+srnd()*50|0},${(.45+srnd()*.55)*(1-ss(.36,.46,y/h))})`;g.beginPath();g.arc(x,y,r,0,7);g.fill()}})}));night.visible=false;night.renderOrder=-1;add(night);W.anim.push(()=>night.position.copy(W.sky.position));
  // 床と かいだん
  F.forEach((_,i)=>floor(i));LK.forEach(l=>{if(l.i!==G1&&l.i!==G2)stairs(l)});
  // まん中の とう：5つの場所の 色の だん
  const Y0=-13,BH=(TOP-3.4-Y0)/5;bands=OPS.map((t,k)=>{const y=Y0+BH*k,r0=7.4-k*.42,m=new THREE.MeshLambertMaterial({color:SC[k],emissive:SC[k],emissiveIntensity:0});add(M(cyl(r0-.42,r0,BH-.7,48),m,0,y+BH/2-.35,CZ),M(cyl(r0+.1,r0+.1,.7,48),CR,0,y+BH-.35,CZ));
    if(k||1)for(let j=0;j<5;j++){const a=j*72+k*24,q=flat(t,2.7,2.7,CR),[x,z]=pol(a,r0-.1);q.position.set(x,y+BH*.52,z);q.rotation.y=a*D;add(q)}
    return m});
  const wn=[];for(let k=0;k<5;k++)for(let j=0;j<5;j++){const a=j*72+36+k*24,[x,z]=pol(a,7.05-k*.42);wn.push({x,y:Y0+BH*k+BH*.48,z,s:1,r:a*D})}inst(rbox(1.15,2.1,.5,.2),winM,wn,false);
  W.trees.push([0,CZ,9]);
  // かざり：床ごとに 前の場所の 形
  const tree=(p,h=1.6)=>{W.trees.push([...p,h]);W.solids.push([...p,h*.62])};
  for(const e of [-1,1]){const g=group();for(let k=0;k<4;k++)g.add(M(cyl(.42,.42,.8,20),k%2?CR:'#b9654c',e*3.7,2.4+k*.8,8.6));still(g);LAMP.push({x:e*3.7,y:5.7,z:8.6,s:.6});W.solids.push([e*3.7,8.6,.55])}
  board(['ミックスの とう'],-6.7,7.9,4.2,.95,INK,MU,.3,2.1);W.solids.push([-6.7,7.9,.4]);W.trees.push([-6.7,7.9,2]);
  plant([[-8.6,17],[-11.4,24],[9,16.5],[12,23.5],[-9.5,32],[10,32]],{greens:['#d9825f','#c96b4f','#e39a62'],trunk:'#8a5a4c',shapes:[.4,.8],accent:MU});
  plant([loc(1,-8.6,2.6),loc(1,-8,-3.6),loc(1,-4.4,-8.2)],{shapes:[.8,.95]});
  {const g=group();for(const [t,o,h,s] of [[-1.5,7.6,4.2,1],[.6,8,5.6,1.15],[2.5,7.4,3.4,.9]]){const [x,z]=loc(2,t,o);g.add(M(cone(.95*s,h,5),h>5?BL:'#5b8fd8',x,F[2][3]+h/2-.1,z),M(cone(.55*s,h*.5,5),CR,x+.7,F[2][3]+h*.25-.1,z+.5));tree([x,z],1.2)}still(g)}
  {const g=group();for(let i=0;i<3;i++)for(let j=0;j<3;j++){const [x,z]=loc(3,-2.1+i*2.1,7+j*0);if(!j)tree([x,z],1.3);g.add(M(rbox(1.7,1.5,1.7,.14),(i+j)%2?MU:'#58aab0',x,F[3][3]+.75+j*1.55,z))}for(const m of g.children)m.rotation.y=F[3][4]*D;still(g)}
  {const [x,z]=loc(4,0,6.7),y=F[4][3],g=group(M(cyl(2.1,2.3,.8,40),CR,0,.4,0),M(cyl(1.8,1.8,.1,40),'#4fc3d8',0,.82,0),M(cyl(.4,.6,2,20),CR,0,1.4,0),M(cyl(1.2,.5,.5,32),CR,0,2.4,0),M(cyl(1,1,.08,32),'#7fdcea',0,2.67,0));g.position.set(x,y,z);still(g);tree([x,z],2.4);const dr=inst(sph(.14,10),'#c9f4fa',[...Array(20)].map(()=>({x:0,y:0,z:0})),false),o=new THREE.Object3D();W.anim.push(t=>{for(let i=0;i<20;i++){const k=(t*.7+i/20*3)%1,a=i*2.4;o.position.set(x+Math.cos(a)*k*1.5,y+2.7+k*2.4-k*k*4.1,z+Math.sin(a)*k*1.5);o.scale.setScalar(1.1-k*.5);o.updateMatrix();dr.setMatrixAt(i,o.matrix)}dr.instanceMatrix.needsUpdate=true})}
  {const g=group();for(const [t,o,h] of [[-2.4,7.4,3.6],[0,8,5.2],[2.4,7.4,3.6]]){const [x,z]=loc(5,t,o),y=F[5][3];g.add(M(cyl(.95,1.05,h,24),'#d6cbeb',x,y+h/2,z),M(cyl(1.15,1.15,.3,24),CR,x,y+h,z),M(cone(1.25,2,24),h>4?VE:PU,x,y+h+1.1,z),M(sph(.18,10),MU,x,y+h+2.2,z));tree([x,z],1.3)}still(g)}
  {const g=group();for(const [t,o] of [[-7.6,7.4],[7.6,7.4],[8.6,-6],[-8.6,-6]]){const [x,z]=loc(6,t,o),y=F[6][3];for(let k=0;k<5;k++)g.add(M(cyl(.62,.62,.8,24),k%2?CR:SC[k],x,y+.4+k*.8,z));LAMP.push({x,y:y+4.5,z,s:.72});tree([x,z],1.1)}still(g)}
  // とびのれる台
  const jump=(i,t,o,c,a,b)=>{hop(...loc(i,t,o),15,c);plat(...loc(i,t+4.1,o-.2),2.5,2.6,a,1);plat(...loc(i,t+7.4,o+1),2.3,3.3,b,1)};
  hop(...loc(1,-3.6,6.6),15,VE);plat(...loc(1,-6.6,5.2),2.4,2.6,'#4fae6a',1);
  hop(...loc(3,-3.2,-7.2),15,MU);plat(...loc(3,.6,-8),2.4,2.6,'#58aab0',1);plat(...loc(3,4,-7.4),2.3,3.3,MUD,1);
  hop(...loc(5,-2.6,-6.6),15,TE);plat(...loc(5,1,-7.3),2.3,2.6,PU,1);
  // 関門1：＋ − × ÷ ½ の だん
  const l1=LK[G1];slabs=slabG(l1).map((q,k)=>{const o=group(...step(q.w,SC[k],CR)),t=flat(EQ[k],4.1,1.15,k===2?INK:CR);t.rotation.x=-PI/2;t.position.y=.012;o.add(t);o.rotation.y=l1.ry;o.userData={x:l1.x+l1.ux*q.s,y:q.y,z:l1.z+l1.uz*q.s};add(o);return o});
  const cv=document.createElement('canvas');cv.width=640;cv.height=180;const g=cv.getContext('2d'),tx=new THREE.CanvasTexture(cv);tx.colorSpace=THREE.SRGBColorSpace;
  say=n=>{g.fillStyle=CR;g.fillRect(0,0,640,180);g.fillStyle=n&&n<6?INK:n?'#c23f22':INK;g.font='800 96px "Hiragino Sans",sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(!n?'こたえは？':n>5?'ぜんぶ 6！':EQ[n-1]+' = 6',320,96,600);tx.needsUpdate=true};say(0);
  {const s=l1.s0-1.6,v=4.5,x=l1.x+l1.ux*s-l1.uz*v,z=l1.z+l1.uz*s+l1.ux*v,b=group(M(rbox(4.3,1.4,.24,.08),'#b9654c'),M(new THREE.PlaneGeometry(4,1.13),new THREE.MeshLambertMaterial({map:tx}),0,0,.13,false),M(cyl(.12,.12,2.2,10),'#8a5a3c',0,-1.4,-.05));b.position.set(x,l1.y0+2.3,z);b.rotation.y=l1.ry-.3;add(b);W.trees.push([x,z,2.1]);W.solids.push([x,z,.4])}
  // 関門2：てっぺんの まわりを まわる かいだん
  const l2=LK[G2];arm=group();slabG(l2).forEach((q,k)=>{const o=group(...step(q.w,SC[k%5],CR)),r=l2.d-q.s;o.position.set(0,q.y-TOP,r);arm.add(o);for(const s of [-1,1])o.add(M(sph(.22,14),lampM,s*(BR-.25),.2,0))});arm.add(M(rbox(.5,.5,l2.s1-l2.s0,.1),CR,0,-2.9,l2.d-(l2.s0+l2.s1)/2));arm.children.at(-1).rotation.x=Math.atan2(4,l2.s1-l2.s0);arm.position.set(0,TOP,CZ);add(arm);
  {const s=l2.s0-1.4,v=4.8,x=l2.x+l2.ux*s-l2.uz*v,z=l2.z+l2.uz*s+l2.ux*v;W.wait=board(['かいだんが くるっと まわるよ'],x,z,4.8,.8,INK,MU,l2.ry-.25);W.trees.push([x,z,2.3])}
  // てっぺん
  flag(0,CZ);portal('add','ひろばへ',GR,...top(-3.5,8),Math.atan2(ux,uz)+.5);portal('add','ひろばへ',GR,0,36.6,PI);
  for(const s of [-1,1])for(const f of [6.4]){const [x,z]=top(f,s*8),y=TOP;const q=group();for(let k=0;k<4;k++)q.add(M(cyl(.45,.5,.8,20),k%2?CR:'#b9654c',x,y+.4+k*.8,z));still(q);LAMP.push({x,y:y+3.6,z,s:.6});W.solids.push([x,z,.6])}
  star=group();ghost=group();for(let k=0;k<5;k++){const c=SC[k],m=new THREE.MeshLambertMaterial({color:c,emissive:c,emissiveIntensity:.35}),p=group(M(spike(4.3,1.85,1),m));for(const s of [1,-1]){const q=flat(OPS[k],1.35,1.35,CR);q.position.set(0,2.05,s*.52);if(s<0)q.rotation.y=PI;q.rotation.z=s*k*2*PI/5;p.add(q)}p.userData={m,a:-k*2*PI/5};star.add(p);
    const e=new THREE.Mesh(spike(4.3,1.85,.5),new THREE.MeshLambertMaterial({color:'#fff3dc',transparent:true,opacity:.42,depthWrite:false}));e.rotation.z=-k*2*PI/5;ghost.add(e)}
  star.position.set(0,SY,CZ);ghost.position.copy(star.position);add(star,ghost);const face=Math.atan2(ux,uz);W.anim.push(t=>{const r=face+Math.sin(t*.5)*.28;star.rotation.y=ghost.rotation.y=r;star.position.y=ghost.position.y=SY+Math.sin(t*1.1)*.18});
  // お祝いに くる 5ひき。形は たたかいの敵と 同じ部品なので、場所をかえるときに 捨てない
  pals=group();pals.traverse=()=>{};WHO.forEach((k,i)=>{const o=monster(k),[x,z]=top(-6.4+Math.abs(i-2)*1.15,(i-2)*-3.1);o.position.set(x,TOP,z);o.rotation.y=face;o.userData.k=0;pals.add(o)});add(pals);
  W.anim.push(t=>{pals.children.forEach((o,i)=>{const u=o.userData;o.visible=u.k>.01;if(!o.visible)return;const h=Math.abs(Math.sin(t*3.1+i*.63));o.position.y=TOP+h*.55;const q=1-Math.pow(1-h,4)*.14;o.scale.set(u.k*(2-q),u.k*q,u.k*(2-q));u.b.rotation.z=Math.sin(t*3.1+i)*.07;u.e.scale.y=(t+i*.9)%3.7<.12?.1:1})});
  // 花火
  const dt=dotT();shells=[...Array(7)].map(()=>{const b=new THREE.BufferGeometry();b.setAttribute('position',new THREE.BufferAttribute(new Float32Array(110*3),3));const p=new THREE.Points(b,new THREE.PointsMaterial({size:1.05,map:dt,transparent:true,opacity:0,depthWrite:false,fog:false,blending:THREE.AdditiveBlending}));p.frustumCulled=false;p.visible=false;p.t0=-99;p.sz=9;add(p);return p});
  const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
  W.anim.push(t=>{W.now=t;for(const p of shells){const a=t-p.t0;p.visible=a>=0&&a<2.6;if(!p.visible)continue;p.scale.setScalar(Math.max(.01,p.sz*(1-Math.exp(-a*2.6))));p.position.y=p.userData.y-a*a*.45;p.material.opacity=ss(0,.12,a)*(1-ss(1.1,2.6,a))*.95}
    if(fest&&!calm&&t>next){next=t+2.6+srnd()*2.2;const a=srnd()*360,[x,z]=pol(a,58+srnd()*30);fire(x,TOP+12+srnd()*14,z,Math.floor(srnd()*5)-1,[...SC,VE,CR][Math.floor(srnd()*7)],9+srnd()*4,t)}});
  inst(sph(1,14),lampM,LAMP,false);
  flowers([...Array(70)].map(()=>{const a=srnd()*6.283,r=11.6+srnd()*3.6;return[Math.sin(a)*r,23+Math.cos(a)*r]}).filter(([x,z])=>Math.abs(x)>4.4),[CR,MU,VE,'#f3a6b4'],['#d9a06a','#c98a62'],.4);
  ISL.forEach(([x,z],i)=>far(['add','sub','mul','div','fra'][i],x,z));
}
/* 夕やけ(0) → 星の夜(1) */
const mixC=(a,b,k)=>new THREE.Color(a).lerp(new THREE.Color(b),k);
function sky(k){dusk=k;night.visible=k>0;night.material.opacity=k;sunM.opacity=glowM.opacity=1-k;W.hemiI=lerp(P0.hemi,1.75,k);W.sunI=lerp(P0.sun,1.25,k);W.hemi.intensity=W.hemiI;W.sun.intensity=W.sunI;W.fog='#'+mixC(P0.fog,'#b88bb0',k).getHexString();W.sky.parent.fog.color.set(W.fog);highM.color.copy(mixC('#ffe0cf','#7f70b8',k));cloudM.color.copy(mixC('#ffffff','#a58fce',k));puffM.color.copy(mixC('#f2b9ae','#8f78b4',k));lampM.emissiveIntensity=lerp(.12,.95,k);winM.emissiveIntensity=lerp(.35,1,k)}
const seat=(p,k)=>{const u=p.userData;p.visible=k>0;p.position.set(0,0,0);p.rotation.set(0,0,u.a);p.scale.setScalar(1)};
const swing=k=>{arm.rotation.y=(258-180*(1-k))*D}, glow=(k,v)=>{bands[k].emissiveIntensity=v*.42};
const party=v=>{fest=v;star.children.forEach(p=>seat(p,v));ghost.visible=!v;pals.children.forEach(o=>o.userData.k=v);sky(v)};
const P0={sky:['#5663ad','#f0a58f','#ffe0ad'],fog:'#f8cdb4',hemi:2.1,sun:2};

const st=(p,g)=>PL[p].st.filter((t,i)=>t.g===g||p==='fra'&&g===6&&i===3).flatMap(t=>t.all), A=(p,i)=>PL[p].st[i].all;
const LV={
 2:[['36+27',A('add',1)],['52-27',A('sub',1)],['6x4',st('mul',2)],['47+6',A('add',0)],['9x7',st('mul',2),A('add',1),A('sub',1)]],
 3:[['125+250',A('add',2)],['500-180',A('sub',2)],['24x6',A('mul',5)],['42/7',st('div',3)],['f2/5+1/5',A('fra',1),A('add',2),A('fra',0)]],
 4:[['1.5+2.3',A('add',3),A('sub',3)],['23x14',A('mul',6)],['48/4',st('div',4)],['f5/6-4/6',A('fra',1)],['36x25',A('mul',6),A('add',3),A('sub',3)]],
 5:[['5-2.4',A('add',3),A('sub',3)],['1.2x4',A('mul',7)],['3.6/4',A('div',5)],['f1/2+1/3',A('fra',3)],['f3/4-1/2',A('fra',3),A('fra',2),A('sub',3)]],
 6:[['0.8+3.4',A('add',3),A('sub',3)],['0.6x0.7',A('mul',7)],['5.6/7',A('div',5)],['f1/2*3/4',A('fra',4)],['f1/2:3/4',A('fra',5),A('fra',3),A('sub',3)]]};
const put=(o,v)=>{const u=o.userData;o.visible=v;o.position.set(u.x,u.y,u.z);o.rotation.y=LK[G1].ry;o.scale.setScalar(1)};
export default {id:'mix',LV,H,build,...P0,hemiC:'#fff0ea',hemiG:'#d9a9b4',sunC:'#ffdcae',seed:6006,eye:[-9,11],
 HOME:[loc(1,-3.4,-2.6),loc(1,2,-5.4),loc(1,5.2,2.6),loc(2,-3.4,-2.6),loc(2,3.2,2.2),loc(3,-4.4,2.4),loc(3,0,-2.6),loc(3,5,2.6), loc(4,-3.6,-2.8),loc(4,-.4,2),loc(4,4.2,-2.4),loc(5,-4,1.6),loc(5,.6,-1.8),loc(5,4.4,2.4), loc(6,.5,1.5)],
 path:R,mid:[LK[G1].x+LK[G1].ux*LK[G1].d/2,LK[G1].z+LK[G1].uz*LK[G1].d/2],goal:[0,CZ],text:['とうの モンスター','うえの モンスター','ぜんぶの ばしょを めぐったよ！','とうの どこかに いるよ','かいだんを のぼって てっぺんへ'],
 start:o=>{const l=LK[o[1]?G2:G1];return o[1]?[l.x+l.ux*(l.s0-4),l.z+l.uz*(l.s0-4),l.ry]:o[0]?[l.x+l.ux*(l.s1+2),l.z+l.uz*(l.s1+2),l.ry]:[0,25,0]},
 over:(x,z,o)=>{for(const g of [G1,G2])if(o[g===G1?0:1]){const h=onLk(LK[g],x,z,1.3);if(h!==null)return h}return null},
 block:()=>false,
 lawn:()=>false, // 円い床には 草を はやさない
 apply(o,goal){slabs.forEach(s=>put(s,!!o[0]));say(o[0]?6:0);swing(o[1]?1:0);bands.forEach((_,k)=>glow(k,o[1]?1:0));W.wait.visible=!o[1];party(goal?1:0)},
 scene:[c=>{const l=LK[G1],m=l.d/2,[x,z]=[l.x+l.ux*m,l.z+l.uz*m];c.view([l.x-l.ux*9,l.y0+9.5,l.z-l.uz*9],[x,l.y0+1,z]);
   slabs.forEach((s,k)=>c.after(1000+k*850,()=>{const u=s.userData;s.visible=true;c.tone(392*[1,1.125,1.25,1.5,1.667][k],0,.25,'triangle',.14);c.tween(560,q=>{const e=1-Math.pow(1-q,3);s.position.y=u.y-(1-e)*6;s.rotation.y=l.ry+(1-e)*2.2;s.scale.setScalar(.35+.65*e)}).then(()=>{put(s,true);say(k+1);c.sfx.land();c.burst(u.x,u.y+.2,u.z,8,3,[SC[k],CR],.7)})}));
   c.after(5700,()=>{say(6);c.sfx.win();c.burst(x,l.y1+2,z,36,7)});return 7300},
  c=>{const [x,z]=pol(258+16,51);c.view([x,TOP+9,z],[0,TOP-2.5,CZ]);W.wait.visible=false;
   bands.forEach((_,k)=>c.after(800+k*330,()=>{c.tone(330*Math.pow(2,[0,2,4,7,9][k]/12),0,.25,'triangle',.14);c.tween(320,q=>glow(k,q))}));
   c.after(2700,()=>{c.tone(120,0,2,'sine',.13,210);c.tween(2300,q=>swing(q*q*(3-2*q))).then(()=>{c.sfx.land();const [a,b]=pol(258,21);c.burst(a,F[6][3]+.6,b,26,5)})});c.after(5300,()=>c.sfx.win());return 6800}],
 /* さいごの お祝い：5つの場所から かけらが とんできて ほしになる */
 fin(c){const e=innerWidth>innerHeight?3:0,[vx,vz]=top(27,e-3.5),[lx,lz]=top(0,e);c.view([vx,TOP+5.2,vz],[lx,TOP+6.4,lz]);star.children.forEach(p=>p.visible=false);
  c.tween(3200,q=>sky(q*q*(3-2*q)));
  star.children.forEach((p,k)=>c.after(1900+k*950,()=>{const w=new THREE.Vector3(ISL[k][0],14,ISL[k][1]).sub(star.position).multiplyScalar(.36).applyAxisAngle(new THREE.Vector3(0,1,0),-star.rotation.y);seat(p,1);c.tone(660,0,.8,'sine',.06,1320);
    c.tween(1150,q=>{const e=1-Math.pow(1-q,2.4);p.position.copy(w).multiplyScalar(1-e);p.position.y+=Math.sin(e*PI)*5;p.rotation.z=p.userData.a+(1-e)*7;p.scale.setScalar(.6+.4*e)}).then(()=>{seat(p,1);c.tone(523*Math.pow(2,[0,2,4,7,9][k]/12),0,.5,'triangle',.16);c.burst(star.position.x,SY,CZ,12,5,[SC[k],CR],.9);const o=pals.children[k];c.burst(o.position.x,TOP+1,o.position.z,8,3,[SC[k],CR],.7);c.tween(520,q=>o.userData.k=1-Math.pow(1-q,3)*Math.cos(q*8))})}));
  c.after(7900,()=>{ghost.visible=false;c.sfx.win();c.say('ほしが できた！\nおめでとう！');c.tween(1500,q=>star.children.forEach(p=>{const s=Math.sin(q*PI);p.scale.setScalar(1+s*.14);p.userData.m.emissiveIntensity=.35+s*.5}));
    [[-15,8,1],[15,10,0],[-9,19,2],[10,20,3],[-19,15,-1],[19,17,1],[0,23,-1]].forEach(([s,y,k],i)=>c.after(250+i*560,()=>{const [x,z]=top(-24,-s*1.25);fire(x,TOP+y+3,z,k,[...SC,VE,CR][(i*3+2)%7],8,W.now);c.tone(95,0,.5,'sine',.12,50)}))});
  c.after(13400,()=>{fest=1;next=W.now+2});return 13600}};
