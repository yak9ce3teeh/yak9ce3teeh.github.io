// Public origin only. Only static artwork, fonts, scripts and the six known
// entry documents are eligible. Never cache account data, ranges or APIs.
const prefix='on-fan-shell-',version=prefix+'93964814be-7d35cddb3a',base=new URL(self.registration.scope);
const shell=['./','notes-192.png','notes-512.png','manifest.json','marks.css','tokyo-day.webp','tokyo.js','rooms.js?v=7d35cddb3a','journal.js?v=995770ef40'];
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const cache=await caches.open(version);
 await Promise.allSettled(shell.map(p=>cache.add(new URL(p,base))));
})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 for(const key of await caches.keys())if(key.startsWith(prefix)&&key!==version)await caches.delete(key);
 await self.clients.claim();
})()));
self.addEventListener('fetch',e=>{
 const req=e.request,u=new URL(req.url);
 if(req.method!=='GET'||u.origin!==base.origin||!u.pathname.startsWith(base.pathname)||req.headers.has('Range')||req.headers.has('Authorization'))return;
 const path=u.pathname.slice(base.pathname.length);
 const page=/^(?:(?:mygo|ave-mujica|ikka|yumemita|millsage|index)(?:\.html)?)?$/.test(path);
 if(page?u.search&&!/^\?from=(mygo|ave-mujica|ikka|yumemita|millsage)$/.test(u.search):
  !/^(?:assets\/)?[a-z\d_.-]+\.(?:woff2|webp|jpg|png|svg|css|js|json)$/i.test(path)||u.search&&!/^\?v=[a-z\d_.-]{1,64}$/i.test(u.search))return;
 const key=page?new URL(path||'./',base).href:req;
 e.respondWith((async()=>{
  const cache=await caches.open(version).catch(()=>null);
  const saved=await cache?.match(key);
  if(saved&&!page&&/^\?v=/.test(u.search))return saved;
  try{
   const result=await fetch(req);
   if(result.status===200&&result.type==='basic'&&!result.redirected&&!/no-store|private/i.test(result.headers.get('Cache-Control')||'')){
    const copy=result.clone();
    await cache?.put(key,copy).catch(()=>{});
   }
   return result
  }catch{
   if(saved)return saved;
   if(page)return new Response('<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Our Notes</title><body style="padding:10%;color:#183654;background:#def3ef;font:18px system-ui"><h1>Our Notes</h1><p>本页尚未缓存，请联网后重试。</p><p>このページはオンラインで開いてください。</p><a href="./" target="_top">Tokyo · 返回地图</a>',{headers:{'Content-Type':'text/html;charset=utf-8'}});
   return Response.error()
  }
 })())
});
