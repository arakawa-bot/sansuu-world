// つぎの問題の選びかた。人ごとの「さいきん出した問題」(log) を見て、同じ問題と 似た問題を さける
import {kind,nums,prob,pick} from './math.js';
export const KEEP=80;            // おぼえておく問題の数
const LOOK=10, TRY=60;           // 似ているかを くらべるのは 直前10問。TRY=くらべる候補の数
const NAMED=60, NAMEDB=15;       // 名前の問題（とどめ）は、この数だけ ほかの問題をはさむまで 出さない。NAMEDB=大きい敵
const info={},inf=k=>info[k]||(info[k]={t:kind(k),v:nums(k),a:prob(k).ans,s:nums(k).slice().sort().join()});
/* どのくらい似ているか（0＝似ていない） */
export function near(a,b){
  const x=inf(a),y=inf(b);if(x.t!==y.t)return 0;let s=0;
  if(x.s===y.s)s+=8;             // 数字の 入れかえ（28+5 と 5+28）
  if(x.a===y.a)s+=3;             // 答えが同じ
  const n=Math.min(x.v.length,y.v.length);let one=0,close=0;
  for(let i=0;i<n;i++){const p=x.v[i],q=y.v[i];if(p===q)s+=i?2:4;if(p%10===q%10)one++;if(Math.abs(p-q)<=Math.max(1,Math.abs(q)*.05))close++}
  if(one===n)s+=2;if(close===n)s+=3; // 一のくらいが 同じ・数が すぐとなり
  return s}
/* pools＝問題の組。組をえらび、その中で いちばん似ていない問題を出す */
export function choose(pools,log,skip){
  const last=log[log.length-1],L=pools.length>1?pools.filter(p=>!p.includes(last)):pools,pool=pick(L.length&&Math.random()<.7?L:pools);
  const gone=new Set(log.slice(-Math.min(KEEP,Math.floor(pool.length*.7))));
  let c=pool.filter(k=>k!==skip&&!gone.has(k));if(!c.length)c=pool.filter(k=>k!==last);
  const rec=log.slice(-LOOK).reverse();let best=c[0],bs=1e9;
  for(let i=0;i<Math.min(TRY,c.length*2);i++){const k=pick(c);let s=Math.random()*1.5;rec.forEach((r,j)=>s+=near(k,r)/(1+j*.3));if(s<bs){bs=s;best=k}}
  return best}
/* とどめに 名前の問題を出してよいか */
export const named=(k,log,boss)=>!log.slice(-(boss?NAMEDB:NAMED)).includes(k);
export const note=(log,k)=>{log.push(k);if(log.length>KEEP)log.splice(0,log.length-KEEP)};
