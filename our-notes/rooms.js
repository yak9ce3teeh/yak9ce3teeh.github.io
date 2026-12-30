// A single History owner. The six independently runnable documents have
// isolated CSS, translations, players and renderers. Keep only recent rooms.
(()=>{
'use strict';
const selfScript=document.currentScript,band=selfScript.dataset.view,owner=selfScript.dataset.edition==='owner';
if(new URLSearchParams(location.search).has('archive')||!/^https?:$/.test(location.protocol))return;
const home=new URL(selfScript.src),base=new URL('./',home),root=base.pathname;
const digest={
 "mygo": "b12cb1d18632079b3f9c93b824cb9c6d51ca2f8c9a7d8e6ec230dd7d5797c097",
 "ave-mujica": "6f41125755ab377e13e7ed02c07ba430c451aa9b66486e7e119be935cf67c2df",
 "ikka": "a94c502a5bc2a15213116f6f9c6a193d9b3d539c957ae474cf2d074b33347690",
 "yumemita": "4f4d42866072e40b0a81f5beea883b99005f0a23883ac32500b6d95d25c0a171",
 "millsage": "159f66e4b35104e716aa33691015a804afe89e208cb32226c1a859afc23ea276"
};
const valid=k=>k==='map'||Object.hasOwn(digest,k);
if(!valid(band))return;
let shell;
try{if(parent!==window&&parent.NotesShell?.owns(window))shell=parent.NotesShell}catch{}
const rawPush=history.pushState.bind(history),rawReplace=history.replaceState.bind(history);
const emit=(w,kind)=>w.dispatchEvent(new w.CustomEvent('notes:'+kind));
function roomURL(k){
 const dir=k==='millsage'&&owner?'/':'';
 return new URL(k==='map'?'./':k+dir,base)
}
function anchor(e){
 if(e.button||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||e.defaultPrevented)return;
 const a=e.target.closest?.('a.beacon[data-band],a.jr-family');
 if(!a||a.hasAttribute('download')||a.target&&a.target!=='_self')return;
 const url=new URL(a.href),key=a.dataset.band||'map';
 if(!valid(key)||url.origin!==location.origin||url.pathname!==roomURL(key).pathname)return;
 return {url,key}
}
let intent;
document.addEventListener('pointerover',consider,{passive:true});
document.addEventListener('focusin',consider);
function consider(e){
 if(e.pointerType==='touch')return;
 const dest=anchor(e);
 clearTimeout(intent);
 if(dest)intent=setTimeout(()=>shell.warm(dest.key),180);
}
document.addEventListener('pointerout',e=>{if(e.target.closest?.('.beacon,.jr-family')!==e.relatedTarget?.closest?.('.beacon,.jr-family'))clearTimeout(intent)});
document.addEventListener('click',e=>{
 const dest=anchor(e);
 if(!dest||window.__notesSleeping)return;
 e.preventDefault();clearTimeout(intent);
 shell.travel(dest.key,dest.url.href,true)
},true);
document.addEventListener('click',e=>{
 const a=e.target.closest?.('a.jr-archive,a.jr-return');
 if(!a||window===parent||!shell||e.defaultPrevented||e.button||e.metaKey||e.ctrlKey)return;
 if(new URL(a.href).origin===location.origin&&parent.NotesShell===shell){e.preventDefault();parent.location.assign(a.href)}
});
window.addEventListener('notes:sleep',()=>{
 clearTimeout(intent);
 for(const m of document.querySelectorAll('audio,video'))if(!m.paused)m.pause();
});
if(shell){
 window.NotesShell=shell;
 // Child chapter changes belong to the top-level history, never two stacks.
 for(const op of ['pushState','replaceState'])history[op]=(state,title,url)=>{
  rawReplace(state,title,url);
  shell.section(window,location.href,op==='pushState')
 };
 addEventListener('DOMContentLoaded',()=>shell.ready(window),{once:true});
 return
}
const address=k=>new URL(location.href).pathname===roomURL(k).pathname;
const spare=(navigator.deviceMemory||6)>=6&&!matchMedia('(pointer:coarse)').matches?2:1;
const live=new Map(),style=document.createElement('style');
style.textContent='html[data-travelling]::after{content:"";display:block;position:fixed;z-index:2147483647;inset:0 auto auto 0;width:100%;height:3px;pointer-events:none;background:linear-gradient(90deg,#44baf5,#c68de7,#fb9c67,#66e6cd);transform-origin:left;animation:on-wait 4s ease both}@keyframes on-wait{from{transform:scaleX(.05)}to{transform:scaleX(.93)}}@media(prefers-reduced-motion:reduce){html[data-travelling]::after{animation:none}}html[data-parked] body>:not(iframe[data-studio]){display:none!important}iframe[data-studio]{position:fixed!important;inset:0!important;display:block!important;border:0!important;height:100%!important;width:100%!important;max-height:none!important;max-width:none!important;background:var(--wash,#141423);z-index:2147483646!important}iframe[data-studio][hidden]{display:none!important}';
document.head.append(style);
const first={key:band,win:window,ready:true,url:location.href};
live.set(band,first);
let current=first,pending=null,warmed,alarm,headBase;
function entry(w){return [...live.values()].find(x=>x.node?.contentWindow===w)}
function warm(key){
 const c=navigator.connection;
 if(document.hidden||c?.saveData||/^(slow-)?2g$/.test(c?.effectiveType)||live.has(key)||warmed?.key===key)return;
 const url=roomURL(key);
 const link=document.createElement('link');
 link.rel='prefetch';link.href=url.href;link.as='document';document.head.append(link);
 if(key==='map')return;
 const rev=digest[key],path=key+'-scene.bin';
 const item=warmed={key};
 item.promise=(async()=>{
  const file=new URL(path,url);
  const hit=await window.caches?.match(file+'?decoded=1',{cacheName:'our-notes-geometry-v1'}).catch(()=>null);
  if(hit?.headers.get('X-Model')===rev||warmed!==item&&!live.has(key))return;
  const res=await fetch(file+'?v='+rev.slice(0,10),{priority:'low',credentials:'same-origin',signal:AbortSignal.timeout(18000)});
  if(res.ok)return res.arrayBuffer()
 })().catch(()=>undefined)
}
function pause(view){
 if(view.win.__notesSleeping)return;
 view.win.__notesSleeping=true;emit(view.win,'sleep');
 if(view.node)view.node.hidden=true;
 else{
  headBase=document.createElement('base');headBase.href=view.url;document.head.prepend(headBase);
  document.documentElement.dataset.parked='';
 }
}
function trim(){
 const old=[...live.values()].filter(v=>v.key!=='map'&&v!==first&&v!==current&&v!==pending?.view);
 while(old.length>Math.max(0,spare-(first!==current&&first.key!=='map'?1:0))){
  const v=old.shift();v.node.remove();live.delete(v.key)
 }
}
function reflect(view,url,push){
 const href=new URL(url);
 if(href.origin!==location.origin)return;
 view.url=href.href;
 (push?rawPush:rawReplace)({room:view.key},'',href.href)
}
function display(){
 if(!pending?.view.ready)return;
 const {view,url,push}=pending;pending=null;clearTimeout(alarm);delete document.documentElement.dataset.travelling;
 const previous=current;
 if(previous!==view)pause(previous);
 current=view;
 const target=new URL(url);
 if(push&&view.key!=='map'&&!target.hash&&view.url)target.hash=new URL(view.url).hash;
 const oldHash=view===first?new URL(view.url).hash:view.win.location.hash;
 reflect(view,target,push);
 if(view.node){
  view.node.hidden=false;
  view.win.history.replaceState(null,'',target.href);
  view.title=view.win.document.title;
 }else{
  headBase?.remove();delete document.documentElement.dataset.parked;
 }
 document.title=view.title||document.title;
 if(target.hash!==oldHash&&view.key!=='map')view.win.Route?.to(target.hash||'cover',false);
 if(view.key==='map'){
  const recent=target.searchParams.get('from');
  const d=view.win.document;
  for(const a of d.querySelectorAll('.beacon,.pin'))a.classList.toggle('recent',valid(recent)&&new URL(a.href).pathname===roomURL(recent).pathname);
 }
 view.win.__notesSleeping=false;emit(view.win,'wake');view.win.focus();
 live.delete(view.key);live.set(view.key,view);trim();
}
function travel(key,url,push){
 if(!valid(key))return;
 const u=new URL(url);
 if(u.origin!==location.origin||u.pathname!==roomURL(key).pathname){location.assign(url);return}
 if(pending&&pending.view!==current&&!pending.view.ready){
  pending.view.node.remove();live.delete(pending.view.key)
 }
 clearTimeout(alarm);
 let view=live.get(key);
 if(!view){
  const node=document.createElement('iframe');node.dataset.studio=key;
  node.title=key==='map'?'Our Notes · Tokyo':document.querySelector('.beacon[data-band="'+key+'"] img')?.alt||key;
  node.allow='fullscreen';node.hidden=true;
  document.documentElement.dataset.travelling=key;
  node.src=u.href;
  node.addEventListener('load',()=>{
   if(!view.ready&&pending?.view===view)location.assign(url);
  },{once:true});
  view={key,node,ready:false,url:u.href};
  live.set(key,view);
  document.body.append(node);
  view.win=node.contentWindow;
  alarm=setTimeout(()=>{if(pending?.view===view)location.assign(url)},15000);
 }
 pending={view,url,push};display()
}
shell=window.NotesShell={travel,warm,owns:w=>!!entry(w),
 take:key=>{if(warmed?.key===key){const p=warmed.promise;warmed=null;return p}},
 ready(w){const v=entry(w);if(v){v.win=w;v.url=w.location.href;v.ready=true;display()}},
 section(w,url,push){const v=entry(w);if(v===current&&v.url!==url)reflect(v,url,push)}
};
for(const op of ['pushState','replaceState'])history[op]=(state,title,url)=>{
 if(current===first){(op==='pushState'?rawPush:rawReplace)(state,title,url);first.url=location.href}
};
addEventListener('popstate',e=>{
 const key=['map',...Object.keys(digest)].find(address);
 if(!key){if(current!==first)location.reload();return}
 if(current===first&&key===band&&!pending){first.url=location.href;return}
 e.stopImmediatePropagation();travel(key,location.href,false)
},true);
addEventListener('hashchange',e=>{if(current!==first)e.stopImmediatePropagation();else first.url=location.href},true);
addEventListener('DOMContentLoaded',()=>{first.title=document.title;first.url=location.href},{once:true});
if(!owner&&!navigator.connection?.saveData&&'serviceWorker' in navigator&&window===top&&isSecureContext){
 addEventListener('load',()=>navigator.serviceWorker.register(new URL('sw.js',base),{scope:root,updateViaCache:'none'}).catch(()=>{}),{once:true});
}
})();
