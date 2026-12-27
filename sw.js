const root = new URL(self.registration.scope)
const prefix = 'arabus:' + root.pathname + ':'
const version = prefix + '2'
const files = ['index.html','course.js','app.js','books.css','desert.svg','wood.svg','icon192.png','icon512.png','manifest.webmanifest','offline.html']
const urlFor = file => new URL(file, root).href
self.addEventListener('install', event => event.waitUntil((async () => {
  const cache = await caches.open(version)
  await cache.addAll(files.map(file => new Request(urlFor(file),{cache:'reload'})))
  await self.skipWaiting()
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
