// 主人公とモンスターの形
import {THREE,L,mesh as M,rbox,cyl,sph,cone,canvasTex} from './world.js';
import {make,cloth} from './goods.js';
import {INK,CR,MU,MUD,VE,BL,TE,GR,PU,kind,nums,fval} from './math.js';
const G=(...a)=>{const g=new THREE.Group();if(a.length)g.add(...a);return g}, SK='#f8cfa4';
const WEAR=[{hat:TE,top:BL},{hat:VE,top:PU}];
export function hero(i){
  const c=WEAR[i],o=G(),b=G();o.add(b);
  const leg=s=>{const g=G(M(rbox(.2,.36,.22,.06),INK,0,-.16,0),M(rbox(.23,.14,.34,.06),INK,0,-.31,.05));g.position.set(s*.16,.38,0);return g};
  const arm=s=>{const g=G(M(cyl(.085,.1,.36,12),c.top,0,-.15,0),M(sph(.115,14),SK,0,-.36,0));g.position.set(s*.35,.86,0);g.rotation.z=s*.28;return g};
  const l=leg(-1),r=leg(1),al=arm(-1),ar=arm(1);
  const head=G(M(sph(.42,28),SK));head.position.y=1.32;
  const hair=M(new THREE.SphereGeometry(.445,28,12,0,Math.PI*2,0,Math.PI*.5),INK,0,.02,-.03);hair.rotation.x=-.24;head.add(hair);
  for(const s of [-1,1])head.add(M(sph(.055,12),INK,s*.15,-.03,.395,false));
  const mo=M(new THREE.TorusGeometry(.085,.022,8,14,Math.PI),INK,0,-.13,.395,false);mo.rotation.z=Math.PI;mo.rotation.x=.25;head.add(mo);
  for(const s of [-1,1]){const k=M(sph(.06,10),'#f3a58c',s*.27,-.12,.31,false);k.scale.z=.35;head.add(k)}
  head.traverse(m=>m.receiveShadow=false); // 帽子の影で 顔が暗くならないように
  const torso=M(cyl(.24,.38,.62,24),c.top,0,.72,0);b.add(l,r,al,ar,head,torso,M(cyl(.375,.4,.1,24),MU,0,.46,0));
  const hat=G(),back=G(),pc=G();pc.position.set(0,-.4,.1);pc.rotation.x=1.9;ar.add(pc);head.add(hat);b.add(back);
  Object.assign(o.userData,{b,l,r,al,ar,head,hat,back,pc,c,body:[al.children[0],ar.children[0],torso],ph:0});return o}
/* きがえ：変わった所だけ 作りなおす */
const swap=(g,n,sh)=>{for(const m of [...g.children]){g.remove(m);m.traverse(q=>q.geometry&&q.geometry.dispose())}if(sh===false)n.traverse(q=>q.receiveShadow=false);g.add(n)};
export function dress(o,eq){const u=o.userData,w=u.eq||{};
  if(w.hand!==eq.hand)swap(u.pc,make(eq.hand,u.c));if(w.hat!==eq.hat)swap(u.hat,make(eq.hat,u.c),false);if(w.back!==eq.back)swap(u.back,make(eq.back,u.c));
  if(w.top!==eq.top)for(const m of u.body)m.material=cloth(eq.top,u.c.top);
  u.eq={...eq}}
const tenT=canvasTex(32,320,g=>{g.fillStyle='#fff';g.fillRect(0,0,32,320);g.fillStyle='rgba(20,40,60,.26)';for(let i=1;i<10;i++)g.fillRect(0,i*32-1.5,32,3)}); // 10の柱の めもり
/* 色ごとに分かれた部品を 1つにまとめて、描く回数をへらす。色は頂点に うつす */
const fused={},VM=new THREE.MeshLambertMaterial({vertexColors:true});let VT;
export function fuse(key,build,mats){
  if(!fused[key]){const root=build(),bag={};root.updateMatrixWorld(true);
    root.traverse(m=>{if(!m.isMesh)return;const t=m.material.map?1:0,g=(m.geometry.index?m.geometry.toNonIndexed():m.geometry.clone()).applyMatrix4(m.matrixWorld),b=bag[t]||(bag[t]={p:[],n:[],u:[],c:[],sh:m.castShadow}),c=m.material.color;
      for(const v of g.attributes.position.array)b.p.push(v);for(const v of g.attributes.normal.array)b.n.push(v);for(const v of g.attributes.uv.array)b.u.push(v);for(let i=0;i<g.attributes.position.count;i++)b.c.push(c.r,c.g,c.b)});
    fused[key]=Object.entries(bag).map(([t,b])=>{const g=new THREE.BufferGeometry();for(const [n,a,k] of [['position',b.p,3],['normal',b.n,3],['uv',b.u,2],['color',b.c,3]])g.setAttribute(n,new THREE.Float32BufferAttribute(a,k));return{g,t:+t,sh:b.sh}})}
  return G(...fused[key].map(({g,t,sh})=>M(g,mats?mats[t]:t?VT:VM,0,0,0,sh)))}
/* きん・にじ の モンスターの色。uT（時間）で つやと虹が ながれる */
export const rareT={value:0};
const RARE=[0,1,2].map(t=>t&&[0,1].map(tx=>{const m=new THREE.MeshLambertMaterial({vertexColors:true,map:tx?tenT:null});m.customProgramCacheKey=()=>'rare'+t+tx;
  m.onBeforeCompile=s=>{s.uniforms.uT=rareT;s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vO;').replace('#include <begin_vertex>','#include <begin_vertex>\nvO=position;');
    s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform float uT;varying vec3 vO;vec3 rareC;').replace('#include <color_fragment>','#include <color_fragment>\nfloat ll=dot(diffuseColor.rgb,vec3(.3,.6,.1));'+(t===1
      ?'float bb=1.-smoothstep(0.,.13,abs(fract((vO.x+vO.y*.7)*.3-uT*.3)-.5));rareC=mix(vec3(.62,.25,.01),vec3(1.,.66,.08),smoothstep(0.,.5,ll))+bb*vec3(.5,.45,.35);'
      :'vec3 hh=.5+.5*cos(6.283*(vO.x*.24+vO.y*.34-uT*.22+vec3(0.,.33,.67)));rareC=mix(hh*hh,vec3(1.),.12)*(.62+.7*smoothstep(0.,.6,ll));')+'diffuseColor.rgb=rareC;')
      .replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance+=rareC*.3;')};return m}));
const eye=(r,x,y,z)=>{const g=G(M(sph(r,18),CR,0,0,0,false),M(sph(r*.55,14),INK,-r*.12,-r*.06,r*.62,false),M(sph(r*.17,8),CR,-r*.3,r*.2,r*1.07,false));g.children[0].scale.z=.6;g.position.set(x,y,z);return g};
function face(k,y,z){const g=G();const e=fuse('eye',()=>G(eye(.21*k,-.27*k,0,0),eye(.21*k,.27*k,0,0)));const m=M(new THREE.TorusGeometry(.2*k,.045*k,8,18,Math.PI),INK,0,-.27*k,.04,false);m.rotation.z=Math.PI;g.add(e,m);g.position.set(0,y,z);g.userData.e=e;return g}
const crownG=(x,y)=>{const cr=G(M(cyl(.44,.4,.2,6,1),MU,0,0,0));for(let i=0;i<6;i++){const a=i*Math.PI/3;cr.add(M(cone(.13,.36,8),MU,Math.sin(a)*.36,.24,Math.cos(a)*.36),M(sph(.06,8),VE,Math.sin(a)*.36,.45,Math.cos(a)*.36))}cr.position.set(x,y+.12,0);return cr};
export const slab=(pts,d,r=.05)=>{const s=new THREE.Shape(pts.map(([x,y])=>new THREE.Vector2(x,y))),g=new THREE.ExtrudeGeometry(s,{depth:d-2*r,bevelEnabled:true,bevelSize:r,bevelOffset:-r,bevelThickness:r,bevelSegments:2,curveSegments:6});g.translate(0,0,-(d-2*r)/2);return g};
const DAN={2:VE,3:TE,4:BL,5:'#ef8354',6:PU,7:'#3a8fb7',8:GR,9:'#c2477f'};
/* 計算ごとの形。g に部品を入れて、{top=高さ, cx=かんむりの横, f=[顔の大きさ,横,高さ], legs=[左足,右足]} を返す */
const SHAPE={
 /* たし算：こたえの数だけ、10の柱と ばらのブロック */
 add(g,k,D,W){const [p,q]=nums(k),s=p+q,m=Number.isInteger(s)&&Number.isInteger(p)?(s>99?Math.floor(s/10):s):Math.round(s*10),t=Math.floor(m/10),u=m%10,z=Math.min(.36,W/Math.max(u,1)),w=W/t;
  for(let i=0;i<t;i++)g.add(M(rbox(w-.02,1.3,D,.05),pil[i%2],(i-(t-1)/2)*w,.92,0));for(let i=0;i<u;i++)g.add(M(rbox(z-.03,z-.03,Math.min(z,.36),.04),i%2?MU:MUD,(i-(u-1)/2)*z,1.57+z/2,0));return{top:1.6+z}},
 /* 分数：分母の数の塔で、色つきが分子 */
 fra(g,k,D,W){const [n,d]=fval(k),w=W/d;for(let i=0;i<d;i++){const c=i<n?(i%2?VE:'#c9432a'):'#c4c9dd';g.add(M(rbox(w-.02,1.25,D,.05),c,(i-(d-1)/2)*w,.9,0),M(rbox(w*.6,.32,D*.7,.04),c,(i-(d-1)/2)*w,1.62,0))}return{top:1.8}},
 /* ひき算：2本の高さが 2つの数。赤い所が ちがい。白い線は 10ごと */
 sub(g,k,D){const [a,b]=nums(k),h=2.15,q=Math.max(.3,h*b/a),y=.27,u=a>99?100:a>9?10:1;g.add(M(rbox(.98,q,D,.07),BL,-.42,y+q/2,0),M(rbox(.98,h-q-.02,D,.07),VE,-.42,y+q+(h-q)/2,0),M(rbox(.76,q,D*.92,.07),'#234f94',.5,y+q/2,0));
  for(let v=u;v<a;v+=u){const e=y+h*v/a;if(Math.abs(v-b)>u*.12)g.add(M(rbox(1,.03,D+.02,.01),'#cfe0f2',-.42,e,0));if(v<b-u*.12)g.add(M(rbox(.78,.03,D*.92+.02,.01),'#9fbce0',.5,e,0))}
  return{top:y+h,cx:-.42,f:[.82,-.42,y+h-.62],legs:[-.62,.5]}},
 /* かけ算：九九は かどが b、とげが a。大きい数は 10のまとまりで 色を分けた 四角 */
 mul(g,k,D,W){const [a,b]=nums(k);
  if(a>9||b>9||a%1){const w=1.75,h=1.6,big=a>9,x=big?w*Math.floor(a/10)*10/a:w/2,y=b>9?h*Math.floor(b/10)*10/b:h/2,R=(x0,y0,ww,hh,c)=>g.add(M(rbox(ww-.03,hh-.03,D,.05),c,x0-w/2+ww/2,.27+h-y0-hh/2,0)),two=b>9||!big;
   R(0,0,x,two?y:h,VE);R(x,0,w-x,two?y:h,MUD);if(two){R(0,y,x,h-y,PU);R(x,y,w-x,h-y,TE)}for(const s of [-1,1])g.add(M(cone(.2,.5,4),INK,s*.6,.27+h+.2,0));return{top:2.2,f:[1,0,1.15]}}
  const inr=[0,0,0,.6,.74,.82,.85,.87,.88,.9][b],R=inr/Math.cos(Math.PI/b),rot=-Math.PI/2+Math.PI/b,cy=.27+inr,st=2*Math.PI/b,edge=t=>{let d=((t+Math.PI/2)%st+st)%st;if(d>st/2)d-=st;return inr/Math.cos(d)},c=DAN[a]||TE;
  g.add(M(slab(Array.from({length:b},(_,i)=>[R*Math.cos(rot+i*st),R*Math.sin(rot+i*st)]),D),c,0,cy,0));
  const lo=a<5?30:4;let top=0;for(let i=0;i<a;i++){const t=(lo+(180-2*lo)*i/(a-1))*Math.PI/180,o=edge(t),L=.62,s=M(cone(a<5?.2:.15,L,10),a%2?MU:INK,Math.cos(t)*(o+L/2-.12),cy+Math.sin(t)*(o+L/2-.12),0);s.rotation.z=t-Math.PI/2;g.add(s);top=Math.max(top,cy+Math.sin(t)*(o+L-.12))}
  return{top:Math.min(top,2.55),f:[b===3?.72:b===4?.86:1,0,cy+(b===3?-.06:.02)],legs:[-.36,.36]}},
 /* わり算：d こに 分けた体。上の玉は あまり */
 div(g,k,D){const [a,d]=nums(k),R=.98,cy=.27+R,u=2*Math.PI/d,[c1,c2]=d%1||a%1?[BL,'#234f94']:d>9?[GR,'#356b42']:a/d>=10?[PU,'#584390']:a%d?['#ef8354','#d96a3c']:d>5?[VE,'#c23f25']:[[BL,'#234f94'],[TE,'#24807a'],['#c2477f','#a63a6b'],[MUD,'#c98512']][d-2],n=Math.max(2,Math.round(d));
  const U=2*Math.PI/n;for(let i=0;i<n;i++){const t=Math.PI/2+U*i,m=t+U/2,e=i?.05:.26,q=Math.max(1,Math.ceil(26/n)),p=[[0,0]];for(let j=0;j<=q;j++)p.push([R*Math.cos(t+U*j/q),R*Math.sin(t+U*j/q)]);g.add(M(slab(p,D,n>9?.015:.03),i%2&&!(i===n-1&&n%2)?c2:c1,e*Math.cos(m),cy+e*Math.sin(m),0))}
  const r=a%1||d%1?0:a%d;for(let i=0;i<r;i++)g.add(M(sph(.16,14),MU,(i-(r-1)/2)*.36,cy+R+.2+(i%2?.05:0),0));return{top:cy+R+(r?.4:.12),f:[.95,0,cy-.02],legs:[-.4,.4]}}};
export function monster(k,scale=1,crown,rare=0){
  const o=G(),b=G();o.add(b);const W=1.7,D=.72,key=k+(crown?'c':'');
  b.add(fuse(key,()=>{const g=G(),v=SHAPE[kind(k)](g,k,D,W);if(crown){g.add(crownG(v.cx||0,v.top));v.top+=.7}INFO[key]=v;return g},RARE[rare]));
  const {top,f:[fk,fx,fy]=[1,0,1.12],legs=[-.42,.42]}=INFO[key],f=face(fk,fy,D/2+.03);f.position.x=fx;b.add(f);
  const lg=legs.map(x=>{const q=M(legG,INK,x,.18,.03);b.add(q);return q});
  o.scale.setScalar(scale);Object.assign(o.userData,{b,lg,e:f.userData.e,h:top*scale,r:.95*scale});return o}
const INFO={};
const legG=rbox(.3,.36,.4,.07);
const pil=[TE,'#6cc7bf'].map(c=>{const m=new THREE.MeshLambertMaterial({color:c,map:tenT});return m});
{ // ExtrudeGeometry の UV は座標そのままなので、柱の高さ(-.65〜.65)に めもりを合わせる
  tenT.wrapS=tenT.wrapT=THREE.RepeatWrapping;tenT.repeat.set(1,1/1.3);tenT.offset.set(0,.5);VT=new THREE.MeshLambertMaterial({vertexColors:true,map:tenT})}
