// 問題・正解・ヒントの図。2D版（sansuu-bouken v0.3.1）から そのまま写したもの。数字は変えない
export const rnd=n=>Math.floor(Math.random()*n), pick=a=>a[rnd(a.length)];
const STOPS=[
  {n:'2・5の だん',d:[2,5],x:232,y:596},
  {n:'3・4の だん',d:[3,4],x:640,y:512},
  {n:'6・7の だん',d:[6,7],x:430,y:408},
  {n:'8・9の だん',d:[8,9],x:690,y:308},
  {n:'てっぺん',d:[2,3,4,5,6,7,8,9],x:590,y:196,boss:true},
  {n:'2けた×1けた',x:1010,y:330,g:3,sp:{'24x6':'ニシロク','35x4':'サンゴシ'}},
  {n:'2けた×2けた',x:1010,y:200,g:3,sp:{'23x14':'ニサイシ','36x25':'サブロニゴ'}},
  {n:'しょうすう',x:1010,y:70,g:5,sp:{'1.2x4':'イチニテン','0.6x0.7':'ムナテン'}}];
const run=(a,b)=>Array.from({length:b-a+1},(_,i)=>a+i), gcd=(a,b)=>b?gcd(b,a%b):a, lcm=(a,b)=>a*b/gcd(a,b);
const mix=(A,B,f)=>A.flatMap(a=>B.map(b=>f(a,b))).filter(Boolean); // 組み合わせから、条件に合う問題を並べる
const fracs=d=>run(1,d-1).filter(n=>gcd(n,d)===1).map(n=>[n,d]);
const step=(a,b,s)=>Array.from({length:Math.floor((b-a)/s)+1},(_,i)=>a+i*s), r4=v=>+v.toFixed(4), uniq=a=>[...new Set(a)];
const DEC=[...step(3,98,5).map(v=>v/10),...step(12,690,37).map(v=>v/100)]; // 小数のたし算・ひき算に使う数
const WAY=[[400,596],[700,504],[420,412],[700,320],[430,228],[690,136]];
/* 段階(st)ごとに、all=出る問題ぜんぶ、sp=出てくるモンスター（その問題がとどめになる） */
const PL={
 add:{n:'たしざんの もり',s:'もり',x:180,y:545,c:['#bfe0b4','#8fc48f','#7ab57d','#5f9f66','#4f8c57'],st:[
  {n:'2けた＋1けた',all:mix(run(11,98),run(2,9),(a,b)=>a%10&&a+b<100&&a+'+'+b),sp:{'28+5':'フハゴタス','47+6':'ヨナムタス'}},
  {n:'2けた＋2けた',all:mix(run(11,88),run(11,88),(a,b)=>a%10&&b%10&&a+b<100&&a+'+'+b),sp:{'36+27':'ミムフナタス','58+34':'ゴハミヨタス'}},
  {n:'3けた＋3けた',all:mix(step(105,780,17),step(113,690,23),(a,b)=>a+b<1000&&a+'+'+b),sp:{'125+250':'ヒャクタス','480+160':'ヨハタス'}},
  {n:'しょうすう',all:mix(DEC,DEC,(a,b)=>a+b<10&&a+'+'+b),sp:{'1.5+2.3':'テンタス','0.8+3.4':'レテンタス'}}]},
 sub:{n:'ひきざんの たに',s:'たに',x:330,y:250,c:['#c3daf1','#9bbbe2','#87abd8','#5b82bd','#4d73ac'],st:[
  {n:'2けた－1けた',all:mix(run(21,99),run(2,9),(a,b)=>a+'-'+b),sp:{'32-5':'ミフゴヒク','61-4':'ムイヨヒク'}},
  {n:'2けた－2けた',all:mix(run(22,99),run(11,97),(a,b)=>a-b>1&&b%10&&a+'-'+b),sp:{'52-27':'ゴフフナヒク','84-36':'ハヨミムヒク'}},
  {n:'3けた－3けた',all:mix(step(205,990,17),step(113,790,23),(a,b)=>a-b>9&&a+'-'+b),sp:{'500-180':'ゴヒャクヒク','420-150':'ヨニヒク'}},
  {n:'しょうすう',all:mix([...run(2,9),...DEC],DEC,(a,b)=>a-b>.05&&a+'-'+b),sp:{'3.6-1.2':'テンヒク','5-2.4':'ゴテンヒク'}}]},
 mul:{n:'くくの やま',s:'やま',x:575,y:480,c:['#7cc4c9','#58aab0','#4b9da4','#f2b134','#e39a1c'],st:STOPS},
 div:{n:'わりざんの いずみ',s:'いずみ',x:745,y:205,c:['#a9dbe0','#7fc4cd','#6bb5bf','#ecd09a','#dfbd7c'],st:[
  {n:'2〜5で わる',all:mix(run(2,5),run(1,9),(d,q)=>d*q+'/'+d),sp:{'12/3':'イフミワル','15/5':'イゴゴワル'}},
  {n:'6〜9で わる',all:mix(run(6,9),run(1,9),(d,q)=>d*q+'/'+d),sp:{'42/7':'ヨフナワル','72/8':'ナフハワル'}},
  {n:'あまり あり',all:mix(run(5,89),run(2,9),(a,d)=>a%d&&a>d&&a<d*10&&a+'/'+d),sp:{'17/5':'イナゴワル','38/6':'ミハムワル'}},
  {n:'こたえが 2けた',all:mix(run(20,99),run(2,9),(a,d)=>a%d===0&&a/d>=10&&a+'/'+d),sp:{'48/4':'ヨハヨワル','75/3':'ナゴミワル'}},
  {n:'2けたで わる',all:mix(run(11,29),run(2,9),(d,q)=>d%10&&d*q+'/'+d),sp:{'96/12':'クロイニワル','84/21':'ハヨフイワル'}},
  {n:'しょうすう',all:mix(run(2,9),run(2,29),(d,q)=>d*q%10&&d*q/10+'/'+d).concat(mix(run(2,9),run(2,9),(d,q)=>d*q%10&&d*q/10+'/'+d/10)),sp:{'3.6/4':'サブロテンワル','5.6/7':'ゴロテンワル'}}]},
 fra:{n:'ぶんすうの しろ',s:'しろ',x:1020,y:448,c:['#ddd2ec','#b9a8d7','#a896cb','#8a76b5','#7a67a6'],st:[
  {n:'いくつぶん',all:mix(run(2,8),run(1,7),(d,n)=>n<d&&`p${n}/${d}`),sp:{'p3/4':'ヨブンミ','p2/3':'ミブンフ'}},
  {n:'おなじ ぶんぼ',all:run(3,9).flatMap(d=>mix(run(1,8),run(1,8),(a,b)=>a+b<d&&`f${a}/${d}+${b}/${d}`).concat(mix(run(2,d-1),run(1,8),(a,b)=>a>b&&`f${a}/${d}-${b}/${d}`))),sp:{'f2/5+1/5':'ゴブンミ','f5/6-4/6':'ムブンイ'}},
  {n:'おなじ おおきさ',all:run(2,5).flatMap(d=>mix(fracs(d),[2,3,4],([n],m)=>d*m<=12&&`e${n}/${d}=${d*m}`)),sp:{'e1/2=8':'ハブンヨ','e2/3=9':'クブンム'}},
  {n:'ちがう ぶんぼ',all:mix([2,3,4,5,6,8].flatMap(fracs),[2,3,4,5,6,8].flatMap(fracs),([a,b],[c,d])=>b!==d&&lcm(b,d)<=12&&[a/b+c/d<.999&&`f${a}/${b}+${c}/${d}`,a/b-c/d>.001&&`f${a}/${b}-${c}/${d}`]).flat().filter(Boolean),sp:{'f1/2+1/3':'ムブンゴ','f3/4-1/2':'ヨブンイ'}},
  {n:'かけざん',all:mix(run(2,7).flatMap(fracs),run(2,7).flatMap(fracs),([a,b],[c,d])=>`f${a}/${b}*${c}/${d}`),sp:{'f1/2*3/4':'ハブンミ','f2/3*1/2':'ミブンイ'}},
  {n:'わりざん',all:mix(run(2,7).flatMap(fracs),run(2,7).flatMap(fracs),([a,b],[c,d])=>a*d!==b*c&&`f${a}/${b}:${c}/${d}`),sp:{'f1/2:3/4':'サカサミブン','f2/5:1/2':'サカサゴブン'}}]},
 mix:{n:'ミックスの とう',s:'とう',x:1035,y:172,c:['#f7d9cb','#ecb7a3','#e2a48d','#b9654c','#a3543d'],st:[
  {n:'2ねんせい',lv:[2,2]},{n:'3・4ねんせい',lv:[3,4]},{n:'5・6ねんせい',lv:[5,6]},{n:'ぜんぶ',lv:[2,6]}]}};
const GRADE={add:[2,2,3,4],sub:[2,2,3,4],div:[3,3,3,4,4,5],fra:[3,3,5,5,6,6]}; // 習う学年のめやす
STOPS.forEach(t=>{if(t.d){t.g=2;t.all=mix(t.d,run(1,9),(a,b)=>a+'x'+b)}});
STOPS[5].all=mix(run(11,99),run(2,9),(a,b)=>a%10&&a+'x'+b);
STOPS[6].all=mix(run(11,99),run(11,49),(a,b)=>a%10&&b%10&&a+'x'+b);
STOPS[7].all=mix(run(2,49),run(2,9),(a,b)=>a%10&&a/10+'x'+b).concat(mix(run(2,35),run(2,9),(a,b)=>a%10&&a/10+'x'+b/10));
WAY.forEach(([x,y],i)=>{for(const p of ['add','sub','div','fra','mix'])if(PL[p].st[i])Object.assign(PL[p].st[i],{x,y},GRADE[p]&&{g:GRADE[p][i]})});
for(const p in PL)PL[p].st.forEach(t=>{if(t.sp)t.all=uniq(t.all.concat(Object.keys(t.sp)))});
// ミックス：学年に合う段階を、計算の種類ごとに集める（種類は同じ割合で出る）。5・6年は小数のたし算・ひき算も入れる
PL.mix.st.forEach(t=>{t.from=['add','sub','mul','div','fra'].map(p=>PL[p].st.filter((x,i)=>(x.g>=t.lv[0]&&x.g<=t.lv[1])||(t.lv[0]===5&&i===3&&(p==='add'||p==='sub')))).filter(l=>l.length);t.all=uniq(t.from.flat().flatMap(x=>x.all))});
const NAMES=Object.assign({},...Object.values(PL).flatMap(p=>p.st.map(t=>t.sp||{})));
const INK='#1d2440',CR='#fff8e8',MU='#f2b134',MUD='#e39a1c',VE='#e2502f',BL='#2a5caa',TE='#2f9c95',GR='#3f7d4e',PU='#6d57a5';
const R=(x,y,w,h,f,r=0)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}"/>`;
const C=(x,y,r,f,e='')=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" ${e}/>`;
const P=(p,f,e='')=>`<polygon points="${p.map(q=>q.map(v=>+v.toFixed(1))).join(' ')}" fill="${f}" ${e}/>`;
const D=(d,f='none',e='')=>`<path d="${d}" fill="${f}" ${e}/>`;
const G=(s,x=0,y=0,k=1,e='')=>`<g transform="translate(${x} ${y}) scale(${k})" ${e}>${s}</g>`;
const T=(x,y,s,z,f=INK,e='')=>`<text x="${x}" y="${y}" font-size="${z}" fill="${f}" ${e}>${s}</text>`;
const half=(x,y,r,f)=>D(`M${x-r},${y}A${r},${r} 0 0 1 ${x+r},${y}Z`,f);
const ngon=(n,r,rot,cx=0,cy=0)=>Array.from({length:n},(_,i)=>[cx+r*Math.cos(rot+2*Math.PI*i/n),cy+r*Math.sin(rot+2*Math.PI*i/n)]);
const coin=r=>C(0,0,r,MU)+C(0,0,r*.72,MUD)+P(ngon(3,r*.5,-Math.PI/2),CR);
const eye=(x,y,r,dx=-.25,dy=.12)=>C(x,y,r,CR)+C(x+r*dx,y+r*dy,r*.52,INK)+C(x+r*dx-r*.16,y+r*dy-r*.2,r*.15,CR);

const wedge=(r,t,u)=>`M0,0L${r*Math.cos(t)},${r*Math.sin(t)}A${r},${r} 0 ${u-t>Math.PI?1:0} 1 ${r*Math.cos(u)},${r*Math.sin(u)}Z`;
const rem=(a,d)=>a%1||d%1?0:a%d; // あまり（小数のときは なし）
const fval=k=>{const v=k.match(/\d+/g).map(Number);if(k[0]==='p')return v;if(k[0]==='e')return[v[0]*v[2]/v[1],v[2]];
  const low=(n,d)=>[n/gcd(n,d),d/gcd(n,d)];
  if(k.includes('*'))return low(v[0]*v[2],v[1]*v[3]);if(k.includes(':'))return low(v[0]*v[3],v[1]*v[2]);
  const L=lcm(v[1],v[3]),x=v[0]*L/v[1],y=v[2]*L/v[3],n=k.includes('+')?x+y:x-y;return v[1]===v[3]?[n,L]:low(n,L)}; // [分子,分母]
const BOSS='boss', nums=k=>k.match(/\d+(\.\d+)?/g).map(Number), kuku=k=>k===BOSS||/^\dx\d$/.test(k);
const kind=k=>k===BOSS||k.includes('x')?'mul':/^[pfe]/.test(k)?'fra':k.includes('+')?'add':k.includes('-')?'sub':'div';
const fr=(n,d)=>`<span class="fr"><i>${n}</i><i>${d}</i></span>`, ftx=(n,d)=>`${d}ぶんの${n}`;
const pieIn=(n,d,r,off='#c4c9dd')=>run(0,d-1).map(i=>D(wedge(r,-Math.PI/2+i*2*Math.PI/d,-Math.PI/2+(i+1)*2*Math.PI/d),i<n?VE:off,`stroke="${INK}" stroke-width="${r*.05}" stroke-linejoin="round"`)).join('');
const pie=(n,d)=>`<svg class="pie" viewBox="-52 -52 104 104" role="img" aria-label="${d}つに わけた ${n}つぶん">${pieIn(n,d,48)}</svg>`;
/* left=問題の式、box=入れる欄（入れる順）、put=欄の並べ方、ok=正解か、say=読める式、ans=こたえの言い方 */
function prob(k){
  const t=kind(k),v=nums(k),[a,b]=v,dec=v.some(x=>x%1),one=(sym,y)=>{const z=r4(y);return{left:`${a}${sym}${b}=`,box:[z],put:f=>f[0],say:`${a}${sym}${b}=${z}`,ans:''+z,dec,len:dec||a>99||t==='mul'&&a>9?5:2}};
  let p;
  if(t==='mul')p=one('×',a*b); else if(t==='add')p=one('+',a+b); else if(t==='sub')p=one('−',a-b);
  else if(t==='div'){const r=rem(a,b),q=(a-r)/b;p=one('÷',q);if(r){p.box=[q,r];p.put=f=>f[0]+'<small>あまり</small>'+f[1];p.ans=`${q} あまり ${r}`;p.say=`${a}÷${b}=${p.ans}`}}
  else{const [n,d]=fval(k);
    if(k[0]==='e')p={left:fr(a,b)+'=',box:[n],put:f=>fr(f[0],d),say:`${ftx(a,b)}と ${ftx(n,d)}は おなじ`,ans:''+n};
    else{const m=k.includes('+')?'+':k.includes('-')?'−':k.includes('*')?'×':'÷';p={left:(k[0]==='p'?pie(a,b):fr(a,b)+m+fr(v[2],v[3]))+'=',box:[d,n],put:f=>fr(f[1],f[0]),say:`こたえは ${ftx(n,d)}`,ans:ftx(n,d),
      ok:i=>+i[0]>0&&i[1]*d===n*i[0]}}} // 2/4 と 1/2 は どちらも正解
  p.ok=p.ok||(i=>p.box.every((z,j)=>+i[j]===z));
  return p;
}
const solved=k=>{const p=prob(k);return p.left+p.put(p.box)}, ask=k=>k[0]==='e'?prob(k).left+fr('□',nums(k)[2]):prob(k).left.replace(/=$/,'');

/* ヒントの図（ふきだしの中 x80〜680・y205〜460） */
const X=(x,y,r)=>D(`M${x-r},${y-r}L${x+r},${y+r}M${x+r},${y-r}L${x-r},${y+r}`,'none',`stroke="${INK}" stroke-width="4" stroke-linecap="round"`);
const tens=(x,y,list)=>{let s='';for(let i=0;i<10;i++)s+=R(x+(i%5)*46,y+Math.floor(i/5)*46,42,42,'#e6dec8',8);return s+list.map(([c,off],i)=>C(x+21+(i%5)*46,y+21+Math.floor(i/5)*46,16,c,off?'opacity=".35"':'')+(off?X(x+21+(i%5)*46,y+21+Math.floor(i/5)*46,11):'')).join('')}; // 10のわく
const rep2=(n,v)=>Array.from({length:n},()=>v);
function rods(ts,os){ // 10のぼう と ばらの1。[色,とったか]
  const w=Math.min(34,300/Math.max(1,ts.length)),tw=ts.length*w,cw=Math.min(5,os.length)*38,x0=380-(tw+(tw&&cw?44:0)+cw)/2,x1=x0+tw+(tw?44:0);
  return ts.map(([c,off],i)=>`<g ${off?'opacity=".35"':''}>${R(x0+i*w+2,225,w-4,210,c,5)}${run(1,9).map(j=>R(x0+i*w+2,225+j*21-1,w-4,2,CR)).join('')}</g>`+(off?X(x0+i*w+w/2,330,11):'')).join('')
   +os.map(([c,off],i)=>{const x=x1+(i%5)*38,y=401-Math.floor(i/5)*42;return R(x+2,y,34,34,c,6).replace('/>',off?' opacity=".35"/>':'/>')+(off?X(x+19,y+17,9):'')}).join('');
}
const cells=(y,d,cols,h=70,x=100,w=560)=>run(0,d-1).map(i=>{const c=cols[i]||['#e6dec8'];return R(x+i*w/d,y,w/d,h,c[0]).replace('/>',` stroke="${INK}" stroke-width="4"${c[1]?' fill-opacity=".35"':''}/>`)+(c[1]?X(x+(i+.5)*w/d,y+h/2,11):'')}).join('');
const ft=(x,y,n,d,z=36)=>T(x,y-6,n,z,INK,'style="font-family:var(--num)"')+R(x-z*.62,y+1,z*1.24,4,INK,2)+T(x,y+z*.98,d,z,INK,'style="font-family:var(--num)"');
const line=(y,t,z=44)=>T(380,y,t,z,INK,'style="font-family:var(--num)"');
function hissan(a,b,sym){ // 位をそろえた ひっ算
  const f=Math.max(...[a,b].map(x=>(String(x).split('.')[1]||'').length)),A=a.toFixed(f),B=b.toFixed(f),z=50,x=c=>470-c*z,row=(t,y)=>[...t].reverse().map((c,i)=>T(x(i),y,c,62,c==='.'?VE:INK,'style="font-family:var(--num)"')).join('');
  return row(A,280)+row(B,356)+T(x(Math.max(A.length,B.length)+.3),354,sym,54)+R(x(Math.max(A.length,B.length)+.8),380,z*(Math.max(A.length,B.length)+1.6),6,INK,3)+R(x(0)-20,400,40,52,'#e6dec8',8);
}
const tenfold=(top,sub,mid)=>line(262,top,52)+D('M380,284V338M362,322L380,342L398,322','none',`stroke="${VE}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"`)+T(410,322,mid,26,VE,'style="text-anchor:start"')+line(400,sub,52);
function clue(k){ // [上の文, 下の文, 図]
  const t=kind(k),v=nums(k),[a,b]=v,B1=[BL],V1=[VE],o=a%10,q=b%10,ta=(a-o)/10,tb=(b-q)/10;
  const dec=v.some(x=>x%1), A=Math.round(a*(a%1?10:1)), B=Math.round((b||0)*(b%1?10:1));
  if((t==='add'||t==='sub')&&(dec||a>99))return[dec?'しょうすうてんを そろえて かくよ':'くらいを そろえて かくよ','みぎの くらいから けいさんしよう',hissan(a,b,t==='add'?'＋':'－')];
  if(t==='mul'){
    if(dec){const z=(a%1?10:1)*(b%1?10:1);return[`${A}×${B}=${A*B} だよ`,`それを ${z}で わると…？`,tenfold(`${a}×${b}=?`,`${A}×${B}=${A*B}`,'せいすうで かける')]}
    const [x,y,l]=b>9?[b-q,q,n=>`${a}×${n}`]:[a-o,o,n=>`${n}×${b}`],m=b>9?a:b,w=Math.max(170,560*y/(x+y)),lab=(cx,n)=>T(cx,322,l(n),32,CR)+T(cx,420,'='+n*m,34);
    return[b>9?`${b}を ${x}と ${y}に わけて かけるよ`:`${a}を ${x}と ${y}に わけて かけるよ`,`${x*m}と ${y*m}を あわせると…？`,R(100,255,560-w,110,BL,10)+R(664-w,255,w-4,110,VE,10)+lab(100+(560-w)/2,x)+lab(662-w/2,y)];
  }
  if(t==='div'&&dec)return b%1?['どちらも 10ばい しよう',`${A}÷${B}は いくつ？`,tenfold(`${a}÷${b}`,`${A}÷${B}`,'どちらも 10ばい')]:[`${A}÷${b}=${A/b} だよ`,`それを 10で わると…？`,tenfold(`${a}÷${b}=?`,`${A}÷${b}=${A/b}`,'せいすうで わる')];
  if(t==='div'&&b>9)return[`${b}の なんばいが ${a}かな`,`${b}×□=${a} の □は いくつ？`,line(258,`${b}×2=${b*2}`)+line(338,`${b}×5=${b*5}`)+line(418,`${b}×10=${b*10}`)];
  if(t==='add'){
    if(a+b<=10)return[`${a}こと ${b}こ`,'あわせると いくつ？',G(tens(-113,-44,[...rep2(a,B1),...rep2(b,V1)]),380,333,1.6)];
    if(a<10){const n=10-a;return[`${a}に ${n}を たすと 10 だよ`,`10と のこりの ${b-n}で いくつ？`,tens(130,280,[...rep2(a,B1),...rep2(n,V1)])+tens(400,280,rep2(b-n,V1))]}
    return[tb?`${ta*10}＋${tb*10}=${(ta+tb)*10}、${o}＋${q}=${o+q}`:`${o}＋${q}=${o+q} だよ`,`${(ta+tb)*10}に ${o+q}を たすと…？`,rods([...rep2(ta,B1),...rep2(tb,V1)],[...rep2(o,B1),...rep2(q,V1)])];
  }
  if(t==='sub'){
    if(a<=10)return[`${a}こから ${b}こ とると`,'のこりは いくつ？',G(tens(-113,-44,[...rep2(a-b,B1),...rep2(b,[BL,1])]),380,333,1.6)];
    if(a<20&&a-b<10&&b<10)return[`10から ${b}を とると ${10-b} だよ`,`${10-b}と のこりの ${a-10}で いくつ？`,tens(130,280,[...rep2(10-b,B1),...rep2(b,[BL,1])])+tens(400,280,rep2(a-10,V1))];
    const br=o<q,u=br?o+10:o,r=u-q,z=ta-br-tb;
    return[`${tb?`${(ta-br)*10}－${tb*10}=${z*10}、`:''}${u}－${q}=${r}${tb?'':' だよ'}`,z?`${z*10}と ${r}で いくつ？`:'10の ぼうは もう ないよ',rods([...rep2(z,B1),...rep2(tb,[BL,1])],[...rep2(r,V1),...rep2(q,[VE,1])])];
  }
  if(t==='div'){
    const c=Math.floor(a/b),r=a%b;
    if(c>=10){const h=Math.floor(ta/b)*10*b,m=a-h,w=m?Math.max(120,560*m/a):0,lab=(x,y,s,f)=>T(x,y,s,34,f);
      return m?[`${a}を ${h}と ${m}に わけるよ`,`${h}÷${b}と ${m}÷${b}を あわせると…？`,R(100,240,560-w,86,BL,10)+R(664-w,240,w-4,86,VE,10)+lab(100+(560-w)/2,296,h,CR)+lab(662-w/2,296,m,CR)+lab(100+(560-w)/2,392,`${h}÷${b}=${h/b}`,INK)+lab(662-w/2,392+44,`${m}÷${b}=?`,INK)]
        :[`${ta}÷${b}=${ta/b} だよ`,`${a}は ${ta}の 10ばい。こたえも…？`,rods(run(0,ta-1).map(i=>Math.floor(i/(ta/b))%2?V1:B1),[])]}
    const n=c+(r?1:0),cw=Math.min(54,520/n),h=Math.min(38,250/b),x0=380-(n-1)*cw/2;let s='';
    for(let i=0;i<a;i++)s+=C(x0+Math.floor(i/b)*cw,332-(b-1)*h/2+(i%b)*h,Math.min(14,h*.4),i>=c*b?VE:BL);
    return r?[`${b}こずつ わけるよ`,'なんれつ できて、いくつ あまる？',s]:[`${b}の だんで かんがえるよ`,`${b}×□=${a} の □は いくつ？`,s];
  }
  if(k[0]==='p')return[`おなじ おおきさに ${b}つに わけたよ`,'いろの ところは いくつぶん？',G(pieIn(a,b,125,'#e6dec8'),380,333)];
  if(k[0]==='e'){const m=v[2]/b;return[`${b}を ${m}ばい すると ${v[2]} だよ`,`${a}も ${m}ばい すると…？`,cells(225,b,rep2(a,B1))+cells(345,v[2],rep2(a*m,V1))]}
  const c=v[2],d=v[3],plus=k.includes('+');
  if(/[*:]/.test(k)){const dv=k.includes(':'),[c2,d2]=dv?[d,c]:[c,d],y=dv?400:330,q3=(x,yy)=>ft(x,yy,a,b,44)+T(x+62,yy+16,'×',40)+ft(x+124,yy,c2,d2,44)+T(x+190,yy+16,'=',40)+ft(x+300,yy,`${a}×${c2}`,`${b}×${d2}`,44).replace(/<rect.*?\/>/,R(x+232,yy+1,136,4,INK,2));
    return[dv?'わるほうを ひっくりかえして かける':'うえどうし、したどうしを かけるよ',`うえは ${a}×${c2}、したは ${b}×${d2}。いくつ？`,(dv?ft(230,262,a,b,44)+T(292,278,'÷',40)+ft(354,262,c,d,44):'')+q3(230,y)]}
  if(b===d)return plus?[`${ftx(1,b)}が ${a}こと ${c}こ`,'あわせて なんこぶん？',cells(290,b,[...rep2(a,B1),...rep2(c,V1)],90)]:[`${ftx(1,b)}が ${a}こ。${c}こ とるよ`,'のこりは なんこぶん？',cells(290,b,[...rep2(a-c,B1),...rep2(c,[BL,1])],90)];
  const L=lcm(b,d),x=a*L/b,y=c*L/d,row=(yy,n,m,z,col)=>ft(110,yy+36,n,m)+T(158,yy+48,'=',34)+ft(206,yy+36,z,L)+cells(yy,L,rep2(z,[col]),70,260,400);
  return[`したの かずを ${L}に そろえるよ`,plus?`${x}と ${y}を あわせると…？`:`${x}から ${y}を とると…？`,row(225,a,b,x,BL)+row(345,c,d,y,VE)];
}

const key=(a,b)=>a+'x'+b, un=k=>k.split('x').map(Number);
function rowsFig(a,b){
  const cw=Math.min(50,430/b),h=Math.min(38,290/a),w=(b-1)*cw+(b>1?26:0),x0=380-w/2,y0=332-(a-1)*h/2;let s='';
  for(let c=0;c<b;c++)for(let r=0;r<a;r++)s+=C(x0+c*cw+(c===b-1&&b>1?26:0),y0+r*h,Math.min(14,h*.38),c===b-1?VE:BL);
  return s;
}
export {PL,NAMES,INK,CR,MU,MUD,VE,BL,TE,GR,PU,prob,clue,rowsFig,kind,nums,fval,uniq,kuku};
