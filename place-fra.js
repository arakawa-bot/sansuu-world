// ぶんすうの しろ：かべと 中庭の 城。4分の1の 円ばんが 4まい そろって おほりの橋になり、6つに分けた 丸いとびらが 1切れずつ光って ころがって開く
import {THREE,W,mesh as M,rbox,cyl,sph,cone,canvasTex,srnd,clamp,ss,lerp,noise,add,land,trail,sea,inst,hop,board,flag,portal,far,route,clouds,spots,flowers,plant,WH,col,mixc,group,still,sign} from './world.js';
import {PL,INK,CR,MU,MUD,VE,BL,TE,GR,PU} from './math.js';
const A=PL.fra.st, PI=Math.PI, GZ=-60, WZ=-109, IN=19.2, DR=5.9, OR=4.1;
const PATH=[[0,38],[0,8],[5,-10],[5,-20],[-5,-35],[0,-48],[0,GZ],[0,-72],[0,-92],[0,WZ],[0,-124],[0,-160]];
const R=route(PATH), B={X0:-60,X1:60,Z0:-206,Z1:62};
const S1='#ddd3ef',S2='#c6b8e2',S3='#ae9dd2',PC=[VE,MU,TE,BL,'#ef8354',PU];
const base=z=>lerp(lerp(2,4.2,ss(-67,-80,z)),8.2,ss(WZ-7,WZ-23,z)), FL=base(WZ), DY=FL+2.7, UP=8.2;
const off=(x,z)=>Math.min(Math.hypot(x,z-26)-21,Math.max(Math.abs(x)-22.5,z-10,-198-z));
function H(x,z){const n=noise(x*2.3,z*2),d=off(x,z);let v=lerp(base(z)+(z>10?(n-.5)*.4*ss(10,18,z):0),-3.2,ss(0,4,d+(z>12?(n-.5)*2.4:0)));return lerp(-2.8,v,ss(3.6,4.9,Math.abs(z-GZ)))}
/* 円を 分けた 1切れ（ねかせた形）。中心から a0〜a1 */
const wedge=(r,a0,a1,h,b=.06)=>{const s=new THREE.Shape(),n=Math.max(2,Math.ceil((a1-a0)*9)),q=b*1.4,m=(a0+a1)/2,cx=Math.cos(m)*q/Math.sin((a1-a0)/2),cy=Math.sin(m)*q/Math.sin((a1-a0)/2);s.moveTo(cx,cy);for(let i=0;i<=n;i++){const e=q/r,a=lerp(a0+e,a1-e,i/n);s.lineTo(Math.cos(a)*r,Math.sin(a)*r)}s.closePath();
  const g=new THREE.ExtrudeGeometry(s,{depth:h-2*b,bevelEnabled:true,bevelSize:b,bevelOffset:-b,bevelThickness:b,bevelSegments:2});g.translate(0,0,b);g.rotateX(-PI/2);return g}; // 上の面が y=h
/* 分数を たてに書く */
const fr=(g,n,d,x,y,s,c)=>{g.fillStyle=c;g.textAlign='center';g.textBaseline='middle';g.font=`800 ${s}px "Hiragino Sans",sans-serif`;g.fillText(n,x,y-s*.56);g.fillText(d,x,y+s*.62);g.fillRect(x-s*.48,y-s*.05,s*.96,s*.1)};
const frM=(n,d,w,c=CR)=>new THREE.Mesh(new THREE.PlaneGeometry(w,w),new THREE.MeshLambertMaterial({map:canvasTex(256,256,g=>fr(g,n,d,128,128,104,c)),transparent:true}));
const DISK=[[-11,-6,3.6,1,2,VE],[13,-12,3.4,2,3,BL],[-12.5,-29,3.4,3,4,TE],[12,-44,3.6,2,5,PU],[-13,-76,3.4,5,6,'#ef8354'],[13,-78,3.4,3,8,TE],[0,-96,5.6,0,6,VE],[0,-146,11,12,12,VE]]; // ゆかの 円
let quar=[],slices=[],door,say,say2,glow;
/* ケーキの台：d切れの うち n切れに 色がつく。のって あそべる */
function pie(x,z,r,h,n,d,c){const y=H(x,z),g=group(M(cyl(r+.2,r+.26,.5,36),CR,0,.2,0),M(cyl(r-.1,r-.1,.24,36),CR,0,h*.55,0));for(let i=0;i<d;i++){const k=[M(wedge(r-.06,i/d*2*PI+PI/2,(i+1)/d*2*PI+PI/2,h*.5-.35,.05),i<n?c:'#ece3f4',0,.4,0),M(wedge(r-.06,i/d*2*PI+PI/2,(i+1)/d*2*PI+PI/2,h*.45,.05),i<n?c:'#ece3f4',0,h*.55,0)];g.add(...k)}g.position.set(x,y,z);still(g);W.tops.push({x,z,r,box:false,y:y+h})}
/* 石のかべ：かどの でこぼこ つき */
const wb=[],wc=[],wm=[],wb2=[],wc2=[],wm2=[];
function wall(x0,z0,x1,z1,h,low=0){const vert=Math.abs(z1-z0)>Math.abs(x1-x0),len=vert?Math.abs(z1-z0):Math.abs(x1-x0),n=Math.round(len/4),[b,c,m]=vert?[wb,wc,wm]:[wb2,wc2,wm2];
  for(let i=0;i<n;i++){const t=(i+.5)/n,x=lerp(x0,x1,t),z=lerp(z0,z1,t),y0=low||base(z)-6,y=base(z)+h,s=len/n/4;b.push({x,y:(y+y0)/2,z,sy:y-y0,s,c:i%2?S1:'#d6cbeb'});c.push({x,y:y+.1,z,s,sy:1});
    for(const e of [-.25,.25])m.push({x:x+(vert?0:e*4*s),y:y+.75,z:z+(vert?e*4*s:0),s:1,c:i%2?S1:S2})}}
const T1=[],T2=[],T3=[],T4=[],T5=[],T6=[];
function tower(x,z,h,r=2.3,c=VE){const y=base(z);T1.push({x,y:y+h/2-3,z,s:r,sy:h+6,c:T1.length%2?S2:S1});T2.push({x,y:y+h+.1,z,s:r*1.18,sy:.7});T3.push({x,y:y+h+.45+r*1.15,z,s:r*1.3,sy:r*2.3,c});T4.push({x,y:y+h+.6+r*2.35,z,s:.32});T5.push({x,y:y+h*.62,z,s:r*1.012,sy:1.5});T6.push({x,y:y+.35,z,s:r*1.1,sy:.9});W.solids.push([x,z,r*1.12])}
function build(){
  for(const l of [wb,wc,wm,wb2,wc2,wm2,T1,T2,T3,T4,T5,T6])l.length=0;
  const G1=col('#a5dcae'),G2=col('#7cc99a'),SA=col('#f6e6cf'),RO=['#d9cdee','#c4b5e0','#cfc1e8','#b8a8d8'].map(col),P1=col('#e9def4'),P2=col('#d2c3e8');
  land({...B,color(x,z,h,s){const n=noise(x*2.3,z*2.1);let c=mixc(G1,G2,ss(.35,.75,n));const k=Math.floor(h/.9);c=mixc(c,RO[((k%4)+4)%4],ss(.7,1.2,s));if(z<WZ+3)c=mixc(c,(Math.floor(x/2.4+50)+Math.floor(z/2.4+200))%2?P1:P2,1);return mixc(c,SA,1-ss(0,1,h+(n-.5)*.4))},
    paint(g,X,Z,px){trail(g,X,Z,px,PATH.slice(0,7),'#c3b2e0','#fbf1df',4.2);trail(g,X,Z,px,PATH.slice(6),'#c3b2e0','#fbf1df',5);
      // 敷石の めじ・かいだんの 線
      for(let s=2;s<R.len;s+=1.5){const [x,z]=R.at(s);const slope=Math.abs(base(z-.5)-base(z+.5))>.06;g.fillStyle=slope?'rgba(150,130,200,.55)':'rgba(195,178,224,.4)';g.fillRect(X(x-(slope?2.6:2)),Z(z),(slope?5.2:4)*px,(slope?.3:.12)*px)}
      // ゆかの 円：色のついた分が 分子
      for(const [x,z,r,n,d,c] of DISK){for(let i=0;i<d;i++){const a=-PI/2+i/d*2*PI;g.fillStyle=d===12?PC[i%6]:i<n?c:'#fff8e8';g.globalAlpha=d===12?.42:i<n?.62:.8;g.beginPath();g.moveTo(X(x),Z(z));g.arc(X(x),Z(z),r*px,a,a+2*PI/d);g.fill();g.globalAlpha=1;g.strokeStyle='#fff8e8';g.lineWidth=.2*px;g.stroke()}g.strokeStyle='#a896cb';g.lineWidth=.3*px;g.beginPath();g.arc(X(x),Z(z),r*px,0,7);g.stroke()}}});
  sea(-70,'#6fb4d8','rgba(50,90,160,.22)');clouds(-70,54,'#fffaf6');
  // そとの かべと 塔
  for(const s of [-1,1]){wall(s*(IN+1),9,s*(IN+1),-197,3);wall(s*7,8,s*(IN+1),8,3.4);
    for(let z=9;z>-197;z-=12)W.walls.push({x0:s<0?-80:IN,x1:s<0?-IN:80,z0:z-12.2,z1:z,y:Math.max(base(z),base(z-12))+3});
    W.walls.push({x0:s<0?-80:8,x1:s<0?-8:80,z0:7,z1:9,y:5.4});
    tower(s*6.4,8,6.6,2.1);tower(s*(IN+1.4),8,7,2.7);tower(s*(IN+1.6),-27,6.4,2.5,BL);tower(s*(IN+1.4),GZ+7.4,7.4,2.6);tower(s*(IN+1.4),GZ-7.4,7.4,2.6);tower(s*(IN+1.6),-88,6.6,2.5,BL);tower(s*(IN+1),WZ,11,3);tower(s*(IN+1.6),-136,6.6,2.5,BL);tower(s*(IN+1.4),-160,9,2.8)}
  // 中庭を くぎる ひくい かべ
  for(const [x0,x1,z] of [[-IN,-9,-20.5],[9.6,IN,-35]]){wall(x0,z,x1,z,1.7);W.walls.push({x0,x1,z0:z-.9,z1:z+.9,y:3.7});const e=x0<0?x1:x0;tower(e,z,3,1.15,MU);W.trees.push([e,z,1.7])}
  for(let x=4.9;x<IN;x+=2.6)W.trees.push([x,WZ,1.7],[-x,WZ,1.7]); // カメラが かべの むこうに 行かないように
  // 門の 上の 名前
  const gt=group(M(rbox(9.2,1.7,1.3,.12),S2,0,6.3,0),M(rbox(9.6,.35,1.6,.1),CR,0,7.25,0)),q0=sign(['ぶんすうの しろ'],7.6,1.15,PU);q0.position.set(0,6.3,.67);const q1=q0.clone();q1.rotation.y=PI;q1.position.z=-.67;gt.add(q0,q1);for(let i=-3;i<4;i++)gt.add(M(rbox(.8,.7,1,.08),S1,i*1.3,7.7,0));gt.position.set(0,2,8);still(gt);
  // おほりの 石がき
  for(const s of [-1,1])add(M(rbox(IN*2,5.2,1.5,.12),S2,0,2.04-2.6,GZ+s*4.7));
  const rim=M(new THREE.TorusGeometry(DR+.05,.13,10,72).rotateX(PI/2),new THREE.MeshLambertMaterial({color:MU,emissive:'#7a5210'}),0,2.1,GZ);add(rim);
  // 丸い とびらの かべ
  const sh=new THREE.Shape();sh.moveTo(-IN-1,-3);sh.lineTo(IN+1,-3);sh.lineTo(IN+1,8.6);sh.lineTo(-IN-1,8.6);sh.closePath();const ho=new THREE.Path();ho.absarc(0,2.7,OR,0,2*PI,true);sh.holes.push(ho);const wg=new THREE.ExtrudeGeometry(sh,{depth:2.4,bevelEnabled:false,curveSegments:40});wg.translate(0,0,-1.2);
  add(M(wg,S1,0,FL,WZ));const fw=group(M(rbox(IN*2+2,.5,3,.1),CR,0,8.75,0));for(let i=-9;i<10;i++)fw.add(M(rbox(1.2,1.1,2.4,.1),i%2?S1:S2,i*2.05,9.5,0));
  for(const s of [-1,1])fw.add(M(new THREE.TorusGeometry(OR+.2,.32,10,60),CR,0,2.7,s*1.2));for(const x of [-15.5,-9.5,9.5,15.5]){fw.add(M(rbox(2.2,4.6,.18,.05),x<0?VE:BL,x,4.9,1.32),M(cone(1.1,1,3).rotateX(PI),x<0?VE:BL,x,2.2,1.32));fw.children.at(-1).scale.z=.16}fw.position.set(0,FL,WZ);still(fw);
  for(const s of [-1,1])W.walls.push({x0:s<0?-IN:3.1,x1:s<0?-3.1:IN,z0:WZ-1.3,z1:WZ+1.3,y:FL+8.8});
  slices=[...Array(6)].map((_,i)=>{const a=PI/2-(i+1)/6*2*PI,g=wedge(OR-.1,a,a+PI/3,.5,.05).rotateX(PI/2),m=M(g,new THREE.MeshLambertMaterial({color:'#8f86ab'}));const k=frM(1,6,1.4);k.position.set(Math.cos(a+PI/6)*2.1,Math.sin(a+PI/6)*2.1,.54);const o=group(m,k);o.userData={m,k,c:PC[i]};return o});
  door=group(...slices,M(cyl(.55,.55,.3,24).rotateX(PI/2),MU,0,0,.55));door.position.set(0,DY,WZ+1.35);add(door);
  // 旗かざり：かべの 内がわ
  const bn=[[],[],[],[]];for(const s of [-1,1])for(let z=2,i=0;z>-160;z-=6.2,i++){if(Math.abs(z-GZ)<9||Math.abs(z-WZ)<4)continue;bn[(i+(s>0?2:0))%4].push({x:s*(IN+.02),y:base(z)+1.75,z,s:1})}
  bn.forEach((l,i)=>inst(new THREE.BoxGeometry(.14,1.8,1.3),[VE,MU,TE,PU][i],l));
  // しろの 本体（遠くからの めじるし）
  const K=group(),KT=(x,z,r,h,c)=>K.add(M(cyl(r,r*1.06,h,28),c,x,h/2-1,z),M(cyl(r*1.16,r*1.16,1,28),CR,x,h-.7,z),M(cone(r*1.36,r*2.2,28),VE,x,h-.2+r*1.1,z),M(sph(r*.16,12),MU,x,h+r*2.25,z));
  KT(0,-3,7.6,31,S2);KT(-11,0,4.4,21,S1);KT(11,0,4.4,21,S1);KT(-16.6,3,2.6,14,S3);KT(16.6,3,2.6,14,S3);K.add(M(rbox(23,14,9,.2),S1,0,6.4,1.5),M(rbox(24,.8,10,.2),CR,0,13.6,1.5));for(let i=-5;i<6;i++)K.add(M(rbox(1.3,1.2,1.2,.1),i%2?S1:S2,i*2.1,14.6,5.6));
  for(const [x,y,z,r] of [[0,8.2,6.05,3.6]]){K.add(M(cyl(r+.5,r+.5,.3,48).rotateX(PI/2),CR,x,y,z));for(let i=0;i<12;i++)K.add(M(wedge(r,i*PI/6,(i+1)*PI/6,.3,.04).rotateX(PI/2),PC[i%6],x,y,z+.12))}
  for(const x of [-7.6,7.6])K.add(M(rbox(1.7,4,.3,.1),BL,x,7.6,6.1),M(cyl(.85,.85,.3,24).rotateX(PI/2),BL,x,9.6,6.1));for(const [x,z,r,y] of [[-11,0,4.4,16],[11,0,4.4,16],[0,-3,7.6,21],[0,-3,7.6,26]])for(const a of [-.4,.4])K.add(M(rbox(.8,2,.3,.08),INK,x+Math.sin(a)*r*1.03,y,z+Math.cos(a)*r*1.03));
  K.position.set(0,UP,-181);still(K);W.solids.push([0,-183,13],[-13,-181,8],[13,-181,8]);
  // 塔・かべを まとめて描く
  const w=WH(),bx=(a,b,c)=>new THREE.BoxGeometry(a,b,c);inst(bx(1.8,1,4.02),w,wb);inst(bx(2.2,.3,4.02),CR,wc);inst(bx(1.5,1.1,1.05),w,wm);inst(bx(4.02,1,1.6),w,wb2);inst(bx(4.02,.3,2),CR,wc2);inst(bx(1.05,1.1,1.3),w,wm2);
  inst(cyl(1,1.06,1,24),w,T1);inst(cyl(1,1,1,24),CR,T2);inst(cone(1,1,24),w,T3);inst(sph(1,12),MU,T4);inst(cyl(1,1,1,24),S3,T5);inst(cyl(1,1.04,1,24),S3,T6);
  // のって あそべる ケーキの台
  hop(-15.6,-13.2,15,VE);pie(-13,-16.4,1.5,2.6,1,3,VE);pie(-16.4,-17,1.4,3.3,3,4,TE);
  hop(16,-29,15,MU);pie(14.6,-25,1.5,2.6,2,4,BL);pie(16.6,-32,1.4,3.3,4,6,'#ef8354');
  hop(-15.6,-86,15,TE);pie(-15.4,-89.7,1.5,2.6,2,3,PU);pie(-15.6,-93.2,1.4,3.3,5,8,MU);
  // にわ木・花
  const free=(x,z,p)=>R.near(x,z).d>p&&Math.abs(z-GZ)>8.5&&!W.tops.some(t=>Math.hypot(t.x-x,t.z-z)<t.r+2)&&!W.pads.some(t=>Math.hypot(t.x-x,t.z-z)<3)&&!W.solids.some(t=>Math.hypot(t[0]-x,t[1]-z)<t[2]+1.4);
  const ex=[];for(const s of [-1,1])for(const z of [2,-9,-31,-42,-50,-71,-80,-101,-116,-124,-132,-142,-151])if(free(s*16.6,z,6))ex.push([s*16.6,z]);
  plant([...ex,...spots(900,16,5,[-19,19,15,46],(x,z)=>off(x,z)<-2.5&&R.near(x,z).d>5.5)],{greens:['#4fa98a','#6bbd8d','#3f9a86'],shapes:[.45,.8],accent:'#f3a6b4'});
  flowers(spots(5200,430,.85,[-18,18,-106,46],(x,z)=>off(x,z)<-1.4&&free(x,z,3.4)&&Math.hypot(x,z+96)>6.2),['#c79be0',CR,MU,'#f3a6b4',VE],['#5fb88a','#83cda0'],.3);
  // 上の 庭の 花だん
  for(const [x,z] of [[-12,-134],[12,-134],[-14,-152],[14,-152]]){const y=H(x,z),g=group(M(cyl(2.3,2.4,.8,32),CR,0,.3,0));for(let i=0;i<6;i++)g.add(M(wedge(2,i*PI/3,(i+1)*PI/3,.3,.05),i%2?'#6bbd8d':'#4fa98a',0,.6,0));for(let i=0;i<14;i++){const a=i*2.4,r=.35+i*.11;g.add(M(sph(.24,8),PC[i%6],Math.cos(a)*r,1.05,Math.sin(a)*r))}g.position.set(x,y,z);still(g);W.solids.push([x,z,2.5])}
  // 関門1：4分の1の 円ばん
  quar=[0,1,2,3].map(i=>{const a=PI/2-(i+1)*PI/2,c=[VE,MU,TE,BL][i],k=frM(1,4,2.6);k.rotation.x=-PI/2;k.position.set(Math.cos(a+PI/4)*3.3,.02,-Math.sin(a+PI/4)*3.3);const g=group(M(wedge(DR,a,a+PI/2,.5,.07),CR,0,-.62,0),M(wedge(DR-.3,a,a+PI/2,.2,.05),c,0,-.2,0),k);g.userData={dx:Math.cos(a+PI/4),dz:-Math.sin(a+PI/4),i};add(g);return g});
  W.anim.push(t=>{for(const q of quar)if(q.userData.f){const u=q.userData;q.position.set(u.dx*6.4,6.2+Math.sin(t*1.2+u.i*1.5)*.35,GZ+u.dz*3.2)}});
  const bill=(d)=>{const cv=document.createElement('canvas');cv.width=384;cv.height=256;const g=cv.getContext('2d'),tx=new THREE.CanvasTexture(cv);tx.colorSpace=THREE.SRGBColorSpace;const f=n=>{g.fillStyle=CR;g.fillRect(0,0,384,256);const e=n===d;fr(g,n||'？',d,e?120:192,128,100,INK);if(e)g.fillText('= 1',262,132);tx.needsUpdate=true};f(0);return[f,tx]};
  const bd=(tx,x,z,c,ry)=>{const y=H(x,z),b=group(M(rbox(3.3,2.3,.24,.08),c),M(new THREE.PlaneGeometry(3,2),new THREE.MeshLambertMaterial({map:tx}),0,0,.13,false),M(cyl(.12,.12,2.4,10),'#8a5a3c',0,-2,-.05));b.position.set(x,y+2.7,z);b.rotation.y=ry;add(b);W.trees.push([x,z,1.7]);W.solids.push([x,z,.4])};
  const [f1,t1]=bill(4);say=f1;bd(t1,-8.6,GZ+7.6,VE,.25);const [f2,t2]=bill(6);say2=f2;bd(t2,-7.4,WZ+3.6,TE,.2);
  W.wait=board(['まるく なったら ひらくよ'],7.6,WZ+4,4.4,.85,INK,MU,-.2);W.trees.push([7.6,WZ+4,2.4]);
  flag(0,-154);portal('mix',PL.mix.n,'#b9654c',-6.6,-157,.45);portal('add','ひろばへ',GR,6.6,-157,-.45);portal('add','ひろばへ',GR,0,40,PI);
  far('mix',105,-235);far('div',-120,-190);far('mul',-135,-30);far('sub',140,-60);
}
const LV={
 2:[['p3/4',A[0].all],['p2/3',A[0].all],['p1/2',A[0].all],['p2/5',A[0].all],['p2/5',A[0].all]],
 3:[['p3/4',A[0].all],['p2/3',A[0].all],['p1/2',A[0].all],['f2/5+1/5',A[1].all],['f5/6-4/6',A[1].all]],
 4:[['p2/3',A[0].all],['f2/5+1/5',A[1].all],['p3/4',A[0].all],['f5/6-4/6',A[1].all],['f5/6-4/6',A[1].all]],
 5:[['f2/5+1/5',A[1].all],['e1/2=8',A[2].all],['e2/3=9',A[2].all],['f1/2+1/3',A[3].all],['f3/4-1/2',A[3].all]],
 6:[['e2/3=9',A[2].all],['f1/2+1/3',A[3].all],['f1/2*3/4',A[4].all],['f2/3*1/2',A[4].all],['f1/2:3/4',A[5].all]]};
const lay=(q,o)=>{const u=q.userData;u.f=!o;q.rotation.set(0,0,0);if(o)q.position.set(0,2.16,GZ)};
const lit=(s,o)=>{const u=s.userData;u.m.material.color.set(o?u.c:'#8f86ab');u.m.material.emissive.set(o?u.c:'#000');u.m.material.emissiveIntensity=o?.22:0;u.k.visible=!!o}, roll=k=>{door.position.x=k*9.2;door.rotation.z=-k*9.2/OR;for(const s of slices)s.userData.k.rotation.z=k*9.2/OR};
export default {id:'fra',LV,H,build,sky:['#6c86cf','#c2cdf0','#fdeade'],fog:'#e9e3f2',hemi:2.05,hemiG:'#cfc6e0',sunC:'#fff0d8',seed:5150,
 HOME:[[-5,-3],[9,-5],[-10,-11],[7,-17],[13,-19],[-5,-28],[-13,-38],[5,-43], [-8,-73],[8,-74],[-12,-81],[13,-82],[-7,-88],[7,-88], [0,-98]],
 path:R,mid:[0,GZ],goal:[0,-154],text:['おしろの モンスター','おくの モンスター','おしろを とおりぬけた！','おしろの どこかに いるよ','まるい とびらを くぐろう'],
 start:o=>o[1]?[0,WZ+9,0]:o[0]?[0,GZ-8,0]:[0,27,0],
 over:(x,z,o)=>o[0]&&Math.hypot(x,z-GZ)<DR?2.16:null,
 block:(x,z,o)=>z<9&&Math.abs(x)>IN-.2||!o[0]&&z<GZ+DR+.3||!o[1]&&z<WZ+2.6,
 lawn:(x,z)=>z>WZ+4&&R.near(x,z).d>3&&!DISK.some(d=>Math.hypot(x-d[0],z-d[1])<d[2]+.8), // 草は 中庭の しばふだけ
 apply(o){quar.forEach(q=>lay(q,o[0]));say(o[0]?4:0);slices.forEach(s=>lit(s,o[1]));say2(o[1]?6:0);roll(o[1]?1:0);W.wait.visible=!o[1]},
 scene:[c=>{c.view([8,13,GZ+16],[0,2.5,GZ]);
   quar.forEach((q,i)=>c.after(1000+i*950,()=>{const {x,y,z}=q.position;q.userData.f=false;c.tone(392*[1,1.25,1.5,2][i],0,.3,'triangle',.14);c.tween(620,k=>{const e=k*k*(3-2*k);q.position.set(lerp(x,0,e),lerp(y,2.16,e*e),lerp(z,GZ,e));q.rotation.y=(1-e)*1.4}).then(()=>{q.rotation.y=0;say(i+1);c.sfx.land();c.burst(q.userData.dx*3,2.3,GZ+q.userData.dz*3,8,3,[CR,MU],.7)})}));
   c.after(5200,()=>{c.sfx.win();c.burst(0,3.5,GZ,40,8)});return 6900},
  c=>{c.view([1.5,FL+6.4,WZ+20],[1.5,FL+3.4,WZ]);W.wait.visible=false;
   slices.forEach((s,i)=>c.after(900+i*480,()=>{lit(s,1);say2(i+1);c.tone(392*Math.pow(2,[0,2,4,5,7,9][i]/12),0,.25,'triangle',.14);const a=PI/2-(i+.5)*PI/3;c.burst(Math.cos(a)*2.6,DY+Math.sin(a)*2.6,WZ+2.4,6,2.4,[s.userData.c,CR],.6)}));
   c.after(4100,()=>{c.sfx.win();c.burst(0,DY,WZ+2.6,30,7)});c.after(4800,()=>{c.tone(90,0,1.5,'sine',.16,60);c.tween(1700,q=>roll(q*q*(3-2*q))).then(()=>c.sfx.land())});return 7400}]};
