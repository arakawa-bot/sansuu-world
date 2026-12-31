// おんがく：むかしのゲーム機と同じ 4つの音（四角い波2つ・三角の波・ザーという音）で その場で鳴らす。曲は すべて このゲームのために作ったもの
/* ---------- 曲 ----------
   mel=メロディ。「音の名前+高さ.長さ」を ならべる（長さ4=1拍、r=やすみ、|=小節の区切り）
   ch=小節ごとの和音（m=短調の和音）、st=ばんそうの型、bpm=はやさ、bar=1小節の長さ */
export const SONGS={
 title:{bpm:88,st:'calm',duty:.5,ch:'G Em C D G Eb F D',mel:`d5.8 b4.4 d5.4|e5.12 b4.4|c5.8 e5.4 g5.4|f#5.12 r.4|g5.8 d5.4 b4.4|eb5.8 g5.8|f5.8 a5.8|f#5.8 d5.8`},
 add:{bpm:132,st:'march',duty:.25,ch:'G F C D G Em Eb F G Bm C G C Bm Am D',mel:`d5.6 b4.2 g4.4 b4.2 d5.2|c5.6 a4.2 f4.8|e5.3 d5.3 c5.2 e5.4 g5.4|f#5.12 r.4|d5.6 b4.2 g4.4 b4.2 d5.2|e5.4 g5.6 f#5.2 e5.4|eb5.4 g5.4 bb5.8|a5.6 g5.2 f5.4 a5.4|
  g5.12 d5.4|f#5.6 d5.2 b4.8|e5.6 g5.2 e5.4 c5.4|d5.12 r.4|e5.3 e5.3 f#5.2 g5.4 e5.4|d5.4 f#5.4 b5.8|a5.4 g5.4 e5.4 c5.4|d5.6 e5.2 f#5.4 a5.4`},
 sub:{bpm:108,bar:12,st:'waltz',duty:.5,ch:'Em D C Bm Am G C B G D Em C Am Em B Em',mel:`e5.6 f#5.2 g5.4|f#5.8 d5.4|e5.6 d5.2 c5.4|b4.12|c5.4 e5.4 a5.4|g5.8 d5.4|e5.4 g5.4 e5.4|d#5.8 f#5.4|
  g5.8 b5.4|a5.8 f#5.4|g5.4 f#5.4 e5.4|c5.12|e5.4 c5.4 a4.4|b4.8 e5.4|f#5.4 d#5.4 b4.4|e5.12`},
 mul:{bpm:140,st:'climb',duty:.25,ch:'D C G A D Bm Bb C G A F#m Bm G Em A A',mel:`d5.3 f#5.3 a5.2 f#5.8|e5.3 g5.3 c6.2 g5.8|b5.4 a5.2 g5.2 d5.8|c#5.3 e5.3 a5.2 e5.8|d5.3 f#5.3 a5.2 d6.8|c#6.4 b5.4 f#5.8|d6.6 bb5.2 f5.8|e5.4 g5.4 c6.8|
  b5.6 a5.2 g5.8|a5.6 g5.2 e5.8|a5.4 f#5.4 c#5.8|d5.4 f#5.4 b5.8|b5.3 a5.3 g5.2 b5.4 d6.4|b5.4 g5.4 e5.8|e5.4 a5.4 c#6.4 e6.4|c#6.6 b5.2 a5.8`},
 div:{bpm:100,st:'calm',duty:.5,ch:'F G Em Am F C Dm G F C Dm Am F G C G',mel:`a5.4 c6.4 e6.8|d6.6 b5.2 g5.8|g5.4 b5.4 e6.8|c6.12 b5.4|a5.4 g5.4 f5.4 a5.4|g5.8 e5.8|f5.4 a5.4 d6.4 c6.4|b5.16|
  c6.6 d6.2 c6.8|g5.6 a5.2 g5.8|a5.4 f5.4 d5.8|e5.4 a5.4 c6.8|a5.4 c6.4 f6.8|d6.4 b5.4 g5.8|e5.4 g5.4 c6.8|b5.8 d6.8`},
 fra:{bpm:112,st:'castle',duty:.25,ch:'Dm Gm C F Bb Gm A A F C Dm Am Bb Gm A Dm',mel:`d5.4 f5.4 a5.6 g5.2|bb5.4 a5.4 g5.8|e5.4 g5.4 c6.6 bb5.2|a5.4 g5.4 f5.8|d5.4 f5.4 bb5.6 a5.2|g5.4 bb5.4 d6.8|c#6.4 a5.4 e5.4 g5.4|a5.16|
  c6.6 a5.2 f5.8|g5.6 e5.2 c5.8|f5.4 a5.4 d6.8|c6.4 a5.4 e5.8|d6.6 c6.2 bb5.8|bb5.4 a5.4 g5.4 d5.4|e5.4 a5.4 c#6.4 e6.4|d6.16`},
 mix:{bpm:146,st:'climb',duty:.125,ch:'Am F G E Am F Dm E C G F C Dm Am F E',mel:`a4.2 c5.2 e5.4 a5.8|a5.4 g5.2 f5.2 c5.8|b4.2 d5.2 g5.4 b5.8|g#5.6 b5.2 e5.8|c6.4 b5.4 a5.8|a5.4 c6.4 f5.8|d5.4 f5.4 a5.4 d6.4|b5.8 g#5.8|
  e5.4 g5.4 c6.8|b5.6 a5.2 g5.8|a5.4 f5.4 c6.8|g5.4 e5.4 c5.8|d5.4 f5.4 a5.8|c6.4 a5.4 e5.8|f5.4 a5.4 c6.4 a5.4|b5.4 g#5.4 e5.8`},
 // たたかいは 考えるじゃまに ならないよう、小さめの音で いそがせない
 battle:{bpm:126,st:'fight',duty:.125,vol:.62,ch:'Em C D Em Em C Am B',mel:`e5.2 r.2 e5.2 g5.2 b5.8|c6.4 b5.4 g5.8|a5.2 r.2 a5.2 f#5.2 d5.8|e5.4 f#5.4 g5.8|g5.2 r.2 g5.2 b5.2 e6.8|g5.4 c6.4 e6.8|c6.4 a5.4 e5.8|f#5.4 b5.4 d#6.8`},
 boss:{bpm:134,st:'fight',duty:.25,vol:.72,ch:'Cm Ab Bb G Cm Fm Db G',mel:`c5.3 c5.3 eb5.2 g5.8|ab5.6 g5.2 eb5.8|d5.3 d5.3 f5.2 bb5.8|d5.4 g5.4 b5.8|c6.6 bb5.2 g5.8|ab5.4 f5.4 c5.8|db5.4 f5.4 ab5.8|g5.8 b5.8`}
};
/* 短い ファンファーレ。鳴っている間は 曲を小さくする */
const JIN={
 goal:{bpm:138,duty:.25,ch:'C Bb Ab C',mel:`g4.2 c5.2 e5.2 g5.6 e5.2 g5.2|f5.2 bb5.4 d5.2 f5.8|eb5.2 ab5.2 c6.4 bb5.4 ab5.4|g5.2 c6.2 e6.12`,st:'fan'},
 get:{bpm:150,duty:.25,ch:'F G',mel:`a4.2 c5.2 f5.2 a5.6 g5.2 f5.2|b5.2 r.2 d6.12`,st:'fan'}};
/* ばんそうの型。[はじまり, 長さ, 和音の何番目(0根 1三 2五 3八)]。dr の k=どん s=たん h=ち */
const ST={
 march:{b:[[0,3,0],[4,2,2],[6,2,2],[8,3,0],[12,2,2],[14,2,1]],a:[[2,1,1],[3,1,1],[4,2,2],[6,1,1],[7,1,1],[8,2,2],[10,1,1],[11,1,1],[12,2,2],[14,2,1]],dr:'k..hs.hhk.khs.ss'},
 climb:{b:[[0,3,0],[3,3,0],[6,2,3],[8,2,0],[10,2,2],[12,2,3],[14,2,2]],a:[[0,1,0],[2,1,1],[4,1,2],[6,1,3],[8,1,2],[10,1,1],[12,1,2],[14,1,1]],dr:'k.hks.h.k.hks.hs'},
 waltz:{b:[[0,4,0],[4,3,2],[8,3,3]],a:[[0,2,0],[2,2,1],[4,2,2],[6,2,3],[8,2,2],[10,2,1]],dr:'k...h...h...',echo:1},
 calm:{b:[[0,7,0],[8,7,2]],a:[[0,2,0],[2,2,2],[4,2,3],[6,2,1],[8,2,2],[10,2,3],[12,2,1],[14,2,2]],dr:'',echo:1},
 castle:{b:[[0,4,0],[4,4,1],[8,4,2],[12,4,0]],a:[[2,2,2],[6,2,1],[10,2,2],[14,2,3]],dr:'k...h...k...h.h.',echo:1},
 fight:{b:[[0,2,0],[2,2,0],[4,2,3],[6,2,0],[8,2,0],[10,2,0],[12,2,3],[14,2,2]],a:[[2,1,1],[6,1,2],[10,1,1],[14,1,2]],dr:'k.h.s.h.k.k.s.h.'},
 fan:{b:[[0,6,0],[8,6,0]],a:[[0,2,1],[2,2,2],[4,2,1],[6,2,2],[8,6,1]],dr:'k.s.k.s.k.......'}};
const PC={c:0,d:2,e:4,f:5,g:7,a:9,b:11}, acc=s=>s==='#'?1:s==='b'?-1:0, hz=n=>440*Math.pow(2,(n-69)/12);
const chord=t=>{const [,l,x,m]=t.match(/^([A-G])([#b]?)(m?)$/),r=(PC[l.toLowerCase()]+acc(x)+12)%12;return[r,r+(m?3:4),r+7,r+12]};
/* 文字の楽譜を、時こくごとの 音の表に する */
export function score(id){
  const s=SONGS[id]||JIN[id];if(s.sc)return s.sc;const bar=s.bar||16,st=ST[s.st],ch=s.ch.split(' ').map(chord),ms=s.mel.split('|'),n=ms.length*bar,ev=Array.from({length:n},()=>[]);
  if(ms.length!==ch.length)throw Error(id+': 小節と和音の数が ちがう');
  ms.forEach((m,i)=>{let t=0;const c=ch[i],o=i*bar;
    for(const k of m.trim().split(/\s+/)){const [,p,x,oc,l]=k.match(/^([a-gr])([#b]?)(\d?)\.(\d+)$/),d=+l;if(p!=='r'){const q=PC[p]+acc(x)+12*(+oc+1);ev[o+t].push(['m',q,d]);if(st.echo)ev[(o+t+3)%n].push(['e',q,d])}t+=d}
    if(t!==bar)throw Error(`${id}: ${i+1}小節目の長さが ${t}`);
    for(const [a,d,k] of st.b)ev[o+a].push(['b',36+c[k]-(c[0]>7?12:0),d]);
    for(const [a,d,k] of st.a)ev[o+a].push(['a',60+c[k]-(c[0]>7?12:0),d]);
    for(let j=0;j<st.dr.length;j++)if(st.dr[j]!=='.')ev[o+j].push([st.dr[j],0,1])});
  return s.sc={ev,n,dt:60/s.bpm/4,duty:s.duty,vol:s.vol||1}}

/* ---------- 鳴らす ---------- */
const waves=new WeakMap();
function kit(ac){let k=waves.get(ac);if(k)return k;k={};for(const d of [.125,.25,.5]){const N=28,re=new Float32Array(N),im=new Float32Array(N);for(let n=1;n<N;n++)re[n]=2/(n*Math.PI)*Math.sin(n*Math.PI*d);k[d]=ac.createPeriodicWave(re,im,{disableNormalization:true})}
  const b=k.noise=ac.createBuffer(1,ac.sampleRate*.3|0,ac.sampleRate),a=b.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1;waves.set(ac,k);return k}
const VOL={m:.085,e:.026,a:.03,b:.15};
function note(ac,out,sc,[v,p,d],t){
  const k=kit(ac),g=ac.createGain();g.connect(out);let o;
  if(v==='s'||v==='h'){o=ac.createBufferSource();o.buffer=k.noise;const f=ac.createBiquadFilter();f.type=v==='h'?'highpass':'bandpass';f.frequency.value=v==='h'?7000:1900;f.Q.value=.6;o.connect(f).connect(g);const l=v==='h'?.045:.13;g.gain.setValueAtTime(v==='h'?.035:.1,t);g.gain.exponentialRampToValueAtTime(.0005,t+l);o.start(t);o.stop(t+l+.01);return}
  o=ac.createOscillator();o.connect(g);
  if(v==='k'){o.type='triangle';o.frequency.setValueAtTime(150,t);o.frequency.exponentialRampToValueAtTime(42,t+.1);g.gain.setValueAtTime(.2,t);g.gain.exponentialRampToValueAtTime(.0005,t+.14);o.start(t);o.stop(t+.15);return}
  const L=d*sc.dt*(v==='a'?.8:.93),A=VOL[v];o.frequency.setValueAtTime(hz(p),t);
  if(v==='b')o.type='triangle';else o.setPeriodicWave(k[v==='a'?.125:sc.duty]);
  if(v==='m'&&d>=6){const w=ac.createOscillator(),wg=ac.createGain();w.frequency.value=5.6;wg.gain.setValueAtTime(0,t);wg.gain.setValueAtTime(0,t+.22);wg.gain.linearRampToValueAtTime(hz(p)*.007,t+.4);w.connect(wg).connect(o.frequency);w.start(t);w.stop(t+L+.03)} // 長い音は 少しふるえる
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(A,t+.008);g.gain.linearRampToValueAtTime(A*(v==='b'?.9:.6),t+Math.min(.16,L*.6));g.gain.setValueAtTime(A*(v==='b'?.9:.6),t+Math.max(L-.03,Math.min(.16,L*.6)));g.gain.linearRampToValueAtTime(0,t+L);
  o.start(t);o.stop(t+L+.02)}
export function render(ac,id,out,t0,sec){const sc=score(id);for(let i=0;i*sc.dt<sec;i++)for(const e of sc.ev[i%sc.n])note(ac,out,sc,e,t0+i*sc.dt)} // 音のたしかめ用：まとめて鳴らす

let ac=null,master,now=null,wantId=null,on=true,pos={};
const AHEAD=.32;
function stop(f=.25){if(!now)return;const t=ac.currentTime,g=now.g;pos[now.id]=now.i;g.gain.cancelScheduledValues(t);g.gain.setValueAtTime(g.gain.value,t);g.gain.linearRampToValueAtTime(0,t+f);setTimeout(()=>g.disconnect(),f*1000+500);now=null}
function begin(id){const sc=score(id),g=ac.createGain(),b=(SONGS[id].bar||16),fight=id==='battle'||id==='boss';g.gain.value=sc.vol;g.connect(master);
  now={id,sc,g,i:fight?0:Math.floor((pos[id]||0)/b)*b,t:ac.currentTime+.12}} // 場所の曲は とぎれた小節から つづける
function tick(){
  if(!ac||ac.state!=='running')return;
  if(!on||!wantId){stop();return}
  if(!now||now.id!==wantId){stop();begin(wantId)}
  const t=ac.currentTime;if(now.t<t-.05)now.t=t+.05; // 画面が止まっていたら、いまから つづける
  while(now.t<t+AHEAD){for(const e of now.sc.ev[now.i])note(ac,now.g,now.sc,e,now.t);now.t+=now.sc.dt;now.i=(now.i+1)%now.sc.n}}
export const music={
  use(c){if(ac)return;ac=c;master=ac.createGain();const cp=ac.createDynamicsCompressor();cp.threshold.value=-14;cp.ratio.value=3;master.gain.value=.8;master.connect(cp).connect(ac.destination);setInterval(tick,70)},
  want(id){wantId=SONGS[id]?id:id?'add':null},          // まだ曲のない場所は もりの曲
  set(v){on=v},
  jingle(id){if(!ac||!on||ac.state!=='running')return false;const sc=score(id),g=ac.createGain(),t=ac.currentTime+.05,L=sc.n*sc.dt;g.connect(ac.destination);g.gain.value=1.05;sc.ev.forEach((es,i)=>es.forEach(e=>note(ac,g,sc,e,t+i*sc.dt)));
    const m=master.gain;m.cancelScheduledValues(t);m.setValueAtTime(m.value,t);m.linearRampToValueAtTime(.05,t+.1);m.setValueAtTime(.05,t+L-.1);m.linearRampToValueAtTime(.8,t+L+.7);setTimeout(()=>g.disconnect(),L*1000+900);return true},
  get state(){return{id:now&&now.id,i:now&&now.i,want:wantId,on,ac:ac&&ac.state}}};
