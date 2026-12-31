// くくの やま：山を ぐるっと のぼる 1本の道。3こずつの石で かいだんが できて、くもの上の てっぺんへ 9のだんを のぼる
import {THREE,W,mesh as M,rbox,cyl,sph,cone,canvasTex,srnd,clamp,ss,lerp,noise,add,land,trail,sea,inst,plat,hop,arch,board,flag,portal,far,route,clouds,plant,spots,flowers,stones,WH,col,mixc,group,still,L} from './world.js';
import {PL,INK,CR,MU,MUD,VE,BL,TE,GR,PU} from './math.js';
const A=PL.mul.st, CZ=-62, D=Math.PI/180;
// 角度 a は 南(手前)が 0、西まわりに ふえる。rl=道のまん中の はんけい、hl=道の高さ
const xy=(a,r)=>[-r*Math.sin(a*D),CZ+r*Math.cos(a*D)], ang=(x,z)=>{let a=Math.atan2(-x,z-CZ)/D;return a<-14?a+360:a};
const rl=a=>a<340?36-9*ss(60,300,a):lerp(27,36,ss(334,346,a));
const LO=2.2,G0=10,G1=13.6,TOP=18,SH=26.1,GA=180,BA=318; // 関門1の角度、てっぺんへの かいだんの角度
const hl=a=>a<GA?lerp(LO,G0,ss(-4,166,a)*.6+clamp((a-4)/160,0,1)*.4):a<333?lerp(G1,TOP,ss(186,284,a)):lerp(TOP,LO,ss(334,343,a));
const PATH=[[0,38],[0,6]];for(let a=8;a<=BA;a+=10)PATH.push(xy(a,rl(a)));PATH.push(xy(BA,rl(BA)),xy(BA,21),[0,CZ]);
const R=route(PATH), WD=8;
const [gx,gz]=xy(GA,rl(GA)), GS=R.near(gx,gz).s; // 関門1：東むきに のぼる
const [dx,dz]=[-Math.sin(BA*D),Math.cos(BA*D)];   // てっぺんから 見た かいだんの むき
const loc=(x,z)=>[x*dx+(z-CZ)*dz,x*dz-(z-CZ)*dx]; // [てっぺんからの はなれ, よこ]
const B={X0:-68,X1:68,Z0:-132,Z1:62};
function H(x,z){const r=Math.hypot(x,z-CZ),a=ang(x,z),l=rl(a),h=hl(a),n=noise(x*2.1,z*1.9);
  if(r<11)return SH;
  const pl=ss(286,292,a)*(1-ss(330,334,a)),ci=lerp(l-WD,12.2,pl); // 大きい敵の ひろばは てっぺんの がけ下まで
  let v;if(r<ci){const up=Math.min(6.5+n*4,SH-h-1.5),t=clamp((ci-r)/Math.max(.1,ci-12.4),0,1);v=lerp(h+up*ss(0,2.6,ci-r),SH-1,ss(.25,1,t));v=lerp(SH,v,ss(11,12.2,r))}
  else v=lerp(h,-3.4,ss(l+WD+.6,l+WD+9+n*7,r));
  if(z>CZ+30){const w=Math.abs(x)-8.5-ss(20,44,z)*4;v=Math.max(v,lerp(LO+(n-.5)*.3,-3.4,Math.max(ss(0,9,w),ss(46,58,z))))} // 手前の 岬
  return v}
const NUM=(t,w=1.5,bg=CR)=>M(new THREE.PlaneGeometry(w,.76),new THREE.MeshLambertMaterial({map:canvasTex(160,80,(g,W,H)=>{g.fillStyle=bg;g.fillRect(0,0,W,H);g.fillStyle=INK;g.font='800 66px "Hiragino Sans",sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(t,W/2,H*.54)})}),0,0,0,false);
const DC=[VE,TE,BL,'#ef8354',PU,'#3a8fb7',GR,'#c2477f',MUD];
let blocks=[],nums=[],steps=[],fog,say;
function build(){
  const C1=col('#8fd0a8'),C2=col('#6dbb9c'),SA=col('#f2dfa8'),RK=['#7cc4c9','#58aab0','#4b9da4','#3b8790','#6bb8bd'].map(col),GO=col('#f7d98a'),SN=col('#fff6df');
  land({...B,color(x,z,h,s){const n=noise(x*2.3,z*2.1),r=Math.hypot(x,z-CZ),k=Math.floor(h/2.2+n*.6);let c=mixc(C1,C2,ss(.35,.75,n));c=mixc(c,GO,ss(9,19,h)*.55);
      c=mixc(c,mixc(RK[((k%5)+5)%5],RK[(((k+2)%5)+5)%5],n*.5),ss(.6,1.05,s));if(r<11.5)c=mixc(SN,GO,n*.6);return mixc(c,SA,1-ss(-.1,.9,h+(n-.5)*.4))},
    paint(g,X,Z,px){trail(g,X,Z,px,PATH.slice(0,-1),'#d6a95a','#f8e3ad',4);
      for(let i=0;i<260;i++){const [x,z]=R.at(srnd()*(R.len-24));g.fillStyle='rgba(206,160,84,.32)';const q=6+srnd()*9;g.fillRect(X(x+(srnd()-.5)*2.6),Z(z+(srnd()-.5)*2.6),q,q)}
      g.strokeStyle='rgba(227,154,28,.5)';for(const r of [5,8.6]){g.lineWidth=.5*px;g.beginPath();g.arc(X(0),Z(CZ),r*px,0,7);g.stroke()}}});
  sea(-60,'#4fb4bd','rgba(20,110,130,.25)');clouds(-60,36);
  // 内がわの がけ：四角い石を つみ重ねる
  const cs=['#7cc4c9','#6bb8bd','#58aab0','#4b9da4','#3f8f97'],BX=[];
  for(let a=-10;a<337;a+=3.6){const l=rl(a)-WD;if(a>283&&a<336)continue;for(let k=0;k<3;k++){const r=l-.7-k*2.3-srnd()*.7;if(r<13)continue;const [x,z]=xy(a+(k%2)*1.8,r),t=hl(a)+1.6+k*2.7+srnd()*2.6,b=hl(a)-2;if(t>SH-2)continue;BX.push({x,z,y:(t+b)/2,sy:t-b,s:1,r:-a*D+(srnd()-.5)*.16,c:cs[Math.floor(srnd()*5)]});if(!k)W.solids.push([x,z,1.2])}}
  for(let a=0;a<360;a+=12.5){const b=((a-BA+540)%360)-180;if(Math.abs(b)<17)continue;const [x,z]=xy(a,12.1),t=SH-.5-srnd()*2.6;BX.push({x,z,y:t-4,sy:8,s:1.05,r:-a*D,c:cs[Math.floor(srnd()*3)]})}
  inst(rbox(2.3,1,2.2,.14),WH(),BX);
  // 外がわの ふち：ひくい石
  const FE=[];for(let s=30;s<R.near(...xy(BA,27)).s+16;s+=2.35){const a0=ang(...R.at(s)),a=s>R.near(...xy(BA,27)).s?BA+(s-R.near(...xy(BA,27)).s)/.6:a0;if(a>332||a<9&&a>-1)continue;const r=rl(a)+WD+.5,[x,z]=xy(a,r);FE.push({x,z,y:hl(a)+.25,s:1,r:-a*D,sy:.9+srnd()*.4,c:[CR,'#f2dfa8','#e9cf8d'][Math.floor(srnd()*3)]})}
  for(let r=13;r<35;r+=2.2){const [x,z]=xy(332.6,r);FE.push({x,z,y:TOP+.25,s:1,r:-332*D+Math.PI/2,sy:1.1,c:CR})}
  for(let z=34;z>-20;z-=2.35)for(const s of [-1,1]){const x=s*(8.4+(s>0&&z<-12?-1:0));if(s<0&&z<-12)continue;FE.push({x,z,y:LO+.2,s:1,r:Math.PI/2,sy:.9+srnd()*.4,c:[CR,'#f2dfa8'][z&1]})}
  inst(rbox(2,1,.9,.16),WH(),FE);
  // かどの数が 3〜9 の 石の柱
  for(let n=3;n<10;n++){const a=[0,0,0,24,46,73,104,148,228,253][n],[x,z]=xy(a,rl(a)-WD+2.1),h=2.6+n*.32,y=H(x,z);const c=DC[n-3];still((()=>{const g=group(M(cyl(1.15,1.3,h,n),c,0,h/2-.2,0),M(cyl(1.35,1.35,.3,n),CR,0,h-.1,0),M(cone(1.05,1.1,n),MU,0,h+.55,0));g.position.set(x,y,z);g.rotation.y=-a*D;return g})());W.solids.push([x,z,1.3]);W.trees.push([x,z,1.6])}
  const free=(x,z)=>R.near(x,z).d;
  plant(spots(4200,90,3.8,[-62,62,-126,56],(x,z)=>{const h=H(x,z),a=ang(x,z),r=Math.hypot(x,z-CZ),d=free(x,z),s=Math.hypot(H(x+1,z)-H(x-1,z),H(x,z+1)-H(x,z-1))/2;return h>.8&&r>14&&d>9.6&&s<1.1&&!(a>280&&a<336)}),{greens:['#2f8a72','#3f9a6b','#58aa6a','#2f7d86'],trunk:'#8a6a4c',shapes:[.8,.9],accent:MU});
  flowers(spots(5200,430,.9,[-52,52,-112,36],(x,z)=>{const d=free(x,z),h=H(x,z);return d>2.7&&d<7.6&&h>1&&Math.hypot(x,z-CZ)>12}),[MU,CR,VE,'#f3a6b4','#ef8354'],['#5fb08a','#84c28a'],.26);
  stones(spots(900,22,6,[-50,50,-110,30],(x,z)=>{const d=free(x,z);return d>5.6&&d<7&&Math.hypot(x,z-CZ)>24}),['#9fd4d6','#c9e6e2'],rbox(1.4,1.1,1.3,.16));
  arch(13,'くくの やま',MU,'#4b9da4');
  const P=(a,k,f,...o)=>{const [x,z]=xy(a,rl(a)+k);f(x,z,...o)};
  P(47,4.6,hop,15,MU);P(52,5,plat,2.6,2.6,TE);P(58,5.2,plat,2.4,3.3,VE);
  P(118,4.4,hop,15,MU);P(123,5,plat,2.6,2.6,PU);P(129,5,plat,2.4,3.3,MU);
  P(219,4.4,hop,15,VE);P(225,5,plat,2.6,2.6,BL);P(232,5,plat,2.4,3.3,TE);
  // 関門1：3こずつ 4だん
  blocks=[];nums=[];for(let k=0;k<4;k++){const t=G0+(k+1)*.9;for(let i=0;i<3;i++){const b=M(rbox(1.86,t-G0+.5,1.76,.12),(i+k)%2?MU:'#f7cf73',gx-7.6+k*1.9+.95,(t+G0-.5)/2,gz+(i-1)*1.8);b.userData.y=b.position.y;add(b);blocks.push(b)}
    const q=NUM(3*(k+1));q.rotation.y=-Math.PI/2;q.position.set(gx-7.6+k*1.9-.02,t-.46,gz);add(q);nums.push(q)}
  for(const s of [-1,1])for(let k=0;k<5;k++){const y=G0+k*.9*.8;add(M(cyl(.3,.36,y-G0+1.6,14),k%2?CR:TE,gx-7.2+k*1.75,(y+G0+1.2)/2,gz+s*3.25),M(sph(.36,14),k%2?TE:VE,gx-7.2+k*1.75,y+1.5,gz+s*3.25));W.solids.push([gx-7.2+k*1.75,gz+s*3.25,.62])}
  const cv=document.createElement('canvas');cv.width=512;cv.height=160;const g=cv.getContext('2d'),tx=new THREE.CanvasTexture(cv);tx.colorSpace=THREE.SRGBColorSpace;
  say=n=>{g.fillStyle=CR;g.fillRect(0,0,512,160);g.fillStyle=INK;g.font='800 104px "Hiragino Sans",sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(n?`3×${n}=${3*n}`:'3×4=？',256,86);tx.needsUpdate=true};say(0);
  const bd=group(M(rbox(3.9,1.4,.24,.08),TE),M(new THREE.PlaneGeometry(3.6,1.13),new THREE.MeshLambertMaterial({map:tx}),0,0,.13,false),M(cyl(.12,.12,2.2,10),'#8a5a3c',0,-1.4,-.05));bd.position.set(gx-8.4,G0+2.3,gz+5.3);bd.rotation.y=-Math.PI/2+.25;add(bd);
  // てっぺんへの 9のだん（1だんごとに 9 ふえる）
  steps=[];const ry=Math.atan2(dx,dz);for(let i=0;i<9;i++){const r=11.1+(8-i)*1.15+.575,t=TOP+(i+1)*.9,o=group(M(rbox(5,1.7,1.2,.1),DC[i],0,-.85,0));const q=NUM(9*(i+1),1.5);q.position.set(0,-.46,.61);o.add(q);o.position.set(dx*r,t,CZ+dz*r);o.rotation.y=ry;o.userData={t,x:dx*r,z:CZ+dz*r};add(o);steps.push(o)}
  for(const s of [-1,1])for(let i=0;i<7;i++){const r=20.8-i*1.5,x=dx*r+s*3.15*dz,z=CZ+dz*r-s*3.15*dx,y=TOP+i*1.15;add(M(cyl(.28,.34,y-TOP+1.8,14),i%2?CR:MU,x,(y+TOP+1.4)/2,z),M(sph(.36,14),i%2?MU:VE,x,y+1.8,z));W.solids.push([x,z,.6])}
  const CL=[];for(let i=0;i<34;i++){const a=i/34*6.283+srnd()*.2,r=9.5+srnd()*5.5;CL.push({x:Math.cos(a)*r,y:SH+1.5+srnd()*4.5,z:Math.sin(a)*r,s:2.6+srnd()*1.9,sy:2+srnd()})}for(let i=0;i<9;i++)CL.push({x:(srnd()-.5)*12,y:SH+5+srnd()*2.5,z:(srnd()-.5)*12,s:3.6,sy:2.4});
  fog=inst(sph(1,16),new THREE.MeshLambertMaterial({color:'#fffaf0',emissive:'#8d8a80',transparent:true}),CL,false);fog.position.set(0,0,CZ);W.anim.push(t=>{if(fog)fog.rotation.y=Math.sin(t*.1)*.12});
  const [wx,wz]=xy(BA-19,18.4);W.wait=board(['くもの うえは どうなってるかな？'],wx,wz,4.6,.8,INK,MU,ry,1.6);
  flag(0,CZ);const pr=(s,to,n,c)=>portal(to,n,c,-dx*5+s*5*dz,CZ-dz*5-s*5*dx,ry-s*.35);pr(1,'div',PL.div.n,MUD);pr(-1,'add','ひろばへ',GR);portal('add','ひろばへ',GR,0,40,Math.PI);
  far('div',-30,-250);far('sub',-150,-60);far('fra',150,-120);far('add',95,70);
}
const all=(...i)=>i.map(j=>A[j].all);
const LV={
 2:[['5x3',A[0].all],['4x6',A[1].all],['7x5',A[2].all],['8x4',A[3].all],['9x8',A[4].all]],
 3:[['7x6',A[2].all],['8x9',A[3].all],['24x6',A[5].all],['9x7',A[4].all],['35x4',A[5].all]],
 4:[['8x7',A[4].all],['24x6',A[5].all],['35x4',A[5].all],['23x14',A[6].all],['36x25',A[6].all]],
 5:[['24x6',A[5].all],['23x14',A[6].all],['1.2x4',A[7].all],['0.6x0.7',A[7].all],['36x25',A[6].all]],
 6:[['24x6',A[5].all],['1.2x4',A[7].all],['0.6x0.7',A[7].all],['23x14',A[6].all],['36x25',...all(6,7)]]};
const at=(a,k)=>xy(a,rl(a)+k), hide=(o,v)=>{for(const q of o)q.visible=v}, sT=R.near(...xy(BA,rl(BA))).s;
export default {id:'mul',LV,H,build,sky:['#3d9dc0','#a4dce0','#fdf0cf'],fog:'#e3efdf',hemi:2.05,hemiG:'#c6d8b8',seed:909,eye:[7,12],
 HOME:[at(17,3),at(34,-3),at(57,-2),at(70,3),at(88,-3),at(106,2),at(135,-1),at(150,3), at(199,-3),at(214,-2),at(241,-4),at(252,3),at(266,-3),at(280,2), at(299,0)],
 path:R,mid:[gx,gz],goal:[0,CZ],text:['やまの モンスター','うえの モンスター','やまを のぼりきった！','やまの どこかに いるよ','9のだんを のぼろう'],
 start:o=>o[1]?[...xy(BA,26),Math.atan2(dx,dz)]:o[0]?[gx+3,gz,-Math.PI/2]:[0,27,0],
 over(x,z,o){if(o[0]&&Math.abs(z-gz)<2.75&&x>gx-7.65&&x<gx+.7)return Math.max(G0+.9*clamp(Math.ceil((x-gx+7.6)/1.9),0,4),0);
  if(o[1]){const [r,v]=loc(x,z);if(Math.abs(v)<2.55&&r>10.6&&r<21.5)return TOP+.9*clamp(Math.ceil((21.45-r)/1.15),0,9)}return null},
 block(x,z,o){const r=Math.hypot(x,z-CZ);if(r<10.4)return !o[1];const q=R.near(x,z);if(q.d>WD-.1)return true;return !o[0]&&q.s>GS-.6&&q.s<R.len||!o[1]&&q.s>sT&&r<12.4},
 apply(o){blocks.forEach(b=>{b.visible=!!o[0];b.position.y=b.userData.y;b.rotation.x=0});hide(nums,!!o[0]);say(o[0]?4:0);steps.forEach(s=>{s.visible=!!o[1];s.position.set(s.userData.x,s.userData.t,s.userData.z);s.scale.setScalar(1)});fog.visible=!o[1];fog.scale.setScalar(1);fog.material.opacity=1;W.wait.visible=!o[1]},
 scene:[c=>{c.view([gx-19,G0+7.5,gz+2],[gx-2,G0+2,gz+1.2]);
   for(let k=0;k<4;k++){for(let i=0;i<3;i++){const b=blocks[k*3+i];c.after(1000+k*900+i*170,()=>{b.visible=true;c.tone(440+(k*3+i)*50,0,.12,'triangle',.13);c.tween(380,q=>{b.position.y=b.userData.y+(1-q)*(1-q)*7;b.rotation.x=(1-q)*.5}).then(()=>c.burst(b.position.x,G0+.9*(k+1),b.position.z,4,2,[MU,CR],.5))})}
    c.after(1000+k*900+720,()=>{nums[k].visible=true;say(k+1);c.tone(880,0,.2,'sine',.12);c.tone(1175,.06,.2,'sine',.1)})}
   c.after(4900,()=>{c.sfx.win();c.burst(gx-3,G0+4,gz,34,7)});return 6400},
  c=>{const [x,z]=xy(BA,33);c.view([x+4,TOP+7.5,z],[0,SH-3,CZ]);W.wait.visible=false;c.after(900,()=>{c.tone(300,0,1.6,'sine',.1,620);c.tween(1800,q=>{fog.scale.set(1+q*1.3,1+q*.25,1+q*1.3);fog.material.opacity=1-q}).then(()=>{fog.visible=false})});
   steps.forEach((s,i)=>c.after(2100+i*250,()=>{s.visible=true;c.tone(392*Math.pow(2,[0,2,4,5,7,9,11,12,14][i]/12),0,.2,'triangle',.14);c.tween(300,q=>{const e=1-(1-q)*(1-q);s.position.y=s.userData.t-(1-e)*2.4;s.scale.setScalar(.3+.7*e)}).then(()=>c.burst(s.userData.x,s.userData.t,s.userData.z,4,2.4,[DC[i],CR],.6))}));
   c.after(4700,()=>{c.sfx.win();c.burst(0,SH+3,CZ,40,9)});return 6400}]};
