// নেট থাকলে নতুন ফাইল, না থাকলে আগে দেখা কপি
const C='bhumi-v1';
const CORE=['./','index.html','jela-map.js','sahayak.js','bari-nirman-onumodon.html','jomi-bikri-kor.html','diara-jorip.html','mouza-layer.js','mouza-index.json','mouza-gonergaon-88.json','map-names.json','jomi-map.html','namjari-online.html','khajna-payment.html','porcha-tola.html','land-unit-converter.html'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>Promise.allSettled(CORE.map(u=>c.add(u)))));self.skipWaiting()});
self.addEventListener('activate',e=>e.waitUntil(clients.claim()));
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET'||new URL(r.url).origin!==location.origin)return;
  e.respondWith(fetch(r).then(res=>{if(res.ok){const copy=res.clone();e.waitUntil(caches.open(C).then(c=>c.put(r,copy)))}return res})
  .catch(()=>caches.match(r,{ignoreSearch:true}).then(m=>m||Response.error())))});
