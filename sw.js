// İnternet varsa yeni saatler, yoksa ya da yavaşsa telefondaki kopya.
const C="minibus-52",F=["./","veri.bin","manifest.json","simge-192.png","simge-512.png","simge-180.png"];
self.addEventListener("install",e=>e.waitUntil(caches.open(C).then(c=>c.addAll(F.map(f=>new Request(f,{cache:"reload"})))).then(()=>self.skipWaiting())));
self.addEventListener("activate",e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith("minibus-")&&x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener("fetch",e=>{
  if(e.request.method!=="GET"||new URL(e.request.url).origin!==location.origin||e.request.url.endsWith(".apk"))return;
  const key=e.request.mode==="navigate"?"./":e.request;
  const net=fetch(e.request,{cache:"no-cache"}).then(async r=>{if(r.ok)await(await caches.open(C)).put(key,r.clone());return r});
  e.waitUntil(net.catch(()=>{}));
  e.respondWith((async()=>{
    const old=await caches.match(key);
    if(!old)return net;
    return Promise.race([net.then(r=>r.ok?r:old,()=>old),new Promise(o=>setTimeout(o,2500,old))]);
  })());
});
// Kalkış bildirimi: sunucu yollar, uygulama kapalıyken de gelir.
self.addEventListener("push",e=>{let d={};try{d=e.data.json()}catch{}
  e.waitUntil(self.clients.matchAll({type:"window",includeUncontrolled:true}).then(l=>l.forEach(c=>c.postMessage("bugun"))));
  e.waitUntil(self.registration.showNotification(d.baslik||"2 - 4 No Hat Seferleri",{body:d.metin||"",icon:"simge-192.png",lang:"tr",tag:d.etiket||"kalkis",renotify:true,vibrate:[400,200,400]}))});
self.addEventListener("notificationclick",e=>{e.notification.close();
  e.waitUntil(self.clients.matchAll({type:"window",includeUncontrolled:true}).then(l=>l.length?l[0].focus():self.clients.openWindow("./")))});
