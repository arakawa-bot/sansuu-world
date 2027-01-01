// ネットなしでも遊べるように、ゲーム全体を端末に保存する。
// VER と FILES は offline.py が書く（手で直さない）。app/ を変えたら python3 offline.py を動かす
const VER='9e6d3511';
const FILES={
 "action.js": "A6BcFqYcfAChGr/EzqBxTsnVWIdrTi9lmebEaTat9xY=",
 "actors.js": "0Vv/Hzpdhqo2u6df0fBbOQBQ7hY+zJktayurCyvbs+o=",
 "game.js": "WubZLsRHZHgt7Au9atS6KbRSZ67i7yZ2DEAgXko06Iw=",
 "goods.js": "zovk3YVB0WEVxj+K6BQEU2p1rzccn7NOBHi6UQ3c6L8=",
 "icon-180.png": "aE3lDQkDCF9ObztNdbaOQdzpFzjghn1+1n0xqgeYP5w=",
 "icon-192.png": "Ew6Z9+Fr/jUwEO2+1eH6fnhQ1yUg98pUN3lIwpacksU=",
 "icon-512.png": "9vJDxCYySu1AXYa4iN+rm9cu3A0aLeZcUEHChArLyrA=",
 "./": "xxNC1Xiud3iJqT+ELlv9GAv1fYhsCy79hNzjwe+wzg8=",
 "manifest.json": "K+0Of+e3dXyOrJjg6HRQr837F/U5VvgmSpiEOtCial4=",
 "math.js": "9qH8J4270J+3JAwx2GAPpics1AIJ5+VcREbjWRwoLh0=",
 "music.js": "TpeJUA8JPN3QbdTlpwAfWdOWgnZYFhj2f2GKhmYylyg=",
 "nakama.js": "+naFhpJcENd9eocdjNzVfG/RGGlKKmI9uta9nU8jH+o=",
 "place-add.js": "gby4tIcEmaGYF7mKx3XoIiNikk7awF+a9CEhVapFoZ4=",
 "place-div.js": "4wr6mAELRxaaka2KWsbbGWpcRuVhSIEoMa3Mb48Qcl8=",
 "place-fra.js": "/uk5A6C55QOtfcZhLFTHy25ut+0BRlPyl++UmcJvEMg=",
 "place-mix.js": "If9TxVjMJ9xp7zbOLFH8Aju7NCO61cRZx7QxVyjXpes=",
 "place-mul.js": "rddJnFUfuBbPwu/uooScpWZMnlM4p19baC86whLy4g4=",
 "place-sub.js": "8Ijh5v67NIs10uZrmAebXAVuDXt04oOwNos67c4D4js=",
 "places.js": "p4b1/6N/oxqCeJ/O0H2p6461FRJsTPLb802b5enfPFo=",
 "quiz.js": "F2EI8AzC/qITIzWEu4sFoyaEtEXKIRfOZIgTD/EqpfM=",
 "te.js": "DdptIJK4E5C0IM6kLv6U1yivuNa3QvqAE+i3SBr/UxQ=",
 "world.js": "jqJYTQ6Hci2sOa8dhxsiNwK0nzDaQ/BJP9NWTuSRPXU=",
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
