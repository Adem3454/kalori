const C='kalori-v21',F=['./','index.html','config.js','manifest.webmanifest','icon-180.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(F)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))).then(()=>clients.claim())));
self.addEventListener('fetch',e=>{
 const u=new URL(e.request.url);if(e.request.method!=='GET')return;
 if(u.host==='cdn.jsdelivr.net'){ // sürümü sabit kütüphaneler: önce önbellek (çevrimdışı açılış için)
  e.respondWith(caches.match(e.request).then(c=>c||fetch(e.request).then(r=>{const cl=r.clone();caches.open(C).then(x=>x.put(e.request,cl));return r})));return}
 if(u.origin!==location.origin)return;
 /* ağ öncelikli; 2,5 sn içinde yanıt gelmezse ya da hata verirse telefondaki kopya açılır */
 e.respondWith((async()=>{
  const old=await caches.match(e.request);
  const net=fetch(e.request,{cache:'no-store'}).then(r=>{if(r.ok){const c=r.clone();caches.open(C).then(x=>x.put(e.request,c))}return r});
  if(!old)return net;
  e.waitUntil(net.catch(()=>{}));
  return Promise.race([net.then(r=>r.ok?r:old,()=>old),new Promise(res=>setTimeout(()=>res(old),2500))])})())});
self.addEventListener('push',e=>{let d={};try{d=e.data.json()}catch{}
 e.waitUntil(self.registration.showNotification(d.title||'Kalori',{body:d.body||'',icon:'icon-180.png',data:{url:d.url||'./'}}))});
self.addEventListener('notificationclick',e=>{e.notification.close();
 e.waitUntil(clients.matchAll({type:'window',includeUncontrolled:true}).then(l=>{for(const c of l)if('focus' in c)return c.focus();return clients.openWindow(e.notification.data?.url||'./')}))});
