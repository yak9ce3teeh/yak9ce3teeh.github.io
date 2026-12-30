/* Each room owns the viewport. Panels retain the original player, localization,
   chapter clock and event documents. No virtual vertical page is underneath. */
(()=>{
'use strict';
const get=id=>document.getElementById(id), $=(s,e=document)=>e.querySelector(s), all=(s,e=document)=>Array.from(e.querySelectorAll(s));
if(!window.onSet){const a=document.createElement('a');a.className='jr-return';a.href=location.pathname+location.hash;a.textContent='↩  3D';document.body.append(a);return}
const doc=document.documentElement,conf=JSON.parse(get('set-data').textContent),{slug,views}=conf,mill=slug==='millsage',M=mill;
const d=M?null:JSON.parse(get('data').textContent),main=$('main'),osMotion=matchMedia('(prefers-reduced-motion:reduce)');
// A manual choice belongs to this band. The previous shared off flag
// could disable four different rooms even on a visitor's very first visit.
const motionKey='on-camera-'+slug;
function readMotion(){
 try{
  const value=localStorage.getItem(motionKey);
  if(value==='on'||value==='off')return value;
  if(localStorage.getItem('on-camera')==='on')return 'on';
 }catch{}
 return null
}
let manualMotion=readMotion();
const reduce={get matches(){return manualMotion===null?osMotion.matches:manualMotion==='off'}};
const ids=['cover','news','story','members','events','music','live'],titles=['Home','News','Story','Members','Events','Music','Live'];
const names=[['全景','全景','全景'],['动态','お知らせ','動態'],['故事','物語','故事'],['成员','メンバー','成員'],['活动','イベント','活動'],['音乐','楽曲','音樂'],['演出','ライブ','演出']];
const langSel=$(M?'#language-select':'.tools select'),lang=()=>/Hant|TW|HK/i.test(doc.lang)?2:/^zh/i.test(doc.lang)?0:1;
const T=(...a)=>a[lang()]||a[0],pad=n=>String(n).padStart(2,'0'),logo=M?'assets/millsage-logo.svg':'logo'+d.num+'.webp';
const names5=M?members.map(x=>x.name):d.members.map(x=>x.name);
const html=(tag,cls,inner='')=>{const el=document.createElement(tag);el.className=cls;el.innerHTML=inner;return el};
const glyphs=[
'M12 3 2 11h3v10h5v-6h4v6h5V11h3Z',
'M5 5h14v14a2 2 0 0 1-2 2H5zM8 9h8m-8 4h4m-4 4h7M2 8v10a3 3 0 0 0 3 3',
'M12 7q-4-4-10-2v14q6-2 10 2 4-4 10-2V5q-6-2-10 2v14',
'M12 4a3.4 3.4 0 1 1 0 6.8A3.4 3.4 0 0 1 12 4Zm-6 16a6 6 0 0 1 12 0M5 6a3 3 0 0 0 0 6q-4 1-4 6m18-12a3 3 0 0 1 0 6q4 1 4 6',
'M4 6h16v15H4zM8 3v6m8-6v6M4 11h16m-9 5h2',
'M9 17V6l11-2v11M9 9l11-2M9 17a3.5 2.7 0 1 1-7 1 3.5 2.7 0 1 1 7-1Zm11-2a3.5 2.7 0 1 1-7 1 3.5 2.7 0 1 1 7-1Z',
'M2 7h20v3a2 2 0 0 0 0 4v4H2v-4a2 2 0 0 0 0-4ZM15 7v3m0 3v1m0 2v2'];
const icon=i=>'<svg aria-hidden="true" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.7" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="'+glyphs[i]+'"/></svg>';
const set=html('div','journey');set.id='journey';
doc.dataset.band=slug;doc.dataset.section='cover';
set.innerHTML='<div class="jr-stage"><div class="jr-lens"></div><div class="jr-window"><div class="jr-prints"><div></div></div><div class="jr-layer"></div><div class="jr-labels"></div><div class="jr-cast"></div><div class="jr-tools"><button data-z="0.81">＋</button><button data-z="1.23">−</button><button data-z="0">↺</button></div><div class="jr-legend"><span></span><strong></strong><small></small></div><button class="jr-open"></button></div></div>'+
 '<div class="jr-top"><a class="jr-logo" href="#cover"><img draggable="false" src="'+logo+'" alt="'+(M?'millsage':d.name)+'"></a><a class="jr-family" href="https://ournotes-fans.onrender.com/"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M2 6l7-3 6 3 7-3v15l-7 3-6-3-7 3zM9 3v15m6-12v15"/></svg><span>Tokyo</span></a><span class="jr-divider"></span><a class="jr-archive"></a><select class="jr-lang" aria-label="Language"></select><button class="jr-audio">'+icon(5)+'<span></span></button></div>'+
 '<div class="jr-strip"><button class="jr-prev">‹</button><div class="jr-menu"></div><button class="jr-next">›</button></div>'+
 '<div class="jr-heading"><button class="jr-home">'+icon(0)+'</button><div><span></span><strong></strong></div><button class="jr-hide">⤢</button><button class="jr-exit">×</button></div>';
document.body.append(set);
const Q=s=>$('.jr-'+s,set),stage=Q('stage'),lens=Q('lens'),scope=Q('window'),print=Q('prints').firstChild,menu=Q('menu'),pins=Q('labels'),cast=Q('cast'),heading=Q('heading');
let at=0,current=get(M?'home':'cover'),book=0,episode=0,profile=0,hidden=false,engine=null,keyPage='',zoom=1;
const chapter=M?all('#story .story-step').concat(get('kanata')):all('#story .chapters article');
const evs=M?[get('events'),get('light')]:all('#events .event');
const fullLabels=['HOME','NEWS','STORY','MEMBERS','EVENTS','MUSIC','LIVE'];
const ctl=(b,name)=>{b.setAttribute('aria-label',name);b.title=name};
const count=(a,b)=>Math.max(a,Math.min(b,1));
const portal=(i,word)=>{const a=html('a','jr-portal',word);a.href='#'+ids[i];a.dataset.page=i;return a};
const buttons=ids.map((v,i)=>{const a=portal(i,icon(i)+'<b>'+titles[i]+'</b><small></small>');menu.append(a);return a});
const markers=ids.slice(1).map((v,i)=>{const a=portal(i+1,'<i></i><b>'+icon(i+1)+'<span></span></b>');pins.append(a);return a});
const outfits=conf.portraits;
let daywear=false;
const castButtons=names5.map((name,i)=>{
 const btn=html('button','jr-actor','<i class="jr-foot"></i><img draggable="false" alt=""><span>'+name+'</span>');
 btn.classList.add('spot'+outfits[i].slot);btn.style.setProperty('--place-color',outfits[i].clr);
 ctl(btn,name);btn.onclick=()=>choosePerson(i);cast.append(btn);return btn;
});
const clean=html('button','jr-clean','<svg viewBox="0 0 24 24" width="18" height="18" stroke="currentColor" fill="none" stroke-linecap="round" stroke-width="1.5"><path d="M1.5 12Q12-3 22.5 12Q12 27 1.5 12Z"/><circle cx="12" cy="12" r="3.25"/><path class="jr-slash" d="M3 3L21 21"/></svg>');
const glide=html('button','jr-glide','<svg aria-hidden="true" width="19" height="19" viewBox="0 0 24 24" stroke="currentColor" fill="none" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.6"><rect x="2" y="6" width="13" height="12" rx="2"/><path d="M15 10l6-4v12l-6-4z"/><path class="jr-off" d="M3 3l18 18"/></svg>');
Q('tools').append(glide,clean);
let walking=false,peopleOn=true,hiddenPins=false;
const personKey='on-people-'+slug,keys=new Set();
try{peopleOn=localStorage.getItem(personKey)!=='hide'}catch{}
const bar=html('div','jr-explore-bar');
const pict=path=>'<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">'+path+'</svg>';
const people=html('button','jr-people',icon(3)+'<span></span>'),roam=html('button','jr-roam',pict('<circle cx="12" cy="12" r="9.4"/><path d="M16.6 7.4 13.3 13.3 7.4 16.6 10.7 10.7Z" fill="currentColor"/>')+'<span></span>');
const help=html('div','jr-controls'),hint=html('div','jr-walk-tip');
const stick=html('div','jr-stick','<i></i>'),lift=html('div','jr-lift');
const rise=html('button','jr-rise',pict('<path d="m5 14 7-7 7 7"/>')),sink=html('button','jr-sink',pict('<path d="m5 10 7 7 7-7"/>'));
lift.append(rise,sink);bar.append(people,roam);help.append(stick,hint,lift);scope.append(bar,help);
scope.style.setProperty('--empty','url('+slug+'-empty.webp?v=11)');
// Keep all six labelled hotspots available on constrained connections and on
// a failed load. Retry only the scene, preserving the current panel and song.
let sceneState='loading',attempts=0,inspected=false,restoring=null;
const status3D=html('span','jr-status3d');
status3D.setAttribute('role','status');
status3D.setAttribute('aria-live','polite');
scope.append(status3D);
const cameraExtras=html('div','jr-camera-extras');
cameraExtras.id='jr-more-camera';
const moreCamera=html('button','jr-more-camera','<svg aria-hidden="true" width="18" height="18" fill="currentColor" viewBox="0 0 24 24"><circle cx="5" cy="12" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="19" cy="12" r="2"/></svg>');
moreCamera.setAttribute('aria-controls',cameraExtras.id);
const showExtra=state=>{
 moreCamera.setAttribute('aria-expanded',String(state));
 Q('tools').classList.toggle('show-extras',state);
};
const tools3=Q('tools');
cameraExtras.append(tools3.querySelector('[data-z="0"]'),glide);
tools3.append(moreCamera,cameraExtras);
// Original synthetic room tone & Foley. No streams, microphones or track links.
// A fresh explicit gesture is needed per room. Suspend the graph when hidden.
const ambience=html('button','jr-ambience');
ambience.type='button';cameraExtras.append(ambience);
let soundBus=null,hearing=false;
function announceSound(){
 const text=hearing?T('关闭环境声','環境音を止める','關閉環境聲'):T('开启环境声','環境音を聴く','開啟環境聲');
 ctl(ambience,text);ambience.setAttribute('aria-pressed',String(hearing));
 ambience.innerHTML='<svg aria-hidden="true" width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round"><path d="M3 9h4l6-5v16l-6-5H3Z"/><path d="'+(hearing?'M16 8q4 4 0 8M19 5q7 7 0 14':'M17 10l5 5m0-5-5 5')+'"/></svg>';
}
function roomTone(){
 const A=window.AudioContext||window.webkitAudioContext;
 const ctx=new A(),out=ctx.createGain(),limiter=ctx.createDynamicsCompressor();
 out.gain.value=.34;out.connect(limiter).connect(ctx.destination);
 const buffer=ctx.createBuffer(1,Math.round(ctx.sampleRate*4.7),ctx.sampleRate),a=buffer.getChannelData(0);
 for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1;
 const noise=hz=>{
  const source=ctx.createBufferSource(),f=ctx.createBiquadFilter();
  f.type='bandpass';f.frequency.value=hz;f.Q.value=.85;
  source.buffer=buffer;source.loop=true;source.connect(f);return {source,node:f}
 };
 function envelope(node,src,start,volume,time,attack=.008){
  const g=ctx.createGain();g.gain.setValueAtTime(.00001,start);
  g.gain.exponentialRampToValueAtTime(volume,start+attack);
  g.gain.exponentialRampToValueAtTime(.00001,start+time);
  node.connect(g).connect(out);src.start(start);src.stop(start+time+.03);
 }
 function tone(freq,volume,time,delay=0,to=freq){
  const start=ctx.currentTime+delay,o=ctx.createOscillator();
  o.frequency.setValueAtTime(freq,start);o.frequency.exponentialRampToValueAtTime(to,start+time*.7);
  envelope(o,o,start,volume,time)
 }
 function brush(freq,volume,time,delay=0){
  const {source,node}=noise(freq);
  envelope(node,source,ctx.currentTime+delay,volume,time,Math.min(.17,time*.15));
 }
 const [bass,air,level,rate]=({mygo:[680,3900,.22,.11],'ave-mujica':[158,610,.15,.062],ikka:[195,1300,.12,.19],yumemita:[406,2980,.086,.22],millsage:[273,995,.2,.083]})[slug];
 for(const hz of [bass,air]){
  const {source,node}=noise(hz),g=ctx.createGain(),lfo=ctx.createOscillator(),amount=ctx.createGain();
  g.gain.value=level*(hz===bass?1:.29);lfo.frequency.value=rate*(hz===bass?1:1.7);amount.gain.value=g.gain.value*.37;
  lfo.connect(amount).connect(g.gain);node.connect(g).connect(out);
  lfo.start();source.start(0,Math.random()*3)
 }
 function effect(kind,midi){
  if(kind==='piano'){
   const f=440*Math.pow(2,((Number.isFinite(midi)?midi:62)-69)/12);
   for(const [i,g] of [[1,.39],[2,.117],[3,.042],[4,.024]])tone(f*i,g,2.5/Math.sqrt(i));
   brush(625,.15,.065);
  }else if(kind==='bell'||kind==='chime'){
   [895,1358,2120].forEach((f,i)=>tone(f,.092/(i+1),2.6-i*.47,.05*i));
  }else if(kind==='water'||kind==='bubbles'||kind==='rain'){
   brush(kind==='rain'?3700:1650,.45,1.2);
   for(let i=0;i<4;i++)tone(420+Math.random()*330,.078,.12,.13*i,1200);
  }else if(kind==='mic'||kind==='digital'||kind==='screen'){
   tone(523,.095,.21);tone(784,.083,.22,.07);
  }else if(kind==='curtain'||kind==='paper'||kind==='vinyl'||kind==='radio'){
   const t=kind==='curtain'?1.6:.37;
   brush(kind==='curtain'?838:2800,.51,t);brush(1230,.23,t*.71,t*.39);
  }else if(kind==='door'||kind==='cushion'){
   brush(260,.94,.48);tone(124,.17,.22,0,52);
   if(kind==='door')brush(1410,.42,.14,.15)
  }else{brush(1860,.48,.074);tone(370,.07,.083)}
 }
 let timer;
 function room(){
  if(!hearing||document.hidden||window.__notesSleeping)return;
  if(slug==='mygo')tone(850,.02,.13,0,465);
  if(slug==='yumemita')tone(659,.014,.91,0,664);
  if(slug==='ikka')brush(2400,.085,.63);
  if(slug==='ave-mujica')brush(428,.17,1.47);
  if(M)brush(154,.37,2.9);
  timer=setTimeout(room,(slug==='mygo'?620:4080)*(.4+Math.random()))
 }
 async function sync(){
  clearTimeout(timer);
  if(!hearing||window.__notesSleeping||document.hidden){await ctx.suspend();return}
  await ctx.resume();room()
 }
 return {sync,effect,dispose:()=>{clearTimeout(timer);ctx.close()}}
}
ambience.onclick=async()=>{
 try{
  soundBus??=roomTone();hearing=!hearing;announceSound();await soundBus.sync();
  if(hearing)soundBus.effect('switch')
 }catch{hearing=false;announceSound();ctl(ambience,T('环境声不可用','環境音は利用できません','環境聲無法使用'))}
};
window.addEventListener('notes:foley',e=>{if(hearing&&!window.__notesSleeping)soundBus?.effect(e.detail.kind,e.detail.midi)});
for(const key of ['notes:sleep','notes:wake','pageshow'])window.addEventListener(key,()=>soundBus?.sync());
document.addEventListener('visibilitychange',()=>soundBus?.sync());
window.addEventListener('pagehide',e=>{if(!e.persisted)soundBus?.dispose()});

showExtra(false);
moreCamera.onclick=()=>showExtra(moreCamera.getAttribute('aria-expanded')!=='true');
cameraExtras.addEventListener('click',()=>{if(tools3.classList.contains('show-extras')){showExtra(false);moreCamera.focus({preventScroll:true})}});
document.addEventListener('pointerdown',e=>{if(!tools3.contains(e.target))showExtra(false)},true);
document.addEventListener('focusin',e=>{if(!tools3.contains(e.target))showExtra(false)});
window.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&tools3.classList.contains('show-extras')){
   e.preventDefault();e.stopImmediatePropagation();showExtra(false);moreCamera.focus({preventScroll:true});
 }
},true);
function qualityPref(){try{return localStorage.getItem('on-quality')||'auto'}catch{return 'auto'}}
function reportScene(state){
 sceneState=state;lens.dataset.state=state;
 lens.classList.toggle('posters',state==='failed'||state==='deferred');
 updateWalk();postPositions();groupCaption();
}
function updateWalk(){
 doc.classList.toggle('no-people',!peopleOn);
 cast.inert=!peopleOn||walking;
 people.setAttribute('aria-pressed',String(peopleOn));
 ctl(people,peopleOn?T('隐藏人物','人物を隠す','隱藏人物'):T('显示人物','人物を表示','顯示人物'));
 people.lastElementChild.textContent=T('人物','人物','人物');
 const deferred=sceneState==='deferred',failed=sceneState==='failed',load=sceneState==='loading';
 const staticText=T('静态场景','静止画モード','靜態場景');
 const tryAgain=deferred?T('载入 3D','3Dを表示','載入 3D'):T('重试 3D','3Dを再試行','重試 3D');
 const active=walking?T('退出漫游','探索終了','退出漫遊'):T('漫游','探索','漫遊');
 const loading=T('场景加载中','読み込み中','場景載入中');
 roam.disabled=load;
 roam.setAttribute('aria-pressed',String(walking));
 roam.setAttribute('aria-busy',String(load));
 roam.classList.toggle('jr-retry',failed||deferred);
 ctl(roam,failed||deferred?staticText+' · '+tryAgain:load?loading:walking?T('退出漫游','探索を終了','退出漫遊'):T('自由漫游','自由探索','自由漫遊'));
 roam.lastElementChild.textContent=failed||deferred?tryAgain:load?'3D…':active;
 status3D.textContent=failed?T('已切到静态场景','静止画モードに切り替えました','已切到靜態場景'):deferred?T('省流模式','データ節約','省流模式'):'';
 status3D.hidden=!failed&&!deferred;
 ctl(moreCamera,T('更多镜头控制','カメラの詳細設定','更多鏡頭控制'));
 ctl(rise,T('上升','上昇','上升'));ctl(sink,T('下降','下降','下降'));
 const key=n=>'<kbd>'+n+'</kbd>';
 hint.innerHTML='<span>'+key('WASD')+T('移动','移動','移動')+key('Q / E')+T('降 / 升','上下','降 / 升')+'</span><span>'+T('拖动环顾','ドラッグで見回す','拖動環顧')+'</span><span>'+key('Esc')+T('退出','終了','退出')+'</span>';
}
people.onclick=()=>{
 peopleOn=!peopleOn;
 try{localStorage.setItem(personKey,peopleOn?'show':'hide')}catch{}
 engine?.people(peopleOn);updateWalk()
};
const stickAxes={x:0,y:0,z:0},contacts=new Map();
const axes={KeyW:[0,1,0],KeyS:[0,-1,0],KeyA:[-1,0,0],KeyD:[1,0,0],KeyQ:[0,0,-1],KeyE:[0,0,1],ArrowUp:[0,1,0],ArrowDown:[0,-1,0],ArrowLeft:[-1,0,0],ArrowRight:[1,0,0],ShiftLeft:[0,0,0],ShiftRight:[0,0,0]};
function drive(){
 if(!walking)return;
 let {x,y,z}=stickAxes;
 keys.forEach(code=>{const v=axes[code];x+=v[0];z+=v[1];y+=v[2]});
 engine.drive(x,z,y,keys.has('ShiftLeft')||keys.has('ShiftRight'))
}
function releaseAll(){
 contacts.clear();keys.clear();stickAxes.x=stickAxes.y=stickAxes.z=0;
 stick.firstChild.style.transform='';rise.classList.remove('held');sink.classList.remove('held');drive()
}
function moveStick(e){
 if(contacts.get(stick)!==e.pointerId)return;
 const rect=stick.getBoundingClientRect(),x=e.clientX-rect.left-rect.width/2,y=e.clientY-rect.top-rect.height/2;
 const len=rect.width*.315,scale=Math.max(len,Math.hypot(x,y));
 stickAxes.x=x/scale;stickAxes.z=-y/scale;
 stick.firstChild.style.transform='translate('+stickAxes.x*len+'px,'+(-stickAxes.z*len)+'px)';
 drive()
}
function height(){
 for(const el of [rise,sink])el.classList.toggle('held',contacts.has(el));
 stickAxes.y=Number(contacts.has(rise))-Number(contacts.has(sink));drive()
}
for(const el of [stick,rise,sink]){
 el.oncontextmenu=e=>e.preventDefault();
 el.onpointerdown=e=>{
  if(!walking||e.button||contacts.has(el))return;
  e.preventDefault();el.setPointerCapture(e.pointerId);contacts.set(el,e.pointerId);
  if(el===stick)moveStick(e);else height()
 };
 el.onlostpointercapture=el.onpointerup=el.onpointercancel=e=>{
  if(contacts.get(el)!==e.pointerId)return;
  contacts.delete(el);
  if(el===stick){stick.firstChild.style.transform='';stickAxes.x=stickAxes.z=0;drive()}else height()
 };
 if(el!==stick)el.onclick=e=>{
  if(!e.detail&&walking){const code=el===rise?'KeyE':'KeyQ';keys.add(code);drive();setTimeout(()=>{keys.delete(code);drive()},140)}
 }
}
stick.onpointermove=moveStick;
window.addEventListener('blur',releaseAll);
document.addEventListener('visibilitychange',releaseAll);
window.addEventListener('keyup',e=>{if(keys.delete(e.code))drive()},true);
function toggleWalk(flag){
 if(!engine||flag===walking)return;
 releaseAll();
 if(flag)hiddenPins=doc.classList.contains('view-only');
 walking=engine.explore(flag);
 if(walking!==flag)return;
 doc.classList.toggle('roaming',walking);
 doc.classList.toggle('wide-view',walking||hidden);
 main.inert=walking||hidden||!at;
 updateWalk();unmask(walking?false:hiddenPins);engine.resize()
}
roam.onclick=()=>engine?toggleWalk(!walking):retryScene();
function walkKey(e){
 if(e.key!=='Home'&&e.key!=='Escape'&&!(e.code in axes))return;
 e.preventDefault();e.stopImmediatePropagation();
 if(e.key==='Escape')toggleWalk(false);
 else if(e.key==='Home'){releaseAll();engine.reset()}
 else if(!e.repeat){keys.add(e.code);drive()}
}
updateWalk();
function cameraButton(){
 const off=reduce.matches;
 glide.setAttribute('aria-pressed',String(!off));
 ctl(glide,off?T('镜头移动已关 · 点击开启','カメラ移動はオフ · オンにする','運鏡已關 · 點擊開啟'):T('镜头移动已开 · 点击关闭','カメラ移動はオン · オフにする','運鏡已開 · 點擊關閉'));
}
function applyMotion(){
 cameraButton();
 if(reduce.matches){
  pendingTravel=false;
  if(engine&&lens.classList.contains('flying'))engine.change(corner||at,true,!hidden);
  stopPanel();
 }else if(!engine&&sceneState==='deferred')retryScene();
}
glide.onclick=()=>{
 manualMotion=reduce.matches?'on':'off';
 try{localStorage.setItem(motionKey,manualMotion)}catch{}
 applyMotion();
};
osMotion.addEventListener?.('change',()=>{if(manualMotion===null)applyMotion()});
window.addEventListener('storage',e=>{
 if(e.key===motionKey||e.key===null){manualMotion=readMotion();applyMotion()}
});
window.addEventListener('pageshow',e=>{if(e.persisted){manualMotion=readMotion();applyMotion()}});
const dressing=!M&&html('button','jr-dressing');
if(dressing){
 scope.append(dressing);
 dressing.onclick=()=>get('pose').click();
}
function setCostume(daily){
 const changed=daywear!==!!daily;
 daywear=!!daily;if(changed)engine?.wardrobe(daywear);
 
 if(!at||at===3)castButtons.forEach((btn,i)=>{
  const sheet=daywear?outfits[i].daily:outfits[i],im=btn.children[1];
  
  const [x,y,r,b]=sheet.rect,[w,h]=sheet.size,origin=sheet.head*.62+sheet.foot*.38;
  im.style.height=(h/(b-y)*100)+'%';im.style.bottom=(-(h-b)/(b-y)*100)+'%';im.style.translate=(-origin/w*100)+'% 0';
  btn.children[0].style.setProperty('--step',(sheet.foot-origin)/(b-y));
  btn.style.zIndex=String(Math.round(120+outfits[i].pose[2]*80));
 });
 if(dressing)dressing.textContent='↻  '+(daywear?T('查看舞台装','衣装を見る','查看舞台裝'):T('查看日常装','私服を見る','查看日常裝'));
}
function unmask(mute){
 if(walking)releaseAll();
 doc.classList.toggle('view-only',!!mute);
 clean.setAttribute('aria-pressed',String(!!mute));
 ctl(clean,walking?(mute?T('显示漫游控制','操作を表示','顯示漫遊控制'):T('隐藏漫游控制','操作を隠す','隱藏漫遊控制')):mute?T('显示标记','案内を表示','顯示標記'):T('隐藏标记','案内を隠す','隱藏標記'));
}
clean.onclick=()=>unmask(!doc.classList.contains('view-only'));
const routeNames={'mygo':'01 / NOTEBOOK','ave-mujica':'02 / THEATRUM','ikka':'05 / PEACE MICA','yumemita':'03 / VR FLOOR','millsage':'04 / GARAGE'};
const memberTabs=all(M?'#members .member-tab':'#portraits button');
if(!M){
 const faceUV={
  'mygo':[[50,17.9],[48.2,17.7],[49.6,17.9],[51.3,18.1],[48.7,17.9]],
  'ave-mujica':[[49.3,16.6],[51.1,17.8],[52.2,16.7],[48.8,16.8],[50.1,16.1]],
  'ikka':[[49.7,16.9],[51.8,17.3],[49.7,16.3],[51.2,19.7],[49.7,18.5]],
  'yumemita':[[48,17.1],[50,17.2],[50.4,18.2],[50.3,16.9],[49.5,16.8]]
 }[slug];
 memberTabs.forEach((btn,i)=>{btn.style.setProperty('--mug-x',-faceUV[i][0]+'%');btn.style.setProperty('--mug-y',-faceUV[i][1]+'%')});
}
function personFocus(i){
 profile=i;engine?.select(i);
 castButtons.forEach((a,j)=>{a.setAttribute('aria-pressed',String(i===j));a.tabIndex=at===3||(!at&&!corner)?0:-1});
}
function choosePerson(i){
 if(at!==3||hidden||walking)to('members');
 memberTabs[i]?.click();personFocus(i);
 if(!M)main.scrollTop=0;
}
if(M)new MutationObserver(()=>personFocus(Math.max(0,memberTabs.findIndex(b=>b.getAttribute('aria-selected')==='true')))).observe(get('members'),{subtree:true,attributes:true,attributeFilter:['aria-selected']});
else document.addEventListener('notes:member',e=>{personFocus(e.detail.index);setCostume(e.detail.daily)});
let corner=0,pendingTravel=false;
const roomKeys=['room','desk','collection','scope','loft','window'];
const roomWords=[['燈的房间','燈の部屋','燈的房間'],['书桌','勉強机','書桌'],['收藏墙','コレクション','收藏牆'],['天文望远镜','天体望遠鏡','天文望遠鏡'],['高架床','ロフトベッド','高架床'],['窗边','窓際','窗邊']];
const roomToggle=html('button','jr-room-toggle','<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linejoin="round" stroke-width="1.6"><path d="M3 21V4l11-2v19H3ZM14 4h6v17h-6M10 12v2"/></svg><span></span>');
const spots=html('div','jr-room-points');
if(conf.room){
 scope.append(roomToggle,spots);roomToggle.onclick=()=>!engine&&sceneState!=='loading'?retryScene():to(corner?'cover':'room');
 for(const [i,v] of roomKeys.entries()){
   const a=html('a','');a.href=i===1?'#cover':'#'+v;spots.append(a);
 }
}
Q('family').href='https://ournotes-fans.onrender.com/?from='+slug;Q('lang').innerHTML=langSel.innerHTML;Q('lang').value=langSel.value;
Q('lang').onchange=e=>{langSel.value=e.target.value;langSel.dispatchEvent(new Event('change',{bubbles:true}));translate()};
Q('audio').onclick=()=>get(M?'sound-toggle':'__unused')?.click()||(!M&&$('.open-player').click());
Q('archive').href=location.pathname+'?archive=1';
Q('archive').target='_self';
const setpage=html('div','jr-page');main.prepend(setpage);
const navpages=(group,idx)=>{
 const pages=group===2?chapter:evs;
 setpage.replaceChildren();
 if(pages.length<2)return;
 pages.forEach((el,j)=>{
  const b=html('button','jr-page-tab');b.textContent=(group===2?(M&&j===4?'＋':pad(j+1)):M?['Odd Dice','反照は背理'][j]:d.events[j].title);
  b.setAttribute('aria-pressed',String(idx===j));b.onclick=()=>to(el.id);setpage.append(b);
 });
};
const groupCaption=()=>{
 let t=corner?roomWords[corner-7]:views[at].title;
 if(conf.room){
  const back=corner?T('回到书桌','机に戻る','回到書桌'):T(...roomWords[0]);
  roomToggle.querySelector('span').textContent=sceneState==='failed'||sceneState==='deferred'?T('重试加载卧室','再読み込み','重試載入臥室'):back;
  Array.from(spots.children).forEach((a,i)=>{a.textContent=T(...roomWords[i]);if(i+7===corner)a.setAttribute('aria-current','true');else a.removeAttribute('aria-current')})
 }
 $('.jr-legend span').textContent=at?pad(at)+'  /  '+fullLabels[at]:corner?'01 / ROOM':routeNames[slug];
 $('.jr-legend strong').textContent=T(...t);
 $('.jr-legend small').textContent=at?T('拖动环顾 · 点右侧按钮收起内容','ドラッグで見回す','拖動環顧 · 點右側按鈕收起內容'):T('直接点场景内的物件 · 拖动环顾','小物をタップ · ドラッグで見回す','直接點場景內的物件 · 拖動環顧');
 if(corner)$('.jr-legend small').textContent=lens.classList.contains('finding-room')?T('正在展开房间…','読み込み中…','正在展開房間…'):T('点选房间内的物件 · 拖动环顾','部屋の小物をタップ · ドラッグで見回す','點選房間裡的物件 · 拖動環顧');
 if(!lens.classList.contains('is-real')&&at)$('.jr-legend small').textContent=T('拖动查看 · 可放大细节','ドラッグ・拡大で見る','拖動查看 · 可放大細節');
 $('span',heading).textContent=pad(at)+'   /   '+T(...t);
 $('strong',heading).textContent=titles[at]+'  '+T(...names[at]);
};
function translate(){
 announceSound();
 updateWalk();
 cameraButton();
 const labels=names.map(v=>T(...v));
 buttons.forEach((b,i)=>{b.lastElementChild.textContent=labels[i];ctl(b,titles[i]+' · '+labels[i])});
 markers.forEach((a,i)=>{a.querySelector('span').textContent=labels[i+1];ctl(a,T(...views[i+1].title)+' · '+titles[i+1])});
 Q('family').querySelector('span').textContent=T('东京地图','東京マップ','東京地圖');
 ctl(Q('family'),T('返回东京地图','東京マップに戻る','返回東京地圖'));
 Q('archive').textContent=T('图文版','記事版','圖文版')+' ↗';
 Q('audio').lastElementChild.textContent=T('听歌','聴く','聽歌');
 ctl(Q('audio'),T('选择音乐平台','配信サービスを選ぶ','選擇音樂平台'));
 Q('lang').value=langSel.value;
 Q('open').textContent=T('展开','開く','展開')+' · '+titles[at];
 for(const [s,label]of Object.entries({next:T('下一站','次へ','下一站'),prev:T('上一站','前へ','上一站'),exit:labels[0],home:labels[0],hide:T('只看场景','全画面','只看場景')}))ctl(Q(s),label);
 const tools=[T('放大','拡大','放大'),T('缩小','縮小','縮小'),T('复位','リセット','重設')];
 all('[data-z]',Q('tools')).forEach((b,i)=>ctl(b,tools[i]));groupCaption();
 unmask(doc.classList.contains('view-only'));setCostume(daywear);
}
new MutationObserver(()=>{translate();postPositions();engine?.resize?.()}).observe(doc,{attributeFilter:['lang']});
new MutationObserver(()=>{groupCaption();if(!lens.classList.contains('is-real'))postPositions()}).observe(lens,{attributeFilter:['class']});
function project(pointList,actors,azimuth=0,spot=null){
 if(!actors&&lens.classList.contains('is-real'))scope.style.setProperty('--pan',(-azimuth*scope.clientWidth*.112)+'px');
 const w=scope.clientWidth,h=scope.clientHeight;
 if(!w||!h)return;
 if(actors){
  castButtons.forEach((b,i)=>{
   const p=pointList[i];if(!p)return;
   const size=Math.min(...pointList.filter((q,j)=>i!==j).map(q=>Math.abs(q[0]-p[0])));
   b.style.width=Math.max(27,Math.min(220,size*.926))+'px';b.style.height=Math.max(52,p[3]||size*2.5)+'px';
   b.style.setProperty('--drop',Math.min(8,h-p[1]-37)+'px');
   b.style.left=p[0]+'px';b.style.top=p[1]+'px';
  });return;
 }
 const figures=spot||[];
 const inCast=(x,y,dx=0,dy=0)=>figures.some(p=>{
  const [cx,fy,,height,hx,hy]=p;
  if(!(height>0))return false;
  const faceX=Number.isFinite(hx)?hx:cx,faceY=Number.isFinite(hy)?hy:fy-height;
  return (Math.abs(x-faceX)<dx+.09*height&&y>faceY-dy-4&&y<faceY+.31*height+dy)||
   (Math.abs(x-cx)<dx+.11*height&&y>faceY+.18*height-dy&&y<fy+dy);
 });
 const reserved=[bar,Q('tools'),...(status3D.hidden?[]:[status3D])].map(el=>[el.offsetLeft-9,el.offsetTop+el.offsetHeight+24]);
 const leaders=[],boxes=[],mobile=w<690,clamp=(n,a,b)=>Math.max(a,Math.min(n,b)),minSpace=mobile?51:61;
 markers.forEach((b,i)=>{
  const [px,py]=pointList[i],bw=Math.max(mobile?67:83,b.offsetWidth||88),x=clamp(px,bw/2+12,w-bw/2-12);
  const low=h-(x<w*.42?mobile?106:112:x>w*.77?66:44);
  const a=mobile?30:41,high=Math.max(a+2,low),rad=mobile?45:100;
  let best=null;
  for(let dy=0;dy<h;dy+=minSpace*.5)for(let sign of [-1,1])for(let dx of [0,-1,1,-2,2]){
   const cx=clamp(x+dx*rad,bw/2+9,w-bw/2-9),cy=clamp(py+dy*sign,a,high);
   const cost=(Math.hypot(cx-px,cy-py)<(mobile?32:39)?95:0)+Math.hypot(cx-px,cy-py)+(cy>py?7:0)+boxes.filter(p=>Math.abs(cx-p.x)<bw+12&&Math.abs(cy-p.y)<minSpace*.85).length*2200+(inCast(cx,cy,bw*.53,18)?1480:0)+(slug==='mygo'&&cy<76&&cx<175?1020:0)+(reserved.some(([l,bottom])=>cx+bw/2>l&&cy<bottom)?7500:0)+((cx-bw/2<w*.44&&cy>h-100)?330:0);
   if(!best||cost<best.cost)best={x:cx,y:cy,cost};
  }
  boxes.push(best);b.style.left=best.x+'px';b.style.top=best.y+'px';
  const dx=px-best.x,dy=py-best.y,dist=Math.hypot(dx,dy);
  leaders.push({b,px,py,dist,best,bw});b.style.setProperty('--direction',Math.atan2(dy,dx)+'rad');
 });
 // Omit a leader if it would cross a label, the guide's face or a different anchor.
 for(const {b,px,py,dist,best,bw} of leaders){
  let draw=dist>18&&dist<=145&&px>2&&py>2&&px<w-2&&py<h-2;
  for(let i=1;i<=12&&draw;i++){
   const tx=best.x+(px-best.x)*i/12,ty=best.y+(py-best.y)*i/12;
   if(inCast(tx,ty))draw=false;
   if(boxes.some(box=>box!==best&&Math.abs(tx-box.x)<bw*.56&&Math.abs(ty-box.y)<minSpace*.41))draw=false;
  }
  b.querySelector('i').hidden=!draw;b.style.setProperty('--distance',dist+'px');
 }
}
let flatX=0,flatY=0;
function movePhoto(x,y,dx,dy,turn,pitch){
 dxPrint=x+dx;dyPrint=y+dy;
 flatX=Math.min(.29,Math.max(-.29,turn-dx/Math.max(280,scope.clientWidth)*1.82));
 flatY=Math.min(.154,Math.max(-.154,pitch-dy/Math.max(300,scope.clientHeight)*.94));
 postPositions();
}
let dxPrint=0,dyPrint=0,gesture=null;
function postPositions(){
 const w=scope.clientWidth,h=scope.clientHeight,pts=conf['pin'+at]||[];
 let k=Math.max(w/1376,h/850);
 if(at===3&&pts.length===5)k=Math.min(k,h/850,w/((Math.max(...pts.map(p=>p[0]))-Math.min(...pts.map(p=>p[0])))*1376*1.35));
 k*=zoom;
 const bound=(n,m)=>Math.min(Math.max(0,m),Math.max(Math.min(-m,0),n));
 dxPrint=bound(dxPrint,(1376*k-w)/2);dyPrint=bound(dyPrint,(850*k-h)/2);
 print.style.left=(w/2+dxPrint)+'px';print.style.top=(h/2+dyPrint)+'px';
 print.style.width=(1376*k)+'px';print.style.height=(850*k)+'px';
 if([0,3].includes(at)&&!lens.classList.contains('is-real')){
  const feet=conf.homefeet.map(([x,y,height])=>[(x-.5)*1376*k+w/2+dxPrint,(y-.5)*850*k+h/2+dyPrint,1,height*850*k]);
  if(!at)project(feet,true);
  if(pts.length)project(pts.map(([x,y,height],j)=>{
   const depth=height?(outfits[j].pose[2]-conf.actors[2])/conf.actors[3]:0;
   const stretch=height?1+flatX*(x-.5)*.84:1;
   const offX=height?flatX*(depth+.14)*850*k*-.81:0;
   return [(x-.5)*1376*k+w/2+dxPrint+offX,(y-.5)*850*k*stretch+h/2+dyPrint-flatY*depth*520*k,1,height*850*k*stretch];
  }),at===3,0,feet);
  
  if(!at)scope.style.setProperty('--pan',(-.13*dxPrint-flatX*w*.146)+'px');
 }
}
// A short tap selects a profile. A longer motion pans, even when it starts over the drawing.
for(const b of castButtons){
 let touch=null,moved=false;
 b.addEventListener('pointerdown',e=>{
  if(e.button||!e.isPrimary)return;
  moved=false;b.setPointerCapture(e.pointerId);
  const x=dxPrint,y=dyPrint,start=flatX,top=flatY;
  touch={x:e.clientX,y:e.clientY,pan:engine&&lens.classList.contains('is-real')?engine.hold():(a,c)=>movePhoto(x,y,a,c,start,top)};
 });
 b.addEventListener('pointermove',e=>{
  if(!touch||!b.hasPointerCapture(e.pointerId))return;
  const dx=e.clientX-touch.x,dy=e.clientY-touch.y;
  if(!moved&&Math.hypot(dx,dy)<7)return;
  moved=true;touch.pan(dx,dy);
 });
 b.addEventListener('lostpointercapture',()=>{touch=null});
 b.addEventListener('click',e=>{
  if(moved&&e.detail){e.stopImmediatePropagation();e.preventDefault()}
  moved=false;
 },true);
}
lens.addEventListener('pointerdown',e=>{
 if(e.button||lens.classList.contains('is-real'))return;
 gesture=[e.clientX,e.clientY,dxPrint,dyPrint,flatX,flatY];
 lens.setPointerCapture(e.pointerId);
});
lens.addEventListener('pointermove',e=>{
 if(lens.classList.contains('is-real')||!gesture||!lens.hasPointerCapture(e.pointerId))return;
 movePhoto(gesture[2],gesture[3],e.clientX-gesture[0],e.clientY-gesture[1],gesture[4],gesture[5]);
});
lens.addEventListener('lostpointercapture',()=>gesture=null);
print.style.backgroundImage='url('+slug+'-frames.webp?v=10)';print.parentElement.style.setProperty('--prints',print.style.backgroundImage);
new ResizeObserver(postPositions).observe(scope);
Q('tools').onclick=e=>{
 const f=e.target.dataset.z;if(!f)return;
 if(engine&&lens.classList.contains('is-real')){if(+f)engine.magnify(+f);else engine.reset()}
 else{if(!+f)flatX=flatY=dxPrint=dyPrint=0;zoom=+f?Math.max(.73,Math.min(1.85,zoom/Number(f))):1;postPositions()}
};
function sectionOf(id){
 if((conf.room&&roomKeys.includes(id))||['cover','home','top',''].includes(id))return 0;
 const direct=ids.indexOf(id);if(direct>0)return direct;
 const el=get(id),region=el?.closest('main>section, main>figure')?.id;
 if(region==='kanata')return 2;
 if(['interlude','light','light-outro'].includes(region))return 4;
 if(region&&ids.includes(region))return ids.indexOf(region);
 return -1;
}
let panelFX=[],posterFX=null;
function stopPanel(){
 for(const a of panelFX)a.cancel();
 panelFX=[];
}
function setPoster(n){
 print.style.backgroundPosition=n*100/6+'% center';
 print.parentElement.style.setProperty('--loc',print.style.backgroundPosition);
}
function fly(n,snap=false){
 stopPanel();
 posterFX?.cancel();posterFX=null;
 zoom=1;flatX=flatY=dxPrint=dyPrint=0;scope.style.removeProperty('--pan');
 const target=corner||n,travel=!reduce.matches&&!snap;
 // A deliberate visit to a room is distinct from loading on a metered connection.
 if(!engine&&sceneState==='deferred'&&travel)loadScene();
 pendingTravel=!engine&&!reduce.matches&&!!target;
 const pending=pendingTravel&&sceneState==='loading';
 setPoster(pending?0:n);
 postPositions();
 if(!travel){
  engine?.change(target,true,!hidden);
  return
 }
 if(!engine&&!pending){
  const move=slug==='ave-mujica'?'scale(1.35)':slug==='mygo'?'rotate(-6deg) scale(1.27)':slug==='ikka'?'translateX(9%) scale(1.21)':slug==='yumemita'?'scale(1.42)':'translateX(-10%) scale(1.32)';
  posterFX=Q('prints').animate([{opacity:.36,transform:move},{opacity:1,transform:'none'}],{duration:780,easing:'cubic-bezier(.19,.68,.2,1)'});
 }
 const frames=slug==='mygo'?[{opacity:0,transform:'perspective(1200px) rotateY(-35deg)',transformOrigin:'left'}, {opacity:1,transform:'none'}]:
 slug==='ave-mujica'?[{clipPath:'inset(0 50%)'},{clipPath:'inset(0 0%)'}]:
 slug==='ikka'?[{opacity:0,transform:'translateX(45px) skewX(-6deg)'},{opacity:1,transform:'none'}]:
 slug==='yumemita'?[{clipPath:'inset(48% 0)'},{clipPath:'inset(0 0)'}]:[{opacity:0,transform:'translateX(20px)'},{opacity:1,transform:'none'}];
 if(!engine){
  if(n&&!hidden)panelFX.push(main.animate(frames,{duration:595,easing:'ease-out'}));
  return;
 }
 // Keep the old view visible until the camera actually moves. The previous
 // wall-clock reveal could finish before a slow renderer painted frame two.
 const reveal=n&&!hidden&&typeof main.animate==='function';
 if(reveal){
  const small=matchMedia('(max-width:820px) and (orientation:portrait),(max-width:600px)').matches;
  const shift=small?'translateY(20px)':'translateX(28px)';
  const opts={duration:1000,fill:'both',easing:'cubic-bezier(.23,.65,.3,1)'};
  panelFX.push(main.animate(frames,{...opts,easing:slug==='yumemita'?'steps(7)':opts.easing}),
               heading.animate([{opacity:0,transform:shift},{opacity:1,transform:'none'}],opts));
  for(const fx of panelFX){fx.pause();fx.currentTime=0}
 }
 const batch=panelFX;
 engine.change(target,false,!hidden,reveal?p=>{
  if(batch!==panelFX)return;
  if(p>=.84){stopPanel();return}
  const elapsed=Math.min(1,Math.max(0,(p-.1)/.74))*1000;
  for(const fx of batch)fx.currentTime=elapsed;
 }:null);

}
function expand(exp){
 hidden=!exp;doc.classList.toggle('wide-view',hidden);
 main.inert=hidden||!at;fly(at);
}
function to(id,push=true,auto=false,snap=false){
 id=String(id||'').replace(/^#/,'');
 const n=sectionOf(id);if(n<0)return;
 if(walking)toggleWalk(false);
 let el=get(id);
 const prior=at,priorEl=current,prevHidden=hidden,oldCorner=corner;
 corner=conf.room&&roomKeys.includes(id)?roomKeys.indexOf(id)+7:0;
 if(corner)doc.dataset.room=id;else delete doc.dataset.room;
 if(!auto&&!snap){if(M){if(autoRead)stopGuidedRead()}else if(!$('.readbar').hidden)get('guide-exit').click()}
 if(at!==n)unmask(false);at=n;hidden=false;doc.classList.remove('wide-view');doc.dataset.section=ids[at];
 doc.classList.toggle('has-scene',!!at);main.inert=!at;
 const hide=(node,value)=>node.classList.toggle('jr-current',!!value);
 all(':scope > .jr-current',main).forEach(o=>hide(o,false));
 let section=get(ids[at]);
 if(at===2){
  const dest=chapter.findIndex(q=>el&&q.contains(el));
  book=Math.max(0,dest);
  current=chapter[book];chapter.forEach((q,i)=>hide(q,i===book));
  if(M){
   if(book===4)section=current;
   else setStoryArt(current.dataset.art);
  }
  navpages(2,book);
 }else if(at===4){
  const idx=evs.findIndex(q=>el&&q.contains(el));
  episode=Math.max(0,idx);
  if(M&&['light-outro','interlude'].includes(id))section=el;
  else if(M)section=evs[episode];
  else evs.forEach((q,i)=>hide(q,i===episode));
  current=evs[episode];navpages(4,episode);
 }else{current=section;setpage.replaceChildren()}
 if(section&&at)hide(section,true);
 if(M&&section&&at){
  const scene=el?.closest('.sound-scene')||current;
  if(scene?.dataset.sound){currentSoundScene=scene;if(!auto)applyScene(scene)}
 }
 setpage.hidden=!setpage.children.length;
 if(el?.closest('details'))el.closest('details').open=true;
 if(!auto||priorEl!==current||prior!==at)main.scrollTop=0;
 const effective=corner?'#'+id:at?('#'+(id||ids[at])):'#cover';
 if(push&&location.hash!==effective)history.pushState(null,'',effective);
 buttons.forEach((b,i)=>{if(at===i)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current')});
 personFocus(profile);
 Q('archive').href=location.pathname+'?archive=1'+(at?effective:'');
 translate();
 if(prior!==at||snap||prevHidden||oldCorner!==corner||lens.classList.contains("room-fail"))fly(n,snap);
 else if(priorEl!==current&&!reduce.matches&&current)current.animate([{opacity:.28,transform:'translateX(16px)'},{opacity:1,transform:'none'}],{duration:380});
 if(!auto&&el&&section&&section!==el&&el!==current&&!chapter.includes(el)&&main.contains(el))requestAnimationFrame(()=>{if(main.contains(el)&&el.offsetHeight)main.scrollTop+=el.getBoundingClientRect().top-main.getBoundingClientRect().top-25});
 document.dispatchEvent(new Event('route:focus'));keyPage='';
}
function read(target,fraction){
 if(!target)return;
 const article=target.closest('article[id],section[id],.episodes>div[id]')||target;
 const id=article.id||target.closest('section')?.id;
 if(!id)return;
 if(keyPage!==id){to(id,false,true);keyPage=id;history.replaceState(null,'','#'+id)}
 const el=target.closest('.episodes>div')||target;
 const offset=Math.max(0,el.getBoundingClientRect().top-main.getBoundingClientRect().top+main.scrollTop-50),dist=Math.max(0,el.offsetHeight-main.clientHeight+110);
 if(el.id!==ids[at]&&at!==3)main.scrollTop=offset+dist*count(.0,(fraction-.15)/.78);
}
window.Route={to,read,current:()=>current,section:()=>ids[at]};
if(M){
 navigateTo=(hash,push=true)=>to(hash,push);
 updateScrollScene=()=>{scrollFrame=0};
 guidedScrollTarget=(config,t)=>{
  const i=Math.max(0,config.scenes.findLastIndex(s=>t>=(musicCues[s]?.start??Infinity)));
  const id=config.scenes[i],cue=musicCues[id];
  read(get(id),cue?(t-cue.start)/Math.max(.1,cue.end-cue.start):0);return 0;
 };
 alignSceneToCue=cue=>{if(cue){to(cue.scene,false,true);if(cue.art)setStoryArt(cue.art)}};
}
function advance(step){to(ids[(at+7+step)%7])}
Q('prev').onclick=()=>advance(-1);Q('next').onclick=()=>advance(1);
Q('exit').onclick=Q('home').onclick=()=>to('cover');
Q('hide').onclick=()=>expand(false);Q('open').onclick=()=>expand(true);
window.addEventListener('click',e=>{
 const a=e.target.closest('a[href^="#"]');if(!a||e.metaKey||e.ctrlKey||e.button||e.shiftKey||e.altKey)return;
 const id=a.hash.slice(1);if(sectionOf(id)<0)return;
 e.preventDefault();e.stopImmediatePropagation();to(id);
},true);
window.addEventListener('popstate',e=>{e.stopImmediatePropagation();to(location.hash,false)},true);
window.addEventListener('hashchange',()=>{if(location.hash!==('#'+keyPage))to(location.hash,false)});
window.addEventListener('keydown',e=>{
 if(e.target.closest('on-guestbook,dialog,input,textarea,select,[role="tablist"],.readbar,#player-dock,#dock,main button')||e.altKey||e.metaKey||e.ctrlKey)return;
 if(walking)return walkKey(e);
 if(e.key==='Escape'&&doc.classList.contains('view-only')){unmask(false);return}
 if(e.key==='Escape'&&(corner||at)&&!$('dialog[open]')&&!$('#dock:not([hidden]),#player-dock:not([hidden])')){e.preventDefault();to('cover');return}
 const step=(e.key==='ArrowLeft'?-1:e.key==='ArrowRight'?1:0);
 if(step){e.preventDefault();e.stopImmediatePropagation();advance(step)}
 if(e.key==='Home')to('cover');
},true);
let sw;
Q('strip').addEventListener('touchstart',e=>{sw=e.touches[0]},{passive:true});
Q('strip').addEventListener('touchend',e=>{if(!sw)return;const end=e.changedTouches[0],dx=end.clientX-sw.clientX;if(Math.abs(dx)>40&&Math.abs(dx)>Math.abs(end.clientY-sw.clientY))advance(dx<0?1:-1);sw=null},{passive:true});
const refreshAudio=()=>Q('audio').classList.toggle('on',all('audio').some(n=>!n.paused));
for(const event of ['play','pause','ended'])document.addEventListener(event,refreshAudio,true);
// A bookmark always wins. Restore only tab-local camera and reading position,
// never text being composed, a guest's name, player state or a playback URL.
const tabKey='on-room-v2-'+slug;
let resumeRoom;
if(!location.hash&&!location.search)try{
 const snap=JSON.parse(sessionStorage.getItem(tabKey));
 if(snap&&typeof snap.page==='string'&&sectionOf(snap.page)>=0)resumeRoom=snap;
}catch{}
const requested=location.hash.slice(1)||resumeRoom?.page||'cover';
to(sectionOf(requested)<0?'cover':requested,false,false,true);
if(resumeRoom){
 if(resumeRoom.daily&&outfits.every(o=>o.daily))setCostume(true);
 if(Number.isFinite(resumeRoom.scroll))requestAnimationFrame(()=>main.scrollTop=resumeRoom.scroll);
 if(requested!=='cover')history.replaceState(null,'','#'+requested)
}
function rememberRoom(){
 const page=corner?roomKeys[corner-7]:at?((at===2||at===4)&&current?.id||ids[at]):'cover';
 try{sessionStorage.setItem(tabKey,JSON.stringify({page,scroll:main.scrollTop,daily:daywear,camera:engine?.snapshot?.()}))}catch{}
}
window.addEventListener('notes:sleep',()=>{releaseAll();rememberRoom()});
window.addEventListener('pagehide',rememberRoom);
window.addEventListener('notes:wake',()=>{engine?.resize();translate()});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&!window.__notesSleeping)rememberRoom()});

stage.addEventListener('pointermove',e=>{
 if(e.pointerType!=='mouse'||e.buttons||!engine||reduce.matches||!lens.classList.contains('is-real'))return;
 const box=scope.getBoundingClientRect();
 if(e.target.closest('.jr-explore-bar,.jr-tools,.jr-dressing,.jr-labels,.jr-open'))return;
 engine.track(Math.max(-1,Math.min(1,2*(e.clientX-box.left)/box.width-1)),Math.max(-1,Math.min(1,2*(e.clientY-box.top)/box.height-1)));
},{passive:true});
stage.addEventListener('pointerleave',()=>engine?.track(0,0));
function retryScene(){
 if(sceneState==='loading')return;
 if(restoring){
  // Browser declined to restore a lost WebGL context. A reload is the
  // last resort in this one case. Preserve the current hash.
  location.reload();return;
 }
 if(!engine)loadScene();
}
function activateScene(instance){
 engine=instance;
 engine.people(peopleOn);
 if(daywear)engine.wardrobe(true);
 engine.select(profile);
 posterFX?.cancel();posterFX=null;
 const target=corner||at;
 // Never cover a flying 3D camera with the still fallback.
 for(const a of Q('prints').getAnimations())a.cancel();
 engine.change(target,!pendingTravel||!target||reduce.matches,!hidden);
 if(resumeRoom){
  const c=resumeRoom.camera;
  if(!pendingTravel&&target===c?.k){
   engine.restore?.(c);
   if(c.walk){toggleWalk(true);if(walking&&!engine.resume?.(c.walk))toggleWalk(false)}
  }
  resumeRoom=null;
 }
 setPoster(at);
 pendingTravel=false;reportScene('ready');
}
lens.addEventListener('notes:renderer',e=>{
 if(e.detail==='lost'&&engine){
  if(walking)toggleWalk(false);
  stopPanel();restoring=engine;engine=null;setPoster(at);reportScene('failed')
 }else if(e.detail==='restored'&&restoring){
  const previous=restoring;restoring=null;activateScene(previous);
 }
});
async function loadScene(){
 lens.dataset.attempt=String(++attempts);
 reportScene('loading');
 try{
  const lib=await import('./lens.js?v=93964814be'+(attempts>1?'&retry='+attempts:''));
  const fields=lib.acquire(conf);fields.catch(()=>{});
  if(!inspected){
 lib.inspect(conf,lens,scope,print,i=>{
  if(i===25){to('story');return}
  if(i>=20){choosePerson(i-20);return}
  if(i>=7)to(i===8?'cover':roomKeys[i-7]);else to(ids[i])
 },i=>i===25?T('经纪人 · 乐队故事','マネージャー · 物語','經紀人 · 樂團故事'):i>=20?names5[i-20]:i>=7?T(...roomWords[i-7]):T(...views[i].title)+'  ·  '+T(...names[i])+'  ↗',()=>engine,()=>corner);
   inspected=true;
  }
  activateScene(await lib.build(lens,scope,conf,project,reduce,false,fields));
 }catch(error){
  stopPanel();setPoster(at);console.warn('3D',error);
  engine=null;
  lens.classList.remove('is-real','flying');
  lens.querySelectorAll('canvas').forEach(canvas=>canvas.remove());
  reportScene('failed');
 }
}
if(qualityPref()==='auto'&&navigator.connection?.saveData&&manualMotion!=='on'){setPoster(at);reportScene('deferred')}
else loadScene();
window.addEventListener('notes:quality',e=>{
 if(sceneState==='deferred'&&['low','medium','high'].includes(e.detail))retryScene()
});
})();

// Keep visitor notes independent of the 3D engine and the archive view.
import('./guestbook.js?v=e405204eda').catch(err=>console.warn('Guestbook',err));
