// きがえの品物：名前・ねだん・形。見た目だけで、たたかいの強さや問題は変わらない
import {THREE,L,mesh as M,rbox,cyl,sph,cone,canvasTex} from './world.js';
import {INK,CR,MU,MUD,VE,BL,TE,GR,PU} from './math.js';
const G=(...a)=>{const g=new THREE.Group();if(a.length)g.add(...a);return g}, at=(o,x,y,z,rx=0,ry=0,rz=0)=>{o.position.set(x,y,z);o.rotation.set(rx,ry,rz);return o};
export const SLOTS=[['hand','ぶき'],['hat','ぼうし'],['top','ふく'],['back','せなか']];
// p=ねだん（コイン）。0は はじめから使える
export const GOODS=[
 {id:'pencil',s:'hand',n:'えんぴつソード',p:0},{id:'crayon',s:'hand',n:'クレヨンのぼう',p:0},{id:'compass',s:'hand',n:'コンパスのやり',p:80},{id:'ruler',s:'hand',n:'じょうぎのけん',p:150},{id:'hammer',s:'hand',n:'つみきハンマー',p:250},{id:'wand',s:'hand',n:'ほしのつえ',p:400},
 {id:'cone',s:'hat',n:'とんがりぼうし',p:0},{id:'beret',s:'hat',n:'まるぼうし',p:0},{id:'ears',s:'hat',n:'さんかくみみ',p:60},{id:'flower',s:'hat',n:'はなかんむり',p:120},{id:'helm',s:'hat',n:'つのヘルメット',p:220},{id:'crown',s:'hat',n:'きんの かんむり',p:500},
 {id:'plain',s:'top',n:'むじの ふく',p:0},{id:'stripe',s:'top',n:'しましまの ふく',p:0},{id:'dots',s:'top',n:'みずたまの ふく',p:60},{id:'tri',s:'top',n:'さんかくの ふく',p:120},{id:'armor',s:'top',n:'ぎんの よろい',p:280},{id:'night',s:'top',n:'ほしぞらの ふく',p:350},
 {id:'none',s:'back',n:'なにも なし',p:0},{id:'bag',s:'back',n:'ランドセル',p:0},{id:'cape',s:'back',n:'まっかなマント',p:100},{id:'wings',s:'back',n:'かみの はね',p:200},{id:'star',s:'back',n:'ほしぞらマント',p:320},{id:'rocket',s:'back',n:'ロケット',p:450}];
export const good=id=>GOODS.find(g=>g.id===id);
const GOLD=new THREE.MeshPhongMaterial({color:'#f5b82e',specular:'#fff0b8',shininess:60}), SIL=new THREE.MeshPhongMaterial({color:'#aeb9cc',specular:'#ffffff',shininess:50});
const starG=(r,d=.08)=>{const s=new THREE.Shape();for(let i=0;i<10;i++){const a=i*Math.PI/5,q=i%2?r*.48:r;s[i?'lineTo':'moveTo'](Math.sin(a)*q,Math.cos(a)*q)}const g=new THREE.ExtrudeGeometry(s,{depth:d,bevelEnabled:true,bevelSize:.02,bevelThickness:.02,bevelSegments:1});g.translate(0,0,-d/2);return g};
/* 布の もよう */
const star2=(g,x,y,r,c)=>{g.fillStyle=c;g.beginPath();for(let i=0;i<10;i++){const a=i*Math.PI/5,q=i%2?r*.45:r;g.lineTo(x+Math.sin(a)*q,y-Math.cos(a)*q)}g.fill()};
const PAT={
 stripe:c=>g=>{g.fillStyle=c;g.fillRect(0,0,256,128);g.fillStyle=CR;for(let i=0;i<4;i++)g.fillRect(0,14+i*32,256,14)},
 dots:()=>g=>{g.fillStyle='#ef7f9a';g.fillRect(0,0,256,128);g.fillStyle=CR;for(let j=0;j<4;j++)for(let i=0;i<9;i++){g.beginPath();g.arc(i*32+(j%2?16:0),16+j*32,8,0,7);g.fill()}},
 tri:()=>g=>{g.fillStyle=GR;g.fillRect(0,0,256,128);for(let j=0;j<3;j++)for(let i=0;i<8;i++){g.fillStyle=(i+j)%2?MU:CR;g.beginPath();g.moveTo(i*32+16,8+j*42);g.lineTo(i*32+29,34+j*42);g.lineTo(i*32+3,34+j*42);g.fill()}},
 armor:()=>g=>{for(let i=0;i<4;i++){const q=g.createLinearGradient(0,i*32,0,i*32+32);q.addColorStop(0,'#eef3fa');q.addColorStop(.8,'#a9b5ca');q.addColorStop(1,'#6f7c96');g.fillStyle=q;g.fillRect(0,i*32,256,32)}g.fillStyle='#6f7c96';for(let i=0;i<16;i++)for(let j=0;j<4;j++){g.beginPath();g.arc(i*16+8,j*32+10,2,0,7);g.fill()}for(const x of [0,256]){g.fillStyle=BL;g.beginPath();g.moveTo(x-34,16);g.lineTo(x+34,16);g.lineTo(x+30,66);g.lineTo(x,96);g.lineTo(x-30,66);g.fill();star2(g,x,50,22,MU)}},
 night:()=>g=>{const q=g.createLinearGradient(0,0,0,128);q.addColorStop(0,'#1f2a66');q.addColorStop(1,'#6d57a5');g.fillStyle=q;g.fillRect(0,0,256,128);for(let i=0;i<22;i++)star2(g,(i*47+9)%256,(i*29+12)%124,i%4?5:10,i%3?CR:MU)}};
const mt={};const cloth=(id,c)=>{const k=id+(id==='stripe'?c:'');if(id==='plain')return L(c);if(id==='armor')return mt.armor||(mt.armor=new THREE.MeshPhongMaterial({map:canvasTex(256,128,PAT.armor()),specular:'#ffffff',shininess:45}));return mt[k]||(mt[k]=new THREE.MeshLambertMaterial({map:canvasTex(256,128,PAT[id](c)),side:THREE.DoubleSide}))};
export {cloth};
/* 形。ぶきは にぎる所が (0,-.2)、先が上 */
export function make(id,c){const g=G(),a=(...m)=>(g.add(...m),g);
 switch(id){
 case'pencil':return a(M(cyl(.1,.1,.72,6),MU,0,0,0),M(cone(.1,.24,6),'#f7dcb0',0,.48,0),M(cone(.042,.1,6),INK,0,.56,0),M(cyl(.105,.105,.07,6),'#aab4c4',0,-.38,0),M(cyl(.1,.1,.13,10),VE,0,-.47,0),M(rbox(.42,.09,.16,.03),BL,0,-.2,0));
 case'crayon':return a(M(cyl(.13,.13,.8,16),VE,0,.02,0),M(cyl(.135,.135,.42,16),CR,0,.02,0),M(cyl(.137,.137,.05,16),INK,0,.17,0),M(cyl(.137,.137,.05,16),INK,0,-.13,0),M(cyl(.06,.12,.2,16),VE,0,.52,0));
 case'compass':for(const s of [-1,1])a(at(M(rbox(.075,.95,.075,.02),SIL),s*.13,.22,0,0,0,-s*.27),at(M(cone(.045,.2,8),s<0?INK:VE),s*.285,.78,0,0,0,-s*.27));return a(M(sph(.13,16),MU,0,-.26,0),M(cyl(.05,.05,.26,10),INK,0,-.45,0),M(rbox(.3,.05,.06,.02),MUD,0,.38,0));
 case'ruler':a(M(rbox(.24,1.15,.05,.02),'#f7dc8c',0,.4,0),M(rbox(.5,.1,.16,.03),TE,0,-.2,0),M(cyl(.06,.06,.3,10),INK,0,-.38,0),M(sph(.09,12),VE,0,-.55,0));for(let i=0;i<9;i++)a(M(rbox(i%4?.08:.13,.022,.07,.005),INK,i%4?.075:.05,-.05+i*.115,0,false));return g;
 case'hammer':return a(M(cyl(.06,.07,1,12),'#a5744f',0,0,0),M(rbox(.4,.4,.4,.05),BL,0,.6,0),M(cyl(.2,.2,.14,20).rotateZ(Math.PI/2),MU,.27,.6,0),M(cone(.2,.3,20).rotateZ(Math.PI/2),VE,-.35,.6,0));
 case'wand':return a(M(cyl(.045,.06,.95,12),PU,0,-.05,0),M(sph(.08,12),MU,0,-.55,0),M(starG(.3,.1),GOLD,0,.66,0),M(new THREE.TorusGeometry(.1,.03,8,20).rotateX(Math.PI/2),CR,0,.38,0));
 case'cone':a(M(cyl(.47,.5,.09,28),INK,0,0,0),M(cone(.44,.74,28),c.hat,0,.4,0),M(sph(.11,14),MU,0,.8,0));return at(g,0,.2,-.05,-.12,0,-.1);
 case'beret':{const m=M(sph(.5,28),c.hat,0,.12,0);m.scale.y=.42;a(m,M(cyl(.43,.45,.1,28),INK,0,0,0),M(cyl(.03,.03,.14,8),INK,0,.36,0));return at(g,.03,.2,-.05,-.14,0,-.2)}
 case'ears':for(const s of [-1,1])a(at(M(cone(.17,.36,4),MUD),s*.26,.4,-.02,0,0,-s*.35),at(M(cone(.1,.24,4),'#f7dcb0',0,0,0,false),s*.255,.385,.07,0,0,-s*.35));return a(at(M(new THREE.TorusGeometry(.45,.035,8,28,Math.PI),MUD),0,.02,-.02));
 case'flower':for(let i=0;i<9;i++){const t=i*Math.PI*2/9;a(M(new THREE.IcosahedronGeometry(.11,1),['#f3a6b4',CR,MU,'#b9a8d7'][i%4],Math.sin(t)*.43,.02,Math.cos(t)*.43),M(sph(.045,8),i%4===2?VE:MU,Math.sin(t)*.53,.04,Math.cos(t)*.53))}a(M(new THREE.TorusGeometry(.42,.045,8,30).rotateX(Math.PI/2),GR,0,0,0));return at(g,0,.2,-.04,-.14);
 case'helm':{a(M(new THREE.SphereGeometry(.48,28,14,0,Math.PI*2,0,Math.PI*.5),SIL,0,0,0),M(cyl(.5,.5,.1,28),BL,0,.02,0),M(rbox(.1,.5,.1,.03),MU,0,.3,.34));g.children[2].rotation.x=-.75;for(const s of [-1,1])a(at(M(cone(.11,.42,14),CR),s*.52,.3,0,0,0,-s*.5));return at(g,0,.1,-.05,-.12)}
 case'crown':a(M(new THREE.CylinderGeometry(.4,.36,.2,30,1,true),GOLD.d||(GOLD.d=Object.assign(GOLD.clone(),{side:THREE.DoubleSide})),0,.06,0));for(let i=0;i<6;i++){const t=i*Math.PI/3;a(M(cone(.11,.28,8),GOLD,Math.sin(t)*.37,.28,Math.cos(t)*.37),M(sph(.055,10),[VE,TE][i%2],Math.sin(t)*.37,.45,Math.cos(t)*.37),M(sph(.045,8),[BL,CR][i%2],Math.sin(t)*.4,.06,Math.cos(t)*.4))}return at(g,0,.31,-.05,-.12,0,-.06);
 case'bag':a(M(rbox(.5,.52,.24,.07),VE,0,0,0),M(rbox(.52,.34,.06,.03),'#c9432a',0,.1,-.13),M(rbox(.1,.1,.04,.02),MU,0,-.09,-.15));for(const s of [-1,1])a(M(new THREE.TorusGeometry(.24,.035,8,24).rotateY(Math.PI/2),'#a93317',s*.18,.1,.42));return at(g,0,.76,-.42);
 case'cape':case'star':{const q=new THREE.CylinderGeometry(.27,.62,.86,20,6,true,Math.PI*.55,Math.PI*.9),m=M(q,id==='cape'?L(VE,{side:THREE.DoubleSide}):cloth('night'),0,.62,-.02);a(m,M(new THREE.TorusGeometry(.25,.05,8,24).rotateX(Math.PI/2),id==='cape'?MU:CR,0,1.03,0));return g}
 case'wings':for(const s of [-1,1]){const h=G();for(let i=0;i<4;i++)h.add(at(M(cone(.13,.72-i*.11,3),i%2?'#cfe6f0':CR),s*(.36-i*.02),.16-i*.15,0,0,0,-s*(1+i*.24)));for(const m of h.children)m.scale.z=.35;h.rotation.y=s*.35;h.name='w'+s;a(h)}return at(g,0,.86,-.36);
 case'rocket':for(const s of [-1,1])a(M(cyl(.13,.13,.46,18),CR,s*.17,0,0),M(cone(.13,.22,18),VE,s*.17,.34,0),M(cyl(.07,.12,.12,16),INK,s*.17,-.28,0),M(cone(.08,.24,12).rotateX(Math.PI),MU,s*.17,-.44,0,false),M(cyl(.135,.135,.07,18),BL,s*.17,.08,0));return at(a(M(rbox(.3,.16,.1,.03),TE,0,0,.1)),0,.78,-.42);
 }return g}
