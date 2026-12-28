const root = new URL(self.registration.scope)
const prefix = 'arabus:' + root.pathname + ':'
const version = prefix + '11'
const files = ['index.html','course.js','lessons.js','cover.webp','app.js','books.css','desert.svg','wood.svg','maple.webp','paper.svg','icon192.png','icon512.png','manifest.webmanifest','offline.html','fonts/SansArabic.woff','fonts/NaskhArabic.woff','fonts/KufiArabic.woff','fonts/Sans.woff','fonts/SansMono.woff','fonts/Serif.woff']
const urlFor = file => new URL(file, root).href
self.addEventListener('install', event => event.waitUntil((async () => {
  const cache = await caches.open(version)
  await cache.addAll(files.map(file => new Request(urlFor(file),{cache:'reload'})))
  // The preceding release has no update controls.
  if((await caches.keys()).includes(prefix+'2'))await self.skipWaiting()
})()))
self.addEventListener('activate', event => event.waitUntil((async () => {
  for (const key of await caches.keys()) {
    if (key.startsWith(prefix) && key !== version) await caches.delete(key)
  }
  await self.clients.claim()
})()))
self.addEventListener('fetch',event=>{
  const request = event.request
  if (request.method !== 'GET' || !request.url.startsWith(root.href)) return
  const path = new URL(request.url).pathname.slice(root.pathname.length) || 'index.html'
  if (!files.includes(path)) return
  event.respondWith((async()=>{
    const cache = await caches.open(version)
    return (await cache.match(urlFor(path))) || fetch(request)
  })())
})

self.addEventListener('message',event=>{if(event.data?.type==='ACTIVATE')event.waitUntil(self.skipWaiting())})
