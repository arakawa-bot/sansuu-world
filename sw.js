// ネットなしでも遊べるように、ゲーム全体を端末に保存する。
// VER と FILES は offline.py が書く（手で直さない）。app/ を変えたら python3 offline.py を動かす
const VER='316bed29';
const FILES={
 "actors.js": "rOSe2XqaIwPr2YIp5R7fDIr7BlVaHqCv+obg/Neg+lQ=",
 "game.js": "Hy5COAxcCPaG91ILcxyLeIUcGj4wFZpEztXFFWYRBhI=",
 "goods.js": "zovk3YVB0WEVxj+K6BQEU2p1rzccn7NOBHi6UQ3c6L8=",
 "icon-180.png": "aE3lDQkDCF9ObztNdbaOQdzpFzjghn1+1n0xqgeYP5w=",
 "icon-192.png": "Ew6Z9+Fr/jUwEO2+1eH6fnhQ1yUg98pUN3lIwpacksU=",
 "icon-512.png": "9vJDxCYySu1AXYa4iN+rm9cu3A0aLeZcUEHChArLyrA=",
 "./": "OlasghIF01529t8VGNaRlE6Y8kEJAujMEF+GlwGbnsE=",
 "manifest.json": "K+0Of+e3dXyOrJjg6HRQr837F/U5VvgmSpiEOtCial4=",
 "math.js": "9qH8J4270J+3JAwx2GAPpics1AIJ5+VcREbjWRwoLh0=",
 "place-add.js": "sbLoVk1AtuoDNvFxiDzwBPO3N7yOueJ0Vyew9pyQ7WQ=",
 "place-sub.js": "8Ijh5v67NIs10uZrmAebXAVuDXt04oOwNos67c4D4js=",
 "places.js": "QxG3EuQ4SKjC3cGYAstm34OJBX2nRvwkdF9erH6S1p8=",
 "quiz.js": "F2EI8AzC/qITIzWEu4sFoyaEtEXKIRfOZIgTD/EqpfM=",
 "world.js": "0V45BxX2C3/Voc+u61CJfp8W1P8aGu5/oDdhWEKOSF8=",
 "lib/three.core.js": "0bOZCIQjhncbp06jJK8eDpd4+cNmepX7LkvvBwOFGac=",
 "lib/three.module.js": "OShdOdNcwiANb3AqTs3XIonukF/cR+/ugjs7JUIh4l0="
};
const PRE='sansuu-world:', NAME=PRE+VER; // 同じサイトに別のゲームがあっても 混ざらない名前にする

// 全部そろったときだけ 新しい版になる。中身が違う・途中で切れたときは 前の版のまま
self.addEventListener('install',e=>e.waitUntil(caches.open(NAME).then(c=>
  c.addAll(Object.entries(FILES).map(([f,h])=>new Request(f,{cache:'reload',integrity:'sha256-'+h}))))));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(ks=>
  Promise.all(ks.filter(k=>k.startsWith(PRE)&&k!==NAME).map(k=>caches.delete(k))))));
// 入れ替えの合図は ページから来る（遊んでいる途中では 来ない）
self.addEventListener('message',e=>{if(e.data==='swap')self.skipWaiting()});
self.addEventListener('fetch',e=>{const r=e.request;
  if(r.method!=='GET'||!r.url.startsWith(self.registration.scope))return;
  e.respondWith(caches.open(NAME).then(c=>c.match(r.mode==='navigate'?'./':r,{ignoreSearch:true,ignoreVary:true})).then(x=>x||fetch(r)))});
