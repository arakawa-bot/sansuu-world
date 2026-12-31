// 島の形・木・橋・門など、動かない世界を作る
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
const sign=(lines,w,h,bg=INK,fg=CR)=>M(new THREE.PlaneGeometry(w,h),new THREE.MeshLambertMaterial({map:canvasTex(1024,Math.round(1024*h/w),(g,W,H)=>{g.fillStyle=bg;g.fillRect(0,0,W,H);g.fillStyle=fg;g.textAlign='center';g.textBaseline='middle';
  const z=Math.min(H/lines.length*.7,W*.92/Math.max(...lines.map(t=>t.length)));g.font=`800 ${z}px "Hiragino Sans","Hiragino Kaku Gothic ProN",sans-serif`;lines.forEach((t,i)=>g.fillText(t,W/2,H*(i+.5)/lines.length+z*.04))})}),0,0,0,false);

/* ---------- 地形 ---------- */
export const PATH=[[0,12],[0,-20],[-4,-33],[3,-48],[0,-59],[0,-74],[5,-86],[-2,-100],[0,-112],[0,-130]];
export const CLEAR=[[0,0,17],[0,-41,17],[1,-91,16],[0,-133,10]];
const X0=-68,X1=68,Z0=-160,Z1=44;
const seg=(x,z,a,b)=>{const dx=b[0]-a[0],dz=b[1]-a[1],t=clamp(((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz),0,1);return Math.hypot(x-a[0]-dx*t,z-a[1]-dz*t)};
export const pathD=(x,z)=>{let d=99;for(let i=1;i<PATH.length;i++)d=Math.min(d,seg(x,z,PATH[i-1],PATH[i]));return d};
const openD=(x,z)=>{let d=pathD(x,z)-3;for(const [a,b,r] of CLEAR)d=Math.min(d,Math.hypot(x-a,z-b)-r);return d}; // 道と広場から どれだけ離れているか
const noise=(x,z)=>.5+.25*Math.sin(x*.11+1.3)*Math.cos(z*.09)+.25*Math.sin(x*.053-z*.071+.6);
export const riverZ=x=>-66.5+5*Math.sin(x*.055)*ss(6,24,Math.abs(x)), wallZ=x=>-114+3*Math.sin(x*.07)*ss(6,24,Math.abs(x));
const edge=(x,z)=>Math.pow(Math.pow(Math.abs(x)/58,4)+Math.pow(Math.abs(z+58)/94,4),.25)+.03*Math.sin(Math.atan2(z+58,x)*7);
export const SEA=-.6;
export function H(x,z){
  const o=openD(x,z),e=edge(x,z);
  let h=.25+ss(1,20,o)*(noise(x,z)*6.5+ss(.6,.85,e)*2);
  const w=ss(3.6,6.2,Math.abs(x));h=lerp(h,Math.max(h,7+1.5*noise(x*2,z)),(1-ss(2.6,5,Math.abs(z-wallZ(x))))*w);
  h=lerp(h,-2.4,1-ss(3.4,7,Math.abs(z-riverZ(x))));
  return lerp(h,-3.2,ss(.9,1.03,e));
}

/* ---------- 世界を組み立てる ---------- */
export function build(scene){
  const W={solids:[],tops:[],trees:[],anim:[]};
  scene.fog=new THREE.Fog('#cdebf0',70,270);
  // 空
  const sky=new THREE.Mesh(new THREE.SphereGeometry(400,24,16),new THREE.MeshBasicMaterial({side:THREE.BackSide,fog:false,depthWrite:false,map:canvasTex(8,256,(g,w,h)=>{const q=g.createLinearGradient(0,0,0,h);q.addColorStop(0,'#4fa9d6');q.addColorStop(.36,'#8fd0e2');q.addColorStop(.5,'#d3eef2');q.addColorStop(1,'#d3eef2');g.fillStyle=q;g.fillRect(0,0,w,h)})}));
  scene.add(sky);W.sky=sky;
  W.hemi=new THREE.HemisphereLight('#fdfbff','#c3dcb4',2.0);scene.add(W.hemi);
  const sun=new THREE.DirectionalLight('#fff0cf',2.1);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);
  Object.assign(sun.shadow.camera,{left:-30,right:30,top:30,bottom:-30,near:5,far:120});sun.shadow.bias=-.0006;sun.shadow.normalBias=.05;scene.add(sun,sun.target);W.sun=sun;

  // 地面の絵：道・広場・砂浜・岩を1枚に描く
  const TW=2048,TH=3072,px=TW/(X1-X0),pz=TH/(Z1-Z0);
  const tex=canvasTex(TW,TH,(g)=>{
    const lw=170,lh=255,lo=document.createElement('canvas');lo.width=lw;lo.height=lh;const q=lo.getContext('2d'),im=q.createImageData(lw,lh),col=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16));
    const G1=col('#8ccb7c'),G2=col('#6fb56c'),G3=col('#5aa263'),SA=col('#f0dca6'),RK=col('#a79fb8');
    for(let j=0;j<lh;j++)for(let i=0;i<lw;i++){const x=X0+(i+.5)/lw*(X1-X0),z=Z0+(j+.5)/lh*(Z1-Z0),h=H(x,z),s=Math.hypot(H(x+.6,z)-H(x-.6,z),H(x,z+.6)-H(x,z-.6))/1.2;
      const a=ss(2,14,openD(x,z)),n=noise(x*2.3,z*2.1);let c=G1.map((v,k)=>lerp(lerp(v,G2[k],a),G3[k],a*ss(.45,.8,n)));
      const r=ss(1.1,1.8,s)*ss(1.4,2.6,h),sa=1-ss(-.15,.45,h+(n-.5)*.3);c=c.map((v,k)=>lerp(lerp(v,RK[k],r),SA[k],sa));im.data.set([...c,255],(j*lw+i)*4)}
    q.putImageData(im,0,0);g.imageSmoothingQuality='high';g.drawImage(lo,0,0,TW,TH);
    const X=x=>(x-X0)*px,Z=z=>(z-Z0)*pz;
    for(let i=0;i<900;i++){const x=X0+srnd()*(X1-X0),z=Z0+srnd()*(Z1-Z0);if(H(x,z)<.2||edge(x,z)>.85)continue;g.fillStyle=srnd()<.5?'rgba(255,248,232,.10)':'rgba(47,120,90,.10)';g.beginPath();const r=8+srnd()*26;if(i%3)g.arc(X(x),Z(z),r,0,7);else{g.moveTo(X(x),Z(z)-r);g.lineTo(X(x)+r,Z(z)+r);g.lineTo(X(x)-r,Z(z)+r)}g.fill()}
    g.lineCap=g.lineJoin='round';
    for(const [c,w] of [['#d9bb79',4.6],['#f0d9a0',3.8]]){g.strokeStyle=c;g.lineWidth=w*px;for(const [a,b] of [[0,5],[5,10]]){g.beginPath();PATH.slice(a,b).forEach(([x,z],i,A)=>{if(!i)return g.moveTo(X(x),Z(z));const n=A[i+1];if(n)g.quadraticCurveTo(X(x),Z(z),X((x+n[0])/2),Z((z+n[1])/2));else g.lineTo(X(x),Z(z))});g.stroke()}}
    for(let i=0;i<130;i++){const t=srnd()*(PATH.length-1),k=Math.floor(t),a=PATH[k],b=PATH[k+1],x=lerp(a[0],b[0],t-k)+(srnd()-.5)*2.6,z=lerp(a[1],b[1],t-k);g.fillStyle='rgba(190,150,85,.35)';g.beginPath();g.arc(X(x),Z(z),4+srnd()*6,0,7);g.fill()}
    // 広場のもよう
    const disc=(r,c)=>{g.fillStyle=c;g.beginPath();g.ellipse(X(0),Z(0),r*px,r*pz,0,0,7);g.fill()};
    disc(13.6,'#d9bb79');disc(13.1,'#fbeecb');
    for(let i=0;i<24;i++){const t=i*Math.PI/12,u=t+Math.PI/12,p=(r,a)=>g.lineTo(X(r*Math.cos(a)),Z(r*Math.sin(a)));g.fillStyle=[TE,MU,VE,BL][i%4];g.beginPath();p(12.6,t+.03);p(12.6,u-.03);p(11.3,(t+u)/2);g.fill()}
    disc(8.4,'#f3d999');disc(7.9,'#fbeecb');disc(4.6,TE);disc(4.1,'#fbeecb');
  });
  const geo=new THREE.PlaneGeometry(X1-X0,Z1-Z0,136,204);geo.rotateX(-Math.PI/2);geo.translate((X0+X1)/2,0,(Z0+Z1)/2);
  const p=geo.attributes.position;for(let i=0;i<p.count;i++)p.setY(i,H(p.getX(i),p.getZ(i)));geo.computeVertexNormals();
  const land=new THREE.Mesh(geo,new THREE.MeshLambertMaterial({map:tex}));land.receiveShadow=true;scene.add(land);

  // 海と川
  const wt=canvasTex(256,256,(g)=>{g.fillStyle='#4fb3c4';g.fillRect(0,0,256,256);g.lineCap='round';for(let i=0;i<16;i++){const x=(i*97)%256,y=(i*61)%256,w=22+i%4*10;g.strokeStyle=i%3?'rgba(255,255,255,.28)':'rgba(30,110,140,.25)';g.lineWidth=5;for(const o of [-256,0,256]){g.beginPath();g.moveTo(x+o-w/2,y);g.quadraticCurveTo(x+o,y-9,x+o+w/2,y);g.stroke()}}});
  wt.wrapS=wt.wrapT=THREE.RepeatWrapping;wt.repeat.set(110,110);
  const sea=new THREE.Mesh(new THREE.PlaneGeometry(900,900).rotateX(-Math.PI/2),new THREE.MeshLambertMaterial({map:wt}));sea.position.set(0,SEA,-60);sea.receiveShadow=true;scene.add(sea);
  W.anim.push((t)=>{wt.offset.set(t*.03,t*.02);sea.position.y=SEA+Math.sin(t*.8)*.05});

  // まとめて描く（木・花・草・石・雲）
  const inst=(geo,mat,list,sh=true)=>{if(!list.length)return;const o=new THREE.InstancedMesh(geo,typeof mat==='string'?L(mat):mat,list.length),d=new THREE.Object3D(),c=new THREE.Color();
    list.forEach((a,i)=>{d.position.set(a.x,a.y,a.z);d.rotation.set(a.rx||0,a.r||0,0);d.scale.set(a.s||1,a.sy||a.s||1,a.s||1);d.updateMatrix();o.setMatrixAt(i,d.matrix);if(a.c)o.setColorAt(i,c.set(a.c))});o.castShadow=sh;o.receiveShadow=sh;o.frustumCulled=false;scene.add(o);return o};
  const T={tr:[],c1:[],c2:[],c3:[],ba:[],ba2:[],bx:[]},put=[];
  for(let n=0;n<9000&&put.length<300;n++){const x=X0+srnd()*(X1-X0),z=Z0+srnd()*(Z1-Z0),o=openD(x,z),h=H(x,z),forest=z<-20;
    if(o<1.6||edge(x,z)>.88||h<.3||Math.abs(z-riverZ(x))<8||Math.abs(z-wallZ(x))<6.5)continue;if(!forest&&srnd()<.72)continue;if(o>16&&srnd()<.45)continue;
    if(put.some(q=>Math.hypot(q[0]-x,q[1]-z)<3.5))continue;put.push([x,z]);
    const s=.85+srnd()*.6,k=srnd(),y=h-.1,g=['#3f9a6b','#2f8a72','#57a85c','#2f7d6b'][Math.floor(srnd()*4)];
    T.tr.push({x,y:y+.8*s,z,s});
    if(k<.5){T.c1.push({x,y:y+2.3*s,z,s,c:g,r:srnd()*6});T.c2.push({x,y:y+3.6*s,z,s,c:g,r:srnd()*6});T.c3.push({x,y:y+4.7*s,z,s,c:srnd()<.12?MU:g,r:srnd()*6})}
    else if(k<.86){const c=srnd()<.1?MU:srnd()<.1?'#ef8354':g;T.ba.push({x,y:y+2.7*s,z,s,c});T.ba2.push({x:x+.9*s,y:y+3.5*s,z:z+.3*s,s,c})}
    else T.bx.push({x,y:y+2.7*s,z,s,r:srnd()*2,c:g});
    W.trees.push([x,z,1.7*s]);W.solids.push([x,z,.5*s])}
  inst(cyl(.24,.34,1.9,8),'#8a5a3c',T.tr);const wh=new THREE.MeshLambertMaterial({color:'#fff'});
  inst(cone(1.7,2.2,9),wh,T.c1);inst(cone(1.35,1.9,9),wh,T.c2);inst(cone(.95,1.6,9),wh,T.c3);
  inst(new THREE.IcosahedronGeometry(1.5,2),wh,T.ba);inst(new THREE.IcosahedronGeometry(.85,2),wh,T.ba2);inst(rbox(2.3,2.3,2.3,.3),wh,T.bx);
  const F=[],GS=[],ST=[];
  for(let n=0;n<2600;n++){const x=X0+srnd()*(X1-X0),z=Z0+srnd()*(Z1-Z0),h=H(x,z);if(h<.24||edge(x,z)>.88||pathD(x,z)<2.6||Math.hypot(x,z)<14.4||Math.abs(z-wallZ(x))<5)continue;
    const o=openD(x,z);if(o>7)continue;if(srnd()<.2)F.push({x,y:h+.3,z,s:.8+srnd()*.5,c:[CR,MU,VE,'#f3a6b4',PU][Math.floor(srnd()*5)]});else GS.push({x,y:h+.13,z,s:.7+srnd()*.8,r:srnd()*6,c:srnd()<.5?'#63ae62':'#7cc070'})}
  inst(cone(.16,.42,4),wh,GS,false);inst(cyl(.025,.025,.34,4),'#3f7d4e',F.map(f=>({...f,y:f.y-.14,c:null})),false);inst(new THREE.IcosahedronGeometry(.15,1),wh,F);
  for(let i=0;i<70;i++){const x=X0+srnd()*(X1-X0),z=Z0+srnd()*(Z1-Z0),h=H(x,z);if(edge(x,z)>.95||h<-.4||openD(x,z)<2)continue;const s=.4+srnd()*.9;ST.push({x,y:h+s*.2,z,s,r:srnd()*6,c:srnd()<.5?'#b6aec6':'#cfc8d8'});W.solids.push([x,z,s*.9])}
  inst(new THREE.DodecahedronGeometry(1,0),wh,ST);
  const CL=[];for(let i=0;i<16;i++){const a=srnd()*6.28,r=90+srnd()*150,x=r*Math.cos(a),z=-60+r*Math.sin(a),y=44+srnd()*26,s=4+srnd()*4;for(let k=-1;k<2;k++)CL.push({x:x+k*s*1.1,y:y-(k?s*.2:0),z,s:k?s*.75:s,sy:(k?s*.75:s)*.62})}
  const cl=inst(sph(1,14),new THREE.MeshBasicMaterial({color:'#fffdf6',fog:false}),CL,false);W.anim.push(t=>{cl.position.x=Math.sin(t*.012)*30});

  // のって あそべる台
  const plat=(x,z,w,h,c,round)=>{const y=H(x,z),g=round?cyl(w/2,w/2+.08,h+.3,24):rbox(w,h+.3,w,.12);scene.add(M(g,c,x,y+h/2-.15,z));if(round)scene.add(M(cyl(w/2*.72,w/2*.72,.04,24),CR,x,y+h+.01,z));W.tops.push({x,z,r:w/2,box:!round,y:y+h})};
  plat(9.5,4,2.4,.9,TE);plat(10.6,1.4,2,1.8,MU);plat(9.3,-1.2,1.9,2.7,VE);
  plat(-10,3.5,2.6,.8,BL,true);plat(-10.4,.2,2.2,1.6,MU,true);
  plat(-9,-38,2.2,.9,'#a5744f',true);plat(-11,-40.5,2,1.7,'#a5744f',true);plat(10,-46,2.2,.9,'#a5744f',true);
  plat(10,-90,2.4,1,PU);plat(12,-92.6,2.2,2,TE);
  // 広場のまんなかの像：かたちを3つ つんだもの
  const st=new THREE.Group();st.add(M(cyl(2.2,2.5,.6,32),CR,0,.5,0),M(rbox(1.9,1.9,1.9,.14),BL,0,1.75,0),M(sph(.95,28),VE,0,3.55,0),M(cone(.85,1.5,28),MU,0,5.1,0));scene.add(st);W.solids.push([0,0,2.5]);
  W.anim.push(t=>{st.children[1].rotation.y=t*.25;st.children[3].position.y=5.15+Math.sin(t*1.6)*.1});
  // 森の入り口
  const arch=(z,txt,c1,c2,w=3.4)=>{const g=new THREE.Group();for(const s of [-1,1]){for(let i=0;i<6;i++)g.add(M(cyl(.42,.42,.8,20),i%2?CR:c1,s*w,.65+i*.8,0));g.add(M(cone(.62,1,20),c2,s*w,5.75,0));W.solids.push([s*w,z,.55])}
    g.add(M(rbox(w*2+.2,1.35,.4,.1),INK,0,4.95,0));for(const s of [1,-1]){const q=sign([txt],w*2-.5,1.1);q.position.set(0,4.95,s*.22);if(s<0)q.rotation.y=Math.PI;g.add(q)}g.position.set(0,H(0,z),z);scene.add(g)};
  arch(-19,'たしざんの もり',GR,VE);
  // 橋：いたが 1まいずつ 出てくる
  const br=new THREE.Group();W.planks=[];for(let i=0;i<15;i++){const b=M(rbox(4.4,.26,.92,.06),i%2?'#c98d55':'#b87b46',0,.22,-59.6-i);br.add(b);W.planks.push(b)}
  W.rails=[];for(const s of [-1,1])for(let i=0;i<4;i++){const q=M(cyl(.14,.14,1.2,12),CR,s*2.05,.75,-60-i*4.4),k=M(sph(.24,14),[VE,MU,BL,TE][i],s*2.05,1.45,-60-i*4.4);br.add(q,k);W.rails.push(q,k)}scene.add(br);W.bridge=br;
  const wait=sign(['はしは まだ ないよ','モンスターを たおそう'],3.6,1.5);wait.position.set(3.9,H(3.9,-57.4)+1.7,-57.4);const wp=M(cyl(.09,.09,1.6,8),'#8a5a3c',3.9,H(3.9,-57.4)+.7,-57.5),wb=M(rbox(3.8,1.7,.12,.04),MU,3.9,wait.position.y,-57.48);scene.add(wait,wp,wb);W.wait=[wait,wp,wb];
  // 門
  const gate=new THREE.Group(),gz=-112.5;for(const s of [-1,1]){gate.add(M(rbox(1.5,6.2,1.9,.12),'#8f86a6',s*4.1,3,0),M(cone(1.2,1.5,4).rotateY(Math.PI/4),VE,s*4.1,6.9,0));W.solids.push([s*4.1,gz,1.05],[s*4.7,gz,1.05])}
  const doors=new THREE.Group();for(const s of [-1,1]){doors.add(M(rbox(3.35,5.2,.7,.1),s<0?BL:'#234f94',s*1.68,2.6,0))}
  doors.add(M(rbox(.62,2.4,.2,.08),MU,0,3,.4),M(rbox(2.4,.62,.2,.08),MU,0,3,.42));for(const [x,y] of [[-2.5,1],[2.5,1],[-2.5,4.4],[2.5,4.4]])doors.add(M(sph(.2,12),CR,x,y,.35));
  gate.add(doors);gate.position.set(0,.25,gz);scene.add(gate);W.doors=doors;W.gz=gz;
  // 先の道：旗と つぎの場所の立て札
  const fl=new THREE.Group();fl.add(M(cyl(1.3,1.5,.5,28),CR,0,.2,0),M(cyl(.09,.09,5,12),INK,0,2.7,0),M(sph(.22,14),MU,0,5.3,0));
  const fg=new THREE.PlaneGeometry(2.4,1.4,12,1);fg.translate(1.25,0,0);const fm=M(fg,new THREE.MeshLambertMaterial({color:VE,side:THREE.DoubleSide}),0,4.4,0);fl.add(fm);fl.position.set(0,H(0,-133),-133);scene.add(fl);W.solids.push([0,-133,1.5]);
  W.anim.push(t=>{const a=fg.attributes.position;for(let i=0;i<a.count;i++)a.setZ(i,Math.sin(a.getX(i)*2.4-t*5)*.16*a.getX(i)/2);a.needsUpdate=true});
  const nx=sign(['このさきは ひきざんの たに','じゅんびちゅう'],4.6,1.7,BL);nx.position.set(-5,H(-5,-136)+2,-136);nx.rotation.y=.35;const np=M(cyl(.1,.1,2,8),'#8a5a3c',-5,H(-5,-136)+.8,-136.12);const nb=M(rbox(4.8,1.9,.12,.04),CR,-5,nx.position.y,-136.08);nb.rotation.y=.35;scene.add(nx,np,nb);
  // 海のむこうに見える ほかの場所
  const far=(x,z,f)=>{const g=new THREE.Group();g.add(M(cyl(26,32,5,28),'#7cbd7a',0,0,0,false));f(g);g.position.set(x,0,z);scene.add(g)}, N=(g,m,x,y,z)=>M(g,m,x,y,z,false);
  far(130,-95,g=>g.add(N(cone(24,46,6),'#58aab0',0,24,0),N(cone(8.4,16,6),CR,0,39.4,0),N(cone(13,24,5),'#4b9da4',18,13,6)));            // くくの やま
  far(-125,-70,g=>{for(const [x,h,c] of [[-13,20,'#a896cb'],[0,30,'#b9a8d7'],[13,24,'#a896cb']])g.add(N(cyl(6,6.6,h,18),c,x,h/2,0),N(cone(7.6,10,18),VE,x,h+5,0))});     // ぶんすうの しろ
  far(-52,-225,g=>g.add(N(cone(20,34,7),'#87abd8',-14,17,0),N(cone(17,28,7),'#5b82bd',15,14,2)));                                     // ひきざんの たに
  far(105,62,g=>{for(let i=0;i<6;i++)g.add(N(cyl(8-i*.8,8.4-i*.8,6,16),i%2?'#ecb7a3':'#b9654c',0,5+i*6,0));g.add(N(cone(6,9,16),MU,0,42,0))}); // ミックスの とう
  return W;
}
