// Intentionally never store API responses, credentials, location data or map tiles.
self.addEventListener('install',event=>event.waitUntil(self.skipWaiting()))
self.addEventListener('activate',event=>event.waitUntil(self.clients.claim()))
self.addEventListener('fetch',event=>{
  if(event.request.mode==='navigate' && new URL(event.request.url).origin===location.origin){
    event.respondWith(fetch(event.request).catch(()=>new Response(
      '<meta name="viewport" content="width=device-width"><title>BusBuddy offline</title><h2>BusBuddy is offline</h2><p>Tracking is unavailable. Reconnect and reopen the app to check your trip.</p><a href="/">Retry</a>',
      {headers:{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store'}})))
  }
})
