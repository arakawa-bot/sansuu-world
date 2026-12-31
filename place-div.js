// わりざんの いずみ：はすの葉が うかぶ 島づたいの道。12まいの葉が 3れつに わかれて橋になり、いずみの水が 2つに わかれて道が出る
import {THREE,W,mesh as M,rbox,cyl,sph,cone,canvasTex,srnd,clamp,ss,lerp,noise,add,land,trail,sea,inst,plat,arch,board,flag,portal,far,route,clouds,spots,flowers,stones,waterTex,WH,col,mixc,group,still} from './world.js';
import {PL,INK,CR,MU,MUD,VE,BL,TE,GR,PU} from './math.js';
const A=PL.div.st, GZ=-61, LZ=-122, WL=4.6, BED=1, GAP=5, LEAF=.35, PI=Math.PI;
const PATH=[[0,38],[0,8],[-8,-10],[8,-30],[0,-47],[0,-61],[0,-75],[2,-90],[0,-103],[0,-122],[0,-140],[0,-153]];
const ISL=[[0,27,9],[0,38,7],[-9,-10,13],[10,-31,13],[-1,-49,10],[0,-82,19],[0,LZ,29],[0,-154,13],[0,-174,13]];
const R=route(PATH), B={X0:-64,X1:64,Z0:-200,Z1:62};
const off=(x,z)=>{let d=R.near(x,z).d-4.6;for(const [a,b,r] of ISL)d=Math.min(d,Math.hypot(x-a,z-b)-r);return d}; // 島のふちまで（中は マイナス）
const base=z=>lerp(lerp(2,5.6,ss(-70,-99,z)),7.2,ss(-141,-149,z));
function H(x,z){const n=noise(x*2.3,z*2),d=off(x,z)+(n-.5)*2.4;let v=lerp(base(z)+(n-.5)*.35,-3.2,ss(0,6.5+base(z)*.5,d));
  v=lerp(-2.8,v,ss(3.2,8.2,Math.abs(z-GZ)));              // 関門1の みぞ
  return lerp(BED,v,ss(14.5,23,Math.hypot(x,z-LZ)))}      // 関門2の いずみの底
let leaves=[],halves=[],say,geyser0;
const SPOT=Array.from({length:12},(_,i)=>[(i%3-1)*2.2,GZ+3.45-Math.floor(i/3)*2.3]); // 橋になったときの場所（よこ3れつ・たて4まい）
const HEAP=Array.from({length:12},(_,i)=>[8.6+Math.floor(i/3)*2.45+(i%2)*.4,GZ+(i%3-1)*2.35+(i%4)*.18]);
const leafG=(r,c,d)=>{const g=group(M(new THREE.CylinderGeometry(r,r*.94,.2,30,1,false,.22,2*PI-.44),c,0,-.1,0),M(new THREE.CylinderGeometry(r*.8,r*.8,.03,30,1,false,.22,2*PI-.44),d,0,.012,0),M(cyl(r*.17,r*.17,.04,16),CR,0,.03,0));return g};
const lotus=(x,y,z,s,c1,c2)=>{const g=group();for(const [n,r,t,h,c] of [[8,.62,.95,1,c1],[6,.34,.5,1.05,c2]])for(let i=0;i<n;i++){const a=i/n*2*PI+(n===6?.3:0),q=M(cone(.26,h,6),c,Math.sin(a)*r,h*.36,Math.cos(a)*r);q.rotation.order='YXZ';q.rotation.y=a;q.rotation.x=t;q.scale.z=.45;g.add(q)}g.add(M(sph(.24,12),MU,0,.36,0));g.position.set(x,y,z);g.scale.setScalar(s);return g};
const fallT=()=>{const t=canvasTex(128,256,g=>{g.fillStyle='#a5e2ea';g.fillRect(0,0,128,256);for(let i=0;i<22;i++){g.fillStyle=i%3?'rgba(255,255,255,.75)':'#79cbd9';const x=(i*37)%124,y=(i*67)%256;for(const o of [0,-256])g.fillRect(x,y+o,5,96)}});t.wrapS=t.wrapT=THREE.RepeatWrapping;W.anim.push(k=>{t.offset.y=k*.8});return t};
/* 水が ふき上がる あな：ふむと 高く とびはねる */
function geyser(x,z,v,h=3.4){const y=H(x,z),g=group(M(cyl(1.35,1.6,.34,28),CR,0,.05,0),M(cyl(1.08,1.08,.36,28),'#4fc0d0',0,.06,0));g.position.set(x,y,z);add(g);
  W.pads.push({x,z,r:1.05,v,c:['#fff','#8fdfe8','#4fc0d0'],t:-9});const p=W.pads.at(-1),wm=new THREE.MeshLambertMaterial({color:'#c9f4f6',emissive:'#4b8d95',transparent:true,opacity:.75}),cs=[0,1,2,3,4].map(()=>{const q=new THREE.Mesh(sph(.42,12),wm);add(q);return q}),co=new THREE.Mesh(cyl(.28,.46,1,14),wm);add(co);
  W.anim.push(t=>{const k=t-p.t<1?2.1:1,u=h*k*(.42+.1*Math.sin(t*3+x));co.position.set(x,y+.2+u/2,z);co.scale.y=u;cs.forEach((q,i)=>{const w=(t*.9+i/5)%1,a=i*1.26+x;q.position.set(x+Math.sin(a)*w*1.15,y+.2+u*(1+.5*w-1.5*w*w),z+Math.cos(a)*w*1.15);q.scale.setScalar(.75-.5*w)})})}
function build(){
  const G1=col('#9fdcb4'),G2=col('#74c9a8'),SA=col('#fbebc0'),SB=col('#f0d596'),WET=col('#a9d9cf'),RO=['#fff3d6','#f3dfb0','#ecd09a','#f8e8c4'].map(col);
  land({...B,color(x,z,h,s){const n=noise(x*2.3,z*2.1),d=off(x,z),l=Math.hypot(x,z-LZ);let c=mixc(G1,G2,ss(.35,.75,n));c=mixc(c,SA,ss(-3.4,-1.6,d+(n-.5)*3));
      const k=Math.floor(h/.9);c=mixc(c,RO[((k%4)+4)%4],ss(.4,.8,s));if(l<24)c=mixc(SA,WET,(1-ss(WL-.6,WL+.5,h))*(.35+.65*ss(3,7,Math.abs(x))));return mixc(c,mixc(SB,WET,1-ss(-1,.1,h)),1-ss(0,1,h+(n-.5)*.4))},
    paint(g,X,Z,px){trail(g,X,Z,px,PATH.slice(0,6),'#e6bd72','#fff2cd',3.8);trail(g,X,Z,px,[[0,-66],...PATH.slice(6)],'#e6bd72','#fff2cd',3.8);
      for(const [a,b,r] of [...ISL.slice(2,6),ISL[7]]){g.strokeStyle='rgba(47,156,149,.2)';for(const q of [.42,.62,.82]){g.lineWidth=.42*px;g.beginPath();g.arc(X(a),Z(b),r*q*px,0,7);g.stroke()}}
      for(let i=0;i<230;i++){const [x,z]=R.at(srnd()*R.len);g.fillStyle='rgba(222,178,104,.34)';g.beginPath();g.arc(X(x+(srnd()-.5)*2.8),Z(z),(.12+srnd()*.26)*px,0,7);g.fill()}}});
  sea(-60,'#4cc3d2','rgba(20,120,150,.22)');clouds(-70,50);
  // 水にうかぶ 葉と はすの花
  const wet=(x,z)=>H(x,z)<-1.1&&off(x,z)<17&&!(Math.abs(z-GZ)<9&&Math.abs(x)<20),LP=spots(5200,120,2.5,[-46,46,-186,56],wet),gs=['#4bb488','#62c496','#7fd1a2','#55bfa3'];
  inst(new THREE.CylinderGeometry(1,.95,.16,26,1,false,.22,2*PI-.44),WH(),LP.map(([x,z],i)=>({x,y:-.46,z,s:.7+srnd()*.95,sy:1,r:srnd()*6,c:gs[i%4]})));
  const fl=group();LP.forEach(([x,z],i)=>{if(i%6===0)fl.add(lotus(x+.4,-.3,z,.95+srnd()*.6,...[['#f6a5b8','#fbd3da'],[CR,'#ffe9b8'],['#ef8354','#f9b48f']][(i/6)%3]))});still(fl);
  // せの高い はすの葉（木のかわり）
  const TR=spots(5200,74,4.4,[-46,46,-188,48],(x,z)=>{const d=off(x,z),h=H(x,z);return h>.4&&d>-3.6&&d<2.4&&R.near(x,z).d>5.4&&Math.abs(z-GZ)>11&&Math.hypot(x,z-LZ)>26&&!(z<-140&&Math.abs(x)<8)}),st=[],um=[],ud=[],bu=[],bt=[];
  for(const [x,z] of TR){const y=H(x,z)-.1,s=.85+srnd()*.55,h=4.1*s,r=srnd()*6;st.push({x,y:y+h/2,z,s,sy:h});W.trees.push([x,z,1.9*s]);W.solids.push([x,z,.4*s]);
    if(srnd()<.62){um.push({x,y:y+h,z,s,r,c:gs[Math.floor(srnd()*4)]});ud.push({x,y:y+h+.26*s,z,s,r,c:'#b6e6bb'})}else{bu.push({x,y:y+h+.35*s,z,s,r,c:['#f29bb0',CR,'#ef8354'][Math.floor(srnd()*3)]});bt.push({x,y:y+h-.5*s,z,s,c:'#3f8f74'})}
    const a=srnd()*6.28;st.push({x:x+Math.sin(a)*1.1*s,y:y+h*.3,z:z+Math.cos(a)*1.1*s,s:s*.7,sy:h*.6});um.push({x:x+Math.sin(a)*1.1*s,y:y+h*.6,z:z+Math.cos(a)*1.1*s,s:s*.55,r,c:gs[Math.floor(srnd()*4)]})}
  inst(cyl(.13,.19,1,8),'#3f8f74',st);inst(new THREE.CylinderGeometry(2.1,.35,.62,18),WH(),um);inst(new THREE.CylinderGeometry(.42,.42,.16,14),WH(),ud);const bg=new THREE.SphereGeometry(.95,8,8);bg.scale(1,1.35,1);inst(bg,WH(),bu);inst(cone(.8,1,8).rotateX(PI),WH(),bt);
  // だんだんの 白い池
  const P1=[],P2=[],pool=(x,z,y,r)=>{P1.push({x,y:y-2,z,s:r,sy:4,c:['#fff3d6','#f6e2b4','#fbebc4'][P1.length%3]});P2.push({x,y:y+.02,z,s:r*.84,sy:1});W.solids.push([x,z,r+.1])};
  for(const [x,z,q] of [[-23,-8,-1],[24,-30,1],[-13,-48,-1],[21,-82,1],[-21,-80,-1],[-33,-120,-1],[33,-126,1],[-14,-160,-1],[14,-160,1]]){const y=Math.max(H(x-q*2,z),1.6);pool(x,z,y+.7,3);pool(x+q*3.7,z+2.2,y-.3,2.5);pool(x+q*2.6,z-3.4,y+.1,2.1);pool(x+q*6.4,z-.6,y-1.1,2.2)}
  inst(new THREE.CylinderGeometry(1,.8,1,26),WH(),P1);inst(cyl(1,1,.06,26),'#5fcbd8',P2);
  flowers(spots(5200,420,.9,[-34,34,-168,34],(x,z)=>{const d=off(x,z);return d<-1.2&&R.near(x,z).d>2.8&&Math.abs(z-GZ)>9&&Math.hypot(x,z-LZ)>23.5&&!P1.some(p=>Math.hypot(p.x-x,p.z-z)<p.s+.4)}),['#f6a5b8',CR,MU,'#ef8354',BL],['#57b894','#86cfa4'],.24);
  stones(spots(900,24,5,[-32,32,-165,30],(x,z)=>{const d=off(x,z);return d>-2.4&&d<.4&&R.near(x,z).d>4.4&&Math.abs(z-GZ)>10&&Math.hypot(x,z-LZ)>25}),['#fff3d6','#e9d3a0'],sph(1,12));
  arch(13,'わりざんの いずみ','#2fa3b5',MUD);
  geyser(-15,-15,15);plat(-18.4,-12.6,2.8,2.6,'#5fbf92',true);plat(-18.6,-17,2.6,3.3,'#f29bb0',true);
  geyser(16.5,-35,15);plat(19.6,-31.8,2.8,2.6,MU,true);plat(20.2,-36.6,2.6,3.3,'#5fbf92',true);
  geyser(-12.4,-87,15);plat(-15.6,-84.2,2.8,2.6,'#ef8354',true);plat(-15.8,-89.4,2.6,3.3,'#45ad86',true);
  // 関門1：12まいの葉
  const LC=[['#f2b134','#ffd98a'],['#2f9c95','#7fd0c4'],['#e2705c','#f7ab98']];
  leaves=SPOT.map(([x,z],i)=>{const g=leafG(1.27,...LC[i%3]);g.userData={x,z,r:(i*2.4)%6.28,i};g.rotation.y=g.userData.r;add(g);return g});W.anim.push(t=>{for(const l of leaves)if(l.userData.f)l.position.y=-.38+Math.sin(t*1.6+l.userData.i)*.05});
  const cv=document.createElement('canvas');cv.width=512;cv.height=160;const g=cv.getContext('2d'),tx=new THREE.CanvasTexture(cv);tx.colorSpace=THREE.SRGBColorSpace;
  say=s=>{g.fillStyle=CR;g.fillRect(0,0,512,160);g.fillStyle=INK;g.font='800 104px "Hiragino Sans",sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(s,256,86);tx.needsUpdate=true};say('12÷3=？');
  const bd=group(M(rbox(3.9,1.4,.24,.08),'#2fa3b5'),M(new THREE.PlaneGeometry(3.6,1.13),new THREE.MeshLambertMaterial({map:tx}),0,0,.13,false),M(cyl(.12,.12,2.4,10),'#8a5a3c',0,-1.5,-.05));bd.position.set(-6.4,H(-6.4,GZ+8.5)+2.3,GZ+8.5);bd.rotation.y=.25;add(bd);
  // 関門2：いずみの水。右と左に うごく
  const wt=waterTex('#54c4d6','rgba(20,110,150,.25)');wt.repeat.set(.09,.09);const ft=fallT();ft.repeat.set(9,1);W.anim.push(t=>wt.offset.set(t*.02,t*.03));
  const HR=24.5,HT=WL-BED+.6;halves=[-1,1].map(s=>{const sh=new THREE.Shape();sh.moveTo(0,-HR);sh.absarc(0,0,HR,-PI/2,PI/2,false);sh.lineTo(0,-HR);const top=new THREE.Mesh(new THREE.ShapeGeometry(sh,40).rotateX(-PI/2),new THREE.MeshLambertMaterial({map:wt,transparent:true,opacity:.9}));if(s<0)top.rotation.y=PI;top.position.y=WL;top.receiveShadow=true;
    const wall=new THREE.Mesh(new THREE.PlaneGeometry(HR*2,HT),new THREE.MeshLambertMaterial({map:ft,transparent:true,opacity:.6,emissive:'#3f8b96',side:THREE.DoubleSide}));wall.rotation.y=-s*PI/2;wall.position.y=WL-HT/2;
    const cap=M(rbox(.5,.34,HR*2-6,.15),'#effcfb',s*.12,WL+.02,0,false),fs=[0,1,2,3].map(i=>{const c=[VE,MU,'#ef8354',PU][i],f=group(M(sph(.5,14),c),M(cone(.42,.7,4),c,0,0,-.72,false),M(sph(.1,8),INK,.27,.1,.3,false),M(sph(.1,8),INK,-.27,.1,.3,false));f.children[0].scale.set(.6,.85,1.2);f.children[1].rotation.x=PI/2;f.children[1].scale.x=.35;f.userData={y:1.9+(i%3)*.75,p:i*1.7+s,x:s*(1+.5*(i%2))};return f});
    const o=group(top,wall,cap,...fs);o.position.z=LZ;o.userData={s,wall,cap};add(o);W.anim.push(t=>fs.forEach(f=>{const u=f.userData,a=t*.35+u.p;f.position.set(u.x,u.y+Math.sin(t*1.3+u.p)*.2,Math.sin(a)*12);f.rotation.y=Math.cos(a)>0?0:PI}));return o});
  W.wait=board(['みずが 2つに わかれるかな？'],6.6,-98.4,4.8,.85,INK,'#2fa3b5',-.15);W.trees.push([6.6,-98.4,2.6]);
  // おくの 大きな ふんすい（遠くからの めじるし）
  const FZ=-175,FY=H(0,FZ),fo=group(M(cyl(10.5,11.4,2.4,40),'#fff3d6',0,.6,0),M(cyl(9.6,9.6,.1,40),'#5fcbd8',0,1.82,0),M(cyl(1.7,2.5,9,20),CR,0,6,0),M(cyl(6.6,2,2.2,36),'#ecd09a',0,11,0),M(cyl(6.1,6.1,.1,36),'#5fcbd8',0,12.13,0),M(cyl(1.1,1.5,6,18),CR,0,15,0),M(cyl(3.9,1.2,1.5,30),MUD,0,18.4,0),M(cyl(3.5,3.5,.1,30),'#5fcbd8',0,19.17,0));
  for(let i=0;i<12;i++){const a=i*PI/6;fo.add(M(sph(.62,14),i%3?CR:'#ef8354',Math.sin(a)*10.9,2.1,Math.cos(a)*10.9))}fo.position.set(0,FY,FZ);still(fo);W.solids.push([0,FZ,11.6]);
  const f2=fallT();f2.repeat.set(10,1);const cu=(r1,r2,h,y)=>{const q=new THREE.Mesh(new THREE.CylinderGeometry(r1,r2,h,36,1,true),new THREE.MeshLambertMaterial({map:f2,transparent:true,opacity:.62,emissive:'#4b8d95',side:THREE.DoubleSide}));q.position.set(0,FY+y,FZ);add(q)};cu(6.6,7.5,10,7);cu(3.9,4.6,7,15.6);
  const ball=M(sph(1.5,20),new THREE.MeshLambertMaterial({color:'#a9e6ef',emissive:'#3c7d88'}),0,0,FZ,false),dr=[...Array(9)].map(()=>{const q=new THREE.Mesh(sph(.5,10),ball.material);add(q);return q});add(ball);
  W.anim.push(t=>{ball.position.y=FY+21.6+Math.sin(t*2)*.4;dr.forEach((q,i)=>{const u=(t*.55+i/9)%1,a=i*2.4;q.position.set(Math.sin(a)*u*3.4,FY+21.6+u*4.4-u*u*7,FZ+Math.cos(a)*u*3.4);q.scale.setScalar(1.1-u*.6)})});
  geyser0=M(cyl(.9,1.5,1,16),new THREE.MeshLambertMaterial({color:'#dff8f8',emissive:'#4b8d95',transparent:true,opacity:.85}),0,WL,LZ,false);add(geyser0);
  flag(0,-155);portal('fra',PL.fra.n,PU,-6.4,-157,.45);portal('add','ひろばへ',GR,6.4,-157,-.45);portal('add','ひろばへ',GR,0,40,PI);
  far('fra',95,-240);far('mul',-120,-210);far('mix',150,-70);far('add',-105,60);
}
const LV={
 2:[['12/3',A[0].all],['15/5',A[0].all],['8/2',A[0].all],['20/4',A[0].all],['20/4',A[0].all]],
 3:[['12/3',A[0].all],['42/7',A[1].all],['17/5',A[2].all],['72/8',A[1].all],['38/6',A[2].all]],
 4:[['72/8',A[1].all],['38/6',A[2].all],['48/4',A[3].all],['75/3',A[3].all],['96/12',A[4].all]],
 5:[['38/6',A[2].all],['75/3',A[3].all],['96/12',A[4].all],['3.6/4',A[5].all],['84/21',A[4].all]],
 6:[['75/3',A[3].all],['96/12',A[4].all],['3.6/4',A[5].all],['84/21',A[4].all],['5.6/7',A[5].all,A[4].all]]};
const put=(l,o)=>{const u=l.userData,[hx,hz]=HEAP[u.i];u.f=!o;l.position.set(o?u.x:hx,o?LEAF:-.38,o?u.z:hz);l.rotation.set(0,u.r,0)}, part=k=>{for(const h of halves){h.position.x=h.userData.s*GAP*k;h.userData.wall.visible=h.userData.cap.visible=k>.01}};
export default {id:'div',LV,H,build,sky:['#2f9fc4','#a2e2e4','#fbf3d8'],fog:'#dcf2ea',hemi:2.1,hemiG:'#d8dcb4',seed:4212,
 HOME:[[-4,-3],[-13,-6],[-7,-17],[3,-24],[14,-26],[8,-37],[-5,-44],[4,-50], [-7,-73],[7,-74],[-12,-81],[12,-83],[-5,-89],[11,-88], [0,-94]],
 path:R,mid:[0,GZ],goal:[0,-155],text:['いずみの モンスター','おくの モンスター','いずみを わたりきった！','いずみの どこかに いるよ','みずの あいだを とおろう'],
 start:o=>o[1]?[0,-98,0]:o[0]?[0,-69,0]:[0,27,0],
 over:(x,z,o)=>o[0]&&Math.abs(x)<3.3&&Math.abs(z-GZ)<4.9?Math.max(LEAF,H(x,z)):null,
 block:(x,z,o)=>!o[0]&&z<GZ+2||(!o[1]?z<-101:Math.abs(x)>GAP-.5&&Math.hypot(x,z-LZ)<22),
 apply(o){leaves.forEach(l=>put(l,o[0]));say(o[0]?'12÷3=4':'12÷3=？');part(o[1]?1:0);geyser0.visible=false;W.wait.visible=!o[1]},
 scene:[c=>{c.view([7,9.5,GZ+15],[2.6,-.4,GZ]);
   leaves.forEach((l,i)=>c.after(1000+i*270,()=>{const x=l.position.x,z=l.position.z,u=l.userData;u.f=false;c.tone(523+(i%3)*130+Math.floor(i/3)*60,0,.14,'triangle',.13);c.tween(520,q=>{const e=q*q*(3-2*q);l.position.set(lerp(x,u.x,e),lerp(-.38,LEAF,e)+Math.sin(q*PI)*3.2,lerp(z,u.z,e));l.rotation.y=u.r+q*6.283}).then(()=>c.burst(u.x,LEAF,u.z,6,2.6,['#fff','#8fdfe8'],.6))}));
   c.after(4900,()=>{say('12÷3=4');c.sfx.win();c.burst(-6.4,4,GZ+8.5,26,6);c.burst(0,1.5,GZ,24,6)});return 6500},
  c=>{c.view([0,14.5,LZ+33],[0,3,LZ-4]);W.wait.visible=false;c.after(900,()=>{geyser0.visible=true;c.tone(180,0,1.2,'sine',.14,420);c.tween(900,q=>{geyser0.scale.y=.1+q*9;geyser0.position.y=WL+q*4.5});c.burst(0,WL+2,LZ,24,7,['#fff','#8fdfe8'])});
   c.after(1900,()=>{c.tone(420,0,2.4,'sine',.12,130);c.tween(700,q=>{geyser0.scale.y=9.1*(1-q)+.01;geyser0.position.y=WL+4.5*(1-q)}).then(()=>{geyser0.visible=false});c.tween(2400,q=>part(Math.max(.02,ss(0,1,q)))).then(()=>{c.sfx.win();c.burst(0,3,LZ,40,8,[CR,'#8fdfe8',MU])})});return 5600}]};
