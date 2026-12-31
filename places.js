// 場所の ならび。まえの場所の旗に着くと、つぎがひらく
import add from './place-add.js';
import sub from './place-sub.js';
import mul from './place-mul.js';
import div from './place-div.js';
import fra from './place-fra.js';
import mix from './place-mix.js';
export const PLACES=[add,sub,mul,div,fra,mix];
// 名前：math.js に ない敵の分（読みは 2D版の 九九と 同じ）
const YOMI={2:'ニサン ニシ ニゴ ニロク ニシチ ニハチ ニク',3:'サザン サンシ サンゴ サブロク サンシチ サンパ サンク',4:'シサン シシ シゴ シロク シシチ シハ シク',5:'ゴサン ゴシ ゴゴ ゴロク ゴシチ ゴハ ゴック',
 6:'ロクサン ロクシ ロクゴ ロクロク ロクシチ ロクハ ロック',7:'シチサン シチシ シチゴ シチロク シチシチ シチハ シチク',8:'ハチサン ハチシ ハチゴ ハチロク ハチシチ ハッパ ハック',9:'クサン クシ クゴ クロク クシチ クハ クク'};
export const MORE={'8/2':'ハフワル','20/4':'フレヨワル','p1/2':'フブンイ','p2/5':'ゴブンフ'};
for(const a in YOMI)YOMI[a].split(' ').forEach((n,i)=>MORE[a+'x'+(i+3)]=n);
