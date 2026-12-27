'use strict';
window.mountTour = ({d,$,$$,motion,player,activeAudio,tr,pad,menu,person,openDock,startIcon,stopIcon,playing,current,shows,showDate})=>{
 const root=document.documentElement, body=document.body;
 const cover=$('#cover'), bar=$('.readbar'), range=$('.guide-lines input'), rail=$('#spine');
 const stories=$$('.chapters article'), pictures=$$('.still .frame'), ticks=$$('.still-ticks a');
 const sections=$$('main>section'), events=$$('.event');
 const clamp=(n,m=1)=>Math.max(0,Math.min(m,n)), smooth=t=>t*t*(3-2*t);
 const label=id=>menu.find(m=>m[0]===id)?.[1]||d.name;
 const text=(el,s)=>{if(el.textContent!==s)el.textContent=s};
 const title=el=>el.querySelector('h3')?.textContent||d.name;
 const qs=['静音导览','音源なし','靜音導覽'],listen=['随乐阅读','音楽と読む','隨樂閱讀'];
 const pauseText=['暂停阅读','一時停止','暫停閱讀'],resumeText=['继续阅读','再開する','繼續閱讀'];
 const mainAuto=['自动阅读','自動で読む','自動閱讀'];
 const absolute=el=>el.getBoundingClientRect().top+scrollY;
 let section='',pending=false,lastColor='',lastViewed=-1,transition=0;
 let follow=true,followTimer=null,currentScene=null,currentSong=-1,navBusy=false;
 let tour=null,run=false,raf=0,previous=0,speed=1,aim=null,flow=false,seekTo=null;
 const brightness={
  1:['#fbfdff','#eaf8fe','#c0dcef','#cde1f2','#e6edf9','#effaff','#d6f4fc','#fbfdff','#e4f4fc'],
  2:['#170e14','#27131e','#30111b','#180e1f','#241824','#180d15','#36121e','#160e14','#25131b'],
  5:['#fffdf6','#ffde54','#ffbd49','#ffdb5d','#ffe478','#fff5d8','#ffdc52','#fffdf6','#ffea86'],
  3:['#fffaff','#fbdeff','#e1e5ff','#efdeff','#ffe3fb','#fff5ff','#eae1ff','#fffaff','#ffe1fb']
 }[d.num].map(v=>v.slice(1).match(/../g).map(c=>parseInt(c,16)));
 const anchors=[$('#news'),$('#story'),...stories.slice(1),$('#members'),$('#events'),$('#music'),$('#live')];
 function tint(y){
  const positions=anchors.map(el=>el.getBoundingClientRect().top);
  let before=0;while(before<positions.length-1&&positions[before+1]<y)before++;
  const after=Math.min(positions.length-1,before+1), a=brightness[before],b=brightness[after];
  const ratio=smooth(clamp((y-positions[before])/(positions[after]-positions[before]||1)));
  const value='rgb('+a.map((v,i)=>Math.round(v+(b[i]-v)*ratio)).join(',')+')';
  if(value===lastColor)return;
  lastColor=value;root.style.setProperty('--wash-page',value);$('meta[name="theme-color"]').content=value;
 }
 function focusStory(i){
  if(i===lastViewed)return;
  lastViewed=i;
  pictures.forEach((img,n)=>img.classList.toggle('current',i===n));
  stories.forEach((el,n)=>el.classList.toggle('in-focus',i===n));
  ticks.forEach((el,n)=>el.setAttribute('aria-current',String(n===i)));
  $('#chcount').textContent=pad(i+1)+' / 04';
 }
 function inView(){
  pending=false;
  if(window.onSet){
   if(!window.Route)return;
   section=Route.section();body.dataset.place=section;
   const panel=Route.current();
   if(section==='story')focusStory(Math.max(0,stories.indexOf(panel)));
   if(!panel||tour||!follow||navBusy||panel===currentScene)return;
   currentScene=panel;clearTimeout(followTimer);
   if(!panel.dataset.cue)return;
   const index=+panel.dataset.cue;
   followTimer=setTimeout(()=>{
    if(!follow||tour||currentScene!==panel||section==='cover')return;
    const running=!activeAudio().paused;
    if(current().selected!==index&&(!running||player.hasSource(index)))player.select(index,running);
   },360);return;
  }
  const y=innerHeight*.46,progress=clamp(scrollY/Math.max(1,root.scrollHeight-innerHeight));
  $('#progress').style.transform='scaleX('+progress+')';
  rail.style.setProperty('--pct',progress.toFixed(4));
  text($('#spine b'),pad(Math.round(progress*100)));
  const place=sections.filter(s=>s.getBoundingClientRect().top<=y).at(-1)||cover;
  if(section!==place.id){
   section=place.id;body.dataset.place=section;
   $$('#nav a').forEach(a=>a.classList.toggle('active',a.hash==='#'+section));
   text($('#spine span'),label(section));
  }
  tint(y);
  const chapter=stories.filter(el=>el.getBoundingClientRect().top<=y).at(-1)||stories[0];
  if(!tour||tour.group!=='story')focusStory(stories.indexOf(chapter));
  if(section==='story'&&!motion.matches){
   const progress=clamp((y-chapter.getBoundingClientRect().top)/Math.max(1,chapter.offsetHeight));
   $('.still').style.setProperty('--drift',((progress-.5)*4).toFixed(2)+'%');
  }
  const part=section==='events'?(events.filter(el=>el.getBoundingClientRect().top<=y).at(-1)||events[0]):section==='story'?chapter:place;
  if(tour||!follow||navBusy||part===currentScene)return;
  currentScene=part;clearTimeout(followTimer);
  if(!part?.dataset.cue)return;
  const song=Number(part.dataset.cue);
  if(song===currentSong||section==='cover'&&activeAudio().paused)return;
  followTimer=setTimeout(()=>{
   if(tour||!follow||currentScene!==part||navBusy)return;
   currentSong=song;
   const running=!activeAudio().paused;
   if(running&&!player.hasSource(song))return;
   if(current().selected!==song)player.select(song,running);
  },400);
 }
 function refresh(){if(!pending){pending=true;requestAnimationFrame(inView)}}
 for(const ev of ['scroll','resize'])window.addEventListener(ev,refresh,{passive:true});
 document.addEventListener('toggle',e=>{
  if(e.target.tagName==='DETAILS'){
   if(!e.target.open&&tour?.parts.some(p=>e.target.contains(p.el)))exit();
   refresh();
  }
 },true);

 // Cues use the actual duration of a loaded file. Each silent scene has an
 // independent reading time, so a missing track cannot stall the tour.
 function program(){
  const groups=[];
  const item=(el,song,seconds,name,extra={})=>({el,song,seconds,name,...extra});
  const add=(group,parts)=>{if(parts.length)groups.push({group,parts})};
  add('story',stories.map((el,i)=>item(el,Number(el.dataset.cue),clamp(el.querySelector('p').textContent.length/6.6+4,20),()=>title(el),{art:i,offset:[.07,.16,.48,.64][i]})));
  const membersSong=Number($('#members').dataset.cue);
  add('members',d.members.map((m,i)=>item($('#profile'),membersSong,9,()=>m.name,{member:i})));
  events.forEach((el,idx)=>{
   const e=d.events[idx],song=e.cue;
   const parts=[item($('.event-main',el),song,14,()=>e.title)];
   if($('details',el).open)$$('.episodes>div',el).filter(p=>p.querySelector('p')).forEach(ep=>{
    parts.push(item(ep,song,Math.max(9,Math.min(22,$('p',ep).textContent.length/6+2)),()=>$('b',ep).textContent));
   });
   add('events',parts);
  });
  const pick=current().selected;
  add('music',[item($('.deck'),pick,10,()=>d.tracks[pick].title)]);
  const live=[];
  shows().forEach((entries,tab)=>entries.forEach((e,idx)=>live.push(item($('.ticket'),Number($('#live').dataset.cue),6.2,()=>e.title,{tab,idx}))));
  add('live',live);
  return groups;
 }
 function layout(partList){
  let length=0;
  for(const p of partList){p.a=length;length+=p.seconds;p.b=length}
  for(const p of partList){p.start=p.a/length;p.end=p.b/length}
  return length;
 }
 function placement(p){
  const h=p.el.offsetHeight,top=absolute(p.el),nav=$('header').offsetHeight;
  const free=innerHeight-nav-110;
  let y=top-nav-Math.max(15,(free-h)*.47);
  if('art'in p&&innerWidth>680)y=top-nav-18;
  const distance=Math.max(0,h-free+28);
  return [Math.max(0,y),distance];
 }
 function updateUi(){
  body.classList.toggle('tour-active',!!tour);
  body.classList.toggle('tour-playing',run);
  bar.hidden=!tour;
  $$('.auto').forEach(b=>{
   const here=b.closest('section'), target=here?.id||null;
   const same=tour&&(!target||target===tour.group||target==='cover'&&tour.group==='story');
   const pressed=!!(same&&run);
   let title=tr(pressed?pauseText:same?resumeText:mainAuto);
   if(b.closest('.episode-transport')&&!same)title=tr(['逐话阅读','エピソードを読む','逐話閱讀']);
   b.setAttribute('aria-label',title);b.setAttribute('aria-pressed',pressed);
   b.innerHTML=(pressed?stopIcon:startIcon)+(bar.contains(b)?'':'<span>'+title+'</span>');
  });
  $$('.sync').forEach(b=>{b.setAttribute('aria-pressed',follow);b.textContent=tr(['章节选曲','章に合わせる','章節選曲'])+'　'+(follow?'ON':'OFF')});
  if(!tour)return;
  const p=tour.parts[tour.index];
  $('.guide-speed').hidden=tour.audio;
  $('.guide-speed').textContent=speed+'×';
  $('#guide-back').disabled=!tour.g&&!tour.index;
  $('#guide-next').disabled=tour.g===tour.all.length-1&&tour.index===tour.parts.length-1;
  text($('.guide-info b'),label(tour.group)+'  '+pad(tour.index+1)+' / '+pad(tour.parts.length)+'   ·   '+p.name());
  text($('.guide-info span'),tr(tour.audio?listen:qs)+'  /  '+d.tracks[p.song].title);
  range.setAttribute('aria-label',tr(['阅读进度','読書の進捗','閱讀進度']));
  $('#guide-exit').setAttribute('aria-label',tr(['退出导览','ガイド終了','退出導覽']));
  $('.guide-speed').setAttribute('aria-label',tr(['阅读速度','読む速度','閱讀速度'])+' '+speed+'×');
 }
 function mark(){
  $('#ticks').replaceChildren(...tour.parts.map((p,i)=>{
   const tick=document.createElement('i');
   tick.style.flexGrow=String(p.seconds);
   tick.style.setProperty('--portion','0');
   tick.title=p.name();return tick;
  }));
 }
 function position(now,instant=false){
  const p=tour.parts[tour.index],local=clamp(now);
  const total=p.start+(p.end-p.start)*local;
  range.value=Math.round(total*1000);
  const cue=$('#ticks').children[tour.index];cue.style.setProperty('--portion',local);
  if(instant)Array.from($('#ticks').children).forEach((t,i)=>{if(i!==tour.index)t.style.setProperty('--portion',i<tour.index?1:0)});
  if(window.onSet){window.Route?.read(p.el,local);return}
  const [start,dist]=placement(p);
  let goal=start+dist*smooth(clamp((local-.04)/.85));
  const next=tour.parts[tour.index+1];
  if(next&&next.el!==p.el&&!motion.matches){
   const after=placement(next)[0];
   const mix=smooth(clamp((local-.69)/.31));
   goal=goal+(after-goal)*mix;
  }
  if(motion.matches)goal=Math.round(goal);
  aim=instant||aim===null||motion.matches?goal:aim+(goal-aim)*.15;
  if(Math.abs(scrollY-aim)>.6)window.scrollTo({top:aim,behavior:'instant'});
 }
 function clip(p){
  const audio=activeAudio(),total=audio.duration;
  if(!Number.isFinite(total)||total<=0)return null;
  if(tour.group==='events'||tour.group==='members'||tour.group==='live'){
   const length=tour.group==='events'&&tour.parts.length>1?total:Math.min(total,tour.duration);
   const base=tour.group==='members'?(total-length)*.23:tour.group==='live'?(total-length)*.82:0;
   return [base+p.start*length,(p.end-p.start)*length];
  }
  const length=Math.min(total,p.seconds*1.45);
  return [(total-length)*(p.offset??.26),length];
 }
 function locate(){
  if(!tour||!tour.audio||seekTo===null)return;
  const part=tour.parts[tour.index],bounds=clip(part);
  if(!bounds)return;
  const t=bounds[0]+seekTo*bounds[1];seekTo=null;
  if(Math.abs(activeAudio().currentTime-t)>.13)player.seek(t);
 }
 function startPart(g,index,frac=0,instant=false,continuous=false){
  if(!tour)return;
  const group=tour.all[g];
  if(!group){exit(true);return}
  clearTimeout(followTimer);
  if(tour.g!==g){
   tour.g=g;tour.group=group.group;tour.parts=group.parts;tour.duration=layout(group.parts);
   mark();
  }
  tour.index=index;tour.fraction=clamp(frac);
  const p=tour.parts[index];
  if(p.art!=null)focusStory(p.art);
  if(p.member!=null&&p.member!==current().member)person(p.member);
  if(p.idx!=null&&(p.tab!==current().liveTab||p.idx!==current().liveIndex))showDate(p.tab,p.idx);
  $$('.episodes>div.is-reading').forEach(el=>el.classList.remove('is-reading'));
  if(p.el.closest('.episodes'))p.el.classList.add('is-reading');
  const same=current().selected===p.song;
  tour.audio=player.hasSource(p.song);
  const contiguous=continuous&&same&&tour.audio&&!activeAudio().paused&&index>0&&tour.group!=='story';
  flow=true;
  if(!same)player.select(p.song,run&&tour.audio);
  else if(!contiguous&&tour.audio&&run&&activeAudio().paused)player.select(p.song,true);
  flow=false;
  seekTo=contiguous||!tour.audio?null:tour.fraction;locate();
  previous=0;
  const snap=instant||motion.matches||!run;
  if(!snap)aim=scrollY;
  position(frac,snap);
  Array.from($('#ticks').children).forEach((tick,i)=>{if(i!==index)tick.style.setProperty('--portion',i<index?1:0)});
  refresh();
  updateUi();
 }
 function move(step,continuous=false){
  if(!tour)return;
  let g=tour.g,i=tour.index+step;
  if(i<0){if(!g)return;g--;i=tour.all[g].parts.length-1}
  if(i===tour.parts.length&&step>0){g++;i=0}
  startPart(g,i,0,false,continuous);
 }
 function loop(t){
  raf=0;if(!run||!tour)return;
  const p=tour.parts[tour.index],audio=activeAudio();
  if(tour.audio){
   locate();
   const bounds=clip(p);
   if(bounds&&!audio.seeking&&!audio.paused&&seekTo===null)tour.fraction=clamp((audio.currentTime-bounds[0])/bounds[1]);
  }else if(previous)tour.fraction+=Math.min(.15,(t-previous)/1000)*speed/p.seconds;
  previous=t;
  if(tour.fraction>=.9998)move(1,true);else position(tour.fraction);
  if(run&&!raf)raf=requestAnimationFrame(loop);
 }
 function pause(alsoAudio=true){
  if(!run)return;
  run=false;cancelAnimationFrame(raf);raf=previous=0;
  if(tour?.audio&&alsoAudio)player.pause();
  updateUi();
 }
 function resume(){
  if(!tour||run)return;
  run=true;previous=0;
  if(tour.audio&&activeAudio().paused)player.select(tour.parts[tour.index].song,true);
  updateUi();if(!raf)raf=requestAnimationFrame(loop);
 }
 function exit(alsoAudio=false){
  if(!tour)return;
  pause(alsoAudio);tour=null;seekTo=null;aim=null;
  $$('.episodes>div.is-reading').forEach(el=>el.classList.remove('is-reading'));
  currentScene=null;currentSong=-1;updateUi();refresh();
 }
 function manual(){follow=false;clearTimeout(followTimer);exit();updateUi()}
 function toggle(event){
  const b=event.currentTarget,clicked=b.closest('section');
  const where=clicked?.id||section;
  const id=['cover','news',''].includes(where)?'story':where;
  const evt=b.closest('.event');
  if(tour&&(!clicked||(id===tour.group&&(!evt||evt.contains(tour.parts[0].el))))){run?pause():resume();return}
  exit();follow=true;clearTimeout(followTimer);
  const all=program();
  let g=all.findIndex(a=>a.group===id&&(!evt||evt.contains(a.parts[0].el)));
  if(g<0)g=0;
  let i=0;
  if(where==='story')i=Math.max(0,lastViewed);
  if(where==='members')i=current().member;
  if(where==='live')i=Math.max(0,all[g].parts.findIndex(p=>p.tab===current().liveTab&&p.idx===current().liveIndex));
  if(evt&&b.closest('details'))i=Math.min(1,all[g].parts.length-1);
  tour={all,g:-1};run=true;aim=scrollY;
  if(!$('#dock').hidden)openDock(false);
  startPart(g,i);if(!raf)raf=requestAnimationFrame(loop);
 }
 $$('.auto').forEach(b=>b.onclick=toggle);
 $$('.sync').forEach(b=>b.onclick=()=>{follow=!follow;exit();currentScene=null;currentSong=-1;updateUi();refresh()});
 $('#guide-back').onclick=()=>move(-1);$('#guide-next').onclick=()=>move(1);
 $('#guide-exit').onclick=()=>exit(true);
 $('.guide-speed').onclick=()=>{speed=({1:1.5,1.5:2,2:.75,'.75':1})[speed]||1;updateUi()};
 range.oninput=()=>{
  if(!tour)return;
  const progress=range.valueAsNumber/1000;
  const i=Math.max(0,tour.parts.findLastIndex(p=>p.start<=progress)),p=tour.parts[i];
  startPart(tour.g,i,clamp((progress-p.start)/(p.end-p.start)),true);
 };
 document.addEventListener('click',e=>{
  if(tour&&!e.target.closest('.auto,.readbar,.sync,.open-player,#dock,.tools,.notes-audio,.player')&&e.target.closest('a,button,summary'))exit(true);
 },true);
 document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
 for(const type of ['wheel','touchmove'])window.addEventListener(type,e=>{
  if(tour&&!(e.target instanceof Element&&e.target.closest('input,.readbar,#dock'))){exit(false)}
 },{passive:true});
 window.addEventListener('keydown',e=>{
  if(e.target.closest('input,button,select'))return;
  if(['PageUp','PageDown','Home','End','ArrowUp','ArrowDown'].includes(e.key))exit();
  if(e.key===' '&&tour){e.preventDefault();run?pause():resume()}
 });
 function sourceChanged(){if(tour&&!flow)manual();playing()}
 for(const ev of ['loadedmetadata','playing','pause','ended','error','emptied','seeked'])document.addEventListener(ev,e=>{
  if(e.target!==activeAudio())return;
  if(ev==='playing'&&$('#dock').hidden&&!tour&&section!=='music')openDock(true,false);
  if(!tour||flow)return;
  if(ev==='error'||(ev==='emptied'&&!player.hasSource(current().selected))){
   tour.audio=false;seekTo=null;previous=0;updateUi();return;
  }
  if(ev==='loadedmetadata'){if(!tour.audio){tour.audio=true;seekTo=tour.fraction;updateUi()}locate()}
  if(ev==='playing'&&!run)resume();
  if(ev==='pause'&&e.target.paused&&!e.target.ended&&tour.audio&&e.target.readyState)pause(false);
  if(ev==='ended'&&run&&tour.audio){player.pause();move(1,true)}
  if(ev==='seeked'&&tour.audio&&seekTo===null){
   const value=e.target.currentTime;
   if(['members','live','events'].includes(tour.group)){
    const j=tour.parts.findIndex(row=>{const b=clip(row);return b&&b[0]<=value+.001&&value<b[0]+b[1]});
    if(j!==-1&&j!==tour.index){const b=clip(tour.parts[j]);startPart(tour.g,j,(value-b[0])/b[1],true,true)}
   }
   const bounds=clip(tour.parts[tour.index]);if(bounds){tour.fraction=clamp((value-bounds[0])/bounds[1]);position(tour.fraction,true)}
  }
 },true);
 function reveal(){
  const els=$$('.section-title,.story-lead,.chapters article,.music-grid,.event-main,.event-index,.episodes>div,.ticket,#portraits,.profile,.bulletin');
  if(motion.matches||!('IntersectionObserver' in window))return;
  const io=new IntersectionObserver(entries=>entries.forEach(e=>{
   if(e.isIntersecting){e.target.classList.remove('waiting');io.unobserve(e.target)}
  }),{rootMargin:'0px 0px 20px 0px'});
  els.forEach(el=>{el.classList.add('arrival');if(el.getBoundingClientRect().top>innerHeight||el.closest('details:not([open])')){el.classList.add('waiting');io.observe(el)}});
 }
 const wipe=$('#wipe');
 function navigate(id,push){
  if(window.onSet){window.Route?.to(id,push);return}
  const target=document.getElementById(id||'top');if(!target)return;
  const seq=++transition;
  navBusy=true;clearTimeout(followTimer);exit(true);
  const dest=target.closest('section')?.id||'cover';
  text($('.wipe-name span'),target.matches('.event,.chapters article')?title(target):label(dest));
  const arrive=()=>{
   if(seq!==transition)return;
   target.closest('details')?.setAttribute('open','');
   $$('.waiting',target).slice(0,2).forEach(n=>n.classList.remove('waiting'));target.classList.remove('waiting');
   target.scrollIntoView({behavior:'instant',block:'start'});
   if(push&&location.hash!=='#'+id)history.pushState(null,'','#'+id);
   target.tabIndex=-1;target.focus({preventScroll:true});
   navBusy=false;currentScene=null;inView();
  };
  if(motion.matches){arrive();return}
  wipe.classList.remove('swipe');void wipe.offsetWidth;wipe.classList.add('swipe');
  setTimeout(arrive,325);setTimeout(()=>{if(seq===transition)wipe.classList.remove('swipe')},790);
 }
 document.addEventListener('click',e=>{
  const link=e.target.closest('a[href^="#"]');
  if(!link||e.defaultPrevented||e.button||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
  const id=link.hash.slice(1);if(!document.getElementById(id))return;
  e.preventDefault();navigate(id,true);
 });
 window.addEventListener('popstate',()=>navigate(location.hash.slice(1),false));
 if(location.hash)document.getElementById(location.hash.slice(1))?.scrollIntoView({behavior:'instant'});
 if(window.onSet)document.addEventListener("route:focus",inView);else reveal();inView();updateUi();
 return {manual,exit,sourceChanged,translate:()=>{if(tour)mark();updateUi();refresh()}};
};
