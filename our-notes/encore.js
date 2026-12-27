/* Our Notes — interactive settings. All locations are original fan interpretations. */
(()=>{
'use strict';
const $=s=>document.querySelector(s);
const code=$('#walk-data');
if(!code)return;
const {id,views,words}=JSON.parse(code.textContent), mill=id==='millsage';
const d=mill?null:JSON.parse($('#data').textContent);
const btn=mill?$('.opening-actions a'):$('#cover .actions .cta');
if(!btn)return;
const tr=(a,b,c)=>/hant|TW|HK/i.test(document.documentElement.lang)?c:/^zh/.test(document.documentElement.lang)?a:b;
const dlg=document.createElement('dialog');
dlg.className='set-room set-'+id;dlg.id='set-room';dlg.setAttribute('aria-labelledby','set-title');
dlg.innerHTML='<div class="set-window"><div class="set-frame"><div class="set-postcard"></div><div class="set-hits"></div><div class="set-zoom" hidden><button data-zoom=".81">+</button><button data-zoom="1.23">−</button><button data-zoom="0">↺</button></div></div><div class="set-head"><b></b><button class="set-close">×</button></div><div class="set-map" role="group"></div><div class="set-lower"><div class="set-script" aria-live="polite"><small></small><h2 id="set-title"></h2><p></p></div><div class="set-skip"><button class="set-prev">←</button><button class="set-next">→</button></div><div class="set-access"><button class="set-sound">♫</button><button class="set-read"></button></div></div></div>';
document.body.append(dlg);
const el=s=>dlg.querySelector('.set-'+s);
const frame=el('frame'),notes=el('map'),script=el('script'),title=$('#set-title'),blurb=script.querySelector('p');
const skip=matchMedia('(prefers-reduced-motion: reduce)');
const spots=[],tabs=[];
let mode=0,engine,load,held=false,slow=false;
const digits=n=>String(n).padStart(2,'0');
const track=()=>mill?'everscape':d.tracks[+$('#ch'+Math.max(0,mode-1)).dataset.cue].title;
const mark=i=>id==='ave-mujica'?['✧','Ⅰ','Ⅱ','Ⅲ','Ⅳ'][i]:id==='yumemita'?('CH '+digits(i)):digits(i);
for(let i=0;i<views.length;i++){
 const b=document.createElement('button');b.innerHTML='<b>'+mark(i)+'</b><span></span>';b.onclick=()=>jump(i);
 notes.append(b);tabs.push(b);
 if(i){
  const dot=document.createElement('button');dot.className='set-spot';dot.textContent=mark(i);dot.hidden=true;
  dot.onclick=b.onclick;el('hits').append(dot);spots.push(dot);
 }
}
function label(b,s){b.title=s;b.setAttribute('aria-label',s)}
function translate(){
 const enter=tr(...words[0][0]);
 // Preserve the original story link as a fallback when scripts are unavailable.
 if(!mill){
  const s=btn.querySelector('span');
  if(s){s.removeAttribute('data-text');s.textContent=enter}
 }else{
  const n=Array.from(btn.childNodes).find(n=>n.nodeType===3);
  if(n&&n.nodeValue.trim()!==enter)n.nodeValue=enter;
 }
 label(btn,enter);btn.setAttribute('aria-haspopup','dialog');btn.setAttribute('aria-controls','set-room');
 label(el('close'),tr('退出场景','閉じる','離開場景'));
 label(el('prev'),tr('上一景','前の場所','上一景'));label(el('next'),tr('下一景','次の場所','下一景'));
 label(notes,tr('选择景点','場所を選ぶ','選擇景點'));
 const hints=[tr('放大','拡大','放大'),tr('缩小','縮小','縮小'),tr('视角复位','視点を戻す','視角復位')];
 el('zoom').querySelectorAll('button').forEach((b,i)=>label(b,hints[i]));
 tabs.forEach((b,i)=>{
  const s=tr(...words[i][1]);b.lastElementChild.textContent=s;label(b,s);
  if(i)label(spots[i-1],s);
 });
 el('head').firstChild.textContent=(mill?'millsage':d.name)+'   /   '+tr('同人场景','ファン創作の風景','同人場景');
 caption();
}
function caption(){
 tabs.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===mode)));
 script.querySelector('small').textContent=words[mode][3]+'   /   '+digits(mode)+' — 04';
 title.textContent=tr(...words[mode][1]);
 blurb.textContent=tr(...words[mode][2]);
 el('read').textContent=(mode?tr('读第 '+mode+' 章','第 '+mode+' 章を読む','讀第 '+mode+' 章'):tr('乐队故事','物語を読む','樂團故事'))+'  ↗';
 const media=mill&&[...document.querySelectorAll('audio')].some(audio=>!audio.paused&&audio.currentSrc.includes('/everscape.'));
 el('sound').textContent=(media?'Ⅱ  ':mill?'▶  ':'♫  ')+track();
 label(el('sound'),(mill?tr('播放或暂停','再生・一時停止','播放或暫停'):tr('打开播放器','プレーヤーを開く','打開播放器'))+' · '+track());
}
function jump(n,snap=false){
 mode=(n+5)%5;
 dlg.dataset.place=mode;caption();
 el('postcard').style.backgroundPosition=(mode*25)+'% center';
 if(engine)engine.moveTo(mode,snap);
 if(!snap&&!skip.matches){
  script.animate([{opacity:.1,transform:id==='mygo'?'translateX(22px)':id==='ikka'?'rotate(-4deg) scale(.93)':'translateY(5px)'},{opacity:1,transform:'none'}],{duration:id==='yumemita'?240:510,easing:id==='yumemita'?'steps(6)':'cubic-bezier(.22,.75,.11,1)'});
 }
}
function enable(){
 const real=!!engine;
 el('zoom').hidden=!real;
 const s=real?tr('拖动环顾 · 滚轮缩放','ドラッグで見回す・ホイールでズーム','拖動環顧 · 滾輪縮放'):tr('切换镜位','視点を切り替える','切換鏡位');
 frame.setAttribute('aria-label',s);frame.dataset.hint=s;
}
function enter(e){
 if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
 e.preventDefault();e.stopImmediatePropagation();
 if(dlg.open)return;
 if(!mill){
  held=!$('#cover').classList.contains('hold-motion');if(held)$('#hold').click();
 }
 translate();dlg.showModal();jump(0,true);
 if(engine){engine.show(true);enable();return}
 enable();
 if(!load)load=import('./scenery.js').then(m=>m.makeSet(frame,id,views,spots,skip)).then(instance=>{
   engine=instance;engine.show(dlg.open);engine.moveTo(mode,true);enable();
 }).catch(()=>{load=null;enable()});
}
btn.addEventListener('click',enter,true);
btn.addEventListener('keydown',e=>{if(e.key===' '){e.preventDefault();btn.click()}});
el('close').onclick=()=>dlg.close();
dlg.addEventListener('close',()=>{
 engine?.show(false);
 if(held&&!skip.matches&&$('#cover').classList.contains('hold-motion'))$('#hold').click();
 held=false;
});
el('prev').onclick=()=>jump(mode-1);el('next').onclick=()=>jump(mode+1);
el('zoom').onclick=e=>{if(e.target.dataset.zoom){const n=+e.target.dataset.zoom;n?engine?.magnify(n):engine?.reset()}};
el('read').onclick=()=>{
 dlg.close();
 const hash=mill?['#story','#encounter','#absence','#wish','#afterimage'][mode]:mode?'#ch'+(mode-1):'#story';
 if(mill&&typeof navigateTo==='function')navigateTo(hash,true);
 else{
  const a=document.createElement('a');a.href=hash;a.hidden=true;document.body.append(a);a.click();a.remove();
 }
};
el('sound').onclick=()=>{
 if(mill){const key=document.querySelector('[data-track="everscape"]');if(key)key.click();else if(typeof togglePlayback==='function')togglePlayback('everscape',true);return}
 dlg.close();
 $('#ch'+Math.max(0,mode-1)+' [data-song]').click();
};
if(mill)for(const ev of ['play','pause','ended'])document.addEventListener(ev,()=>{if(dlg.open)caption()},true);
dlg.addEventListener('keydown',e=>{
 if(e.key==='Escape'){e.stopPropagation();return}
 if(['ArrowLeft','ArrowRight','Home','End','-','+','='].includes(e.key)){
  e.preventDefault();e.stopPropagation();
  if(e.key==='+'||e.key==='=')engine?.magnify(.81);
  else if(e.key==='-')engine?.magnify(1.23);
  else jump(e.key==='Home'?0:e.key==='End'?4:mode+(e.key==='ArrowRight'?1:-1));
 }
});
let down;
el('lower').addEventListener('touchstart',e=>{down=e.touches[0]},{passive:true});
el('lower').addEventListener('touchend',e=>{if(!down)return;const x=e.changedTouches[0].clientX-down.clientX;if(Math.abs(x)>45&&Math.abs(x)>Math.abs(e.changedTouches[0].clientY-down.clientY))jump(mode+(x<0?1:-1));down=null},{passive:true});
frame.style.setProperty('--scene-poster','url("'+id+'-views.webp")');
translate();
new MutationObserver(translate).observe(document.documentElement,{attributeFilter:['lang']});
document.querySelector('select')?.addEventListener('change',()=>requestAnimationFrame(translate));
})();
