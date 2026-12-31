// もりの たたかい：先に 計算して、合っていたら 敵の体が ブロックになり、指で きる・くっつける
import {THREE,L,mesh as M,rbox,sph,canvasTex,clamp} from './world.js';
import {INK,CR,MU,VE,TE,PU,rnd,pick} from './math.js';
/* ---------- 決まりごと（仮） ---------- */
const NUM=1.5;                         // 数字をうつ問題の 出やすさ（指の遊び4つは それぞれ1）
export const LAST=.25;                // 小さい敵の とどめが「名前の問題（数字をうつ）」になる割合。大きい敵は かならず
const CHIPS=6;                         // こたえの ふだの 数
const CELL=66;                         // ブロック1この 大きさの上限（画面の点）
const UNITS={2:['1'],3:['10','f'],4:['10','0.1','f'],5:['0.1','F'],6:['0.1','F','F']}; // 学年ごとの ブロック1この大きさ。f=おなじ分母 F=ちがう分母

const wait=ms=>new Promise(r=>setTimeout(r,ms)), $=i=>document.getElementById(i), int=(a,b)=>a+rnd(b-a+1);
const fr=(n,d)=>`<span class="fr"><i>${n}</i><i>${d}</i></span>`, gcd=(a,b)=>b?gcd(b,a%b):a;
/* ブロックの種類。f=こ数を数にする r=約分した言い方 base=ひとまとまりの こ数 */
const frac=(n,d,red)=>{const w=Math.floor(n/d),m=n%d,g=red?gcd(m,d):1;return(w?w:'')+(w&&m?'と ':'')+(m?fr(m/g,d/g):'')||'0'};
function unit(k,d=10){
  if(k==='f'||k==='F')return{k,base:d,lab:'f'+d,c:[VE,'#f39b83'],f:n=>frac(n,d),r:n=>frac(n,d,k==='F')};
  const f={'1':n=>''+n,'10':n=>''+n*10,'0.1':n=>''+n/10}[k];return{k,base:10,lab:k==='1'?'':k,c:{'1':[MU,'#ffe09a'],'10':[TE,'#7fd0c8'],'0.1':[PU,'#a897d6']}[k],f,r:f}}
/* 約分できる組：[分母, ぜんぶの こ数, 切り分ける こ数…] */
const KF=[[6,5,3,2],[8,7,4,2,6],[8,5,4,2],[10,9,5,4,6],[10,7,5,2],[12,11,6,8,9,3],[12,7,4,3],[12,10,6,4]];
const TF=[[6,5,3,2,4],[6,4,3],[8,7,4,2,6],[8,5,4,6],[10,8,5,4],[10,9,5,4,2],[12,9,4,6,8],[12,10,3,4,6]];
const OF=[[8,6,2],[12,9,3],[12,8,2],[12,6,2],[10,8,2],[10,6,3],[8,4,2],[12,10,2]];
const JF=[[6,2,[3,1,2,4]],[6,1,[3,2,4,2]],[8,2,[4,2,1,6]],[12,3,[6,3,4,2]],[12,4,[6,2,3,4]],[12,2,[6,4,3,8]],[10,2,[5,3,4,2]],[10,4,[5,1,2,8]]];

/* 問題を つくる。t=遊び方 */
const MAKE={
 kiru(u,F){let n,p;if(F)return KQ(pick(KF));if(u.k==='f'){u=unit('f',int(6,10));n=int(4,u.base-1);p=int(1,n-1)}else{n=int(11,18);p=int(Math.max(2,n-9),9)}return{u,n,p}},
 ten(u,F,g){if(F){const [d,a,...b]=pick(TF);return{u:unit('F',d),a,b:pick(b),ta:0,tb:0}}
  if(u.k==='f'){u=unit('f',int(4,8));const a=int(2,u.base-1),b=int(u.base-a+1,u.base-1);return b<u.base?{u,a,b,ta:0,tb:0}:null}
  const a=int(5,9),b=int(11-a,9);return{u,a,b,ta:int(1,5),tb:Math.random()<(g===2?.35:.6)?int(1,3):0}},
 kuttsu(u,F){if(F){const [d,v,ps]=pick(JF);return{u:unit('F',d),v,T:d,ps:mixup(ps),ta:0}}
  let v,T,ta=0;if(u.k==='f'){u=unit('f',int(5,9));T=u.base;v=int(1,T-3)}else{v=int(5,9);T=Math.random()<.4?10:int(11,14);ta=int(0,4)}
  const need=T-v,ps=[];if(need>5||need>2&&Math.random()<.6){const a=int(Math.max(1,need-5),Math.min(5,need-1));ps.push(a,need-a)}else ps.push(need);
  while(ps.length<4){const x=int(1,5);if(ps.filter(y=>y===x).length<1)ps.push(x)}return{u,v,T,ps:mixup(ps),ta}},
 onaji(u,F,g){if(F){const [d,n,k]=pick(OF);return{u:unit('F',d),n,k}}
  const k=Math.random()<.5?2:g>2&&Math.random()<.4?4:3;if(u.k==='f'){const m=int(2,k>2?2:4);return{u:unit('f',k*m+int(1,3)),n:k*m,k}}
  return{u,n:k*int(k>3?2:3,k===2?8:k===3?5:4),k}}};
const KQ=([d,n,...ps])=>({u:unit('F',d),n,p:pick(ps)}), mixup=a=>a.map(v=>[Math.random(),v]).sort((x,y)=>x[0]-y[0]).map(v=>v[1]);
const TYPES=Object.keys(MAKE), seen={};
/* つぎの遊び方。前と同じ物は 出さない。num=数字をうつ */
export function turn(last){const l=[...TYPES.map(t=>[t,1]),['num',NUM]].filter(x=>x[0]!==last);let r=Math.random()*l.reduce((s,x)=>s+x[1],0);for(const [t,w] of l)if((r-=w)<0)return t;return l[0][0]}
export function make(t,g){
  for(let i=0;i<60;i++){let k=pick(UNITS[g]||UNITS[2]);if(t==='ten'&&g===3)k='10';
    const q=MAKE[t](unit(k),k==='F',g);if(!q)continue;q.t=t;q.id=[t,q.u.k,q.u.base,q.n,q.p,q.a,q.b,q.v,q.T,q.k].join();const l=seen[t]=seen[t]||[];if(i<50&&l.includes(q.id))continue;l.push(q.id);if(l.length>5)l.shift();return q}}
const hl=s=>`<b>${s}</b>`, BOX='<b class="bx"></b>';
const full=(q,n,t)=>q.u.r(t*q.u.base+n), big=q=>q.u.r(q.u.base), F=q=>q.u.k==='F', next=q=>full(q,q.u.base,q.ta), sumT=q=>`${full(q,q.a,q.ta)}＋${full(q,q.b,q.tb)}`;
/* こたえ（ブロックの こ数）と、しき。c=□に入れる物 */
const ANS={kiru:q=>q.n-q.p,ten:q=>q.u.base-q.a,onaji:q=>q.n/q.k};
const TEXT={kiru:(q,c)=>`<span>${q.u.r(q.n)}を きると</span> <span>${hl(q.u.r(q.p))}と ${c}</span>`,
 ten:(q,c)=>`<span>${full(q,q.a,q.ta)}に あと ${c}で ${hl(next(q))}</span>`,
 kuttsu:q=>`<span>${full(q,q.v,q.ta)}に くっつけて ${hl(full(q,q.T,q.ta))}に しよう</span>`,
 onaji:(q,c)=>`<span>${q.u.r(q.n)}を おなじ ${hl(q.k+'つ')}に きると</span> <span>1つは ${c}</span>`};
/* ちがう ふだを えらんだとき：入れてみると どうなるか */
const MISS={kiru:(q,c)=>`${q.u.r(q.p)}と ${q.u.r(c)}だと ${q.u.r(q.p+c)}に なるよ`,ten:(q,c)=>`${full(q,q.a,q.ta)}と ${q.u.r(c)}だと ${full(q,q.a+c,q.ta)}に なるよ`,onaji:(q,c)=>`${q.u.r(c)}が ${q.k}つだと ${q.u.r(c*q.k)}に なるよ`};
function choices(q){const a=q.ans,top=isF(q)?Math.max(a,q.u.base-1):a+5,l=[];for(let i=Math.max(1,a-5);i<=top;i++)if(i!==a)l.push(i);return[a,...mixup(l).slice(0,CHIPS-1)].sort((x,y)=>x-y)}

/* ---------- 舞台：画面の点と 同じ目もりの 3D ---------- */
const st=new THREE.Scene(),cam=new THREE.PerspectiveCamera(30,1,10,4000),root=new THREE.Group();let X=null,VW=1,VH=1,Q=null,dimK=0;
st.add(root,new THREE.HemisphereLight('#ffffff','#cfd6e6',2.1));{const s=new THREE.DirectionalLight('#fff4dc',2.1);s.position.set(-300,700,800);st.add(s)}
const veil=new THREE.Mesh(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({color:INK,transparent:true,opacity:0,depthWrite:false}));st.add(veil);
const CG=rbox(.95,.95,.7,.1),SG=rbox(.93,.93,.16,.05),CD={},RG=rbox(.6,1.75,.6,.09),FG=rbox(.34,.26,.4,.07),EG=sph(.17,16),IG=sph(.1,12),HG=sph(.034,8);
const slotM=new THREE.MeshLambertMaterial({color:CR,transparent:true,opacity:.3}),tex={};
const face2=new THREE.PlaneGeometry(.86,.86);
function txt(t,c){const k=t+c;return tex[k]||(tex[k]=new THREE.MeshBasicMaterial({transparent:true,depthWrite:false,map:canvasTex(128,128,g=>{g.fillStyle=c;g.textAlign='center';g.textBaseline='middle';const F=z=>g.font=`700 ${z}px Futura,"Avenir Next",sans-serif`;
  if(t[0]==='f'){F(50);g.fillText('1',64,35);g.fillText(t.slice(1),64,97);g.fillRect(36,61,56,7)}else{F(t.length>2?50:t.length>1?66:78);g.fillText(t,64,68)}})}))}
const bits=[];
function spark(x,y,n=10,cs=[CR,MU]){if(X.calm)n=3;for(let i=0;i<n;i++){const o=M(CG,pick(cs),x,y,60,false),a=Math.random()*6.28,v=120+Math.random()*320;o.scale.setScalar(8+Math.random()*12);st.add(o);bits.push({o,vx:Math.cos(a)*v,vy:Math.sin(a)*v+160,t:0,d:.45+Math.random()*.3})}}

/* ブロックの れつ。目と足が ついた 1ぴき */
function bar(n,x,y,o={}){
  const g=new THREE.Group(),s=Q.s,b={g,n,o:o.o||0,wd:o.card||n,card:!!o.card,x,y:y,tx:x,ty:y,k:o.k??1,hop:0,cells:[],home:null,el:null,z:0,w:0};
  if(o.card)g.add(M(CD[o.card]||(CD[o.card]=rbox(o.card,1.3,.7,.16)),Q.u.c[0],0,0,0,false));
  else for(let i=0;i<n;i++){const c=M(CG,Q.u.c[Math.floor((b.o+i)/5)%2],i-(n-1)/2,0,0,false);g.add(c);const t=new THREE.Mesh(face2,txt(Q.u.lab||' ',INK));t.position.z=.37;c.add(t);b.cells.push(c)}
  const up=o.card?.17:0,fx=Math.min(.27,n*.2);b.eyes=new THREE.Group();for(const e of [-1,1]){const w=M(EG,CR,e*fx*.78,0,0,false);w.add(M(IG,INK,-.02,-.01,.1,false),M(HG,CR,-.05,.05,.19,false));b.eyes.add(w)}b.eyes.position.set(0,.56+up,.12);g.add(b.eyes);
  for(const e of [-1,1])g.add(M(FG,INK,b.wd>1?e*(b.wd/2-.5)*.7:e*.22,-.55-up,.02,false));
  g.rotation.x=.16;root.add(g);Q.bars.push(b);if(o.lab!==undefined)label(b,o.lab);return b}
function label(b,h){if(!b.el){b.el=document.createElement('div');b.el.className='tl';$('tb').append(b.el)}b.el.innerHTML=h;b.el.hidden=h===''}
function drop(b){root.remove(b.g);if(b.el)b.el.remove();Q.bars=Q.bars.filter(x=>x!==b)}
const count=(b,on=true)=>b.cells.forEach((c,i)=>c.children[0].material=txt(on?''+(b.o+i+1):Q.u.lab||' ',INK));
/* うごかない部品：あいている ますと、まとまりの柱 */
function slots(n,x0,y,plain){for(let i=0;i<n;i++){const m=M(SG,slotM,x0+(i+.5)*Q.s,-y,-Q.s*.3,false);m.scale.set(Q.s*(plain?1.08:1),Q.s,Q.s);root.add(m)}}
function rods(n,x0,y){for(let i=0;i<n;i++){const m=M(RG,i%2?'#7fd0c8':TE,x0+(i+.5)*Q.s*.66,-y+Q.s*.3,0,false);m.scale.setScalar(Q.s);const t=new THREE.Mesh(face2,txt(big(Q),INK));t.scale.setScalar(.72);t.position.z=.32;m.add(t);m.rotation.x=.16;root.add(m)}}

export function layout(){VW=innerWidth;VH=innerHeight;const D=1500;cam.aspect=VW/VH;cam.fov=2*Math.atan(VH/2/D)*180/Math.PI;cam.position.set(VW/2,-VH/2,D);cam.updateProjectionMatrix();veil.position.set(VW/2,-VH/2,-400);veil.scale.set(VW*1.5,VH*1.5,1);
  if(Q&&!Q.end&&(Q.vw!==VW||Q.vh!==VH))build()}
export const active=()=>!!Q;
export function init(x){X=x;layout();const e=$('te');$('tc').onclick=e=>{const b=e.target.closest('.chip');if(b&&Q&&!Q.lock&&!Q.ph)answer(+b.dataset.c,b)};
  e.addEventListener('pointerdown',down);e.addEventListener('pointermove',move);for(const n of ['pointerup','pointercancel'])e.addEventListener(n,up);
  $('thint').onclick=()=>{if(Q&&!Q.lock){X.sfx.key();Q.help=true;Q.idle=0;help()}};$('tback').onclick=()=>{if(Q&&!Q.lock){X.sfx.key();X.leave()}}}

/* はじめる。from=敵のいる所（画面の点）、done=とけたとき */
export function start(q,from,first,done){
  stop();Q={...q,done,from,first,bars:[],h:0,miss:0,lock:true,sec:0,idle:0,open:false,ph:0,ui:[]};if(ANS[q.t]){Q.ans=ANS[q.t](Q);Q.opts=choices(Q)}document.body.classList.add('te');$('te').hidden=false;$('tq').innerHTML=TEXT[q.t](Q,BOX);msg('');chips();build(true);
  const my=Q;X.tone(300,0,.25,'sine',.1,760);wait(480).then(()=>{if(Q===my)Q.lock=false})}
export function stop(){if(!Q)return;Q=null;ptr=null;root.clear();$('tb').innerHTML=$('tc').innerHTML='';$('te').hidden=true;$('tg').hidden=true;$('tf').hidden=true;$('tt').innerHTML='';document.body.classList.remove('te')}
const msg=h=>{const e=$('tm');e.innerHTML=h;if(h&&!X.calm)e.animate([{transform:'translateY(10px)',opacity:0},{transform:'none',opacity:1}],{duration:200})};

/* こたえの ふだ */
const isF=q=>q.u.k==='f'||F(q), terms=q=>[full(q,q.v,q.ta),...q.ui.map(i=>q.u.r(q.ps[i]))].join('＋');
function chips(){$('tc').innerHTML=Q.opts?Q.opts.map(c=>`<button class="chip" data-c="${c}">${Q.u.r(c)}</button>`).join(''):''}
async function answer(c,e){const q=Q;q.idle=0;
  if(c!==q.ans){q.miss++;q.lock=true;e.disabled=true;msg(MISS[q.t](q,c));X.sfx.miss();await wait(1700);if(Q!==q)return;q.lock=false;if(q.miss>1)help();else msg('もういちど かんがえよう');return}
  q.lock=true;q.ph=1;q.open=true;$('tc').innerHTML='';$('tq').innerHTML=TEXT[q.t](q,hl(q.u.r(c)));X.sfx.coin();build();q.bars.forEach(b=>{b.hop=1;b.k=.7});spark(VW/2,-q.y,12,q.u.c);
  msg(same(q,q.t==='kiru'?q.p:q.t==='ten'?q.ans:q.n)||'せいかい！ ゆびで きろう');await wait(300);if(Q===q){q.lock=false;q.idle=0}}

function build(intro){ // 画面の大きさに合わせて ならべる。open=false は中の見えない ふだ、true は ブロック
  root.clear();$('tb').innerHTML='';Q.bars=[];ptr=null;guide([]);Q.vw=VW;Q.vh=VH;Q.demo=null;
  const q=Q,two=VH>VW,W=VW-(two?64:150),cx=VW/2,top=$('tq').offsetTop+$('tq').offsetHeight+52,ch=q.t==='kuttsu'?0:two?206:108,bot=VH-(two?216:122)-ch,lh=isF(q)?66:44,cap=CELL*(VH>1000?1.15:1);
  const S=(w,u,px=0)=>q.s=Math.min(cap,w,(bot-top-px)/u);
  if(q.t==='kiru'||q.t==='onaji'){if(q.open){S(W/(q.n+1.6),1.9,lh);q.y=(top+bot-lh)/2+8;q.cut=[bar(q.n,cx,q.y,{lab:q.u.r(q.n)})]}else{S(W/5,2.2);q.y=(top+bot)/2;q.cut=[bar(q.n,cx,q.y,{card:3.4,lab:q.u.r(q.n)})]}}
  if(q.t==='ten'&&!q.open){S(W/7,2.2);q.y=q.y2=(top+bot)/2;q.body=bar(q.a,cx-q.s*1.85,q.y,{card:2.8,lab:full(q,q.a,q.ta)});q.cut=[bar(q.b,cx+q.s*1.85,q.y,{card:2.8,lab:full(q,q.b,q.tb)})];side('＋',cx-34,q.y)}
  if(q.t==='ten'&&q.open){const rw=Math.max(q.ta,q.tb)*.66+(q.ta||q.tb?.35:0),n=q.u.base+rw,sw=two?104:0;S(Math.min(W/n,(VW-32-sw)/n),4.5);const s=q.s,x0=cx-(n*s+sw)/2+rw*s;q.y=top+s*1.05;q.y2=q.y+s*2.55;q.x0=x0;
    rods(q.ta,x0-(q.ta*.66+.35)*s,q.y);slots(q.u.base,x0,q.y);q.body=bar(q.a,x0+q.a*s/2,q.y,{lab:''});rods(q.tb,x0-(q.tb*.66+.35)*s,q.y2);
    q.cut=[bar(q.b,x0+q.b*s/2,q.y2,{lab:''})];side(full(q,q.a,q.ta),x0+q.u.base*s,q.y);side(full(q,q.b,q.tb),x0+q.b*s,q.y2)}
  if(q.t==='kuttsu'){const rs=two?[[0,1],[2,3]]:[[0,1,2,3]],wn=i=>q.open?q.ps[i]:2.3,gp=q.open?.9:.55,wd=l=>l.reduce((a,i)=>a+wn(i),0)+(l.length-1)*gp,R=rs.length;let dy;q.sum=q.v+q.ui.reduce((a,i)=>a+q.ps[i],0);
    if(q.open){const rw=q.ta?q.ta*.66+.35:0;S(W/Math.max(q.T+rw,...rs.map(wd)),1.83+2.75*R,lh);q.s=Math.min(q.s,(bot-top-lh-80*R)/(1.83+1.6*R));const s=q.s,x0=cx-(q.T-rw)*s/2;dy=Math.max(s*2.75,s*1.6+80);q.y=top+s*1.05;q.x0=x0;
      rods(q.ta,x0-rw*s,q.y);slots(q.T,x0,q.y,F(q));q.body=bar(q.v,x0+q.v*s/2,q.y,{lab:terms(q)});q.body.lx=x0+q.sum*s/2}
    else{S(W/wd(rs[0]),1.7+2.2*R);dy=q.s*2.2;q.y=top+q.s*.9;q.x0=cx;q.body=bar(q.v,cx,q.y,{card:4.4,lab:terms(q)})}
    q.y2=q.y+dy;q.pcs=[];let at=q.v;for(const i of q.ui)if(q.open){bar(q.ps[i],q.x0+(at+q.ps[i]/2)*q.s,q.y,{lab:''});at+=q.ps[i]}
    rs.forEach((l,j)=>{let x=cx-wd(l)*q.s/2;for(const i of l){const w=wn(i),bx=x+w*q.s/2;x+=(w+gp)*q.s;if(q.ui.includes(i))continue;const b=bar(q.ps[i],bx,q.y2+j*dy,{lab:q.u.r(q.ps[i]),card:q.open?0:w});b.home=[b.x,b.y];b.i=i;q.pcs.push(b)}})}
  if(intro){const [fx,fy]=q.from();for(const b of q.bars){b.x=fx;b.y=fy;b.k=.1}}
  if(q.ph)aim();else if(q.h&&!q.end)show()}
const side=(h,x,y)=>{const e=document.createElement('div');e.className='tl sd';e.innerHTML=h;$('tb').append(e);e.style.transform=`translate(${Math.min(x+16,VW-90)}px,${y}px) translateY(-50%)`};

/* ---------- ヒント：1回目は 中の ブロックを見せる、2回目は こ数まで ---------- */
const same=(q,n)=>F(q)&&q.u.r(n)!==q.u.f(n)?`${q.u.r(n)}＝${q.u.f(n)}`:'';
function help(){if(Q.ph)return aim();Q.h=Math.min(2,Q.h+1);if(!Q.open){Q.open=true;build();Q.bars.forEach(b=>{b.hop=.6;b.k=.7})}else show()}
function show(){const q=Q,j=(...a)=>a.filter(Boolean).join('　');
  if(q.t==='kiru'){msg(q.h>1?j(same(q,q.p),`のこりは ブロック ${q.ans}こ`):same(q,q.p)||`${q.u.r(q.p)}を とると のこりは？`);if(q.h>1){count(q.cut[0]);guide([[q.cut[0],q.p]])}}
  if(q.t==='ten')msg(q.h>1?`あいている ますは ${q.ans}こ`:'あいている ますは いくつ？');
  if(q.t==='onaji'){msg(q.h>1?`1つは ブロック ${q.ans}こ`:j(same(q,q.n),`ブロックを ${q.k}つに わけよう`));if(q.h>1){count(q.cut[0]);aim()}}
  if(q.t==='kuttsu'){msg(q.h>1?`あと ${q.u.f(q.T-q.sum)}`:j(same(q,q.v),'あいている ますに はめよう'));if(q.h>1){const a=solve(q);q.pcs.forEach(p=>p.w=a&&a.includes(p)?1:0)}}}
/* きる所。こたえが 合ったあとは、どこを切っても いちばん近い ここで切れる */
const spots=b=>{const q=Q;if(q.t!=='onaji')return q.cut.length>1?[]:[q.t==='kiru'?q.p:q.ans];return Array.from({length:b.n-1},(_,i)=>i+1).filter(i=>(b.o+i)%q.ans===0)};
const aim=()=>guide(Q.cut.flatMap(b=>spots(b).map(i=>[b,i])));
function guide(l){$('tl').innerHTML=l.map(([b,i])=>`<i style="left:${b.tx+(i-b.n/2)*Q.s}px;top:${b.ty-Q.s*1.05}px;height:${Q.s*2.1}px"></i>`).join('')}
/* のこりの ブロックで ちょうどに できる組（なければ null） */
function solve(q){const l=q.pcs;let best=null;for(let m=1;m<1<<l.length;m++){const a=l.filter((_,i)=>m>>i&1);if(a.reduce((s,p)=>s+p.n,0)===q.T-q.sum&&(!best||a.length<best.length))best=a}return best}

/* ---------- 指 ---------- */
let ptr=null;const pt=e=>[e.clientX,e.clientY];
function down(e){if(!Q||e.target.closest('button'))return;e.preventDefault();Q.idle=0;Q.demo=null;$('tf').hidden=true;$('thint').classList.remove('nudge');if(Q.lock||ptr)return;const [x,y]=pt(e);ptr={id:e.pointerId,x,y,sx:x,sy:y,pts:[[x,y,performance.now()]],acc:0,bar:null};
  try{$('te').setPointerCapture(e.pointerId)}catch(_){}
  if(Q.t==='kuttsu'){let d=1e9;for(const b of Q.pcs){const dx=Math.max(0,Math.abs(x-b.x)-b.wd*Q.s/2),dy=Math.max(0,Math.abs(y-b.y-8)-Q.s*.6),r=Math.hypot(dx,dy);if(r<26&&r<d){d=r;ptr.drag=b}}
    if(ptr.drag){const b=ptr.drag;ptr.dx=b.x-x;ptr.dy=b.y-y;b.z=90;b.w=0;X.sfx.key()}}}
function move(e){if(!Q||!ptr||e.pointerId!==ptr.id)return;Q.idle=0;for(const v of e.getCoalescedEvents&&e.getCoalescedEvents().length?e.getCoalescedEvents():[e])go(...pt(v))}
function go(x,y){const p=ptr;if(!p||!Q)return;const x0=p.x,y0=p.y;p.x=x;p.y=y;p.pts.push([x,y,performance.now()]);
  if(p.drag){p.drag.x=p.drag.tx=x+p.dx;p.drag.y=p.drag.ty=y+p.dy;return}
  if(!Q.cut||!Q.ph||p.done||Q.lock)return;
  // ブロックの中を たてに どれだけ通ったか。半分より多く通ったら 切れる
  for(const b of Q.cut){const sp=spots(b);if(!sp.length)continue;const s=Q.s,a=b.y-s*.5,z=b.y+s*.5,lo=Math.max(a,Math.min(y0,y)),hi=Math.min(z,Math.max(y0,y));if(hi<lo)continue;
    const m=(lo+hi)/2,f=Math.abs(y-y0)<.01?.5:(m-y0)/(y-y0),cx=x0+(x-x0)*f,l=b.x-b.n*s/2;if(cx<l+s*.15||cx>l+b.n*s-s*.15)continue;
    if(p.bar!==b){p.bar=b;p.acc=0;p.sum=0}const d=hi-lo;p.acc+=d;p.sum+=cx*d;const at=((p.acc>4?p.sum/p.acc:cx)-l)/s;p.gap=sp.reduce((a,i)=>Math.abs(i-at)<Math.abs(a-at)?i:a);
    if(p.acc>=s*.55){p.done=true;split(b,p.gap);return}}}
function up(e){if(!ptr||e.pointerId!==ptr.id)return;const p=ptr;ptr=null;if(!Q)return;
  if(p.drag){const b=p.drag;b.z=0;if(Math.hypot(p.x-p.sx,p.y-p.sy)<Q.s*.4)Q.demo=b;if(!Q.lock&&b.y<(Q.y+Q.y2)/2+Q.s*.25)return attach(b);[b.tx,b.ty]=b.home;return}
  if(Q.ph&&!p.done)Q.idle=99} // 切れなかったときは すぐ やり方を見せる

/* ---------- きる ---------- */
function split(b,i){
  const q=Q,s=q.s,x0=b.x-b.n*s/2;X.tone(1500,0,.09,'sawtooth',.035,420);X.tone(660,.05,.14,'triangle',.12,990);spark(x0+i*s,-b.y,14,[CR,...q.u.c]);guide([]);
  const l=bar(i,x0+i*s/2,b.y,{o:b.o,lab:''}),r=bar(b.n-i,x0+(i+b.n)*s/2,b.y,{o:b.o+i,lab:''});l.hop=r.hop=1;drop(b);const k=q.cut.indexOf(b);q.cut.splice(k,1,l,r);q.cut.forEach(c=>c.hop=Math.max(c.hop,.01));
  const g=Math.min(s*.55,(VW-24-q.cut.reduce((a,c)=>a+c.n,0)*s)/(q.cut.length));let w=q.cut.reduce((a,c)=>a+c.n,0)*s+g*(q.cut.length-1),x=q.t==='ten'?q.x0:VW/2-w/2;for(const c of q.cut){c.tx=x+c.n*s/2;x+=c.n*s+g}
  if(q.t==='onaji'&&q.cut.length<q.k){msg(`あと ${q.k-q.cut.length}かい`);aim();return}
  judge()}
async function judge(){
  const q=Q,c=q.cut;q.lock=true;msg('');c.forEach(b=>label(b,q.u.r(b.n)));const f=l=>l.map(n=>q.u.f(n)).join('＋');
  if(q.t==='ten'){const m=q.ans,p=c.find(b=>b.n===m),o=c.find(b=>b!==p);
    await wait(420);if(Q!==q)return;p.tx=q.x0+(q.a+m/2)*q.s;p.ty=q.y;p.z=60;label(p,'');document.querySelectorAll('#tb .sd').forEach(e=>e.hidden=true);X.tone(400,0,.25,'sine',.1,900);await wait(420);if(Q!==q)return;p.z=0;q.body.hop=p.hop=1;X.sfx.coin();spark(q.x0+q.u.base*q.s/2,-q.y,24,[CR,MU,...q.u.c]);
    label(q.body,next(q));label(o,full(q,o.n,q.tb));q.body.lx=q.x0+q.u.base*q.s/2;o.hop=1;
    return clear(`${sumT(q)}＝${hl(full(q,q.a+q.b,q.ta+q.tb))}`,F(q)?`${f([q.a,q.b])}＝${q.u.f(q.a+q.b)}`:`${next(q)}＋${full(q,o.n,q.tb)}`)}
  clear(`${c.map(b=>hl(q.u.r(b.n))).join('＋')}＝${q.u.r(q.n)}`,F(q)&&`${f(c.map(b=>b.n))}＝${q.u.f(q.n)}`)}

/* ---------- くっつける ---------- */
async function attach(b){
  const q=Q,s=q.s;q.lock=true;b.tx=q.open?q.x0+(q.sum+b.n/2)*s:q.body.x;b.ty=q.y;b.z=60;
  if(q.sum+b.n>q.T){q.miss++;msg(`${terms(q)}＋${q.u.r(b.n)}は ${full(q,q.sum+b.n,q.ta)}。おおすぎる`);X.sfx.miss();await wait(1500);if(Q!==q)return;b.z=0;[b.tx,b.ty]=b.home;b.hop=1;q.lock=false;if(q.miss>1)help();else msg('べつの ふだで やってみよう');return}
  await wait(170);if(Q!==q)return;q.ui.push(b.i);X.sfx.hit();const fin=q.sum+b.n===q.T;if(fin)q.open=q.end=true;build();spark(q.open?q.x0+(q.sum-b.n)*q.s:VW/2,-q.y,12,[CR,...q.u.c]);q.bars.forEach(c=>{if(!c.home)c.hop=1;else if(fin)c.k=.7});
  if(fin)return clear(`${terms(q)}＝${hl(full(q,q.T,q.ta))}`,F(q)&&`${[q.v,...q.ui.map(i=>q.ps[i])].map(n=>q.u.f(n)).join('＋')}＝${big(q)}`);
  if(!solve(q)){msg(`${terms(q)}は ${full(q,q.sum,q.ta)}。ぴったりの ふだが ないね`);X.sfx.miss();await wait(1900);if(Q!==q)return;q.ui=[];build();q.miss++;q.lock=false;msg('べつの ふだで やってみよう');if(q.miss>1)help();return}
  q.lock=false;if(!q.h)msg('もう 1まい！')}

/* とけた：しきを見せて、敵の体へ とんでいく */
async function clear(eq,sub){const q=Q;q.end=true;q.lock=true;guide([]);msg(sub||'');$('tq').innerHTML=eq;if(!X.calm)$('tq').animate([{transform:'translateX(-50%) scale(1)'},{transform:'translateX(-50%) scale(1.12)'},{transform:'translateX(-50%) scale(1)'}],{duration:320});
  [523,659,784].forEach((f,i)=>X.tone(f,i*.07,.16));q.bars.forEach(b=>b.hop=1);await wait(sub?2100:1350);if(Q!==q)return;const [fx,fy]=q.from();
  for(const b of q.bars){b.tx=fx;b.ty=fy;b.out=1;if(b.el)b.el.hidden=true}X.sfx.fly();await wait(330);if(Q!==q)return;const f=q.done,ok=!q.help&&!q.miss;stop();f(ok)}

/* ---------- 毎コマ ---------- */
/* 指の見本。切る所は こたえが合ったあとに、くっつけるは はじめてのときと ふだに さわったとき */
const FING={cut:t=>{const b=Q.cut.find(c=>spots(c).length),i=spots(b)[0],p=t%1.9;return[b.x+(i-b.n/2)*Q.s,b.y-Q.s*1.2+Math.min(1,p/.9)*Q.s*2.4,p>1.2?0:1]},
 join:t=>{const b=Q.demo||(solve(Q)||Q.pcs)[0],p=t%2.3,k=clamp((p-.3)/1.1,0,1),e=k*k*(3-2*k),x=Q.open?Q.x0+(Q.sum+b.n/2)*Q.s:Q.body.x;return[b.home[0]+(x-b.home[0])*e,b.home[1]+(Q.y-b.home[1])*e,p>1.7?0:1]}};
export function step(dt,time){
  dimK+=((Q?1:0)-dimK)*(1-Math.exp(-dt*7));veil.material.opacity=.5*dimK;
  for(let i=bits.length;i--;){const b=bits[i];b.t+=dt;b.vy-=900*dt;b.o.position.x+=b.vx*dt;b.o.position.y+=b.vy*dt;b.o.rotation.z+=dt*6;if(b.t>b.d){st.remove(b.o);bits.splice(i,1)}else b.o.scale.setScalar(18*(1-b.t/b.d))}
  if(!Q)return;Q.sec+=dt;Q.idle+=dt;const k=1-Math.exp(-dt*(Q.end?13:11));
  for(const b of Q.bars){const drag=ptr&&ptr.drag===b;if(!drag){b.x+=(b.tx-b.x)*k;b.y+=(b.ty-b.y)*k}b.k+=((b.out?.1:1)-b.k)*k;b.hop=Math.max(0,b.hop-dt*2.8);
    const h=Math.sin(b.hop*Math.PI),q=Math.sin(time*2.6+b.o+b.n)*.012+(b.hop>.75?(b.hop-.75)*.5:0),w=b.w&&!X.calm?Math.sin(time*12)*.07:0,s=Q.s*b.k*(drag?1.06:1);
    b.g.position.set(b.x,-b.y+h*Q.s*.32,b.z);b.g.scale.set(s*(1+q),s*(1-q),s);b.g.rotation.z=w;b.eyes.scale.y=(time+b.n*.7)%3.7<.12?.1:1;
    if(b.el)b.el.style.transform=b.card?`translate(${b.x}px,${b.y+Q.s*.08}px) translate(-50%,-50%)`:`translate(${b.lx??b.x}px,${b.y+Q.s*.78}px) translateX(-50%)`}
  trail();
  const g=$('tg');if(ptr&&ptr.bar&&!ptr.done&&!Q.lock){const b=ptr.bar;g.hidden=false;g.style.transform=`translate(${b.x+(ptr.gap-b.n/2)*Q.s}px,${b.y-Q.s*.8}px)`;g.style.height=Q.s*1.6+'px'}else g.hidden=true;
  const f=$('tf'),on=!Q.lock&&!ptr&&!!(Q.ph?Q.idle>1.2:Q.pcs&&(Q.demo?Q.idle>.3:Q.first&&Q.idle>1));$('thint').classList.toggle('nudge',!Q.lock&&!ptr&&!Q.ph&&!on&&Q.idle>20);if(on){if(f.hidden){f.hidden=false;Q.ft=Q.sec}const [x,y,a]=FING[Q.cut?'cut':'join'](Q.sec-Q.ft);f.style.transform=`translate(${x}px,${y}px)`;f.style.opacity=a}else f.hidden=true}
function trail(){const e=$('tt');if(!ptr||ptr.drag){if(e.innerHTML)e.innerHTML='';return}const n=performance.now(),l=ptr.pts=ptr.pts.filter(p=>n-p[2]<170);let h='';for(let i=1;i<l.length;i++)h+=`<line x1="${l[i-1][0]}" y1="${l[i-1][1]}" x2="${l[i][0]}" y2="${l[i][1]}" stroke-width="${2+10*i/l.length}"/>`;e.innerHTML=h}
export function draw(rn){if(!Q&&dimK<.01&&!bits.length)return;rn.autoClear=false;rn.clearDepth();rn.render(st,cam);rn.autoClear=true}
export const look=()=>Q;
