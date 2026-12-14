const C='kalori-v5',F=['./','index.html','config.js','manifest.webmanifest','icon-180.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(F)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))).then(()=>clients.claim())));
self.addEventListener('fetch',e=>{
 const u=new URL(e.request.url);if(e.request.method!=='GET')return;
 if(u.host==='cdn.jsdelivr.net'){ // sürümü sabit kütüphaneler: önce önbellek (çevrimdışı açılış için)
  e.respondWith(caches.match(e.request).then(c=>c||fetch(e.request).then(r=>{const cl=r.clone();caches.open(C).then(x=>x.put(e.request,cl));return r})));return}
 if(u.origin!==location.origin)return;
 /* ağ öncelikli; 2,5 sn içinde yanıt yoksa son kopya açılır, yenisi arkada kaydedilir */
 const net=fetch(e.request,{cache:'no-store'}).then(r=>{if(r.ok){const c=r.clone();caches.open(C).then(x=>x.put(e.request,c))}return r});
 e.waitUntil(net.catch(()=>{}));
 e.respondWith(new Promise((res,rej)=>{const old=()=>caches.match(e.request);
  const t=setTimeout(()=>old().then(c=>c&&res(c)),2500);
  net.then(r=>{clearTimeout(t);res(r)},err=>{clearTimeout(t);old().then(c=>c?res(c):rej(err))})}))});
self.addEventListener('push',e=>{let d={};try{d=e.data.json()}catch{}
 e.waitUntil(self.registration.showNotification(d.title||'Kalori',{body:d.body||'',icon:'icon-180.png',data:{url:d.url||'./'}}))});
self.addEventListener('notificationclick',e=>{e.notification.close();
 e.waitUntil(clients.matchAll({type:'window',includeUncontrolled:true}).then(l=>{for(const c of l)if('focus' in c)return c.focus();return clients.openWindow(e.notification.data?.url||'./')}))});
