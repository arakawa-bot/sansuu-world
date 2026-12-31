// 歩く・見回す・たたかう
import {THREE,W,setup,enter,place,H,HC,clamp,ss,lerp,rbox,cone,sph} from './world.js';
import {PLACES,MORE} from './places.js';
import {hero as mkHero,monster as mkMon,dress,rareT} from './actors.js';
import {GOODS,SLOTS,good,make,cloth} from './goods.js';
import {choose,named,note} from './quiz.js';
import {music} from './music.js';
import * as act from './action.js';
import * as te from './te.js';
import * as nak from './nakama.js';
import {PL,NAMES as NM,INK,CR,MU,VE,BL,TE,PU,prob,clue,rowsFig,kuku,nums,pick,uniq} from './math.js';
const NAMES={...MORE,...NM};
const DEV=location.hash==='#dev';
const $=i=>document.getElementById(i), wait=ms=>new Promise(r=>setTimeout(r,ms)), calm=matchMedia('(prefers-reduced-motion:reduce)').matches;

/* ---------- 決まりごと（ここを変えれば調整できる） ---------- */
const SPEED=6.4, JUMP=8.6, GRAV=23, HP=2, BOSSHP=5, BACK=45; // BACK=たおした後、また出てくるまでの秒数
const NEED=[5,4,1];                     // すすむのに たおす数：手前の8ひきのうち5、奥の6ひきのうち4、大きい敵1
const COIN=10, RCOIN=[0,50,100];        // 1問の コイン、きん・にじを たおした おまけ
const RARE=[3,6], NIJI=4, SPECIAL=.14;  // 3びき たおすと レアが出はじめ、6ぴき目には かならず出る。4回に1回は かならず にじ。SPECIAL=すごい こうげきの割合（見た目だけ）
const NEAR=8, BOSS=14, area=i=>i<NEAR?0:i<BOSS?1:2, kindAt=i=>i<NEAR?i%3:i<BOSS?1+(i-NEAR)%3:4;

const pid=id=>PLACES.findIndex(p=>p.id===id), pname=id=>PL[id].n;

/* ---------- 記録（この端末の中だけ） ---------- */
const KEY='sansuu-world:1', EQ={hand:'pencil',hat:'cone',top:'plain',back:'none'};
const MAXP=6, NAMEL=8;                 // セーブデータの数、名前の長さ
const fresh=(n,h=0,g=2)=>({name:n,h,g,log:[],weak:{},done:[],open:[0,0],out:0,goal:0,v:2,coin:0,own:[],eq:{...EQ},dex:{},rr:null,luck:0,rn:0,at:'add',st:{},fr:[],hk:0,tl:'',tn:{}}); // fr=なかまの数 hk=もりの 8のとびら（1 ひらいた・2 たからばこも） tl=さいごの遊び方 tn=やったことのある遊び方。 h=見た目（0 みどり・1 あか） log=さいきん出した問題 out=大きい敵が出た rr=いま いるレア dex=ずかん。done・open・out・goal・rr は 森の分で、ほかの場所の分は st に入る。at=いま いる場所
function load(x,d){ // v0.1 の記録（敵の番号 0〜2＝小さい敵、3＝大きい敵）は 読みかえる
  if(!d)return;Object.assign(x,d);x.eq={...EQ,...d.eq};x.st=x.st||{};x.fr=nak.clean(d.fr);x.tn=d.tn||{};if(!Array.isArray(x.log))x.log=[];if(pid(x.at)<0)x.at='add';if(d.v)return;
  x.v=2;const old=d.done||[],b=old.includes(3);x.done=old.map(i=>i===3?BOSS:i);x.out=b||x.open[1]?1:0;x.coin=old.length*30+(b?20:0);
  for(const i of old)x.dex[PLACES[0].LV[x.g][i===3?4:i][0]+(i===3?'|b':'|0')]=1}
let DB={snd:true,mus:true,p:[]}; // p=セーブデータ（MAXP こまで）
try{const d=JSON.parse(localStorage.getItem(KEY)||'null');if(d){DB.snd=d.snd!==false;DB.mus=d.mus!==false;DB.p=(d.p||[]).filter(Boolean).map((q,i)=>{const x=fresh('',i%2);load(x,q);return x})}}catch(e){}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(DB))}catch(e){}};
let S=null,Q=null; // S=あそぶ人の記録、Q=その人の いまの場所の記録
const rec=(x,id)=>id==='add'?x:x.st[id]||(x.st[id]={done:[],open:[0,0],out:0,goal:0,rr:null});
const peek=(x,id)=>id==='add'?x:x.st[id]; // 見るだけ（記録を作らない）
const canGo=(x,id)=>{const i=pid(id);return i===0||i>0&&!!(peek(x,id)||(peek(x,PLACES[i-1].id)||{}).goal)}; // まえの場所の旗に着いたら 行ける
const dkey=(id,k,t)=>(id==='mix'?'mix/':'')+k+'|'+t;

/* ---------- 音 ---------- */
let ac;
function tone(f,t=0,d=.12,type='triangle',v=.16,to){
  if(!DB.snd)return;
  try{ac=ac||new (window.AudioContext||window.webkitAudioContext)();if(ac.state!=='running')ac.resume();music.use(ac);
  const o=ac.createOscillator(),g=ac.createGain(),n=ac.currentTime+t;o.type=type;o.frequency.setValueAtTime(f,n);if(to)o.frequency.exponentialRampToValueAtTime(to,n+d);
  g.gain.setValueAtTime(.0001,n);g.gain.exponentialRampToValueAtTime(v,n+.012);g.gain.exponentialRampToValueAtTime(.0001,n+d);o.connect(g).connect(ac.destination);o.start(n);o.stop(n+d+.02)}catch(e){}
}
const sfx={key:()=>tone(520,0,.05,'sine',.07),fly:()=>tone(300,0,.22,'sine',.1,900),hit:()=>{tone(190,0,.16,'square',.06,80);tone(784,.04,.14);tone(1047,.12,.2)},
 miss:()=>{tone(392,0,.16,'sine',.13);tone(330,.15,.24,'sine',.13)},down:()=>[523,659,784,1047].forEach((f,i)=>tone(f,i*.09,.2)),
 win:()=>[523,523,523,659,784,659,784,1047].forEach((f,i)=>tone(f,i*.13,i==7?.6:.16)),jump:()=>tone(330,0,.16,'sine',.09,660),land:()=>tone(150,0,.08,'sine',.08,90),
 warp:()=>[392,523,659,880].forEach((f,i)=>tone(f,i*.08,.3,'sine',.09,f*1.5)),spring:()=>tone(240,0,.35,'sine',.12,980),meet:()=>{tone(440,0,.1);tone(660,.1,.1);tone(880,.2,.18)},plank:i=>tone(330+i*36,0,.12,'triangle',.12),coin:()=>{tone(1319,0,.08,'sine',.09);tone(1760,.07,.18,'sine',.09)},
 rare:()=>[784,988,1175,1568,1976].forEach((f,i)=>tone(f,i*.11,.35,'sine',.1)),buy:()=>[659,784,1047,1319].forEach((f,i)=>tone(f,i*.08,.2))};

/* ---------- 3Dの用意 ---------- */
const cv=$('c'), rn=new THREE.WebGLRenderer({canvas:cv,antialias:true,powerPreference:'high-performance'});
rn.shadowMap.enabled=true;rn.shadowMap.type=THREE.PCFShadowMap;
const scene=new THREE.Scene(), cam=new THREE.PerspectiveCamera(52,1,.2,900);setup(scene);enter(PLACES[0]);
const heroes=[mkHero(0),mkHero(1)];heroes.forEach(h=>{scene.add(h);dress(h,EQ)});
let pr=Math.min(devicePixelRatio||1,2),VW=1,VH=1;
function size(){VW=innerWidth;VH=innerHeight;rn.setPixelRatio(pr);rn.setSize(VW,VH,false);cam.aspect=VW/VH;cam.fov=VW>VH?52:62;cam.updateProjectionMatrix();if(B&&B.q){fit();placeBub()}te.layout();stickHome()}
const panel=()=>B&&B.te?{w:0,h:0}:VW>VH?{w:Math.min(VW*.36,470),h:0}:{w:0,h:VH*.58}; // 右（たて向きは下）の操作盤

/* はじける形 */
const PN=150,parts=[rbox(.24,.24,.24,.04),cone(.17,.3,4),sph(.15,8)].map(g=>{const o=new THREE.InstancedMesh(g,new THREE.MeshLambertMaterial({color:'#fff'}),PN);o.frustumCulled=false;o.instanceMatrix.setUsage(THREE.DynamicDrawUsage);for(let i=0;i<PN;i++)o.setColorAt(i,new THREE.Color('#fff'));scene.add(o);return{o,l:[],n:0}});
const tmp=new THREE.Object3D(),tc=new THREE.Color();
parts.forEach(p=>{tmp.scale.setScalar(0);tmp.updateMatrix();for(let i=0;i<PN;i++)p.o.setMatrixAt(i,tmp.matrix)});
function burst(x,y,z,n,pw=5,cs=[VE,MU,CR,BL,TE],sz=1){for(let i=0;i<n;i++){const p=parts[i%3],a=Math.random()*6.28,u=Math.random();const s={i:p.n=(p.n+1)%PN,x,y,z,vx:Math.cos(a)*pw*u,vz:Math.sin(a)*pw*u,vy:pw*(.5+Math.random()*.8),t:0,d:.7+Math.random()*.5,r:Math.random()*6,s:sz*(.7+Math.random()*.7)};p.l=p.l.filter(q=>q.i!==s.i);p.l.push(s);p.o.setColorAt(s.i,tc.set(pick(cs)));p.o.instanceColor.needsUpdate=true}}
function stepParts(dt){for(const p of parts){if(!p.l.length)continue;for(const s of p.l){s.t+=dt;s.vy-=14*dt;s.x+=s.vx*dt;s.y+=s.vy*dt;s.z+=s.vz*dt;const k=s.t>=s.d?0:s.s*Math.min(1,(1-s.t/s.d)*2);tmp.position.set(s.x,s.y,s.z);tmp.rotation.set(s.r+s.t*6,s.r+s.t*4,0);tmp.scale.setScalar(k);tmp.updateMatrix();p.o.setMatrixAt(s.i,tmp.matrix)}p.l=p.l.filter(s=>s.t<s.d);p.o.instanceMatrix.needsUpdate=true}}

/* ---------- 状態 ---------- */
let mode='who',time=0,B=null,cine=null; // mode: who / walk / rest / wear / dex / fight / cine
const P={x:0,z:9,y:0,vx:0,vz:0,vy:0,ry:Math.PI,on:true,sq:0,o:heroes[0],safe:0};
const C={yaw:0,pitch:.23,d:7.6,pos:new THREE.Vector3(0,6,20),look:new THREE.Vector3(0,1.5,0),ox:0,oy:0,man:-9,dd:7.6};
const mons=[];
const RN=['','きんの ','にじの '];
function model(m){if(m.o)scene.remove(m.o);m.o=mkMon(m.k,m.boss?1.75:1,m.boss,m.rare);scene.add(m.o);m.name=RN[m.rare]+NAMES[m.k]}
function poolsAt(i){ // 出す問題の組。同じ区いきの敵の組も まぜて、同じ形の問題が つづかないようにする
  const a=area(i),L=place.LV[S.g],ks=i===BOSS?[1,2,3,4]:place.HOME.map((_,j)=>j).filter(j=>j<BOSS&&area(j)===a).map(kindAt),seen={};
  for(const j of new Set(ks))for(const q of L[j].slice(1))seen[q.length+q[0]+q[q.length-1]]=q;return Object.values(seen)}
function spawnAll(){
  mons.forEach(m=>scene.remove(m.o));mons.length=0;
  place.HOME.forEach(([hx,hz],i)=>{const k=place.LV[S.g][kindAt(i)][0],qs=poolsAt(i),boss=i===BOSS,m={i,k,qs,all:uniq(qs.flat()),boss,a:area(i),rare:Q.rr&&Q.rr.i===i?Q.rr.t:0,hx,hz,x:hx,z:hz,tx:hx,tz:hz,ry:0,ph:i*2,w:1+i%4*.6,hp:boss?BOSSHP:HP,cool:3,gone:0,pop:1};
    if(boss&&!Q.out)m.gone=1e9;else if(Q.done.includes(i))m.gone=isOpen(m.a)?5:1e9;
    model(m);m.o.visible=!m.gone;mons.push(m)});
}
const isOpen=a=>a===0?Q.open[0]:a===1?Q.out:Q.open[1], left=a=>Math.max(0,NEED[a]-Q.done.filter(i=>area(i)===a).length);
const hiki=n=>n+([1,6,8,10].includes(n)?'ぴき':n===3?'びき':'ひき');
const next=()=>{const n=PLACES[pid(place.id)+1];return n&&!(peek(S,n.id)||{}).goal?n.id:null}; // まだ 旗に着いていない つぎの場所
function goalText(){
  const nx=Q.goal&&next(),end=Q.goal&&!Q.rr&&!nx,T=place.text;$('arw').hidden=!!end;$('goal').style.paddingLeft=end?'28px':'';$('cn').textContent=S.coin;
  $('gt').textContent=!Q.open[0]?`${T[0]} あと ${hiki(left(0))}`:!Q.out?`${T[1]} あと ${hiki(left(1))}`:!Q.open[1]?'おおきな モンスターを たおそう':Q.goal?(Q.rr?'きらきらを さがそう':nx?`つぎは ${pname(nx)}`:T[2]):T[4]||'もんの さきへ すすもう';
}
const nearest=a=>{let b=null,d=1e9;for(const m of mons)if(m.a===a&&!m.gone){const q=Math.hypot(m.x-P.x,m.z-P.z);if(q<d){d=q;b=[m.x,m.z]}}return b};
const sOf=(x,z)=>place.path.near(x,z).s, midS=()=>sOf(...place.mid);
function target(){ // やじるしの先。遠いときは 道にそって あんないする
  let t;if(!Q.open[0])t=nearest(0)||place.mid;else if(Q.goal){const m=Q.rr&&mons[Q.rr.i],p=W.portals.filter(p=>p.on&&p.to===next()).sort((a,b)=>Math.hypot(a.x-P.x,a.z-P.z)-Math.hypot(b.x-P.x,b.z-P.z))[0];t=m?[m.x,m.z]:p?[p.x,p.z]:place.goal;if(!m&&p&&Math.hypot(p.x-P.x,p.z-P.z)<25)return t}
  else if(!Q.out)t=sOf(P.x,P.z)<midS()+3?null:nearest(1);else if(!Q.open[1])t=[mons[BOSS].x,mons[BOSS].z];else t=place.goal;
  t=t||place.HOME[BOSS];const a=sOf(P.x,P.z),b=sOf(...t);return Math.abs(b-a)>14?place.path.at(a+Math.sign(b-a)*9):t;
}
function applyOpen(o=Q.open,x=S){place.apply(o,x&&Q&&Q.goal);for(const p of W.portals)p.set(!!x&&canGo(x,p.to))}

/* ---------- レア：きん・にじの モンスター ---------- */
let rareAt=0; // 0=よてい なし。時間がきたら callRare
const alphaT=(()=>{const c=document.createElement('canvas');c.width=4;c.height=128;const g=c.getContext('2d'),q=g.createLinearGradient(0,0,0,128);q.addColorStop(0,'rgba(255,255,255,0)');q.addColorStop(.7,'rgba(255,255,255,.3)');q.addColorStop(1,'rgba(255,255,255,.62)');g.fillStyle=q;g.fillRect(0,0,4,128);return new THREE.CanvasTexture(c)})();
const aura=new THREE.Group(),glow=o=>new THREE.MeshBasicMaterial({color:'#ffd24a',transparent:true,depthWrite:false,side:THREE.DoubleSide,fog:false,...o});
const pillar=new THREE.Mesh(new THREE.CylinderGeometry(.9,1.25,17,28,1,true).translate(0,8.4,0),glow({map:alphaT})),ringM=new THREE.Mesh(new THREE.RingGeometry(1.35,1.6,6,1).rotateX(-Math.PI/2),glow({opacity:.9})),ringN=new THREE.Mesh(new THREE.RingGeometry(1.75,1.85,40,1).rotateX(-Math.PI/2),glow({opacity:.7}));
aura.add(pillar,ringM,ringN);aura.visible=false;scene.add(aura);const RC=[[],['#ffd24a','#fff1b8',MU],['#ff8fa3','#ffd24a','#8fe0a0','#7cc7ff','#c6a5ff']];
function callRare(){
  const t=S.rn%NIJI===NIJI-1||Math.random()<.15?2:1,c=mons.filter(m=>!m.boss&&!m.gone&&!m.rare&&(Q.open[0]||m.a===0)&&Math.hypot(m.x-P.x,m.z-P.z)>10&&(!Q.open[0]||Q.open[1]||(sOf(m.hx,m.hz)>midS())===(sOf(P.x,P.z)>midS())));
  if(!c.length){rareAt=time+4;return}
  const nw=c.filter(m=>!S.dex[dkey(place.id,m.k,t)]),l=(nw.length?nw:c).sort((a,b)=>Math.hypot(a.x-P.x,a.z-P.z)-Math.hypot(b.x-P.x,b.z-P.z)),m=l[0]; // まだ ずかんに ないものを 先に出す
  rareAt=0;Q.rr={i:m.i,t};S.luck=0;S.rn++;save();m.rare=t;m.hp=HP;model(m);m.pop=0;m.cool=2;sfx.rare();burst(m.x,H(m.x,m.z)+1.4,m.z,36,8,RC[t]);say('どこかで きらっと ひかった！');goalText()}
let dim=0;const day={sky:new THREE.Color('#ffffff'),sky2:new THREE.Color('#5a62a8'),fog:new THREE.Color(),fog2:new THREE.Color('#56679c')};
function stepRare(dt){
  rareT.value=calm?.4:time;if(rareAt&&mode==='walk'&&time>rareAt)callRare();
  const m=mons.find(x=>x.rare&&!x.gone),dead=!m||m.die!==undefined;aura.visible=!!m&&m.o.visible||!!m&&mode==='walk';
  if(m){const y=H(m.x,m.z),f=B&&B.m===m,hue=(time*.12)%1;aura.position.set(m.x,y+.12,m.z);const k=dead?m.die||0:m.pop;aura.scale.set(k,1,k);pillar.visible=!f||time-B.at<1.4;pillar.material.opacity=f?Math.max(0,1-(time-B.at)/1.4):.85+.15*Math.sin(time*2);
    ringM.rotation.y=time*.7;ringN.scale.setScalar(1+.06*Math.sin(time*2.4));for(const o of [pillar,ringM,ringN])m.rare===2?o.material.color.setHSL(hue,.8,.72):o.material.color.set('#ffd24a');
    if(!calm&&(mode==='walk'||mode==='fight')&&Math.random()<dt*7&&Math.hypot(m.x-P.x,m.z-P.z)<45){const a=Math.random()*6.28;burst(m.x+Math.cos(a)*1.2,y+.4+Math.random()*2,m.z+Math.sin(a)*1.2,1,1.4,RC[m.rare],.55)}}
  const w=B&&B.m.rare?1:0;if(Math.abs(w-dim)>.001){dim+=(w-dim)*(1-Math.exp(-dt*2.4));W.hemi.intensity=W.hemiI-1.05*dim;W.sun.intensity=W.sunI-1.1*dim;W.sky.material.color.lerpColors(day.sky,day.sky2,dim);scene.fog.color.lerpColors(day.fog.set(W.fog),day.fog2,dim)}
}

/* ---------- だれが あそぶ ---------- */
let form=null; // なまえを 入れる画面。{i:なおす番号（-1＝あたらしい）, name, g, h, del:けすか聞いているところ}
const esc=t=>String(t).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';'), cut=t=>[...t.trim()].slice(0,NAMEL).join('');
const PEN='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20l1-5L16 4l4 4L9 19z" fill="currentColor"/></svg>';
function lineUp(){ // うしろに立つ主人公
  heroes.forEach((h,i)=>{const p=form?form.i>=0&&DB.p[form.i]:DB.p.find(x=>x.h===i);h.visible=!form||form.h===i;dress(h,p?p.eq:EQ);const x=form?VW>VH?-2.5:0:i?1.25:-1.25;h.position.set(x,H(0,8),8);h.rotation.set(0,form?0:i?-.12:.12,0)})}
function drawWho(){
  $('who').classList.toggle('edit',!!form);$('cards').className=form?'form':'n'+(DB.p.length+(DB.p.length<MAXP));
  if(form){const n=form.i<0;
    $('cards').innerHTML=`<label for="nm">なまえ</label><input id="nm" type="text" value="${esc(form.name)}" placeholder="なまえを いれてね" maxlength="${NAMEL}" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" enterkeyhint="done">
<p>なんねんせい？</p><div class="gr">${[2,3,4,5,6].map(g=>`<button data-g="${g}" aria-pressed="${g===form.g}" aria-label="${g}ねんせい">${g}</button>`).join('')}</div>
<p>どっちで あそぶ？</p><div class="hs">${['みどり','あか'].map((t,i)=>`<button data-h="${i}" aria-pressed="${i===form.h}"><i></i>${t}</button>`).join('')}</div>
${form.del?`<p class="ask">この きろくは もどせないよ。けす？</p><div class="ft"><button class="line" data-f="keep">けさない</button><button class="big" data-f="kill">けす</button></div>`
:`<div class="ft">${n?'':'<button class="line del" data-f="del">けす</button>'}<button class="line" data-f="back">もどる</button><button class="big" data-f="ok">${n?'はじめる':'これに する'}</button></div>`}`}
  else $('cards').innerHTML=DB.p.map((p,i)=>`<div class="sv h${p.h}"><button class="go" data-go="${i}"><b${[...p.name].length>5?' class="l"':''}>${esc(p.name)}</b><small>${p.g}ねんせい・${pname(p.at)}</small><small class="c"><i class="ci"></i>${p.coin}</small></button><button class="ed" data-ed="${i}" aria-label="${esc(p.name)}を なおす">${PEN}</button></div>`).join('')
    +(DB.p.length<MAXP?`<button class="new" data-new="1"><b>＋</b>あたらしく つくる</button>`:'');
  lineUp()}
const typed=()=>{const e=$('nm');if(form&&e)form.name=e.value};
function edit(i){const p=DB.p[i];form=p?{i,name:p.name,g:p.g,h:p.h}:{i:-1,name:'',g:2,h:DB.p.length%2};drawWho()}
$('cards').addEventListener('input',typed);
$('cards').addEventListener('focusin',e=>{if(e.target.id==='nm')$('who').classList.add('typing')});
$('cards').addEventListener('focusout',e=>{if(e.target.id==='nm'){typed();$('who').classList.remove('typing');scrollTo(0,0)}});
$('cards').addEventListener('keydown',e=>{e.stopPropagation();if(e.target.id==='nm'&&e.key==='Enter'&&!e.isComposing)e.target.blur()});
$('cards').onclick=e=>{const t=e.target.closest('button');if(!t)return;const d=t.dataset;sfx.key();
  if(d.go)return play(+d.go);if(d.ed)return edit(+d.ed);if(d.new)return edit(-1);
  if(!form)return;typed();
  if(d.g)form.g=+d.g;else if(d.h)form.h=+d.h;
  else if(d.f==='back')form=null;else if(d.f==='del')form.del=true;else if(d.f==='keep')form.del=false;
  else if(d.f==='kill'){DB.p.splice(form.i,1);form=null;save()}
  else if(d.f==='ok'){const name=cut(form.name),i=form.i;
    if(!name){form.name='';drawWho();$('nm').focus();return an($('nm'),[0,-9,9,-6,6,0].map(v=>({transform:`translateX(${v}px)`})),{duration:320})}
    if(i<0){DB.p.push(fresh(name,form.h,form.g));form=null;save();return play(DB.p.length-1)}
    Object.assign(DB.p[i],{name,g:form.g,h:form.h});form=null;save()}
  drawWho()};
function who(){mode='who';form=null;S=Q=null;B=null;mons.forEach(m=>scene.remove(m.o));mons.length=0;if(place!==PLACES[0])enter(PLACES[0]);applyOpen([0,0],null);
  $('who').hidden=false;$('hud').className='off';for(const x of ['rest','fight','wear','dex'])$(x).classList.remove('in');rareAt=0;nak.enter(null);drawWho()}
/* 場所に入る。すすんだ所の つづきから */
function arrive(id,first){
  S.at=id;Q=rec(S,id);save();if(place.id!==id)enter(PLACES[pid(id)]);
  const [x,z,yaw]=first?[5.5,9.5,Math.PI]:place.start(Q.open);Object.assign(P,{x,z,y:H(x,z),vx:0,vz:0,vy:0,ry:Math.PI+yaw,on:true});C.yaw=yaw;C.pitch=.23;C.man=-9;C.dd=C.d;
  C.pos.set(x+Math.sin(yaw)*C.d,P.y+3.2,z+Math.cos(yaw)*C.d);C.look.set(x,P.y+1.45,z);
  spawnAll();applyOpen();act.grow();nak.enter(S);goalText();rareAt=!Q.rr&&S.luck>=RARE[1]?time+6:0;$('hud').className='';mode='walk';C.last='walk'}
const fade=(v,ms)=>{const e=$('fade');e.style.pointerEvents=v?'auto':'none';return an(e,[{opacity:1-v},{opacity:v}],{duration:ms,fill:'forwards'})};
async function travel(id,first){ // 白く つつまれて、べつの場所へ
  freeInput();mode='move';$('hud').className='off';$('fn').textContent=first?'ひろば':pname(id);sfx.warp();await fade(1,420);$('fade').style.opacity=1;await wait(60);arrive(id,first);mode='move';$('hud').className='off';step(.016,9999);step(.016,9999);await wait(500);
  $('fade').style.opacity=0;await fade(0,450);if(mode==='move'){mode='walk';$('hud').className=''}}
function play(i){S=DB.p[i];freeInput();heroes.forEach((h,j)=>h.visible=j===S.h);P.o=heroes[S.h];dress(P.o,S.eq);$('who').hidden=true;tone(523,0,.1);tone(784,.1,.16);
  if(!canGo(S,S.at))S.at='add';if(S.at==='add')arrive('add');else travel(S.at)}

/* ---------- 操作：左をさわると あるく、右をなぞると みまわす ---------- */
const K={},stick={id:null,x:0,y:0,bx:0,by:0},look={id:null,x:0,y:0};
const stickHome=()=>{const x=120,y=VH-126;stick.bx=x;stick.by=y;$('stick').style.left=x+'px';$('stick').style.top=y+'px';$('nub').style.transform=''};
const freeInput=()=>{stick.id=look.id=null;stick.x=stick.y=0;for(const k in K)K[k]=false;stickHome()};
cv.addEventListener('pointerdown',e=>{if(mode==='wear'||mode==='dex'){look.id=e.pointerId;look.x=e.clientX;return}if(mode!=='walk')return;e.preventDefault();
  if(e.pointerType!=='mouse'&&stick.id===null&&e.clientX<VW*.45||e.pointerType==='mouse'&&Math.hypot(e.clientX-stick.bx,e.clientY-stick.by)<90){stick.id=e.pointerId;stick.bx=clamp(e.clientX,90,VW);stick.by=clamp(e.clientY,90,VH-90);$('stick').style.left=stick.bx+'px';$('stick').style.top=stick.by+'px';moveStick(e)}
  else if(look.id===null){look.id=e.pointerId;look.x=e.clientX;look.y=e.clientY}
  try{cv.setPointerCapture(e.pointerId)}catch(_){}});
function moveStick(e){let x=e.clientX-stick.bx,y=e.clientY-stick.by;const d=Math.hypot(x,y),m=62;if(d>m){x*=m/d;y*=m/d}$('nub').style.transform=`translate(${x}px,${y}px)`;const q=Math.min(1,d/m);if(q<.14)stick.x=stick.y=0;else{stick.x=x/m;stick.y=-y/m;$('tipL').style.opacity=0}}
cv.addEventListener('pointermove',e=>{if(e.pointerId===stick.id)moveStick(e);else if(e.pointerId===look.id&&mode!=='walk'){spin+=(e.clientX-look.x)*.012;look.x=e.clientX}else if(e.pointerId===look.id){C.yaw-=(e.clientX-look.x)*.0056;C.pitch=clamp(C.pitch+(e.clientY-look.y)*.0042,-.12,1.05);look.x=e.clientX;look.y=e.clientY;C.man=time;$('tipR').style.opacity=0}});
for(const n of ['pointerup','pointercancel'])cv.addEventListener(n,e=>{if(e.pointerId===stick.id){stick.id=null;stick.x=stick.y=0;stickHome()}if(e.pointerId===look.id)look.id=null});
let jq=0;$('jump').addEventListener('pointerdown',e=>{e.preventDefault();jq=.15;$('jump').classList.add('on')});for(const n of ['pointerup','pointercancel','pointerleave'])$('jump').addEventListener(n,()=>$('jump').classList.remove('on'));
const slash=()=>{if(mode==='walk')act.swing()};$('sword').addEventListener('pointerdown',e=>{e.preventDefault();slash();$('sword').classList.add('on')});for(const n of ['pointerup','pointercancel','pointerleave'])$('sword').addEventListener(n,()=>$('sword').classList.remove('on'));
addEventListener('keydown',e=>{if(mode==='fight'){if(/^[\d.]$/.test(e.key))press(e.key);else if(e.key==='Backspace')press('del');else if(e.key==='Enter'){e.preventDefault();press('atk')}return}
  if(e.repeat)return;K[e.code]=true;if(e.code==='Space'&&mode==='walk'){e.preventDefault();jq=.15}if(e.code==='KeyJ'||e.code==='KeyX')slash()});
addEventListener('keyup',e=>K[e.code]=false);addEventListener('blur',freeInput);

/* ---------- あるく ---------- */
function ground(x,z,y){const v=S?place.over(x,z,Q.open):null;let h=v===null?H(x,z):v;for(const t of W.tops){if(t.y<=y+.38&&(t.box?Math.abs(x-t.x)<t.r+.12&&Math.abs(z-t.z)<t.r+.12:Math.hypot(x-t.x,z-t.z)<t.r+.12))h=Math.max(h,t.y)}return h}
function okAt(x,z,ox,oz){ // 水・がけ・しまった門には 入れない
  if(place.over(x,z,Q.open)!==null)return true;if(H(x,z)<-.2||place.block(x,z,Q.open))return false;
  const d=Math.hypot(x-ox,z-oz)||1,s=.5;return (H(ox+(x-ox)/d*s,oz+(z-oz)/d*s)-H(ox,oz))/s<1.25}
function push(x,z,r){for(const [a,b,q] of W.solids){const dx=x-a,dz=z-b,d=Math.hypot(dx,dz),m=q+r;if(d<m&&d>.001){x=a+dx/d*m;z=b+dz/d*m}}
  for(const w of W.walls)if(P.y<w.y-.3){const x0=w.x0-r,x1=w.x1+r,z0=w.z0-r,z1=w.z1+r;if(x>x0&&x<x1&&z>z0&&z<z1){const e=[x-x0,x1-x,z-z0,z1-z],i=e.indexOf(Math.min(...e));if(i===0)x=x0;else if(i===1)x=x1;else if(i===2)z=z0;else z=z1}}
  for(const t of W.tops)if(P.y<t.y-.38){if(t.box){const dx=x-t.x,dz=z-t.z,m=t.r+r;if(Math.abs(dx)<m&&Math.abs(dz)<m){if(Math.abs(dx)>Math.abs(dz))x=t.x+Math.sign(dx)*m;else z=t.z+Math.sign(dz)*m}}else{const dx=x-t.x,dz=z-t.z,d=Math.hypot(dx,dz),m=t.r+r;if(d<m&&d>.001){x=t.x+dx/d*m;z=t.z+dz/d*m}}}return[x,z]}
const turn=(a,b,t)=>{const d=Math.atan2(Math.sin(b-a),Math.cos(b-a));return a+d*Math.min(1,t)};
function walk(dt){
  let sx=stick.x+((K.KeyD||K.ArrowRight)?1:0)-((K.KeyA||K.ArrowLeft)?1:0),sy=stick.y+((K.KeyW||K.ArrowUp)?1:0)-((K.KeyS||K.ArrowDown)?1:0);
  const m=Math.hypot(sx,sy);if(m>1){sx/=m;sy/=m}
  const s=Math.sin(C.yaw),c=Math.cos(C.yaw),tx=(sx*c-sy*s)*SPEED,tz=(-sx*s-sy*c)*SPEED,k=1-Math.exp(-dt*(P.on?14:5));
  P.vx+=(tx-P.vx)*k;P.vz+=(tz-P.vz)*k;const sp=Math.hypot(P.vx,P.vz);
  if(sp>.3){P.ry=turn(P.ry,Math.atan2(P.vx,P.vz),dt*13);if(time-C.man>1.3&&look.id===null)C.yaw+=Math.sin(Math.atan2(-P.vx,-P.vz)-C.yaw)*dt*1.15*Math.min(1,sp/SPEED)}
  const ox=P.x,oz=P.z;let nx=ox+P.vx*dt,nz=oz+P.vz*dt;
  if(!okAt(nx,nz,ox,oz)){if(okAt(nx,oz,ox,oz)&&Math.abs(P.vx)>.2)nz=oz;else if(okAt(ox,nz,ox,oz)&&Math.abs(P.vz)>.2)nx=ox;else{nx=ox;nz=oz}}
  const [qx,qz]=push(nx,nz,.36);if(okAt(qx,qz,ox,oz)||Math.hypot(qx-ox,qz-oz)<.001){P.x=qx;P.z=qz}
  jq-=dt;if(jq>0&&P.on){P.vy=JUMP;P.on=false;jq=0;P.sq=-.22;sfx.jump();dust(5)}
  const g=ground(P.x,P.z,P.y);
  if(P.on){if(g<P.y-.5)P.on=false;else P.y+=(g-P.y)*Math.min(1,dt*22)}
  if(!P.on){P.vy-=GRAV*dt;P.y+=P.vy*dt;if(P.y<=g&&P.vy<=0){P.y=g;P.on=true;P.sq=.24;P.vy=0;sfx.land();dust(6)}}
  poseHero(P.o,dt,sp/SPEED,!P.on);
  if(P.on)for(const p of W.pads)if(Math.hypot(P.x-p.x,P.z-p.z)<p.r){P.vy=p.v;P.on=false;P.sq=-.35;p.t=time;sfx.spring();burst(P.x,P.y+.2,P.z,14,4,p.c,.6)}
  if(!Q.goal&&Q.open[1]&&Math.hypot(P.x-place.goal[0],P.z-place.goal[1])<4.5)goal();
  for(const p of W.portals){const d=Math.hypot(P.x-p.x,P.z-p.z);if(d>2.6)p.arm=1;else if(p.on&&p.arm&&d<1.15)return travel(p.to,p.to==='add')}
}
function goal(){const [x,z]=place.goal,n=PLACES[pid(place.id)+1],y=H(x,z);Q.goal=1;save();goalText();if(!music.jingle('goal'))sfx.win();act.lift(3);for(let i=0;i<4;i++)setTimeout(()=>burst(x+(i-1.5)*2,y+4,z,26,7),i*220);
  const ms=place.fin&&place.fin(CX); // さいごの場所の お祝い。見ているあいだは うごかない
  if(ms){freeInput();mode='cine';$('hud').className='off';P.ry=Math.atan2(cine.pos.x-P.x,cine.pos.z-P.z);setTimeout(()=>{cine=null;if(mode==='cine'){mode='walk';$('hud').className='';C.man=-9;goalText()}},ms)}
  say(n?place.text[2]+'\n'+pname(n.id)+'へ いけるよ':place.text[2]);
  for(const p of W.portals)if(!p.on&&canGo(S,p.to))setTimeout(()=>{p.set(true);sfx.rare();tween(700,q=>p.k=Math.max(.01,1-Math.pow(1-q,3)*Math.cos(q*8)));burst(p.x,H(p.x,p.z)+2,p.z,40,7)},1500)}
const dust=n=>burst(P.x,P.y+.1,P.z,n,1.6,['#f0dca6',CR],.45);
function poseHero(o,dt,v,air){const u=o.userData;P.sq+=(0-P.sq)*Math.min(1,dt*11);u.ph+=dt*(4+v*9);const w=Math.sin(u.ph)*Math.min(1,v)*.95,br=Math.sin(time*2.4)*.015;
  if(air){u.l.rotation.x=lerp(u.l.rotation.x,.7,.2);u.r.rotation.x=lerp(u.r.rotation.x,-.5,.2);u.al.rotation.x=lerp(u.al.rotation.x,-2.4,.2);u.ar.rotation.x=lerp(u.ar.rotation.x,-2.2,.2)}
  else{u.l.rotation.x=w;u.r.rotation.x=-w;u.al.rotation.x=-w*.9;u.ar.rotation.x=u.atk?u.ar.rotation.x:w*.9}
  u.b.position.y=air?0:Math.abs(Math.sin(u.ph))*.07*v;u.b.rotation.x=v*.12;u.b.scale.set(1+P.sq*.5,1-P.sq+br,1+P.sq*.5);u.head.rotation.x=-v*.08;
  if(v>.8&&!air&&S&&Math.random()<dt*7)dust(1);
  o.position.set(P.x,P.y,P.z);o.rotation.y=P.ry}

/* ---------- モンスター ---------- */
function stepMons(dt){
  for(const m of mons){const o=m.o,u=o.userData;
    if(m.gone){if(m.gone<1e8&&mode==='walk'){m.gone-=dt;if(m.gone<=0){if(Math.hypot(P.x-m.hx,P.z-m.hz)<13){m.gone=2;continue}m.gone=0;m.hp=m.boss?BOSSHP:HP;m.x=m.hx;m.z=m.hz;m.pop=0;m.cool=1;if(m.rare){m.rare=0;model(m)}}}o.visible=false;continue}
    const inB=B&&B.m===m;m.cool-=dt;m.pop=Math.min(1,m.pop+dt*2.4);let v=0;
    if(!inB&&(mode==='walk'||mode==='rest')){
      const dx=P.x-m.x,dz=P.z-m.z,d=Math.hypot(dx,dz),near=d<8.5&&m.cool<=0&&Math.hypot(P.x-m.hx,P.z-m.hz)<12;
      if(near&&!m.saw){m.saw=1;m.hop=1;if(mode==='walk'&&time-(m.st||-9)>4){tone(700,0,.08,'sine',.08);tone(930,.09,.12,'sine',.08);m.st=time}}if(!near)m.saw=0;
      let tx=m.tx,tz=m.tz;if(near){tx=P.x;tz=P.z;v=m.boss?1.6:2.1}else{m.w-=dt;if(m.w<0){const a=Math.random()*6.28,r=Math.random()*3.6;m.tx=m.hx+r*Math.cos(a);m.tz=m.hz+r*Math.sin(a);m.w=2.5+Math.random()*3}v=Math.hypot(tx-m.x,tz-m.z)>.3?1.25:0}
      if(v&&mode==='walk'){const a=Math.atan2(tx-m.x,tz-m.z);m.ry=turn(m.ry,a,dt*5);const nx=m.x+Math.sin(a)*v*dt,nz=m.z+Math.cos(a)*v*dt;if(H(nx,nz)>.1&&Math.abs(H(m.x+Math.sin(a)*.5,m.z+Math.cos(a)*.5)-H(m.x,m.z))<.6&&Math.hypot(nx-m.hx,nz-m.hz)<11&&!W.walls.some(w=>nx>w.x0-1&&nx<w.x1+1&&nz>w.z0-1&&nz<w.z1+1)&&!W.tops.some(t=>Math.hypot(t.x-nx,t.z-nz)<t.r*1.2+u.r)){m.x=nx;m.z=nz}else m.w=0}
      if(mode==='walk'&&m.cool<=0&&d<u.r+.62&&P.y<H(m.x,m.z)+u.h)meet(m);
    }
    m.hop=Math.max(0,(m.hop||0)-dt*2.6);m.ph+=dt*(v?v*4.4:2.2);m.hurt=Math.max(0,(m.hurt||0)-dt*2.4);
    const y=(v?Math.abs(Math.sin(m.ph))*.2:0)+Math.sin(m.hop*Math.PI)*.7,q=(v?Math.sin(m.ph*2)*.05:Math.sin(m.ph)*.022)+m.hurt*.18;
    const e=m.pop<1?1-Math.pow(1-m.pop,3)*Math.cos(m.pop*9):1,far=Math.hypot(P.x-m.x,P.z-m.z),fade=mode==='cine'?1:1-ss(56,64,far),z=(m.boss?1.75:1)*Math.max(.001,(m.die!==undefined?m.die:e)*fade);o.visible=!m.hid&&fade>.01&&!((mode==='wear'||mode==='dex')&&far<7); // 遠い敵は 描かない
    o.position.set(m.x+Math.sin(m.hurt*26)*m.hurt*.25,H(m.x,m.z)-.02+y,m.z);o.rotation.set(0,m.ry+(m.spin||0),Math.sin(m.ph)*(v?.07:.02)+Math.sin(m.hurt*22)*m.hurt*.16);o.scale.set(z*(1+q*.6),z*(1-q),z*(1+q*.6));
    u.lg[0].rotation.x=v?Math.sin(m.ph)*.6:0;u.lg[1].rotation.x=v?-Math.sin(m.ph)*.6:0;
    const bl=(time+m.i*1.3)%4.2;u.e.scale.y=bl<.12?.1:1;
  }}

/* ---------- たたかい（その場で はじまる） ---------- */
function meet(m){
  freeInput();act.clear();mode='fight';m.rare?sfx.rare():sfx.meet();const u=m.o.userData,sep=u.r+1.75;
  // 主人公が左、敵が右に見える向きのうち、木や坂がじゃまをしない所を選ぶ
  let best=null,bs=1e9;const now=Math.atan2(P.x-m.x,P.z-m.z);
  for(let i=0;i<24;i++){const a=now+i*Math.PI/12,hx=m.x+Math.sin(a)*sep,hz=m.z+Math.cos(a)*sep;if(H(hx,hz)<.05||!okAt(hx,hz,hx,hz))continue;
    const dx=(m.x-hx)/sep,dz=(m.z-hz)/sep,cx=(m.x+hx)/2-dz*0,cz=(m.z+hz)/2;let s=Math.abs(Math.atan2(Math.sin(a-now),Math.cos(a-now)))*1.1+Math.abs(H(hx,hz)-H(m.x,m.z))*2+(W.walls.some(w=>hx>w.x0-.5&&hx<w.x1+.5&&hz>w.z0-.5&&hz<w.z1+.5)?20:0);
    const fx=dz,fz=-dx;let D=0; // カメラの向き f = up×d
    for(const r of VW>VH?[3,5,7,9,11]:m.boss?[3,5,7,9,11,13,15,17,20,23,26]:[3,5,7,9,11,13,15,17]){const X=cx-fx*r,Z=cz-fz*r;D=Math.max(D,HC(X,Z)-H(m.x,m.z)-1.2);for(const t of W.trees)if(Math.hypot(t[0]-X,t[1]-Z)<t[2]+1.1)s+=2.5;for(const t of W.tops)if(Math.hypot(t.x-X,t.z-Z)<t.r+.8)s+=1.2;for(const n of mons)if(n!==m&&!n.gone&&Math.hypot(n.x-X,n.z-Z)<2.4)s+=1.5}
    s+=Math.max(0,D)*4;for(const t of W.tops)if(Math.hypot(t.x-hx,t.z-hz)<t.r+.6)s+=6;for(const t of W.solids)if(Math.hypot(t[0]-hx,t[1]-hz)<t[2]+.5)s+=6;for(const n of mons)if(n!==m&&!n.gone&&Math.hypot(n.x-hx,n.z-hz)<2.2)s+=5;
    if(s<bs){bs=s;best={hx,hz,fx,fz}}}
  best=best||{hx:P.x,hz:P.z,fx:0,fz:-1};
  B={m,...best,hp:m.hp=m.boss?BOSSHP:HP,n:0,due:[],old:new Set(Object.keys(S.weak).filter(k=>m.all.includes(k))),inp:[],f:0,lock:true,tries:0,q:null,bub:false,at:time};
  $('hud').className='off';$('tipL').style.opacity=$('tipR').style.opacity=0;$('tag').hidden=!!m.rare;$('tn').textContent=m.name;pips();$('qt').textContent='';lock(true);
  const b=B;setTimeout(()=>{if(B!==b)return;$('tag').hidden=false;nextQ();lock(false)},m.rare?1700:620);if(m.rare){say(m.name+'が あらわれた！');burst(m.x,H(m.x,m.z)+1.6,m.z,40,8,RC[m.rare])}
}
const pips=()=>{$('pips').innerHTML=Array.from({length:B.m.boss?BOSSHP:HP},(_,i)=>`<i class="${i<B.hp?'y':''}"></i>`).join('')};
/* もりだけ：指で きる・くっつける問題を まぜる。同じ遊び方は 続けて出さない */
function handQ(){
  const last=S.tl,b=B,m=b.m,t=last!=='num'&&b.hp===1&&(m.boss||Math.random()<te.LAST)&&named(m.k,S.log,m.boss)?'num':te.turn(last);S.tl=t;b.te=t!=='num';$('fight').classList.toggle('in',!b.te);if(!b.te)return false;
  b.n++;b.q=null;bubble(null);save();m.hid=1;burst(m.x,H(m.x,m.z)+1.2,m.z,18,5);
  te.start(te.make(t,S.g),()=>{pj.set(m.x,H(m.x,m.z)+m.o.userData.h*.5,m.z).project(cam);return[(pj.x+1)/2*VW,(1-pj.y)/2*VH]},!S.tn[t],async()=>{if(B!==b)return;S.tn[t]=1;S.coin+=COIN;save();m.hid=0;lock(true);
    const u=P.o.userData;u.atk=true;tween(220,q=>u.ar.rotation.x=-2.8*Math.sin(q*Math.PI)).then(()=>u.atk=false);if(await strike(b,Math.random()<SPECIAL||m.rare&&b.hp===1))lock(false)});
  return true}
function nextQ(){ if(place.id==='add'){if(handQ())return}else $('fight').classList.add('in');
  // まちがえた問題は3問あとに もう一度。とどめの 名前の問題は、さいきん出していないときだけ
  let k;const fact=B.m.k,log=S.log;
  if(B.hp===1&&named(fact,log,B.m.boss))k=fact;
  else{
    const free=x=>x!==fact&&!log.slice(-3).includes(x),i=B.due.findIndex(d=>d.at<=B.n&&free(d.k));
    if(i>=0)k=B.due.splice(i,1)[0].k;
    else{const w=[...B.old].filter(x=>x!==fact&&!log.slice(-12).includes(x)); // にがてな問題は 12問あけて、ときどき
      k=w.length&&Math.random()<.3?pick(w):choose(B.m.qs,log,fact)}
  }
  note(log,k);save();
  B.due=B.due.filter(d=>d.k!==k);B.n++;B.q=prob(k);B.k=k;B.tries=0;B.helped=false;clearAns();
  $('qt').className=(B.q.box.length>1?'multi':B.q.len>2?'long':'')+(B.q.len>2?' two2':'');$('keys').className=B.q.dec?'dec':'';$('qt').innerHTML=`<span>${B.q.left}</span><span>${B.q.put(B.q.box.map((_,i)=>`<span class="ans" data-f="${i}"></span>`))}</span>`;bubble(null);ansView();fit();
}
const boxes=()=>[...document.querySelectorAll('#qt .ans')], clearAns=()=>{B.inp=B.q.box.map(()=>'');B.f=0}, blank=()=>B.inp.findIndex(v=>!v);
const ansView=()=>{boxes().forEach(e=>{const i=+e.dataset.f;e.textContent=B.inp[i];e.className='ans'+(i===B.f?' now':'')});$('atk').textContent=blank()>=0&&B.inp[B.f]?'つぎの□へ':'こうげき！'};
function fit(){const q=$('q'),t=$('qt');t.style.fontSize='';let z=parseFloat(getComputedStyle(t).fontSize);for(let i=0;i<30&&(t.offsetWidth>q.clientWidth-8||t.offsetHeight>q.clientHeight-14);i++)t.style.fontSize=(z*=.95)+'px'}
$('qt').onclick=e=>{const x=e.target.closest('.ans');if(x&&B&&!B.lock){B.f=+x.dataset.f;sfx.key();ansView()}};
const an=(el,fr,o)=>calm?Promise.resolve():el.animate(fr,o).finished.catch(()=>{});
const lock=v=>{if(B)B.lock=v;$('fight').classList.toggle('lock',v)};
function bubble(l,fig=''){
  B.bub=!!l;$('bub').hidden=!l;if(!l)return;const z=t=>Math.min(33,610/t.length),t=(y,s)=>`<text x="380" y="${y}" font-size="${z(s)}" fill="${INK}">${s}</text>`;
  $('bub').innerHTML=`<svg viewBox="50 118 660 446"><rect x="50" y="118" width="660" height="412" rx="28" fill="${CR}"/><polygon points="540,526 610,526 612,562" fill="${CR}"/>${t(176,l[0])}${t(504,l[1])}${fig}</svg>`;placeBub();
  an($('bub'),[{transform:'translateY(16px)',opacity:0},{transform:'none',opacity:1}],{duration:220,easing:'ease-out'})}
function placeBub(){const p=panel(),w=VW-p.w,h=VH-p.h,q=Math.min(w-36,h*(VW>VH?.6:.66)*660/446),s=$('bub').style;s.width=q+'px';s.height=q*446/660+'px';s.left=(w-q)/2+'px';s.top='calc(16px + env(safe-area-inset-top))'}
const hintOf=k=>{if(!kuku(k))return clue(k);const [a,b]=nums(k);return b>1?[`${a}×${b-1}=${a*(b-1)} だよ`,`そこに ${a}を たすと…？`,rowsFig(a,b)]:[`${a}が 1つ あるよ`,'ぜんぶで いくつ？',rowsFig(a,b)]};
const hint=head=>{const [x,y,g]=hintOf(B.k);bubble([(head?head+' ':'')+x,y],g)};
function miss(){if(B.helped)return;B.helped=true;B.old.delete(B.k);S.weak[B.k]=2;save();if(B.hp>1)B.due.push({k:B.k,at:B.n+3})}
function press(k){
  if(!B||B.lock||!B.q)return;
  if(k==='del'){if(!B.inp[B.f]&&B.f)B.f--;B.inp[B.f]=B.inp[B.f].slice(0,-1);sfx.key();ansView()}
  else if(k==='hint'){sfx.key();miss();hint()}
  else if(k==='atk')attack();
  else if(k==='.'){const v=B.inp[B.f];if(!B.q.dec||v.includes('.')||v.length>3)return;B.inp[B.f]=(v||'0')+k;sfx.key();ansView()}
  else if(B.inp[B.f].length<(B.q.len||2)&&!(B.inp[B.f]===''&&k==='0'&&!B.q.dec)){B.inp[B.f]=(B.inp[B.f]==='0'?'':B.inp[B.f])+k;sfx.key();ansView()}
}
const tween=(ms,f)=>new Promise(r=>{const b=time;tws.push(()=>{const p=Math.min(1,(time-b)/(ms/1000));f(p);if(p>=1){r();return true}})});
const tws=[];
const shot=new THREE.Group();shot.visible=false;scene.add(shot);let shotId='';
const arm=()=>{if(shotId!==S.eq.hand){shotId=S.eq.hand;shot.clear();shot.add(make(shotId,P.o.userData.c))}};
async function attack(){
  const b=B,p=b.q,e=blank(),m=b.m;
  if(e>=0){if(b.inp[b.f]){sfx.key();b.f=e;ansView()}an(boxes().find(x=>+x.dataset.f===b.f),[{transform:'none'},{transform:'scale(1.12)'},{transform:'none'}],{duration:260});return}
  lock(true);
  if(!p.ok(b.inp)){sfx.miss();b.tries++;miss();
    await an($('qt'),[0,-9,9,-6,6,0].map(v=>({transform:`translateX(${v}px)`})),{duration:320});if(B!==b)return;clearAns();ansView();
    if(b.tries===1)hint('おしい！');else bubble([p.say+' だよ',`${p.ans}を いれて こうげき！`],hintOf(b.k)[2]);return lock(false)}
  boxes().forEach(x=>x.className='ans ok');bubble(null);
  let beat=false;if(!b.helped&&S.weak[b.k]){S.weak[b.k]--;if(!S.weak[b.k]){delete S.weak[b.k];beat=true}b.old.delete(b.k)}
  S.coin+=COIN;save();arm();const sp=Math.random()<SPECIAL||m.rare&&b.hp===1; // すごい こうげき：大きく光るだけで、つよさは同じ

  const u=P.o.userData;u.atk=true;P.sq=-.2;sfx.fly();
  await tween(200,q=>{u.ar.rotation.x=-2.8*q});if(B!==b)return;
  const y0=P.y+1.5,y1=H(m.x,m.z)+m.o.userData.h*.5;u.pc.visible=false;shot.visible=true;
  if(sp){sfx.rare();say('すごい こうげき！')}
  await tween(sp?520:260,q=>{shot.scale.setScalar(sp?1.7+3*Math.sin(Math.min(1,q*1.4)*1.57):1.7);if(sp&&Math.random()<.7)burst(shot.position.x,shot.position.y,shot.position.z,2,2,RC[2],.7);u.ar.rotation.x=lerp(-2.8,-.6,Math.min(1,q*2.5));shot.position.set(lerp(P.x,m.x,q),lerp(y0,y1,q)+Math.sin(q*Math.PI)*.8,lerp(P.z,m.z,q));shot.rotation.set(0,P.ry,0);shot.rotateX(1.2+q*.9+q*6.28)});
  shot.visible=false;u.pc.visible=true;u.atk=false;if(B!==b)return;
  if(await strike(b,sp,beat))lock(false)}
/* こうげきが 当たったあと。まだ つづくときは つぎの問題を出して true */
async function strike(b,sp,beat){const m=b.m,y1=H(m.x,m.z)+m.o.userData.h*.5;if(sp&&b.te){sfx.rare();say('すごい こうげき！')}
  b.hp--;pips();sfx.hit();m.hurt=1;burst(m.x-b.fx*.6,y1,m.z-b.fz*.6,sp?70:b.hp?16:30,sp?10:b.hp?5:7,sp?RC[2]:undefined);coinPop(COIN,m);if(beat)say('にがてを こえた！');
  if(b.hp){await wait(beat?900:sp?800:460);if(B!==b)return;nextQ();return true}
  sfx.down();$('fight').classList.remove('in');$('tag').hidden=true;await wait(250);
  await tween(620,q=>{m.die=q<.3?1+q*.6:Math.max(0,1.18*(1-(q-.3)/.7));m.spin=q*q*9});
  burst(m.x,y1,m.z,42,8);if(m.rare)for(let i=0;i<4;i++)setTimeout(()=>burst(m.x+(i%2?1.6:-1.6),y1+1.2+i*.4,m.z,30,8,RC[m.rare]),i*190);m.o.visible=false;m.die=undefined;m.spin=0;win(m)}
function say(t){const e=$('pop');e.textContent=t;const p=panel(),w=VW-p.w;e.style.left=w/2+'px';e.style.top=(VH-p.h)*.2+'px';an(e,[{transform:'translate(-50%,20px)',opacity:0},{transform:'translate(-50%,0)',opacity:1,offset:.15},{transform:'translate(-50%,-14px)',opacity:1,offset:.8},{transform:'translate(-50%,-30px)',opacity:0}],{duration:1700})}
function coinPop(n,m){const e=$('plus');e.querySelector('b').textContent='+'+n;sfx.coin();pj.set(m.x,H(m.x,m.z)+m.o.userData.h*.75,m.z).project(cam);e.style.left=(pj.x+1)/2*VW+'px';e.style.top=(1-pj.y)/2*VH+'px';
  an(e,[{transform:'translate(-50%,0)',opacity:0},{transform:'translate(-50%,-40px)',opacity:1,offset:.25},{transform:'translate(-50%,-70px)',opacity:1,offset:.75},{transform:'translate(-50%,-90px)',opacity:0}],{duration:1000})}
function leave(){if(!B)return;B.m.cool=4;B.m.hp=B.m.boss?BOSSHP:HP;endFight()}
function endFight(){if(B)B.m.hid=0;te.stop();B=null;$('bub').hidden=true;$('tag').hidden=true;$('fight').classList.remove('in');mode='walk';$('hud').className='';C.man=time;for(const m of mons)m.cool=Math.max(m.cool,1.5)}
const mkid=m=>m.boss?10:nak.KID[m.i];
function win(m){
  const a=m.a,was=isOpen(a),key=dkey(place.id,m.k,m.boss?'b':m.rare),isNew=!S.dex[key];S.dex[key]=(S.dex[key]||0)+1;if(!Q.done.includes(m.i))Q.done.push(m.i);
  const opens=!was&&left(a)===0;m.gone=was||opens?BACK:1e9;
  if(opens){if(a===1)Q.out=1;else Q.open[a?1:0]=1;mons.forEach(x=>{if(x.gone>1e8&&x.a===a)x.gone=BACK})}
  if(m.rare){Q.rr=null;S.coin+=RCOIN[m.rare];setTimeout(()=>coinPop(RCOIN[m.rare],m),500)}
  S.luck++;if(!Q.rr&&!rareAt&&S.luck>=RARE[0]&&(S.luck>=RARE[1]||Math.random()<.4))rareAt=time+3.5;save();
  const kid=place.id==='add'&&nak.join(m,mkid(m));save();
  say(m.name+'を たおした！'+(isNew?'\nずかんに のった！':'')+(kid||''));C.yaw=Math.atan2(C.pos.x-P.x,C.pos.z-P.z);endFight();goalText();if(m.boss||isNew){act.lift(m.boss?2.4:1.5);music.jingle('get')}if(opens)setTimeout(()=>open(a),isNew?1700:900)}

const CX={burst,tween,sfx,tone,say,calm,after:(ms,f)=>{const p=place;setTimeout(()=>{if(p===place)f()},ms)},view:(p,l)=>cine={pos:new THREE.Vector3(...p),look:new THREE.Vector3(...l)}}; // 場所ごとの場面に わたす道具
/* 道が ひらく場面：カメラが見に行って、もどる */
function open(a){
  if(mode!=='walk'){if(S)setTimeout(()=>open(a),500);return}
  freeInput();mode='cine';$('hud').className='off';
  if(a===1){const m=mons[BOSS],y=H(m.hx,m.hz),[ex,ez]=place.eye||[5,11];cine={pos:new THREE.Vector3(m.hx+ex,Math.max(y+4.6,HC(m.hx+ex,m.hz+ez)+1.5),m.hz+ez),look:new THREE.Vector3(m.hx,y+2.4,m.hz)}; // 大きい敵が 出てくる
    setTimeout(()=>{m.gone=0;m.x=m.hx;m.z=m.hz;m.hp=BOSSHP;m.pop=0;m.cool=5;m.ry=Math.atan2(ex,ez);tone(110,0,.7,'triangle',.2,60);sfx.win();burst(m.hx,y+1.6,m.hz,46,9);say('おおきな モンスターが でてきた！')},1000);setTimeout(done,3900)}
  else setTimeout(done,place.scene[a?1:0](CX));
  function done(){cine=null;if(S&&rareAt)rareAt=time+3;if(mode==='cine'){mode='walk';$('hud').className='';C.man=-9;goalText()}}
}

/* ---------- カメラ ---------- */
const vp=new THREE.Vector3(),vl=new THREE.Vector3(),damp=(v,w,k)=>v.lerp(w,k);
function camera(dt){
  let ox=0,oy=0,k=1-Math.exp(-dt*9),kl=k;
  if(mode==='who'){const a=Math.sin(time*.18)*.28,d=VW>VH?6.4:7.1;vp.set(Math.sin(a)*d,2.3,8+Math.cos(a)*d);vl.set(0,VW>VH?.75:.4,8);k=kl=1-Math.exp(-dt*3)}
  else if(cine){vp.copy(cine.pos);vl.copy(cine.look);k=kl=1-Math.exp(-dt*2.6)}
  else if(mode==='wear'||mode==='dex'){const p=panel(),w=VW-p.w,h=VH-p.h,u=dexO&&dexO.userData,tn=Math.tan(cam.fov*Math.PI/360),hh=u?u.h+.7:2.75,ww=u?u.r*2+1:2.2,d=Math.max(hh/2/(tn*h/VH*.86),ww/2/(tn*w/VH*.9))+(u?u.r:.4),sx=Math.sin(C.yaw),sz=Math.cos(C.yaw);
    vl.set(P.x,P.y+hh*.44,P.z);vp.set(P.x+sx*d,Math.max(P.y+hh*.44+d*.12,HC(P.x+sx*d,P.z+sz*d)+.4),P.z+sz*d);ox=p.w/2;oy=p.h/2;k=kl=1-Math.exp(-dt*7)}
  else if(mode==='fight'&&B){const m=B.m,u=m.o.userData,p=panel(),w=VW-p.w,h=VH-p.h,mx=(P.x+m.x)/2,mz=(P.z+m.z)/2,tn=Math.tan(cam.fov*Math.PI/360),bh=B.bub||B.te?.36:.8;
    const half=(u.r*2+3)/2,hh=Math.max(u.h,2.2)+.7,d=Math.max(half/(tn*w/VH),hh/2/(tn*h/VH*bh))+u.r;
    const gy=H(mx,mz),ro=m.rare&&!calm?1.1*Math.pow(1-Math.min(1,(time-B.at)/1.6),2):0,fx=B.fx*Math.cos(ro)-B.fz*Math.sin(ro),fz=B.fx*Math.sin(ro)+B.fz*Math.cos(ro),cx=mx-fx*d,cz=mz-fz*d;vl.set(mx,gy+hh*.42,mz);vp.set(cx,Math.max(gy+hh*.42+d*.2,HC(cx,cz)+.8),cz);
    ox=p.w/2;oy=p.h/2-(B.bub||B.te?h*.3:h*.05);k=kl=1-Math.exp(-dt*5)}
  else{const ty=P.y+1.45,dist=VW>VH?C.d:C.d*1.12;let d=dist;const cp=Math.cos(C.pitch),sx=Math.sin(C.yaw)*cp,sz=Math.cos(C.yaw)*cp,sy=Math.sin(C.pitch);
    for(const [tx,tz,r] of W.trees){const dx=tx-P.x,dz=tz-P.z,t=dx*sx+dz*sz;if(t<1.2||t>dist+r)continue;const q=Math.hypot(dx-sx*t,dz-sz*t);if(q<r*.8)d=Math.min(d,Math.max(2.6,t-r))}
    C.dd+=(d-C.dd)*(1-Math.exp(-dt*(d<C.dd?7:2)));const cx=P.x+sx*C.dd,cz=P.z+sz*C.dd;vl.set(P.x,ty,P.z);vp.set(cx,Math.max(ty+sy*C.dd,HC(cx,cz)+.7),cz);
    const since=time-(C.back||-9);k=1-Math.exp(-dt*(since<1?5:14));kl=k}
  if(C.last==='fight'&&mode==='walk'||C.last==='cine'&&mode==='walk')C.back=time;C.last=mode;
  damp(C.pos,vp,k);damp(C.look,vl,kl);const ko=1-Math.exp(-dt*6);C.ox+=(ox-C.ox)*ko;C.oy+=(oy-C.oy)*ko;
  cam.position.copy(C.pos);cam.lookAt(C.look);if(Math.abs(C.ox)+Math.abs(C.oy)>.5)cam.setViewOffset(VW,VH,C.ox,C.oy,VW,VH);else if(cam.view)cam.clearViewOffset();
  W.sky.position.copy(C.pos);
  const f=mode==='who'?{x:0,z:4}:P,s=Math.round(f.x/2)*2,z=Math.round(f.z/2)*2;W.sun.target.position.set(s,0,z);const y=mode==='who'?0:Math.round(P.y/2)*2;W.sun.target.position.y=y;W.sun.position.set(s+22,y+44,z+20)}
const pj=new THREE.Vector3();
function labels(){
  if(B&&B.te){const e=$('tag');e.style.transform=`translate(${VW/2}px,14px) translate(-50%,0)`;e.style.opacity=1}
  else if(B){const u=B.m.o.userData;pj.set(B.m.x,H(B.m.x,B.m.z)+u.h+.35,B.m.z).project(cam);const e=$('tag');e.style.transform=`translate(${(pj.x+1)/2*VW}px,${(1-pj.y)/2*VH}px) translate(-50%,-100%)`;e.style.opacity=B.bub?0:1}
  else if(mode==='walk'){const [x,z]=target();$('arw').style.transform=`rotate(${(-Math.atan2(-(x-P.x),-(z-P.z))+C.yaw)*180/Math.PI}deg)`}}

/* ---------- くり返し ---------- */
let last=0,acc=0,fr=0,slow=0;const st={fps:0,ms:0};
function frame(now){requestAnimationFrame(frame);step(Math.min(.05,(now-last)/1000||.016),now-last);last=now}
function step(dt,raw=16){
  time+=dt;for(const a of W.anim)a(time);
  if(mode==='walk')walk(dt);
  else if(mode==='fight'){const k=1-Math.exp(-dt*6);if(B){P.x+=(B.hx-P.x)*k;P.z+=(B.hz-P.z)*k;P.ry=turn(P.ry,Math.atan2(B.m.x-P.x,B.m.z-P.z)-.5*0,dt*8);B.m.ry=turn(B.m.ry,Math.atan2(P.x-B.m.x-B.fx*2.2,P.z-B.m.z-B.fz*2.2),dt*8)}P.y+=(ground(P.x,P.z,P.y)-P.y)*k;P.vx=P.vz=P.vy=0;P.on=true;poseHero(P.o,dt,B&&Math.hypot(B.hx-P.x,B.hz-P.z)>.3?.7:0,false)}
  else if(mode==='who')heroes.forEach((h,i)=>{const u=h.userData;u.b.scale.y=1+Math.sin(time*2.6+i)*.02;u.al.rotation.x=0;u.ar.rotation.x=i?0:Math.sin(time*2)*.1;u.l.rotation.x=u.r.rotation.x=0;u.b.position.y=Math.max(0,Math.sin(time*1.7+i*1.6)-.75)*1.1});
  else{if(mode==='wear'||mode==='dex'){P.y+=(ground(P.x,P.z,P.y)-P.y)*Math.min(1,dt*10);P.vx=P.vz=P.vy=0;P.on=true;P.ry=turn(P.ry,C.yaw+spin,dt*9)}poseHero(P.o,dt,0,false);
    if(mode==='wear'&&slot==='hand'){const u=P.o.userData;u.ar.rotation.x=-1.05+Math.sin(time*1.8)*.12}
    if(dexO){dexO.position.set(P.x,P.y+Math.abs(Math.sin(time*2.2))*.12,P.z);dexO.rotation.y=P.ry;dexO.userData.e.scale.y=time%3.6<.12?.1:1}}
  if(mode!=='who')act.step(dt,mode==='walk');music.want(mode==='who'?'title':B?B.m.boss?'boss':'battle':place.id);
  stepMons(dt);stepRare(dt);nak.step(dt,mode,B);te.step(dt,time);for(let i=tws.length;i--;)if(tws[i]())tws.splice(i,1);stepParts(dt);camera(dt);labels();rn.render(scene,cam);te.draw(rn);
  // なめらかさが足りない端末では、細かさを下げて動きを優先する
  if(raw<400){acc+=raw;fr++;if(acc>1500){st.fps=fr*1000/acc;if(st.fps<46&&pr>1){if(++slow>1){pr=Math.max(1,pr-.25);slow=0;size()}}else slow=0;acc=fr=0;if(DEV)$('fps').textContent=`${st.fps.toFixed(0)}fps x${pr} ${rn.info.render.calls}calls ${(rn.info.render.triangles/1000).toFixed(0)}k`}}
}

/* ---------- 小さい絵：本物の形を その場で描いて 絵にする ---------- */
const pics={},ts=new THREE.Scene(),tcam=new THREE.PerspectiveCamera(26,1,.1,60),tl=new THREE.DirectionalLight('#fff4dc',2.2),dark=new THREE.MeshBasicMaterial({color:'#8d93ad'});tl.position.set(3,5,6);ts.add(tl,new THREE.HemisphereLight('#ffffff','#cfd6e6',2.2));ts.background=new THREE.Color(CR);
function pic(key,obj,ry=.4,hide){if(pics[key])return pics[key];const N=176,o=obj(),g=new THREE.Group();o.rotation.y+=ry;g.add(o);ts.add(g);const b=new THREE.Box3().setFromObject(g),c=b.getCenter(new THREE.Vector3()),r=b.getSize(new THREE.Vector3());
  const d=Math.max(r.x,r.y)/2/Math.tan(13*Math.PI/180)*1.12+r.z/2;tcam.position.set(c.x,c.y+d*.16,c.z+d);tcam.lookAt(c);ts.overrideMaterial=hide?dark:null;
  rn.setViewport(0,0,N/pr,N/pr);rn.setScissor(0,0,N/pr,N/pr);rn.setScissorTest(true);rn.render(ts,tcam);const q=document.createElement('canvas');q.width=q.height=N;q.getContext('2d').drawImage(cv,0,cv.height-N,N,N,0,0,N,N);
  rn.setScissorTest(false);rn.setViewport(0,0,VW,VH);ts.remove(g);return pics[key]=q.toDataURL('image/png')}
const shirt=(id,c)=>{const g=new THREE.Group(),m=cloth(id,c.top),a=(w,x,y,z)=>{const q=new THREE.Mesh(w,m);q.position.set(x,y,0);q.rotation.z=z;g.add(q)};a(new THREE.CylinderGeometry(.24,.38,.62,28),0,0,0);a(new THREE.CylinderGeometry(.085,.1,.36,14),-.37,.05,-.5);a(new THREE.CylinderGeometry(.085,.1,.36,14),.37,.05,.5);return g};
const goodPic=g=>{const c=P.o.userData.c,k=g.id+(['cone','beret','plain','stripe'].includes(g.id)?S.h:'');return pic(k,()=>g.s==='top'?shirt(g.id,c):g.s==='hand'?Object.assign(new THREE.Group().add(make(g.id,c)),{}).rotateZ(-.6):make(g.id,c),g.s==='back'?Math.PI-.45:.35)};

/* ---------- きがえ ---------- */
let slot='hand',sel='',spin=0,dexO=null;const owns=g=>!g.p||S.own.includes(g.id), COINI='<i class="ci"></i>';
const wearSpin=()=>spin=slot==='back'?2.55:slot==='hand'?.75:.2;
function side(id,m){freeInput();mode=m;sfx.key();$('hud').className='off';$(id).classList.add('in')}
function drawWear(){
  $('wc').textContent=S.coin;$('tabs').innerHTML=SLOTS.map(([k,n])=>`<button data-s="${k}" aria-pressed="${k===slot}">${n}</button>`).join('');
  $('goods').innerHTML=GOODS.filter(g=>g.s===slot).map(g=>`<button class="it${S.eq[slot]===g.id?' on':''}${sel===g.id?' sel':''}" data-id="${g.id}">${g.id==='none'?'<span class="no"></span>':`<img alt="" src="${goodPic(g)}">`}<b>${g.n}</b><small>${S.eq[slot]===g.id?'きている':owns(g)?'もっている':COINI+g.p}</small></button>`).join('');
  const g=sel&&good(sel),b=$('buy');b.style.visibility=g&&!owns(g)?'':'hidden';if(g&&!owns(g)){const n=g.p-S.coin;b.classList.toggle('few',n>0);b.innerHTML=n>0?`あと ${COINI}${n}`:`${COINI}${g.p}で こうかん`}}
$('wearb').onclick=()=>{if(mode!=='walk')return;sel=S.eq[slot];wearSpin();side('wear','wear');drawWear()};
$('tabs').onclick=e=>{const t=e.target.closest('[data-s]');if(!t)return;sfx.key();slot=t.dataset.s;sel=S.eq[slot];dress(P.o,S.eq);wearSpin();drawWear()};
$('goods').onclick=e=>{const t=e.target.closest('[data-id]');if(!t)return;sel=t.dataset.id;const g=good(sel);sfx.key();if(owns(g)){S.eq[slot]=sel;save()}dress(P.o,{...S.eq,[slot]:sel});P.sq=.2;drawWear()}; // もっていない物も ためしに 着られる
$('buy').onclick=()=>{const g=good(sel);if(!g||owns(g)||S.coin<g.p)return;S.coin-=g.p;S.own.push(g.id);S.eq[slot]=g.id;save();sfx.buy();dress(P.o,S.eq);burst(P.x,P.y+1.4,P.z,34,5,RC[2],.6);drawWear()};
function back(){sfx.key();dress(P.o,S.eq);if(dexO){scene.remove(dexO);dexO=null}P.o.visible=true;for(const x of ['wear','dex','pal'])$(x).classList.remove('in');$('hud').className='';mode='walk';C.man=time;look.id=null;goalText()}
$('wearx').onclick=$('dexx').onclick=$('palx').onclick=back;

/* ---------- モンスターずかん（場所ごとに 1ページ） ---------- */
let dk='',dp='add';const dexList=()=>{const l=PLACES[pid(dp)].LV[S.g];return[...l.slice(0,4).flatMap(([k])=>[0,1,2].map(t=>dkey(dp,k,t))),dkey(dp,l[4][0],'b')]};
const dks=d=>d.replace('mix/','').split('|'), dkn=d=>{const [k,t]=dks(d);return(t==='b'?'おおきな ':RN[+t])+NAMES[k]}, dkm=d=>{const [k,t]=dks(d);return mkMon(k,t==='b'?1.75:1,t==='b',+t||0)};
function drawDex(){
  const l=dexList(),n=l.filter(d=>S.dex[d]).length;$('dn').textContent=`${n}／${l.length}`;
  $('dt').innerHTML=PLACES.map(p=>`<button data-p="${p.id}" aria-pressed="${p.id===dp}"${canGo(S,p.id)?'':' disabled'}>${canGo(S,p.id)?PL[p.id].s:'？'}</button>`).join('');
  $('dl').innerHTML=l.map(d=>{const f=S.dex[d];return`<button class="it${dk===d?' on':''}${d.endsWith('b')?' wide':''}" data-d="${d}" aria-label="${f?dkn(d):'まだ みつけていない'}"><img alt="" src="${pic(dks(d).join('|')+(f?'':'?'),()=>dkm(d),.35,!f)}"></button>`}).join('');
  const [k,t]=dks(dk),f=S.dex[dk],w=PLACES[pid(dp)].text;$('di').innerHTML=!dk?'<b>モンスターを たおすと ここに のるよ</b>':f?`<b>${dkn(dk)}</b><span>${prob(k).left.replace(/=$/,'')} の モンスター</span><span>${f}かい たおした</span>`:`<b>？？？</b><span>${t==='b'?'おくの モンスターを たおすと でてくる':t==='0'?w[3]:(t==='1'?'きんいろ':'にじいろ')+'の ひかりを さがそう'}</span>`}
const unDex=()=>{if(dexO)scene.remove(dexO);dexO=null;P.o.visible=true};
function showDex(d){dk=d;if(S.dex[d]){unDex();dexO=dkm(d);scene.add(dexO);P.o.visible=false}drawDex()}
const pageDex=id=>{dp=id;dk='';unDex();const f=dexList().filter(d=>S.dex[d]);f.length?showDex(f.at(-1)):drawDex()};
$('dexb').onclick=()=>{if(mode!=='walk')return;spin=.35;side('dex','dex');pageDex(place.id)};
$('dt').onclick=e=>{const t=e.target.closest('[data-p]');if(t&&!t.disabled){sfx.key();pageDex(t.dataset.p)}};
$('dl').onclick=e=>{const t=e.target.closest('[data-d]');if(t){sfx.key();showDex(t.dataset.d);if(S.dex[dk])burst(P.x,P.y+1.2,P.z,10,4,dk.endsWith('1')?RC[1]:RC[2],.5)}};

/* ---------- ボタン ---------- */
$('keys').innerHTML=['7','8','9','4','5','6','1','2','3','del','0','.','hint'].map(k=>`<button class="k${k.length>1?' f':''}" data-k="${k}">${{del:'けす',hint:'ヒント'}[k]||k}</button>`).join('');$('atk').dataset.k='atk';
document.querySelectorAll('[data-k]').forEach(e=>{e.addEventListener('pointerdown',v=>{if(v.button)return;v.preventDefault();e.classList.add('on');press(e.dataset.k)});for(const n of ['pointerup','pointercancel','pointerleave'])e.addEventListener(n,()=>e.classList.remove('on'));e.addEventListener('click',v=>{if(v.detail===0)press(e.dataset.k)})});
const sndT=()=>$('snd').textContent='おと：'+(DB.snd?'あり':'なし');sndT();
$('pause').onclick=()=>{if(mode!=='walk')return;freeInput();mode='rest';sfx.key();$('hud').className='off';$('rest').classList.add('in')};
$('resume').onclick=()=>{sfx.key();$('rest').classList.remove('in');$('hud').className='';mode='walk'};
const musT=()=>{$('mus').textContent='おんがく：'+(DB.mus?'あり':'なし');music.set(DB.mus&&DB.snd)};musT();$('mus').onclick=()=>{DB.mus=!DB.mus;save();musT();sfx.key()};
$('quit').onclick=()=>{sfx.key();who()};$('snd').onclick=()=>{DB.snd=!DB.snd;save();sndT();musT();sfx.key()};
$('flee').onclick=()=>{if(B&&!B.lock){sfx.key();leave()}};
document.addEventListener('gesturestart',e=>e.preventDefault());document.addEventListener('contextmenu',e=>e.preventDefault());document.addEventListener('touchmove',e=>e.preventDefault(),{passive:false});
document.addEventListener('visibilitychange',()=>{if(document.hidden)freeInput();if(ac)document.hidden?ac.suspend():ac.resume()});
te.init({sfx,tone,calm,leave});
nak.init({P,scene,cam,look:C.look,sfx,tone,burst,say,tween,save,calm,ground,back,pic,now:()=>time,coin:(n,x,z)=>{S.coin+=n;save();goalText();coinPop(n,{x,z,o:{userData:{h:2}}})},
  open(){if(mode!=='walk')return false;spin=.35;side('pal','dex');return true},show(o){unDex();dexO=o;if(o){scene.add(o);P.o.visible=false}}});
act.init({P,scene,mons,burst,tone,sfx,okAt,now:()=>time,coin:b=>{S.coin++;save();goalText();sfx.coin();burst(b.x,b.y+.6,b.z,3,3,[MU,'#ffd24a'],.7)},hit:m=>{sfx.hit();m.hurt=1;burst(m.x,H(m.x,m.z)+.9,m.z,14,5);meet(m)}});
// iPad は 画面をさわった時しか 音を始められない
for(const n of ['pointerup','touchend','click'])addEventListener(n,()=>{if(!DB.snd)return;if(!ac)tone(1,0,.02,'sine',.0002);else if(ac.state!=='running'&&!document.hidden)ac.resume()},true);
addEventListener('resize',size);size();who();
if(DEV){const f=document.createElement('div');f.id='fps';document.body.append(f);window.dev={P,C,K,stick,mons,st,step,W,H,okAt,rn,get B(){return B},get S(){return S},get mode(){return mode},press,meet,scene,NEED,PLACES,travel,arrive,ground,target,get place(){return place},get Q(){return Q},rare(){rareAt=time},get dim(){return dim},act,music,swing:act.swing,te,nak,nextQ}}
requestAnimationFrame(frame);
