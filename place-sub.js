// ひきざんの たに：高い所から くだる 青い谷。石が 1こずつ へって道が ひらき、池の水が ひいて 底の道が 出る
import {THREE,W,L,mesh as M,rbox,cyl,sph,cone,canvasTex,srnd,clamp,ss,lerp,noise,add,land,trail,sea,inst,plat,arch,board,flag,portal,far,route,clouds,plant,spots,flowers,stones,waterTex,WH,col,mixc,group} from './world.js';
import {PL,INK,CR,MU,MUD,VE,BL,TE,GR,PU} from './math.js';
const A=PL.sub.st, F=PL.fra.st, minus=i=>F[i].all.filter(k=>k.includes('-'));
const PATH=[[0,38],[0,10],[-7,-8],[5,-26],[1,-42],[-4,-57],[4,-73],[0,-88],[-2,-106],[0,-126],[0,-142]];
const CLEAR=[[0,26,8],[0,38,5],[-4,-10,12],[4,-26,12],[-3,-59,13],[3,-74,12],[0,-100,11],[0,-113,11],[0,-143,12]];
const B={X0:-66,X1:66,Z0:-176,Z1:74}, GZ=-42, LAKE=5.3;
const R=route(PATH), open=(x,z)=>{let d=R.near(x,z).d-3.2;for(const [a,b,r] of CLEAR)d=Math.min(d,Math.hypot(x-a,z-b)-r);return d};
const FL=[[24,18],[13,18],[-3,13.5],[-32,13],[-50,8],[-86,8],[-99,.8],[-115,.8],[-128,6],[-200,6]]; // z ごとの 谷底の高さ
const floor=z=>{if(z>=24)return 18;let i=1;while(z<FL[i][0])i++;const [a,h]=FL[i-1],[b,k]=FL[i];return lerp(h,k,ss(0,1,(z-a)/(b-a)))};
const edge=(x,z)=>Math.pow(Math.pow(Math.abs(x)/57,4)+Math.pow(Math.abs(z+55)/115,4),.25)+.025*Math.sin(Math.atan2(z+55,x)*8);
function H(x,z){const o=open(x,z),f=floor(z),end=.04+.96*ss(-138,-124,z),top=1-ss(10,30,z)*.75; // 旗の丘は 海まで ひらけている
  let h=f+(ss(.3,4.4,o)*(7.5+noise(x*1.7,z*1.5)*3.5)+ss(9,14,o)*(3+noise(x,z)*5))*end*top;
  return lerp(h,-3.2,ss(.88,1.04,edge(x,z)))}
const FALL=[[-1,-103],[1,-109]];
let rocks=[],num,lake,falls=[],count;
function build(){
  const C1=col('#a8d8c4'),C2=col('#84c0b4'),SA=col('#f0dca6'),MUDC=col('#d8cba4'),BAND=['#9bbbe2','#7ea3d3','#5b82bd','#87abd8','#4d73ac'].map(col);
  land({...B,color(x,z,h,s){const n=noise(x*2.3,z*2.1),o=open(x,z);let c=mixc(C1,C2,ss(.35,.75,n));
      c=mixc(c,mixc(BAND[1],BAND[2],n),ss(.7,1.2,s));c=mixc(c,MUDC,(1-ss(LAKE-1,LAKE+.5,h))*(1-ss(-92,-88,z))*ss(-127,-123,z)); 
      return mixc(c,SA,1-ss(-.1,.7,h+(n-.5)*.4))},
    paint(g,X,Z,px){for(let i=0;i<700;i++){const x=lerp(B.X0,B.X1,srnd()),z=lerp(B.Z0,B.Z1,srnd());if(open(x,z)>1||H(x,z)<.5)continue;g.fillStyle=srnd()<.5?'rgba(255,255,255,.13)':'rgba(47,110,130,.10)';const r=8+srnd()*22;g.fillRect(X(x),Z(z),r*1.6,r*.7)}
      trail(g,X,Z,px,PATH,'#cdb88a','#f3e3b8',3.6);
      for(let i=0;i<150;i++){const [x,z]=R.at(srnd()*R.len);g.fillStyle='rgba(180,150,100,.3)';g.beginPath();g.arc(X(x+(srnd()-.5)*2.6),Z(z),4+srnd()*6,0,7);g.fill()}}});
  sea(-60,'#4a9fd0','rgba(30,80,150,.25)');clouds(-60,52);
  // 谷のかべ：六角の柱が ならぶ
  const cs=['#9bbbe2','#87abd8','#6f97cc','#5b82bd','#4d73ac'],wet=(x,z)=>FALL.some(([a,b])=>Math.sign(x)===a&&Math.abs(x)<23&&Math.abs(z-b)<3.4),wall=(x,z)=>!wet(x,z)&&z>-134&&z<30;
  const F1=spots(26000,420,2.05,[-50,50,-134,30],(x,z)=>{const o=open(x,z);return o>1.5&&o<2.9&&wall(x,z)}),F2=spots(9000,300,2.6,[-50,50,-134,30],(x,z)=>{const o=open(x,z);return o>4.2&&o<11&&wall(x,z)&&H(x,z)-floor(z)>4});
  const hex=(x,z,t,s)=>{const b=Math.min(H(x,z),floor(z))-3;return{x,z,y:(b+t)/2,s,sy:t-b,c:cs[Math.floor(srnd()*5)]}},end=z=>.25+.75*ss(-134,-122,z)*(1-ss(8,30,z)*.6);
  inst(new THREE.CylinderGeometry(1.5,1.5,1,6),WH(),[...F1.map(([x,z])=>{W.solids.push([x,z,1.25]);return hex(x,z,floor(z)+(1.6+srnd()*4.6)*end(z),.85+srnd()*.2)}),...F2.map(([x,z])=>hex(x,z,H(x,z)+.5+srnd()*1.6,.85+srnd()*.4))]);
  plant(spots(3000,95,4,[-56,56,-160,48],(x,z)=>{const o=open(x,z),h=H(x,z);return edge(x,z)<.86&&h>1&&(o>12||o>1&&o<3&&z<-128||o>1.5&&z>12)}),{greens:['#3f8f8f','#5aa9a0','#2f7d86','#79b8c4'],trunk:'#7d6a72',shapes:[.7,.9],accent:CR});
  flowers(spots(4000,420,.9,[-30,30,-155,34],(x,z)=>{const o=open(x,z);return o>-9&&o<.8&&R.near(x,z).d>2.6&&H(x,z)>.5&&!(z<-88&&z>-127)}),[CR,'#c9dcf5',PU,'#f3a6b4',BL],['#5fb0a0','#7cc6ae'],.24);
  stones(spots(900,34,4,[-30,30,-150,32],(x,z)=>{const o=open(x,z);return o>-2.2&&o<0&&R.near(x,z).d>3.4}),['#9bb4d6','#c4d3ea'],rbox(1.5,1.2,1.3,.16));
  arch(13,'ひきざんの たに',BL,'#87abd8');
  // 風の あなと、とびのれる 柱
  const pad=(x,z,v=15)=>{const y=H(x,z),g=group(M(cyl(1.25,1.4,.24,28),'#4d73ac',0,.06,0),M(cyl(1.02,1.02,.26,28),INK,0,.08,0),M(new THREE.TorusGeometry(1.12,.12,8,28).rotateX(Math.PI/2),CR,0,.2,0));g.position.set(x,y,z);add(g);
    const p={x,z,r:1.05,v,c:[CR,'#cfe3fa','#87abd8']};W.pads.push(p);const ws=[0,1,2].map(i=>{const q=new THREE.Mesh(new THREE.TorusGeometry(.8,.06,6,24,5).rotateX(Math.PI/2),new THREE.MeshBasicMaterial({color:'#fff',transparent:true,opacity:.7}));q.position.set(x,y,z);add(q);return q});
    W.anim.push(t=>ws.forEach((q,i)=>{const u=(t*.55+i/3)%1;q.position.y=y+.2+u*3.6;q.rotation.y=t*5+i*2;q.scale.setScalar(.7+u*.6);q.material.opacity=.75*Math.sin(u*Math.PI)}))};
  pad(-10,-15);plat(-12.6,-11.6,2.6,2.6,'#5b82bd');plat(-13.4,-15,2.4,3.8,CR);
  pad(-8.6,-61);plat(-10.4,-57.8,2.6,2.8,PU);plat(-10.6,-64.3,2.4,3.9,'#87abd8');
  pad(-7.5,-144,17);plat(7.5,-138,2.4,1,MU,true);plat(9.6,-140.6,2.2,2,TE,true);
  // 関門1：せまい所を ふさぐ 10この石
  rocks=[];const y=H(1,GZ);[[4,0],[3,1],[2,2],[1,3]].forEach(([n,r])=>{for(let i=0;i<n;i++){const o=M(rbox(1.86,1.6,1.7,.3),['#9bbbe2','#7ea3d3','#c4d3ea','#5b82bd'][(i+r)%4],1+(i-(n-1)/2)*1.95,y+.75+r*1.62,GZ);o.rotation.z=(srnd()-.5)*.1;o.userData.y=o.position.y;add(o);rocks.push(o)}});rocks.reverse();
  const cv=document.createElement('canvas');cv.width=cv.height=256;const g=cv.getContext('2d'),tx=new THREE.CanvasTexture(cv);tx.colorSpace=THREE.SRGBColorSpace;
  count=n=>{g.fillStyle=CR;g.fillRect(0,0,256,256);g.fillStyle=INK;g.font='800 170px "Hiragino Sans",sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(n,128,138);tx.needsUpdate=true};count(10);
  num=group(M(rbox(2.5,2.5,.3,.1),BL),M(new THREE.PlaneGeometry(2.1,2.1),new THREE.MeshLambertMaterial({map:tx}),0,0,.17,false));num.add(M(cyl(.14,.14,2.6,10),'#8a5a3c',0,-1.6,-.1));num.position.set(-2.1,y+2.7,GZ+2.3);add(num);
  // 関門2：谷をうめる池。水が ひくと 底の道が 出る
  const wt=waterTex('#5cb6e0','rgba(30,90,160,.25)');wt.repeat.set(9,9);lake=new THREE.Mesh(new THREE.PlaneGeometry(56,52).rotateX(-Math.PI/2),new THREE.MeshLambertMaterial({map:wt,transparent:true,opacity:.93}));lake.position.set(0,LAKE,-107);lake.receiveShadow=true;add(lake);W.anim.push(t=>wt.offset.set(t*.03,t*.05));
  falls=[];const ft=canvasTex(64,256,g=>{g.fillStyle='#bfe3f6';g.fillRect(0,0,64,256);for(let i=0;i<14;i++){g.fillStyle=i%2?'#fff':'#8fcaea';g.fillRect((i*23)%60,(i*67)%256,5,90);g.fillRect((i*23)%60,(i*67)%256-256,5,90)}});ft.wrapT=THREE.RepeatWrapping;W.anim.push(t=>{ft.offset.y=t*.9});
  for(const [s,z] of FALL){const g=new THREE.PlaneGeometry(1,1,24,4),p=g.attributes.position,u=g.attributes.uv; // 崖に そって おちる 滝
    for(let i=0;i<p.count;i++){const k=u.getX(i),x=s*lerp(23,10.5,k),dz=(u.getY(i)-.5)*4;p.setXYZ(i,x,Math.max(H(x,z+dz),H(x,z))+.45,dz);const v=u.getY(i);u.setXY(i,v,(1-k)*1.6)}g.computeVertexNormals();
    const q=new THREE.Mesh(g,new THREE.MeshLambertMaterial({map:ft,side:THREE.DoubleSide,emissive:'#5f8fae'}));q.position.z=z;add(q);falls.push(q)}
  inst(new THREE.CylinderGeometry(1,1,.12,18,1,false,.3,5.7),WH(),[[-6,-96],[5,-102],[-7,-110],[6,-116],[1,-121]].map(([x,z],i)=>({x,z,y:H(x,z)+.1,s:.8+i%2*.4,r:i,c:['#5aa9a0','#79b8c4'][i%2]}))); 
  W.wait=board(['いけは ふかくて わたれない'],5.4,-83.6,4.2,.9);
  flag(0,-146);portal('mul',PL.mul.n,'#4b9da4',-6,-149,.45);portal('add','ひろばへ',GR,6,-149,-.45);portal('add','ひろばへ',GR,0,40,Math.PI);
  far('mul',62,-250);far('add',-110,60);far('fra',-130,-190);far('div',140,-90);
}
const LV={
 2:[['32-5',A[0].all],['61-4',A[0].all],['52-27',A[1].all],['84-36',A[1].all],['84-36',A[1].all]],
 3:[['52-27',A[1].all],['500-180',A[2].all],['f5/6-4/6',minus(1)],['84-36',A[1].all],['420-150',A[2].all]],
 4:[['3.6-1.2',A[3].all],['500-180',A[2].all],['f5/6-4/6',minus(1)],['420-150',A[2].all],['5-2.4',A[3].all]],
 5:[['3.6-1.2',A[3].all],['f5/6-4/6',minus(1)],['5-2.4',A[3].all],['420-150',A[2].all],['f3/4-1/2',minus(3)]],
 6:[['3.6-1.2',A[3].all],['f5/6-4/6',minus(3)],['f3/4-1/2',minus(3)],['420-150',A[2].all],['5-2.4',A[3].all,minus(3)]]};
export default {id:'sub',LV,H,build,sky:['#5f8fd0','#a3c8ec','#dcebf5'],fog:'#d3e3f2',hemi:2.05,hemiG:'#b7cfe0',seed:3107,
 HOME:[[-3,-5],[-9,-7],[4,-12],[-4,-16],[10,-21],[-2,-25],[11,-30],[3,-33], [-6,-52],[4,-57],[-5,-63],[9,-67],[-4,-73],[11,-77], [2,-79]],
 path:R,mid:[1,GZ],goal:[0,-146],text:['たにの モンスター','おくの モンスター','たにを ぬけた！','たにの どこかに いるよ','いけの そこを とおろう'],
 start:o=>o[1]?[2,-84,0]:o[0]?[0,-46,0]:[0,27,0],
 over:()=>null,
 block:(x,z,o)=>!o[0]&&z<GZ+1.6||!o[1]&&z<-88.6,
 apply(o){rocks.forEach(r=>{r.visible=!o[0];r.scale.setScalar(1);r.position.y=r.userData.y});num.visible=!o[0];lake.visible=!o[1];lake.position.y=LAKE;falls.forEach(f=>{f.visible=!o[1];f.scale.z=1});W.wait.visible=!o[1]},
 scene:[c=>{const y=H(1,GZ);c.view([6,y+6,GZ+15],[1,y+3.2,GZ]);rocks.forEach((r,i)=>c.after(1000+i*330,()=>{const x=r.position.x;c.tone(880-i*62,0,.16,'triangle',.14);count(9-i);c.tween(300,q=>{r.scale.setScalar(Math.max(.001,1-q*q));r.position.y=r.userData.y+q*1.2}).then(()=>{r.visible=false});c.burst(x,r.userData.y,GZ+.6,9,4,['#9bbbe2',CR,'#5b82bd'],.8)}));
   c.after(1000+3300+350,()=>{c.sfx.win();num.visible=false;c.burst(-2.1,y+2.7,GZ+2.3,30,7)});return 5700},
  c=>{c.view([2,15.5,-77],[0,2.5,-104]);W.wait.visible=false;c.after(900,()=>{c.tone(420,0,2.8,'sine',.12,90);c.tween(3000,q=>{const e=ss(0,1,q);lake.position.y=lerp(LAKE,-.6,e);lake.rotation.y=e*.25;falls.forEach(f=>f.scale.z=Math.max(.01,1-e))}).then(()=>{lake.rotation.y=0;lake.visible=false;falls.forEach(f=>f.visible=false);c.sfx.win();c.burst(0,2.5,-104,40,8,[CR,'#8fcaea',BL])})});return 5200}]};
