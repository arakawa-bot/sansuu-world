// たしざんの もり（広場も ここにある）
import {THREE,W,L,mesh as M,rbox,cyl,sph,cone,canvasTex,sign,srnd,clamp,ss,lerp,noise,add,sea,inst,plat,arch,flag,portal,far,route} from './world.js';
import {PL,INK,CR,MU,MUD,VE,BL,TE,GR,PU} from './math.js';
const A=PL.add.st, F=PL.fra.st, plus=i=>F[i].all.filter(k=>k.includes('+'));
/* ---------- 地形 ---------- */
const PATH=[[0,12],[0,-20],[-4,-33],[3,-48],[0,-59],[0,-74],[5,-86],[-2,-100],[0,-112],[0,-130]];
const CLEAR=[[0,0,17],[0,-41,17],[1,-91,16],[0,-133,10]];
const X0=-68,X1=68,Z0=-160,Z1=44;
const seg=(x,z,a,b)=>{const dx=b[0]-a[0],dz=b[1]-a[1],t=clamp(((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz),0,1);return Math.hypot(x-a[0]-dx*t,z-a[1]-dz*t)};
const pathD=(x,z)=>{let d=99;for(let i=1;i<PATH.length;i++)d=Math.min(d,seg(x,z,PATH[i-1],PATH[i]));return d};
const openD=(x,z)=>{let d=pathD(x,z)-3;for(const [a,b,r] of CLEAR)d=Math.min(d,Math.hypot(x-a,z-b)-r);return d}; // 道と広場から どれだけ離れているか
const riverZ=x=>-66.5+5*Math.sin(x*.055)*ss(6,24,Math.abs(x)), wallZ=x=>-114+3*Math.sin(x*.07)*ss(6,24,Math.abs(x));
const edge=(x,z)=>Math.pow(Math.pow(Math.abs(x)/58,4)+Math.pow(Math.abs(z+58)/94,4),.25)+.03*Math.sin(Math.atan2(z+58,x)*7);

function H(x,z){
  const o=openD(x,z),e=edge(x,z);
  let h=.25+ss(1,20,o)*(noise(x,z)*6.5+ss(.6,.85,e)*2);
  const w=ss(3.6,6.2,Math.abs(x));h=lerp(h,Math.max(h,7+1.5*noise(x*2,z)),(1-ss(2.6,5,Math.abs(z-wallZ(x))))*w);
  h=lerp(h,-2.4,1-ss(3.4,7,Math.abs(z-riverZ(x))));
  return lerp(h,-3.2,ss(.9,1.03,e));
}

function build(){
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
  const land=new THREE.Mesh(geo,new THREE.MeshLambertMaterial({map:tex}));land.receiveShadow=true;add(land);

  sea();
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

  plat(9.5,4,2.4,.9,TE);plat(10.6,1.4,2,1.8,MU);plat(9.3,-1.2,1.9,2.7,VE);
  plat(-10,3.5,2.6,.8,BL,true);plat(-10.4,.2,2.2,1.6,MU,true);
  plat(-9,-38,2.2,.9,'#a5744f',true);plat(-11,-40.5,2,1.7,'#a5744f',true);plat(10,-46,2.2,.9,'#a5744f',true);
  plat(10,-90,2.4,1,PU);plat(12,-92.6,2.2,2,TE);
  // 広場のまんなかの像：かたちを3つ つんだもの
  const st=new THREE.Group();st.add(M(cyl(2.2,2.5,.6,32),CR,0,.5,0),M(rbox(1.9,1.9,1.9,.14),BL,0,1.75,0),M(sph(.95,28),VE,0,3.55,0),M(cone(.85,1.5,28),MU,0,5.1,0));add(st);W.solids.push([0,0,2.5]);
  W.anim.push(t=>{st.children[1].rotation.y=t*.25;st.children[3].position.y=5.15+Math.sin(t*1.6)*.1});
  // 森の入り口
  arch(-19,'たしざんの もり',GR,VE);
  // 橋：いたが 1まいずつ 出てくる
  const br=new THREE.Group();W.planks=[];for(let i=0;i<15;i++){const b=M(rbox(4.4,.26,.92,.06),i%2?'#c98d55':'#b87b46',0,.22,-59.6-i);br.add(b);W.planks.push(b)}
  W.rails=[];for(const s of [-1,1])for(let i=0;i<4;i++){const q=M(cyl(.14,.14,1.2,12),CR,s*2.05,.75,-60-i*4.4),k=M(sph(.24,14),[VE,MU,BL,TE][i],s*2.05,1.45,-60-i*4.4);br.add(q,k);W.rails.push(q,k)}add(br);W.bridge=br;
  const wait=sign(['はしは まだ ないよ','モンスターを たおそう'],3.6,1.5);wait.position.set(3.9,H(3.9,-57.4)+1.7,-57.4);const wp=M(cyl(.09,.09,1.6,8),'#8a5a3c',3.9,H(3.9,-57.4)+.7,-57.5),wb=M(rbox(3.8,1.7,.12,.04),MU,3.9,wait.position.y,-57.48);add(wait,wp,wb);W.wait=[wait,wp,wb];
  // 門
  const gate=new THREE.Group(),gz=-112.5;for(const s of [-1,1]){gate.add(M(rbox(1.5,6.2,1.9,.12),'#8f86a6',s*4.1,3,0),M(cone(1.2,1.5,4).rotateY(Math.PI/4),VE,s*4.1,6.9,0));W.solids.push([s*4.1,gz,1.05],[s*4.7,gz,1.05])}
  const doors=new THREE.Group();for(const s of [-1,1]){doors.add(M(rbox(3.35,5.2,.7,.1),s<0?BL:'#234f94',s*1.68,2.6,0))}
  doors.add(M(rbox(.62,2.4,.2,.08),MU,0,3,.4),M(rbox(2.4,.62,.2,.08),MU,0,3,.42));for(const [x,y] of [[-2.5,1],[2.5,1],[-2.5,4.4],[2.5,4.4]])doors.add(M(sph(.2,12),CR,x,y,.35));
  gate.add(doors);gate.position.set(0,.25,gz);add(gate);W.doors=doors;W.gz=gz;
  // 8の とびら（より道）：8の なかまが いると ひらく 石の小屋。中に たからばこ
  {const x=15.4,z=-40,y=H(x,z),hg=new THREE.Group(),RK='#a79fb8',RD='#8f86a6';hg.add(M(rbox(3.4,3.1,.7,.12),RK,1.5,1.45,-1.95),M(rbox(3.4,3.1,.7,.12),RK,1.5,1.45,1.95),M(rbox(.7,3.1,4.4,.12),RD,3.1,1.45,0),M(rbox(4.1,.6,5,.14),RD,1.45,3.2,0),M(cone(.9,1.2,8),GR,1.45,4.05,0));
   const door=new THREE.Group();door.add(M(rbox(.5,2.9,3.2,.08),INK,.1,1.4,0));const oc=M(cyl(1.12,1.12,.14,8).rotateZ(Math.PI/2).rotateX(Math.PI/8),CR,-.18,1.5,0),ob=M(cyl(.95,.95,.16,8).rotateZ(Math.PI/2).rotateX(Math.PI/8),GR,-.21,1.5,0),e8=sign(['8'],1.15,1.15,GR);e8.position.set(-.31,1.5,0);e8.rotation.y=-Math.PI/2;door.add(oc,ob,e8);
   const chest=new THREE.Group();chest.add(M(rbox(.8,.55,1.2,.08),'#b87b46',0,.3,0),M(cyl(.4,.4,1.2,20).rotateX(Math.PI/2),'#c98d55',0,.56,0),M(rbox(.12,.36,.3,.04),MU,-.42,.5,0));chest.position.set(2,0,0);
   hg.add(door,chest);hg.position.set(x,y,z);add(hg);const w=(x0,x1,z0,z1)=>({x0:x+x0,x1:x+x1,z0:z+z0,z1:z+z1,y:y+3.4});
   W.hut={g:hg,roof:{x0:x-.6,x1:x+3.5,z0:z-2.5,z1:z+2.5,b:y+2.9,y:y+3.9},x:x-1.3,z,cx:x+1.6,cz:z,door,chest,shut:[w(-.2,3.4,-2.3,2.3)],open:[w(-.2,3.4,-2.3,-1.6),w(-.2,3.4,1.6,2.3),w(2.7,3.4,-2.3,2.3)]}}
  flag(0,-133);portal('sub','ひきざんの たに',BL,-5.5,-135.5,.5);
  // 広場から ほかの場所へ行く わっか
  [['sub',BL,-14.5,6.5],['mul','#4b9da4',-9,13],['div',MUD,0,15.8],['fra',PU,9,13],['mix','#b9654c',14.5,6.5]].forEach(([k,c,x,z])=>portal(k,PL[k].n,c,x,z,Math.atan2(-x,-z)));
  far('mul',130,-95);far('fra',-125,-70);far('sub',-52,-225);far('mix',105,62);far('div',-95,55);
}

// 学年ごとの敵。[名前と形になる問題（とどめに出る）, ほかに出る問題…]。はじめの4つが小さい敵（手前は1〜3、奥は2〜4）、さいごが大きい敵
const LV={
 2:[['28+5',A[0].all],['47+6',A[0].all],['36+27',A[1].all],['58+34',A[1].all],['58+34',A[1].all]],
 3:[['36+27',A[1].all],['125+250',A[2].all],['f2/5+1/5',plus(1)],['58+34',A[1].all],['480+160',A[2].all]],
 4:[['1.5+2.3',A[3].all],['125+250',A[2].all],['f2/5+1/5',plus(1)],['480+160',A[2].all],['0.8+3.4',A[3].all]],
 5:[['1.5+2.3',A[3].all],['f2/5+1/5',plus(1)],['0.8+3.4',A[3].all],['480+160',A[2].all],['f1/2+1/3',plus(3)]],
 6:[['1.5+2.3',A[3].all],['f2/5+1/5',plus(3)],['f1/2+1/3',plus(3)],['480+160',A[2].all],['0.8+3.4',A[3].all,plus(3)]]};
const onBridge=(x,z)=>Math.abs(x)<2.1&&z<-59&&z>-74.2;
export default {id:'add',LV,H,build,
 HOME:[[1,-30],[-10,-34],[14,-34],[5,-41],[-14,-44],[14,-46],[7,-54],[-7,-54], [8,-77],[-5,-78],[-13,-90],[14,-89],[7,-104],[-7,-103], [1,-93]],
 path:route([[0,5],...PATH.slice(1,-1),[0,-133]]),mid:[0,-67],goal:[0,-133],text:['もりの モンスター','おくの モンスター','もりを ぬけた！','もりの どこかに いるよ'],
 start:o=>o[0]&&!o[1]?[0,-55,0]:[4,6,0],
 over:(x,z,o)=>o[0]&&onBridge(x,z)?Math.max(.35,H(x,z)):null,
 block:(x,z,o)=>!o[0]&&z<riverZ(x)||!o[1]&&z<(Math.abs(x)<3.6?W.gz+1:wallZ(x)+4.6),
 apply(o){ // 橋と門を、いまの記録に合わせる
  W.planks.forEach((p,i)=>{p.visible=!!o[0];p.position.y=.22});W.rails.forEach(r=>r.visible=!!o[0]);W.wait.forEach(q=>q.visible=!o[0]);W.doors.position.y=o[1]?-5.6:0;W.doors.visible=!o[1]},
 scene:[c=>{c.view([9.5,7.5,-50],[0,0,-66]);W.wait.forEach(o=>o.visible=false);for(const p of [...W.planks,...W.rails])p.visible=false;
   W.planks.forEach((p,i)=>c.after(900+i*110,()=>{p.visible=true;c.sfx.plank(i);c.tween(420,q=>{p.position.y=.22+Math.pow(1-q,2)*5*Math.cos(q*1.57)-Math.sin(q*Math.PI)*.12;p.rotation.z=(1-q)*(i%2?1:-1)*1.2}).then(()=>c.burst(0,.3,p.position.z,3,2,['#c98d55',CR],.5))}));
   c.after(900+15*110+300,()=>{W.rails.forEach(p=>{p.visible=true;c.tween(300,q=>p.scale.setScalar(q))});c.sfx.win()});return 4700},
  c=>{c.view([5,5.2,-96],[0,2.6,-113]);
   c.after(900,()=>{c.tone(90,0,1.5,'triangle',.2,60);c.tween(1700,q=>{W.doors.position.y=-5.6*q*q;W.doors.position.x=Math.sin(q*70)*.04;if(Math.random()<.3)c.burst((Math.random()-.5)*6,.4,W.gz+.6,2,2,['#cfc8d8',CR],.6)}).then(()=>{W.doors.visible=false;c.sfx.win();c.burst(0,2.5,W.gz,36,8)})});return 4300}]};
