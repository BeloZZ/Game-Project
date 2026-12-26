const scope=self.registration.scope
const prefix='nightwatch:'+scope+':'
const cacheName=prefix+'0.2.1-iron'
const shell=['index.html','manifest.webmanifest','icon-192.png','icon-512.png','register.js','style.css','app.js','engine.js','effects.js','audio.js','tavern.js','fx3d.js','town.webp','lands.webp','monsters.webp','heroes.webp','city.webp'].map(file=>new URL(file,scope).href)
self.addEventListener('install',event=>event.waitUntil(
  caches.open(cacheName).then(cache=>cache.addAll(shell))
))
self.addEventListener('activate',event=>event.waitUntil(
  caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith(prefix)&&k!==cacheName).map(k=>caches.delete(k))))
))
self.addEventListener('fetch',event=>{
  const request=event.request
  if(request.method!=='GET')return
  const url=request.url===scope?shell[0]:request.url
  if(!shell.includes(url))return
  event.respondWith(caches.open(cacheName).then(cache=>cache.match(url)).then(response=>response||fetch(request)))
})
