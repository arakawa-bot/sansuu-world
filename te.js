// もりの たたかい：たし算に 答えたあと、ブロックを 指で 切る・くっつける。計算の とちゅうを 見せる役（1問に 1回）
import {THREE,mesh as M,rbox,sph,canvasTex,clamp} from './world.js';
import {INK,CR,MU,VE,TE,PU,pick} from './math.js';
/* ---------- 決まりごと（仮） ---------- */
const CELL=66;                         // ブロック1この 大きさの上限（画面の点）
const PC={2:['#d9684e','#f39b83'],1:[TE,'#7fd0c8'],0:[MU,'#ffe09a'],'-1':[PU,'#a897d6'],'-2':['#4f86c9','#9cc0ea']}; // 位ごとの色（2=100、-1=0.1）
const BW=2.1, GAP=.35, ROD=.66;        // 位の ふだの はば・すき間・10のぼうの はば（ブロック1こ＝1）

const wait=ms=>new Promise(r=>setTimeout(r,ms)), $=i=>document.getElementById(i);
const gcd=(a,b)=>b?gcd(b,a%b):a, fr=(n,d)=>n===d?'1':`<span class="fr"><i>${n}</i><i>${d}</i></span>`, low=(n,d)=>fr(n/gcd(n,d),d/gcd(n,d));
const val=(n,p)=>''+ +(n*10**p).toFixed(4), hl=s=>`<b>${s}</b>`, BOX='<b class="bx"></b>';

/* 問題（'48+7' や 'f1/2+1/3'）を、ブロックの 動かし方に する。
   f=ブロックで見せる位  da,db=その位の数  hi=上の位  lo=下の位  m=10にするために 切り分ける数  parts=さいごに たす数
   t：cut=切って 10をつくる  join=くっつけるだけ  trim=ちがう分母を 切りそろえる */
export function plan(k){
  if(k[0]==='f'){const [a,b,c,d]=k.match(/\d+/g).map(Number),N=b*d/gcd(b,d);return{k,fr:1,t:b===d?'join':'trim',N,da:a*N/b,db:c*N/d,sa:N/b,sb:N/d,A:fr(a,b),B:fr(c,d),hi:[],lo:[],S:low(a*N/b+c*N/d,N)}}
  const [A,B]=k.split('+'),dp=Math.max(...[A,B].map(x=>(x.split('.')[1]||'').length)),a=Math.round(A*10**dp),b=Math.round(B*10**dp),at=(n,i)=>Math.floor(n/10**i)%10,P=[];
  for(let i=0;i<4;i++)if(a>=10**i||b>=10**i)P.push({p:i-dp,a:at(a,i),b:at(b,i)});
  const F=P.find(x=>x.a+x.b>=10)||P.find(x=>x.a&&x.b)||P.find(x=>x.b),c=F.a+F.b>=10?1:0,f=F.p;
  if(c&&!P.some(x=>x.p===f+1))P.push({p:f+1,a:0,b:0});
  const q={k,A,B,S:val(a+b,-dp),f,N:10,da:F.a,db:F.b,c,t:F.a+F.b>10?'cut':'join',hi:P.filter(x=>x.p>f).reverse(),lo:P.filter(x=>x.p<f&&(x.a||x.b)).reverse()};
  q.m=q.t==='cut'?10-F.a:F.b;q.rest=F.b-q.m;if(c)q.hi.at(-1).c=1;
  q.parts=[...q.hi.map(x=>val(x.a+x.b+(x.c||0),x.p)),val(c?q.rest:F.a+F.b,f),...q.lo.map(x=>val(x.a+x.b,x.p))].filter(x=>+x);
  q.rods=q.hi.length===1&&!q.lo.length;return q}
const expr=q=>`${q.A}＋${q.B}`, u=(q,n)=>q.fr?fr(n,q.N):val(n,q.f), one=q=>!q.hi.some(x=>x.b)&&!q.lo.length; // one=「48＋2＝50」と まとめて言える
const upto=q=>one(q)?val(Math.round(q.A/10**q.f)+q.m,q.f):val(10,q.f), base=q=>one(q)?q.A:u(q,q.da);
const LEAD={cut:q=>`${u(q,q.db)}を ${u(q,q.m)}と ${u(q,q.rest)}に きろう`,join:()=>'ゆびで くっつけよう',trim:q=>`${fr(1,q.N)}ずつに きって そろえよう`};
const ask=q=>{const h=q.hi[0];return q.fr?`${fr(1,q.N)}が ${q.da}こと ${q.db}こで いくつ？`:q.parts.length>1?`${q.parts.join('と ')}で いくつ？`:h&&h.a+h.b?`${val(h.a+h.b,h.p)}と ${val(10,q.f)}で いくつ？`:`${val(1,q.f)}が 10こで いくつ？`};
/* ヒントのあと、数字をうつ画面に 出す ことばと図（分数は いつもの図を つかう） */
export const note=k=>{const q=plan(k);if(q.fr)return null;const w=q.parts.length>1?q.parts.join(' ＋ '):'';
  const t=(y,s,z)=>`<text x="380" y="${y}" font-size="${z}" fill="${INK}" style="font-family:var(--num)">${s}</text>`;
  return[q.t==='cut'?`${u(q,q.db)}を ${u(q,q.m)}と ${u(q,q.rest)}に わけたよ`:'くらいごとに あわせたよ',ask(q),t(w?290:350,expr(q),w?64:84)+(w?`<path d="M380,318V362M362,346L380,366L398,346" fill="none" stroke="${VE}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>`+t(430,w,w.length>12?56:72):'')]};

/* ---------- 舞台：画面の点と 同じ目もりの 3D ---------- */
const st=new THREE.Scene(),cam=new THREE.PerspectiveCamera(30,1,10,4000),root=new THREE.Group();let X=null,VW=1,VH=1,Q=null,dimK=0;
st.add(root,new THREE.HemisphereLight('#ffffff','#cfd6e6',2.1));{const s=new THREE.DirectionalLight('#fff4dc',2.1);s.position.set(-300,700,800);st.add(s)}
const veil=new THREE.Mesh(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({color:INK,transparent:true,opacity:0,depthWrite:false}));st.add(veil);
const CG=rbox(.95,.95,.7,.1),SG=rbox(.93,.93,.16,.05),BG=rbox(BW,1.05,.7,.14),WG={},RG=rbox(.6,1.5,.6,.09),FG=rbox(.34,.26,.4,.07),EG=sph(.17,16),IG=sph(.1,12),HG=sph(.034,8);
const wide=w=>WG[w]||(WG[w]=rbox(w-.05,.95,.7,.12)), slotM=new THREE.MeshLambertMaterial({color:CR,transparent:true,opacity:.3}),tex={},face2=new THREE.PlaneGeometry(.86,.86);
function txt(t,c){const k=t+c;return tex[k]||(tex[k]=new THREE.MeshBasicMaterial({transparent:true,depthWrite:false,map:canvasTex(128,128,g=>{g.fillStyle=c;g.textAlign='center';g.textBaseline='middle';const F=z=>g.font=`700 ${z}px Futura,"Avenir Next",sans-serif`;
  if(t[0]==='f'){F(50);g.fillText('1',64,35);g.fillText(t.slice(1),64,97);g.fillRect(36,61,56,7)}else{F(t.length>3?40:t.length>2?50:t.length>1?66:78);g.fillText(t,64,68)}})}))}
const bits=[];
function spark(x,y,n=10,cs=[CR,MU]){if(X.calm)n=3;for(let i=0;i<n;i++){const o=M(CG,pick(cs),x,y,60,false),a=Math.random()*6.28,v=120+Math.random()*320;o.scale.setScalar(8+Math.random()*12);st.add(o);bits.push({o,vx:Math.cos(a)*v,vy:Math.sin(a)*v+160,t:0,d:.45+Math.random()*.3})}}

/* 画面の上の 1つの物。x,y=いまの所 tx,ty=むかう所 */
function thing(g,x,y,o){const b={g,x,y,tx:x,ty:y,k:1,hop:0,z:0,n:0,o:0,el:null,...o};g.rotation.x=.16;root.add(g);Q.bars.push(b);if(o.lab!==undefined)label(b,o.lab);return b}
/* ブロックの れつ。目と足が ついた 1ぴき。seg=1この はば（切りそろえる前の 分数） */
function bar(n,x,y,o={}){
  const g=new THREE.Group(),seg=o.seg||1,c=Q.cols,t=o.face||Q.face;
  for(let i=0;i<n/seg;i++){const q=M(seg>1?wide(seg):CG,c[seg>1?i%2:Math.floor(((o.o||0)+i)/5)%2],(i+.5)*seg-n/2,0,0,false),f=new THREE.Mesh(face2,txt(t,INK));f.position.z=.37;q.add(f);g.add(q)}
  const fx=Math.min(.27,n*.2),eyes=new THREE.Group();for(const e of [-1,1]){const w=M(EG,CR,e*fx*.78,0,0,false);w.add(M(IG,INK,-.02,-.01,.1,false),M(HG,CR,-.05,.05,.19,false));eyes.add(w)}eyes.position.set(0,.56,.12);g.add(eyes);
  for(const e of [-1,1])g.add(M(FG,INK,n>1?e*(n/2-.5)*.7:e*.22,-.55,.02,false));
  return thing(g,x,y,{...o,n,seg,eyes})}
const rod=(x,y)=>{const g=new THREE.Group(),p=Q.f+1,t=new THREE.Mesh(face2,txt(val(1,p),INK));g.add(M(RG,PC[p][0],0,0,0,false));t.scale.setScalar(.72);t.position.z=.32;g.add(t);return thing(g,x,y,{})};
const brick=(n,p,x,y)=>{const g=new THREE.Group();g.add(M(BG,PC[p][0],0,0,0,false));const b=thing(g,x,y,{card:1,lab:val(n,p)});b.el.style.fontSize=Math.min(38,Q.s*.8)+'px';return b};
function label(b,h){if(!b.el){b.el=document.createElement('div');b.el.className='tl';$('tb').append(b.el)}b.el.innerHTML=h;b.el.hidden=h===''}
function drop(b){if(!b)return;root.remove(b.g);if(b.el)b.el.remove();Q.bars=Q.bars.filter(x=>x!==b)}
function slots(n,x0,y){for(let i=0;i<n;i++){const m=M(SG,slotM,x0+(i+.5)*Q.s,-y,-Q.s*.3,false);m.scale.setScalar(Q.s);root.add(m)}}
const side=(h,x,y)=>{const e=document.createElement('div');e.className='tl sd';e.innerHTML=h;$('tb').append(e);e.style.transform=`translate(${Math.min(x+16,VW-110)}px,${y}px) translateY(-50%)`;return e};

export function layout(){VW=innerWidth;VH=innerHeight;const D=1500;cam.aspect=VW/VH;cam.fov=2*Math.atan(VH/2/D)*180/Math.PI;cam.position.set(VW/2,-VH/2,D);cam.updateProjectionMatrix();veil.position.set(VW/2,-VH/2,-400);veil.scale.set(VW*1.5,VH*1.5,1);
  if(Q&&!Q.end&&(Q.vw!==VW||Q.vh!==VH))build()}
export function init(x){X=x;layout();const e=$('te');e.addEventListener('pointerdown',down);e.addEventListener('pointermove',move);for(const n of ['pointerup','pointercancel'])e.addEventListener(n,up);
  $('tback').onclick=()=>{if(Q){X.sfx.key();Q.back()}}}

/* はじめる。k=問題 help=答える前の ヒント（答えは 見せない） from=敵のいる所（画面の点） done=おわったとき back=もどる */
export function start(k,o){
  stop();Q={...plan(k),...o,bars:[],lock:true,sec:0,idle:0};Q.cols=Q.fr?[VE,'#f39b83']:PC[Q.f];Q.face=Q.fr?'f'+Q.N:val(1,Q.f);
  document.body.classList.add('te');$('te').hidden=false;$('tq').innerHTML=`<span>${expr(Q)}＝${Q.help?BOX:hl(Q.S)}</span>`;msg((Q.help?'':'せいかい！ ')+LEAD[Q.t](Q));build(true);
  const my=Q;X.tone(300,0,.25,'sine',.1,760);wait(480).then(()=>{if(Q===my)Q.lock=false})}
export function stop(){if(!Q)return;Q=null;ptr=null;root.clear();$('tb').innerHTML=$('tl').innerHTML='';$('te').hidden=true;$('tg').hidden=true;$('tf').hidden=true;$('tt').innerHTML='';document.body.classList.remove('te')}
const msg=h=>{const e=$('tm');e.innerHTML=h;if(h&&!X.calm)e.animate([{transform:'translateY(10px)',opacity:0},{transform:'none',opacity:1}],{duration:200})};

/* 上の段に たされる数、下の段に たす数。左から 上の位・ます・下の位 */
function build(intro){
  root.clear();$('tb').innerHTML='';Q.bars=[];ptr=null;guide([]);Q.vw=VW;Q.vh=VH;Q.pcs=[];Q.cut=[];
  const q=Q,two=VH>VW,top=$('tq').offsetTop+$('tq').offsetHeight+56,bot=VH-(two?216:130),h=q.hi[0],nr=q.rods?h.a+h.b+(h.c||0):0;
  const lead=q.rods?nr*ROD+GAP:q.hi.length*(BW+GAP),tail=q.lo.length*(BW+GAP),n=lead+q.N+tail;
  const s=q.s=Math.min(CELL*(VH>1000?1.15:1),(VW-(two?40:130)-130)/n,(bot-top)/4.9),x0=q.x0=VW/2-(n*s+100)/2+lead*s,xe=x0+(q.N+tail)*s;
  q.y=top+s*1.1+Math.max(0,(bot-top-4.9*s)*.3);q.y2=q.y+s*2.7;slots(q.N,x0,q.y);
  q.rx=i=>x0-(GAP+(nr-i-.5)*ROD)*s;q.ra=[];q.rb=[];q.br=[];
  const put=(c,x)=>q.br.push({c,x,a:c.a?brick(c.a,c.p,x,q.y):null,b:c.b?brick(c.b,c.p,x,q.y2):null});
  if(q.rods){for(let i=0;i<h.a;i++)q.ra.push(rod(q.rx(nr-h.a+i),q.y));for(let i=0;i<h.b;i++)q.rb.push(rod(q.rx(nr-h.b+i),q.y2))}
  else{q.hi.forEach((c,i)=>put(c,x0-(q.hi.length-i-.5)*(BW+GAP)*s));q.lo.forEach((c,i)=>put(c,x0+(q.N+(i+.5)*(BW+GAP))*s))}
  const tr=q.t==='trim';q.body=q.da?bar(q.da,x0+q.da*s/2,q.y,{seg:tr?q.sa:1,face:tr?'f'+q.N/q.sa:''}):null;
  q.b=bar(q.db,x0+q.db*s/2,q.y2,{seg:tr?q.sb:1,face:tr?'f'+q.N/q.sb:''});
  if(q.t==='join'){q.b.home=[q.b.x,q.b.y];q.pcs=[q.b]}else q.cut=tr?[q.body,q.b].filter(b=>b.seg>1):[q.b];
  q.s1=side(q.A,xe,q.y);q.s2=side(q.B,xe,q.y2);
  if(intro){const [fx,fy]=q.from();for(const b of q.bars){b.x=fx;b.y=fy;b.k=.1}}
  guide(q.cut.flatMap(b=>spots(b).map(i=>[b,i])))}

/* 切る所。どこを切っても いちばん近い ここで切れる */
const spots=b=>Q.t==='cut'?[Q.m]:Array.from({length:b.n-1},(_,i)=>i+1);
function guide(l){$('tl').innerHTML=l.map(([b,i])=>`<i style="left:${b.tx+(i-b.n/2)*Q.s}px;top:${b.ty-Q.s*.95}px;height:${Q.s*1.9}px"></i>`).join('')}

/* ---------- 指 ---------- */
let ptr=null;const pt=e=>[e.clientX,e.clientY];
function down(e){if(!Q||e.target.closest('button'))return;e.preventDefault();Q.idle=0;$('tf').hidden=true;if(Q.lock||ptr)return;const [x,y]=pt(e);ptr={id:e.pointerId,x,y,pts:[[x,y,performance.now()]],acc:0,bar:null};
  try{$('te').setPointerCapture(e.pointerId)}catch(_){}
  for(const b of Q.pcs)if(Math.abs(x-b.x)<b.n*Q.s/2+30&&Math.abs(y-b.y-8)<Q.s*.6+26){ptr.drag=b;ptr.dx=b.x-x;ptr.dy=b.y-y;b.z=90;X.sfx.key()}}
function move(e){if(!Q||!ptr||e.pointerId!==ptr.id)return;Q.idle=0;for(const v of e.getCoalescedEvents&&e.getCoalescedEvents().length?e.getCoalescedEvents():[e])go(...pt(v))}
function go(x,y){const p=ptr;if(!p||!Q)return;const x0=p.x,y0=p.y;p.x=x;p.y=y;p.pts.push([x,y,performance.now()]);
  if(p.drag){p.drag.x=p.drag.tx=x+p.dx;p.drag.y=p.drag.ty=y+p.dy;return}
  if(p.done||Q.lock)return;
  // ブロックの中を たてに どれだけ通ったか。半分より多く通ったら 切れる
  for(const b of Q.cut){const s=Q.s,a=b.y-s*.5,z=b.y+s*.5,lo=Math.max(a,Math.min(y0,y)),hi=Math.min(z,Math.max(y0,y));if(hi<lo)continue;
    const m=(lo+hi)/2,f=Math.abs(y-y0)<.01?.5:(m-y0)/(y-y0),cx=x0+(x-x0)*f,l=b.x-b.n*s/2;if(cx<l-s*.2||cx>l+b.n*s+s*.2)continue;
    if(p.bar!==b){p.bar=b;p.acc=0;p.sum=0}const d=hi-lo;p.acc+=d;p.sum+=cx*d;const at=((p.acc>4?p.sum/p.acc:cx)-l)/s;p.gap=spots(b).reduce((a,i)=>Math.abs(i-at)<Math.abs(a-at)?i:a);
    if(p.acc>=s*.55){p.done=true;X.tone(1500,0,.09,'sawtooth',.035,420);X.tone(660,.05,.14,'triangle',.12,990);spark(l+p.gap*s,-b.y,14,[CR,...Q.cols]);guide([]);(Q.t==='cut'?split:trim)();return}}}
function up(e){if(!ptr||e.pointerId!==ptr.id)return;const p=ptr;ptr=null;if(!Q)return;
  if(p.drag){const b=p.drag;b.z=0;if(!Q.lock&&b.y<Q.y+(Q.y2-Q.y)*.65)return gather(b);[b.tx,b.ty]=b.home;Q.idle=99;return}
  if(!p.done)Q.idle=99} // できなかったときは すぐ やり方を見せる

/* ---------- 切ったあと・くっつけたあと：計算の とちゅうを じゅんに見せる ---------- */
async function split(){const q=Q,s=q.s,b=q.b,x=b.x-b.n*s/2;q.lock=q.end=true;
  const p=bar(q.m,x+q.m*s/2,b.y,{lab:u(q,q.m)}),r=bar(q.rest,x+(q.m+q.rest/2)*s,b.y,{o:q.m,lab:u(q,q.rest)});p.hop=r.hop=1;r.tx+=s*.5;drop(b);q.r=r;q.s2.hidden=true;await wait(560);if(Q===q)gather(p)}
async function trim(){const q=Q;q.lock=q.end=true;const re=b=>{const c=bar(b.n,b.tx,b.ty);c.hop=1;drop(b);return c};q.body=re(q.body);q.b=re(q.b);q.s1.innerHTML=u(q,q.da);q.s2.innerHTML=u(q,q.db);
  msg(`${q.A}＝${u(q,q.da)}　${q.B}＝${u(q,q.db)}`);await wait(1300);if(Q===q)gather(q.b)}
async function gather(p){
  const q=Q,s=q.s,to=(b,x,y)=>{b.tx=x;b.ty=y};q.lock=q.end=true;guide([]);to(p,q.x0+(q.da+p.n/2)*s,q.y);p.z=60;X.tone(400,0,.25,'sine',.1,900);await wait(330);if(Q!==q)return;
  p.z=0;label(p,'');p.hop=1;if(q.body)q.body.hop=1;X.sfx.coin();spark(q.x0+(q.da+p.n/2)*s,-q.y,16,[CR,...q.cols]);q.s1.hidden=q.s2.hidden=true;
  if(q.fr){await wait(450);if(Q!==q)return;const n=u(q,q.da+q.db);return finish(q.help?ask(q):`${expr(q)}＝${q.t==='trim'?`${u(q,q.da)}＋${u(q,q.db)}＝`:''}${n===q.S?'':n+'＝'}${hl(q.S)}`)}
  if(q.c){msg(`${base(q)}＋${u(q,q.m)}＝${hl(upto(q))}`);await wait(950);if(Q!==q)return;
    // 10こ そろったら、上の位の 1こに かわる
    const e=q.br.find(e=>e.c.c),x=q.rods?q.rx(q.ra.length+q.rb.length):e.x;for(const b of [q.body,p])if(b){to(b,x,q.y);b.out=1}X.tone(520,0,.2,'triangle',.12,1040);await wait(230);if(Q!==q)return;drop(q.body);drop(p);
    if(q.rods){const r=rod(x,q.y);r.k=.3;r.hop=1}else if(!e.a){e.a=brick(1,e.c.p,x,q.y);e.a.k=.3}spark(x,-q.y,14,[CR,...PC[q.f+1]])}
  // のこりの 位も あわせる
  q.ra.forEach((r,i)=>to(r,q.rx(i),q.y));q.rb.forEach((r,i)=>to(r,q.rx(q.ra.length+i),q.y));for(const e of q.br)if(e.b)to(e.b,e.x,q.y);if(q.r){to(q.r,q.x0+q.rest*s/2,q.y);label(q.r,'')}
  await wait(360);if(Q!==q)return;for(const e of q.br){const n=e.c.a+e.c.b+(e.c.c||0);if(!n)continue;const k=e.a||e.b;if(e.a&&e.b)drop(e.b);label(k,val(n,e.c.p));k.hop=1}
  finish(q.help?ask(q):`${expr(q)}＝${q.parts.length>1?q.parts.join('＋')+'＝':''}${hl(q.S)}`)}
/* おわり。help は 問いかけて 数字をうつ画面へ、そうでなければ 敵の体へ とんでいく */
async function finish(h){const q=Q;q.bars.forEach(b=>b.hop=1);if(q.help){msg(h);X.tone(660,0,.16);await wait(1700);if(Q!==q)return;const f=q.done;stop();f();return}
  msg('');$('tq').innerHTML=`<span>${h}</span>`;if(!X.calm)$('tq').animate([{transform:'translateX(-50%) scale(1)'},{transform:'translateX(-50%) scale(1.12)'},{transform:'translateX(-50%) scale(1)'}],{duration:320});
  [523,659,784].forEach((f,i)=>X.tone(f,i*.07,.16));await wait(1400);if(Q!==q)return;const [fx,fy]=q.from();
  for(const b of q.bars){b.tx=fx;b.ty=fy;b.out=1;if(b.el)b.el.hidden=true}X.sfx.fly();await wait(330);if(Q!==q)return;const f=q.done;stop();f()}

/* ---------- 毎コマ ---------- */
/* 指の見本：はじめてのときと、うまく できなかったとき・しばらく さわらないとき */
const FING={cut:t=>{const b=Q.cut[0],l=spots(b),i=l[Math.floor(l.length/2)],p=t%1.9;return[b.x+(i-b.n/2)*Q.s,b.y-Q.s*1.2+Math.min(1,p/.9)*Q.s*2.4,p>1.2?0:1]},
 join:t=>{const b=Q.b,p=t%2.3,k=clamp((p-.3)/1.1,0,1),e=k*k*(3-2*k),x=Q.x0+(Q.da+b.n/2)*Q.s;return[b.home[0]+(x-b.home[0])*e,b.home[1]+(Q.y-b.home[1])*e,p>1.7?0:1]}};
export function step(dt,time){
  dimK+=((Q?1:0)-dimK)*(1-Math.exp(-dt*7));veil.material.opacity=.5*dimK;
  for(let i=bits.length;i--;){const b=bits[i];b.t+=dt;b.vy-=900*dt;b.o.position.x+=b.vx*dt;b.o.position.y+=b.vy*dt;b.o.rotation.z+=dt*6;if(b.t>b.d){st.remove(b.o);bits.splice(i,1)}else b.o.scale.setScalar(18*(1-b.t/b.d))}
  if(!Q)return;Q.sec+=dt;Q.idle+=dt;const k=1-Math.exp(-dt*(Q.end?13:11));
  for(const b of Q.bars){const drag=ptr&&ptr.drag===b;if(!drag){b.x+=(b.tx-b.x)*k;b.y+=(b.ty-b.y)*k}b.k+=((b.out?.1:1)-b.k)*k;b.hop=Math.max(0,b.hop-dt*2.8);
    const h=Math.sin(b.hop*Math.PI),q=(b.eyes?Math.sin(time*2.6+b.o+b.n)*.012:0)+(b.hop>.75?(b.hop-.75)*.5:0),s=Q.s*b.k*(drag?1.06:1);
    b.g.position.set(b.x,-b.y+h*Q.s*.32,b.z);b.g.scale.set(s*(1+q),s*(1-q),s);if(b.eyes)b.eyes.scale.y=(time+b.n*.7)%3.7<.12?.1:1;
    if(b.el)b.el.style.transform=b.card?`translate(${b.x}px,${b.y-h*Q.s*.32}px) translate(-50%,-50%)`:`translate(${b.x}px,${b.y+Q.s*.72}px) translateX(-50%)`}
  trail();
  const g=$('tg');if(ptr&&ptr.bar&&!ptr.done&&!Q.lock){const b=ptr.bar;g.hidden=false;g.style.transform=`translate(${b.x+(ptr.gap-b.n/2)*Q.s}px,${b.y-Q.s*.8}px)`;g.style.height=Q.s*1.6+'px'}else g.hidden=true;
  const f=$('tf'),on=!Q.lock&&!ptr&&Q.idle>(Q.first?.9:3.5);if(on){if(f.hidden){f.hidden=false;Q.ft=Q.sec}const [x,y,a]=FING[Q.t==='join'?'join':'cut'](Q.sec-Q.ft);f.style.transform=`translate(${x}px,${y}px)`;f.style.opacity=a}else f.hidden=true}
function trail(){const e=$('tt');if(!ptr||ptr.drag){if(e.innerHTML)e.innerHTML='';return}const n=performance.now(),l=ptr.pts=ptr.pts.filter(p=>n-p[2]<170);let h='';for(let i=1;i<l.length;i++)h+=`<line x1="${l[i-1][0]}" y1="${l[i-1][1]}" x2="${l[i][0]}" y2="${l[i][1]}" stroke-width="${2+10*i/l.length}"/>`;e.innerHTML=h}
export function draw(rn){if(!Q&&dimK<.01&&!bits.length)return;rn.autoClear=false;rn.clearDepth();rn.render(st,cam);rn.autoClear=true}
export const look=()=>Q;
