(() => {
'use strict';
const d = JSON.parse(document.getElementById('data').textContent);
const $ = (s,root=document)=>root.querySelector(s);
const $$ = (s,root=document)=>Array.from(root.querySelectorAll(s));
const pad=n=>String(n).padStart(2,'0');
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
// "until" is the first instant after the published window, with a UTC offset.
let endTimer;
function refreshEnded(){
 clearTimeout(endTimer);
 const now=Date.now();
 let next=Infinity;
 for(const row of $$('#bulletins .bulletin[data-until]')){
  const end=Date.parse(row.dataset.until);
  // Keep expiry labels for every deadline. Only in-person listings lose their accent.
  row.querySelector('.end-label').hidden=!(now>=end);
  row.classList.toggle('is-ended',row.hasAttribute('data-offline')&&now>=end);
  if(end>now)next=Math.min(next,end);
 }
 if(Number.isFinite(next))endTimer=setTimeout(refreshEnded,Math.min(next-now,2147483647));
}
document.addEventListener('visibilitychange',refreshEnded);
window.addEventListener('pageshow',refreshEnded);
const keys=['zh-Hans','ja','zh-Hant'];
let lang=/^zh.*(TW|HK|MO|Hant)/i.test(navigator.language)?2:/^zh/i.test(navigator.language)?0:1;
try{let p=keys.indexOf(localStorage.getItem('on-language'));if(p>=0)lang=p}catch{}
const tr=a=>Array.isArray(a)?a[lang]:a;
const T=(...v)=>{if(v.length===1)v=v[0];if(!Array.isArray(v))return esc(v);
 return '<span data-text="'+esc(JSON.stringify(v))+'">'+esc(tr(v))+'</span>'};
const out=(url,label,cl='out')=>url?'<a class="'+cl+'" target="_blank" rel="noopener noreferrer" href="'+esc(url)+'">'+label+'<span aria-hidden="true"> ↗</span></a>':'';
const svg=(path,view='0 0 24 24')=>'<svg aria-hidden="true" viewBox="'+view+'" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round">'+path+'</svg>';
const arrow=svg('<path d="M3 12h17m-7-7 7 7-7 7"/>');
const music=svg('<path d="M9 17V5l11-2v12M9 9l11-2"/><ellipse cx="5.6" cy="17.5" rx="3.4" ry="2.7"/><ellipse cx="16.6" cy="15.5" rx="3.4" ry="2.7"/>');
const globe=svg('<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 0 0 18 14 14 0 0 0 0-18Z"/>');
const angles=svg('<path d="m4 8 8 8 8-8"/>');
const logo='logo'+d.num+'.webp';
const marks={
 1:'<circle cx="16" cy="16" r="12"/><path d="M21 6 18 18 10 26l3-13ZM2 16h5m18 0h5M16 2v4m0 20v4"/>',
 2:'<path d="M22 4a13 13 0 1 0 6 17 12 12 0 0 1-6-17Z"/><path d="M23 8v7m-3-3h6"/>',
 5:'<path d="m2 14 7-2L5 2l10 8 7-7-1 10 9 2-9 5 2 10-10-8-8 5 4-10Z" fill="currentColor"/>',
 3:'<path d="M3 7h4V4h6v4h6V4h6v3h4v9h-4v4h-4v4h-3v3h-4v-3h-3v-4H7v-4H3Z" fill="currentColor"/>'
};
const badge=svg(marks[d.num],'0 0 32 32');
const menu=[['news','News'],['story','Story'],['members','Members'],['events','Events'],['music','Music'],['live','Live']];
const themeLabels={
 1:['雨后的笔记','雨上がりのノート','雨後的筆記'],
 2:['假面舞会','仮面舞踏会','假面舞會'],
 5:['一家人的排练室','ファミリーの練習室','一家人的排練室'],
 3:['从屏幕那边来','画面の向こうから','從螢幕那邊來']
};
const names={'mygo':'MyGO!!!!!','ave-mujica':'Ave Mujica','ikka':'一家Dumb Rock!','yumemita':'夢限大みゅーたいぷ','millsage':'millsage'};
const homepage='https://millsage-website.onrender.com/';
const related=Object.entries(names).filter(([s])=>s!==d.slug).map(([s,n])=>'<a href="'+(s==='millsage'?homepage:location.pathname.endsWith('/'+d.slug)?s:s+'.html')+'">'+n+' ↗</a>').join('');
const official='https://bang-dream-on.bushimo.jp/character/'+d.ident+'/';
const title=(id,subtitle)=>'<div class="section-title"><div><small>'+pad(menu.findIndex(k=>k[0]===id)+1)+' / '+T(subtitle)+'</small><h2>'+menu.find(k=>k[0]===id)[1]+'</h2></div><div class="rule"></div>'+badge+'</div>';
const arrows=(k,n=1,total=3)=>'<div class="arrows" id="'+k+'"><button class="prev" aria-label="Previous">'+arrow+'</button><span class="count">'+pad(n)+' / '+pad(total)+'</span><button class="next" aria-label="Next">'+arrow+'</button></div>';
const auto=()=>'<button class="auto" aria-pressed="false"></button>';
const act=(href,label)=>'<a class="cta" href="#'+href+'">'+label+arrow+'</a>';
const cue=(id)=>'<button class="cue" data-song="'+id+'">'+music+'<span>'+esc(d.tracks[id]?.title)+'</span></button>';
const listLinks=rows=>rows.map(row=>'<a href="'+esc(row.at(-1))+'" target="_blank" rel="noopener noreferrer"><small>'+esc(row[0])+'</small><b>'+esc(row.slice(1,-2).join(' · '))+'</b><time>'+esc(row.at(-2))+' ↗</time></a>').join('');
const art=(daily=false)=>d.order.map((idx,p)=>'<img class="person at'+p+'" alt="'+esc(d.members[idx].name)+'" src="'+d.members[idx].key+(daily?'_2':'')+'.webp">').join('');
const symbol=()=>{
 if(d.num===2)return '<svg class="ornament" viewBox="0 0 600 600" fill="none" stroke="currentColor"><circle cx="300" cy="300" r="286"/><circle cx="300" cy="300" r="276"/>'+Array.from({length:24},(_,i)=>'<g transform="rotate('+i*15+' 300 300)"><path d="M300 24Q370 121 300 228Q230 121 300 24ZM300 13v260"/><circle cx="300" cy="66" r="8"/><path d="m300 34 13 22-13 16-13-16Z"/></g>').join('')+'</svg>';
 if(d.num===1)return '<svg class="ornament" viewBox="0 0 600 600" fill="none" stroke="currentColor"><circle cx="300" cy="300" r="263"/><circle cx="300" cy="300" r="251" stroke-dasharray="1 7" stroke-width="6"/><circle cx="300" cy="300" r="209"/><path d="M300 0v600M0 300h600M150 440l108-195L458 139 351 345Z"/><path stroke-width="2" d="m235 44 6 26m-83 0 14 26m267 440-18-28M94 180l-30-15M40 337l-29 4"/></svg>';
 if(d.num===5)return '<div class="ornament"></div>';
 return '<div class="ornament"><span>✦</span><span>✧</span><span>✦</span><span>✦</span><span>♡</span></div>';
};
const root=document.createElement('div');root.id='top';document.body.append(root);
let guide;
let member=0,daily=false,slide=0,selected=0,newsFilter='all',more=false,liveTab=0,liveIndex=0,filter=0;
const fact=['事关剧情结局，展开阅读','結末を含む記録を開く','含劇情結局，展開閱讀'];
const playerLabel=['听歌','聴く','聽歌'];
const chapterSongs=({1:[0,3,3,2],2:[0,1,2,3],3:[0,1,2,3],5:[0,1,2,3]})[d.num].map(i=>d.cueMap[i]);
if(d.num===3)chapterSongs[2]=d.tracks.findIndex(t=>t.id===3423330937 && t.title==='in my words');
const motion=matchMedia('(prefers-reduced-motion: reduce)');
const stopIcon=svg('<path stroke-width="4" d="M8 5v14M16 5v14"/>');
const startIcon=svg('<path fill="currentColor" d="M6 4v16l13-8Z"/>');
const byline=T('非官方粉丝站','非公式ファンサイト','非官方粉絲站');
const videos={
 '春日影 (MyGO!!!!! ver.)':'ZsvJUh03MwI','迷星叫':'w-Gvclnnfpc','詩超絆':'wJ-OebTVyvk','叶有灯':'HsOzjCTz_SQ',
 '黒のバースデイ':'WIhtJ7eJ-oI','Symbol I : △':'2O5C0mJx0Fs','KiLLKiSS':'l3iJTA7lmH8','BADDY BADDY':'DdJcldvN3Ck',
 'ホーミー・タイッ！！':'yEceBm82tt0','Keep on Riddim':'h0QJo5XjosA','ジャイアント・キラー・チューン':'JUMtHFw4a2I','ピースフル・ピーシーズ！':'v8iMgOM5Lnc','アイライク・ユアライク':'NhrF8malA_c',
 '夢現妄想世界':'GB2MEvY2sQk','エンプティパペット':'A3lRSM6v44c','in my words':'YzKXbj8mCY8','チューニング':'rkpYy32ik7E','うちゅうのふしぎ':'Ps8vxSKsbOc','Calling':'HuyK2j3EH7Y'
};
const videoID=t=>videos[t.title]||t.ref?.match(/^https:\/\/www\.youtube\.com\/watch\?v=([\w-]{11})$/)?.[1];
const videoAction=(i,hero=false)=>videoID(d.tracks[i])?'<button class="'+(hero?'hero-film':'official-video')+'" data-video="'+i+'">'+startIcon+(hero?'OFFICIAL VIDEO':'YouTube')+'</button>':'';
const screen=document.createElement('dialog');
screen.id='tour-screen';
screen.setAttribute('aria-labelledby','video-title');
screen.innerHTML='<div><b id="video-title"></b><a target="_blank" rel="noopener noreferrer">YouTube ↗</a><button aria-label="Close">×</button></div>';
document.body.append(screen);
document.addEventListener('click',e=>{
 const btn=e.target.closest('[data-video]');
 if(!btn)return;
 const t=d.tracks[Number(btn.dataset.video)],id=videoID(t);
 if(!id)return;
 guide?.exit(true);
 const frame=document.createElement('iframe');
 frame.src='https://www.youtube-nocookie.com/embed/'+id+'?playsinline=1&rel=0';
 frame.allow='encrypted-media; fullscreen; picture-in-picture';
 frame.allowFullscreen=true;
 frame.referrerPolicy='strict-origin-when-cross-origin';
 frame.title=d.name+' — '+t.title;
 $('#video-title').textContent=frame.title;
 $('a',screen).href='https://www.youtube.com/watch?v='+id;
 screen.append(frame);screen.showModal();
});
$('button',screen).onclick=()=>screen.close();
screen.onclose=()=>screen.querySelector('iframe')?.remove();
screen.onclick=e=>{if(e.target===screen)screen.close()};

root.innerHTML=`
<header><div class="bar">
 <a href="./" class="brand" aria-label="Our Notes · Home">${badge}<span>Our Notes</span></a>
 <nav id="nav">${menu.map(([id,name])=>'<a href="#'+id+'">'+name+'</a>').join('')}</nav>
 <div class="tools"><label>${globe}<select aria-label="Language"><option value="0">简体中文</option><option value="1">日本語</option><option value="2">繁體中文</option></select>${angles}</label>
 <button class="open-player" aria-controls="dock" aria-expanded="false">${music}<span>${T(playerLabel)}</span></button>
 <button id="mobile" aria-controls="nav" aria-label="Menu" aria-expanded="false">${svg('<path d="M3 6h18M3 12h18M3 18h18"/>')}</button></div>
 </div><div id="progress"></div></header>
<main>
<section id="cover" data-cue="${d.cueMap[0]}">
 <div class="scene">${symbol()}<div class="ensemble">${art()}</div><div class="wash"></div></div>
 <div class="cover-copy">
 <small>BanG Dream! &nbsp; / &nbsp; ${byline}</small>
 <h1 aria-label="${esc(d.name)}"><span aria-hidden="true"></span></h1>
 <p>${T(d.tagline)}</p><div class="actions">${act('story',T('阅读乐队故事','物語を読む','閱讀樂團故事'))}${auto()}</div>${videoAction(0,true)}
 </div>
 <div class="folio"><button id="hold" aria-label="Pause slides"></button>${arrows('gallery')}<span id="caption"></span></div>
 <a class="scroll-down" href="#news">SCROLL ${arrow}</a>
</section>
<section id="news" class="wrap">${title('news',['近期动态','お知らせ','近期動態'])}
 <div id="newsFilter" class="filters"></div><div id="bulletins"></div><button id="more" class="more"></button>
</section>
<section id="story" class="tinted" data-cue="${d.cueMap[0]}"><div class="wrap">
 ${title('story',['乐队故事','バンドストーリー','樂團故事'])}
 <div class="story-lead"><h3 lang="ja">${esc(d.storyTitle)}</h3><p>${T(d.intro)}</p></div>
 <div class="mobile-read">${auto()}</div>
 <div class="story-body"><div class="sticky"><div class="still">${d.art.map((a,i)=>'<img class="frame'+(i?'':' current')+'" loading="lazy" src="'+a+'" alt="">').join('')}</div>
 <div class="still-ticks">${d.art.map((a,i)=>'<a href="#ch'+i+'" aria-label="Chapter '+(i+1)+'"></a>').join('')}</div><div class="under"><small id="chcount">01 / 04</small>${auto()}</div></div>
 <div class="chapters">${d.chapters.map((c,i)=>`<article id="ch${i}" data-cue="${chapterSongs[i]}"><img class="inline-still" loading="lazy" src="${d.art[i]}" alt=""><small>CHAPTER ${pad(i+1)}</small><h3>${T(c.title)}</h3><p>${T(c.body)}</p><div class="under">${cue(chapterSongs[i])}${out(c.url,T('读原章','資料を読む','讀原章'))}</div></article>`).join('')}</div></div>
 <details class="archive"><summary>${T('分话目录','エピソード一覧','分話目錄')} · ${d.book.length}</summary><div class="book">${listLinks(d.book)}</div></details>
</div></section>
<section class="wrap" id="members" data-cue="${d.cueMap[1]}">${title('members',['五人的声音','五人の音','五人的聲音'])}
 <div id="portraits">${d.members.map((m,i)=>`<button style="--color:${m.color}" data-member="${i}"><span class="portrait"><img loading="lazy" src="${m.key}.webp" alt=""></span><small>${esc(m.role)}</small><strong>${esc(m.alias||m.name)}</strong></button>`).join('')}</div>
 <div class="profile" id="profile"><div class="portrait-full"><img loading="lazy" id="character" alt=""><button id="pose"></button></div>
 <div class="profile-copy"><div class="bio" aria-live="polite"></div><div class="under">${arrows('memberswitch',1,5)}${auto()}</div></div></div>
</section>
<section id="events" class="tinted"><div class="wrap">${title('events',['活动记录','活動記録','活動紀錄'])}
 <div class="event-index">${d.events.map((e,i)=>'<a href="#evt'+e.id+'">'+pad(i+1)+' · '+esc(e.title)+' ↓</a>').join('')}</div>
 ${d.events.map((e,i)=>`<article class="event" id="evt${e.id}" data-cue="${e.cue}">
  <div class="event-main"><div class="event-art"><img loading="lazy" alt="" src="${e.art}"></div>
  <div><small>OUR NOTES　/　${esc(d.members[e.member]?.name)}</small><h3 lang="ja">${esc(e.title)}</h3><time>${esc(e.schedule)} JST</time><p>${T(e.body)}</p>
  <div class="under">${cue(e.cue)}${out(e.url,T('活动资料','イベント資料','活動資料'))}</div></div></div>
  <details class="archive"><summary>${T(fact)} · ${e.book.length}</summary><div class="episode-transport"><span>${music} ${esc(e.track)}</span>${auto()}</div><div class="book episodes">${e.book.map((r,k)=>`<div id="ep${e.id}-${k}"><a target="_blank" rel="noopener noreferrer" href="${esc(r.at(-1))}"><small>${esc(r[0])}</small><b>${esc(r.slice(1,-2).join(' · '))}</b><time>${esc(r.at(-2))} ↗</time></a>${e.synopsis[k]?.body?'<p>'+T(e.synopsis[k].body)+'</p>':''}</div>`).join('')}</div></details></article>`).join('')}
</div></section>
<section id="music" class="wrap">${title('music',['唱片架','音の記録','唱片架'])}
 <div class="music-grid"><div class="deck">
  <div class="now" aria-live="polite"></div><div id="player-mount"></div><div class="under"><button class="sync"></button>${auto()}</div>
 </div><div class="songs"><div class="filters" id="types"></div><div class="catalog-tools"><label class="find">${svg('<circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/>')}<input id="track-query" type="search"><span id="matches" aria-live="polite"></span></label>
 <div class="ranking"><button data-sort="comments">${T('评论','コメント','評論')} ↓</button><button data-sort="hearts">${T('红心','いいね','紅心')} ↓</button></div></div>
 <div id="songs"></div><div class="source-line">${out('https://music.163.com/artist?id='+d.artist,T('网易云音乐','NetEase Cloud Music','網易雲音樂'))} · ${T('评论与红心统计于','集計日','評論與紅心統計於')} 2026.12.30</div></div></div>
</section>
<section id="live" class="tinted" data-cue="${d.cueMap[2]}"><div class="wrap">${title('live',['演出记录','ライブ記録','演出紀錄'])}
 <div id="dates" class="filters"></div><div class="ticket"><div id="show" aria-live="polite"></div><div class="under">${arrows('shows')}${auto()}</div></div><div id="allshows"></div></div></section>
</main>
<footer><div class="wrap">
 <div class="footline"><img loading="lazy" src="${logo}" alt="${esc(d.name)}"><div>${out(d.x,'X')}${out(d.youtube,'YouTube')}${out(d.url,T('官方主页','公式サイト','官方首頁'))}</div><a href="#top" aria-label="Top">↑</a></div>
 <details class="archive"><summary>${T('资料和图像来源','資料・画像の出典','資料和圖像來源')}</summary>
 <p>${T('本站为非营利粉丝创作。角色立绘、标志、唱片及剧情图像的权利归原权利人所有。导读与听歌笔记为本站撰写，站内资料含非官方存档。','非営利のファンサイトです。キャラクター・ロゴ・ジャケット・作中画像の権利は各権利者に帰属します。紹介文と試聴ノートは独自執筆です。資料には非公式アーカイブを含みます。','本站為非營利粉絲創作。角色立繪、標誌、唱片及劇情圖像的權利歸原權利人所有。導讀與聽歌筆記為本站撰寫，站內資料含非官方存檔。')}</p>
 <div class="links">${out(official,'Our Notes')}${out('https://bdon.moe/ja/story/main/'+d.num,'BDON · Story')}${out('https://bdon.moe/ja/music','BDON · Music')}${out('https://haneoka.org/jp/ja/events/','Haneoka · Events')}${out('OFL.txt','Fonts')}</div></details>
 <div class="links">${related}</div><div class="under"><span>${byline}　©BDP ©FTK ©BUSHI</span><a href="https://yak9ce3teeh.github.io/#music">← yak9ce3teeh</a></div>
</div></footer>
<aside id="dock" hidden><div class="dock-top"><img id="sleeve" referrerpolicy="no-referrer" alt=""><button id="expand" aria-expanded="true"><span></span>${angles}</button><a id="quick" target="_blank" rel="noopener noreferrer">${svg('<path d="M8 5H5v14h14v-3M11 13l9-9m-7 0h7v7"/>')}</a><button id="close" aria-label="Close">×</button></div><div id="dock-body"><div id="mount"></div><div id="dock-context"></div><div class="under"><button class="sync"></button>${auto()}</div></div></aside>
<aside id="spine" aria-hidden="true"><span></span><div><i></i></div><b>00</b></aside>
<div id="wipe" aria-hidden="true"><div class="wipe-band"></div><div class="wipe-name">${badge}<span></span></div></div>
<aside class="readbar" hidden>
 <button id="guide-back" aria-label="Previous">${arrow}</button><button class="auto" aria-pressed="false"></button><button id="guide-next" aria-label="Next">${arrow}</button>
 <div class="guide-info"><b></b><span></span></div><button class="guide-speed">1×</button>
 <button id="guide-exit" aria-label="Close">×</button>
 <div class="guide-lines"><div id="ticks"></div><input type="range" min="0" max="1000" value="0" aria-label="Reading progress"></div>
</aside>`;

function cycle(id,fn){
 const el=$('#'+id);
 $('.prev',el).onclick=()=>fn(-1);
 $('.next',el).onclick=()=>fn(1);
 let x=0,y=0;
 el.addEventListener('touchstart',e=>{x=e.touches[0].clientX;y=e.touches[0].clientY},{passive:true});
 el.addEventListener('touchend',e=>{let dx=e.changedTouches[0].clientX-x;if(Math.abs(dx)>45&&Math.abs(dx)>Math.abs(e.changedTouches[0].clientY-y))fn(dx>0?-1:1)},{passive:true});
}
let held=motion.matches,slideTimer=0,slideRev=0;
const hero=$('#cover'),hold=$('#hold');
function holdLabel(){
 hold.innerHTML=held?startIcon:stopIcon;
 hold.setAttribute('aria-label',tr(held?['继续轮播','スライドを再開','繼續輪播']:['暂停轮播','スライドを停止','暫停輪播']));
 hero.classList.toggle('hold-motion',held);
}
function resetSlide(){
 clearTimeout(slideTimer);
 if(!held&&!document.hidden&&hero.getBoundingClientRect().bottom>120)slideTimer=setTimeout(()=>gallery(1),8500);
}
function gallery(step=0){
 slide=(slide+step+3)%3;
 const group=$('.scene .ensemble:not(.leaving)'),rev=++slideRev,ix=slide;
 if(step){
  const source=document.createElement('template');
  source.innerHTML=slide<2?art(slide===1):'<img class="feature-art" src="'+d.events.at(-1).art+'" alt="'+esc(d.events.at(-1).title)+'">';
  const next=[...source.content.children];
  const swap=()=>{
   if(rev!==slideRev)return;
   if(!motion.matches){
    const ghost=group.cloneNode(true);ghost.classList.add('leaving');ghost.setAttribute('aria-hidden','true');
    const box=group.getBoundingClientRect(),scene=$('.scene').getBoundingClientRect();
    Object.assign(ghost.style,{left:(box.left-scene.left)+'px',top:(box.top-scene.top)+'px',width:box.width+'px',height:box.height+'px',translate:'none',transform:'none',maskImage:getComputedStyle(group).maskImage});
    group.before(ghost);
    ghost.animate([{opacity:1},{opacity:0}],{duration:540,fill:'forwards'}).finished.then(()=>ghost.remove(),()=>ghost.remove());
   }
   hero.classList.toggle('featured',ix===2);
   group.replaceChildren(...next);
   if(!motion.matches)group.animate([{opacity:0},{opacity:1}],{duration:640,easing:'ease-out'});
  };
  if(motion.matches)swap();else Promise.allSettled(next.map(img=>img.decode())).then(swap);
 }
 $('#gallery .count').textContent=pad(slide+1)+' / 03';
 $('#caption').innerHTML=[T('舞台装','ステージ衣装','舞台裝'),T('日常装','私服','日常裝'),'<a href="#evt'+d.events.at(-1).id+'">'+esc(d.events.at(-1).title)+' ↓</a>'][slide];
 resetSlide();
}
hold.onclick=()=>{held=!held;holdLabel();resetSlide()};
motion.addEventListener('change',()=>{held=motion.matches;holdLabel();resetSlide()});
new IntersectionObserver(resetSlide,{threshold:.15}).observe(hero);
document.addEventListener('visibilitychange',resetSlide);
cycle('gallery',gallery);gallery();
const newsTypes={all:['全部','すべて','全部'],release:['发行','リリース','發行'],live:['演出','ライブ','演出'],goods:['周边','グッズ','周邊'],other:['其他','その他','其他']};
function filters(root,labels,pick,fn){
 root.innerHTML=labels.map(([key,label,n])=>'<button aria-pressed="'+(pick===key)+'">'+T(label)+(n==null?'':' <sup>'+n+'</sup>')+'</button>').join('');
 $$('button',root).forEach((b,i)=>b.onclick=()=>{fn(labels[i][0]);root.children[i]?.focus({preventScroll:true})});
}
function news(){
 const items=d.news.filter(x=>newsFilter==='all'||newsFilter===x.category);
 filters($('#newsFilter'),Object.entries(newsTypes).filter(([k])=>k==='all'||d.news.some(x=>x.category===k)),newsFilter,k=>{newsFilter=k;more=false;news()});
 $('#bulletins').innerHTML=items.slice(0,more?Infinity:3).map(n=>`<details class="bulletin"${n.offline?' data-offline':''}${n.until?' data-until="'+esc(n.until)+'"':''}>
 <summary><time>${esc(n.date)}</time><small>${T(newsTypes[n.category]||newsTypes.other)}${n.until?'<span class="end-label" hidden> · '+T('已结束','終了','已結束')+'</span>':''}</small><strong>${esc(n.title)}</strong></summary>
 <div><p>${T(n.body)}</p>${n.items?.length?'<div class="goods">'+n.items.map(g=>out(g.url,esc(g.title)+' <strong>¥'+Number(g.price).toLocaleString('en-US')+'</strong>')).join('')+'</div><small>'+T('价格为记录时含税价，库存以商店为准。','価格は掲載時の税込価格です。在庫は販売ページでご確認ください。','價格為記錄時含稅價，庫存以商店為準。')+'</small>':''}
 ${out(n.url,T('查看公告','お知らせを読む','查看公告'))}</div></details>`).join('');
 refreshEnded();
 $('#more').hidden=items.length<=3;
 $('#more').innerHTML=more?T('收起 −','閉じる −','收起 −'):T('全部动态','もっと見る','全部動態')+' ('+items.length+') ＋';
}
$('#more').onclick=()=>{more=!more;news()};news();
function person(i){
 member=(i+5)%5;
 const m=d.members[member];
 $$('#portraits button').forEach((b,j)=>b.setAttribute('aria-pressed',j===member));
 $('#profile').style.setProperty('--color',m.color);
 $('#character').src=m.key+(daily?'_2':'')+'.webp';
 $('#character').alt=m.name;
 $('#pose').innerHTML='↻ '+(daily?T('舞台装','ステージ衣装','舞台裝'):T('日常装','私服','日常裝'));
 $('#memberswitch .count').textContent=pad(member+1)+' / 05';
 const featured=d.events.filter(e=>e.member===member);
 $('.bio').innerHTML=`<small>${pad(member+1)} / ${esc(m.role)} &nbsp; ${esc(m.alias)}</small>
  <h3 lang="ja">${esc(m.name)}</h3><div class="roman">${esc(m.roman)}</div>
  ${m.cv?'<b>CV. '+esc(m.cv)+'</b>':''}<p>${T(m.bio)}</p>
  <div class="links">${out(official+m.key+'/',T('官方档案','公式プロフィール','官方檔案'))}
  ${out(m.side.at(-1),T('个人篇','アナザー','個人篇')+' · '+esc(m.side.at(-3)))}</div>
  ${featured.map(e=>'<a class="personal" href="#evt'+e.id+'">EVENT　'+esc(e.title)+' ↓</a>').join('')}`;
 document.dispatchEvent(new CustomEvent('notes:member',{detail:{index:member,daily,member:m}}));
}
$('#pose').onclick=()=>{daily=!daily;person(member)};
$$('[data-member]').forEach((b,i)=>{
 b.onclick=()=>person(i);
 b.onkeydown=e=>{if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();person(member+(e.key==='ArrowLeft'?-1:1));$('#portraits').children[member].focus()}};
});
cycle('memberswitch',step=>person(member+step));person(0);

const playerBox=document.createElement('div');
$('#player-mount').append(playerBox);
const player=window.createPlayer(playerBox,d.tracks,lang,i=>{selected=i;drawTrack();guide?.sourceChanged()},d.name);
// Use the tour's timed reading path. Platform links open only on explicit clicks.
const activeAudio=()=>player.audio;
const compact=$('#dock');
const types=[newsTypes.all,['原创','オリジナル','原創'],['翻唱','カバー','翻唱'],['伴奏','インスト','伴奏'],['谈话','トーク','談話']];
const kind=t=>t.kind||(t.cover?2:1);
const counts=['评论','コメント','評論'],hearts=['红心','いいね','紅心'];
const heartIcon=svg('<path d="M4 12C-3 3 8 0 12 7 16 0 27 3 20 12L12 21Z"/>');
const replyIcon=svg('<path d="M4 16C-1 11 3 3 12 3S25 11 19 16Q15 20 9 18L3 21Z"/>');
const fnum=n=>n.toLocaleString('en-US');
let sortBy='comments';
const query=$('#track-query');
document.addEventListener('notes:pick',e=>{
 const i=e.detail;
 if(!Number.isInteger(i)||!d.tracks[i])return;
 guide?.manual();
 player.select(i);
});
function drawTrack(){
 compact.dataset.track=String(selected);
 const t=d.tracks[selected];
 const detail={slug:d.slug,id:t.id,title:t.title,release:t.release,date:t.date,index:selected,video:videoID(t)||null};
 if(window.notesCurrentSong?.id!==t.id){
   window.notesCurrentSong=detail;
   window.dispatchEvent(new CustomEvent('notes:song',{detail}));
 }
 const fallback=d.art[selected%4], duration=Math.round(t.ms/1000);
 const seconds=Math.floor(duration/60)+':'+pad(duration%60);
 $('.now').innerHTML=`<div class="record"><div class="vinyl"></div><img loading="lazy" referrerpolicy="no-referrer" src="${esc(t.img||fallback)}" alt=""></div>
 <div><small>${T(types[kind(t)])}　${esc(t.date)}　${seconds}</small><h3 lang="ja">${esc(t.title)}</h3>
 <div class="album-name">${esc(t.release)}${t.with?'<br>'+esc(t.with):''}</div>
 ${videoAction(selected)}</div>
 <div class="songnote">${t.note?'<p>'+T(t.note)+'</p>'+out(t.ref,(t.cover?T('原唱','原曲','原唱')+' · ':'')+esc(t.credit)):''}</div>`;
 const img=$('.record img');
 img.onerror=()=>{img.onerror=null;img.src=fallback};
 const thumb=$('#sleeve');thumb.onerror=()=>{thumb.onerror=null;thumb.src=fallback};thumb.src=t.img||fallback;
 $('#expand span').textContent=t.title;
 $('#dock-context').innerHTML='<span>'+esc(t.release)+'</span>'+videoAction(selected);
 if(!motion.matches)$('.record').animate([{opacity:.4,transform:'translateX(-12px) rotate(-5deg)'},{opacity:1,transform:'none'}],{duration:460,easing:'cubic-bezier(.23,1,.3,1)'});

 
 highlightSelected();
 $$('[data-song]').forEach(b=>b.classList.toggle('chosen',Number(b.dataset.song)===selected));
}
const clean=text=>text.normalize('NFKC').toLowerCase().replace(/\s+/g,'');
// Version grouping changes presentation only. Keep every record, the original
// ranking positions and the complete queue after filtering.
const groupSwitch=document.createElement('button'),groupInfo=document.createElement('small');
const groupLine=document.createElement('div');
groupLine.className='editions-line';
groupSwitch.type='button';groupSwitch.setAttribute('aria-controls','songs');
groupSwitch.innerHTML=svg('<path d="M3 4h18v6H3zM3 14h18v6H3zM6 7h3M6 17h3"/>')+T('同名分组','同名曲をまとめる','同名分組');
groupInfo.setAttribute('aria-live','polite');
groupLine.append(groupSwitch,groupInfo);
$('#songs').before(groupLine);
let grouped=true;
try{grouped=localStorage.getItem('on-edition-groups')!=='off'}catch{}
groupSwitch.onclick=()=>{
 grouped=!grouped;
 try{localStorage.setItem('on-edition-groups',grouped?'on':'off')}catch{}
 trackList();
};
const groupStyles=document.createElement('style');
groupStyles.textContent=`
 .editions-line{display:flex;align-items:center;gap:4px 12px;justify-content:space-between;flex-wrap:wrap;margin:0 0 5px;line-height:1.4}
 .editions-line button,.editions-line small{font:600 12px/1.4 var(--body);color:var(--ink);letter-spacing:0}
 .editions-line button{display:flex;gap:7px;align-items:center;min-height:34px;padding:3px 8px;border-radius:5px;border:1px solid var(--line);touch-action:manipulation}
 .editions-line button[aria-pressed=true]{background:var(--ink);color:var(--paper);border-color:var(--ink)}
 .editions-line svg{width:15px;height:15px}
 .editions-line small{font-weight:500}
 #songs .edition-row{display:flex;align-items:stretch;gap:3px}
 #songs .edition-row button[data-t]{flex:1;min-width:0}
 #songs .edition-row button.fold{display:flex!important;align-items:center;justify-content:center;gap:2px;flex:none;min-width:44px;min-height:44px;width:auto;padding:0 4px!important;font:600 12px var(--body);color:var(--ink);border:1px solid var(--line);border-radius:4px;letter-spacing:0;touch-action:manipulation}
 #songs button.fold svg{width:12px;opacity:1}
 #songs button.fold[aria-expanded=true] svg{transform:rotate(180deg)}
 #songs button.fold[aria-expanded=true]{background:color-mix(in srgb,var(--accent) 12%,transparent)}
 #songs .edition-set{margin-inline-start:7px;border-inline-start:2px solid var(--accent);background:color-mix(in srgb,var(--accent) 4%,transparent)}
 #songs .edition-set[hidden]{display:none}
 #songs strong{overflow-wrap:anywhere}
 #songs [data-t] span>small.edition-meta{overflow-wrap:anywhere}
 #atlas:not([data-band=millsage]) main #music #songs button[data-t] span>small.edition-meta{white-space:normal;overflow-wrap:anywhere}
 #songs .edition-meta em{font-style:normal;white-space:nowrap}
 @media (pointer:coarse){.editions-line button{min-height:44px}}
`;
document.head.append(groupStyles);
const editionKey=t=>JSON.stringify([t.title,t.date,t.release]);
const editionCounts=new Map();
for(const t of d.tracks)editionCounts.set(editionKey(t),(editionCounts.get(editionKey(t))||0)+1);
function foldGroup(btn,expanded){
 btn.setAttribute('aria-expanded',String(expanded));
 document.getElementById(btn.getAttribute('aria-controls')).hidden=!expanded;
}
function highlightSelected(){
 $$('#songs button[data-t]').forEach(b=>b.setAttribute('aria-pressed',String(Number(b.dataset.t)===selected)));
 const box=$('#songs [data-t="'+selected+'"]')?.closest('.edition-set');
 if(box?.hidden)foldGroup(box.previousElementSibling.querySelector('.fold'),true);
}
function editionRows(ids){
 const byName=new Map();
 for(let i=0;i<ids.length;i++){
   const index=ids[i],name=d.tracks[index].title;
   if(!byName.has(name))byName.set(name,[]);
   byName.get(name).push([index,i]);
 }
 groupInfo.innerHTML=T(byName.size+' 首 · '+ids.length+' 个版本',byName.size+' 曲 · '+ids.length+' 件',byName.size+' 首 · '+ids.length+' 個版本');
 groupSwitch.setAttribute('aria-pressed',String(grouped));
 function row(i,pos){
   const t=d.tracks[i];
   const stats=['<span>'+replyIcon+'<span class="reader-only">'+T(counts)+'</span>'+fnum(t.comments)+'</span>','<span>'+heartIcon+'<span class="reader-only">'+T(hearts)+'</span>'+fnum(t.hearts)+'</span>'];
   if(sortBy!=='comments')stats.reverse();
   const ambiguous=editionCounts.get(editionKey(t))>1;
   const subtitle=[t.date,t.release].filter(Boolean).join(' · ');
   return `<button data-t="${i}" aria-pressed="${selected===i}" title="${esc(t.title+' · '+subtitle+' · ID '+t.id)}"><small>${pad(pos+1)}</small><span><strong>${esc(t.title)}</strong><small class="edition-meta">${esc(subtitle)}${ambiguous?' · <em>ID '+t.id+'</em>':''}</small></span><span class="stats">${stats.join('')}</span></button>`;
 }
 if(!grouped)return ids.map(row).join('');
 return Array.from(byName.values(),entries=>{
   const [[i,pos],...more]=entries;
   const head=row(i,pos);
   if(!more.length)return head;
   const key='edition-'+i,open=more.some(([n])=>n===selected);
   return `<div class="edition-row">${head}<button class="fold" type="button" aria-expanded="${open}" aria-controls="${key}"><span class="reader-only">${esc(d.tracks[i].title)} · ${T('版本','リリース','版本')}</span>×${entries.length}${svg('<path d="m5 9 7 7 7-7"/>')}</button></div><div id="${key}" class="edition-set" ${open?'':'hidden'}>${more.map(entry=>row(...entry)).join('')}</div>`;
 }).join('');
}
function trackList(){
 filters($('#types'),types.map((label,i)=>[i,label,d.tracks.filter(t=>!i||i===kind(t)).length]).filter(a=>a[2]),filter,i=>{filter=i;trackList()});
 const byComment=sortBy==='comments',key=byComment?'hearts':'comments';
 $$('.ranking button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.sort===sortBy));
 const term=clean(query.value);
 const ids=d.tracks.map((_,i)=>i).filter(i=>{
  const t=d.tracks[i];return (!filter||kind(t)===filter)&&(!term||clean([t.title,t.release,t.alt,t.with,t.id].join(' ')).includes(term));
 }).sort((a,b)=>d.tracks[b][sortBy]-d.tracks[a][sortBy]||d.tracks[b][key]-d.tracks[a][key]||d.tracks[a].id-d.tracks[b].id);
 player.setQueue(ids);
 $('#matches').textContent=ids.length+' / '+d.tracks.length;
 $('#songs').innerHTML=editionRows(ids)||'<p>'+T('没有匹配的曲目','該当する曲はありません','沒有符合的曲目')+'</p>';
 $$('#songs button.fold').forEach(btn=>btn.onclick=()=>foldGroup(btn,btn.getAttribute('aria-expanded')!=='true'));
 $('#songs').scrollTop=0;
 $$('#songs button[data-t]').forEach(b=>b.onclick=()=>{
  guide.manual();
  const i=Number(b.dataset.t);
  player.select(i);
  if(!compact.hidden)openDock();
  else if(matchMedia('(max-width:880px)').matches)$(window.onSet?'.music-grid':'.deck').scrollIntoView({block:'start'});
 });
}
query.oninput=trackList;
$$('.ranking button').forEach(b=>b.onclick=()=>{sortBy=b.dataset.sort;trackList()});
function openDock(show=true,expand=true){
 compact.hidden=!show;
 $('.open-player').setAttribute('aria-expanded',show);
 const host=$(show?'#mount':'#player-mount');if(host!==playerBox.parentElement)host.append(playerBox);
 $('#music').classList.toggle('floating',show);
 if(show){$('#dock-body').hidden=!expand;$('#expand').setAttribute('aria-expanded',expand)}
}
$('.open-player').onclick=()=>{if(!compact.hidden&&$('#dock-body').hidden){$('#expand').click();return}openDock(compact.hidden)};
$('#expand').onclick=()=>{$('#dock-body').hidden=!$('#dock-body').hidden;$('#expand').setAttribute('aria-expanded',!$('#dock-body').hidden)};
$('#close').onclick=()=>{guide.manual();openDock(false)};
$$('[data-song]').forEach(b=>b.onclick=()=>{guide.manual();const i=Number(b.dataset.song);player.select(i);openDock()});
playerBox.addEventListener('click',ev=>{if(ev.target.closest('.na-next,.na-back'))guide?.manual()},true);
trackList();drawTrack();

// Show dates are interpreted in Japan regardless of the visitor's time zone.
const jst=()=>new Date(Date.now()+9*36e5).toISOString().slice(0,10).replaceAll('-','.');
const moment=s=>new Date(s.date.replaceAll('.','-')+'T'+(s.time||'00:00')+':00+09:00');
const dateKey=(date)=>date.toISOString().replace(/[-:]/g,'').slice(0,15)+'Z';
const icsText=s=>String(s).replace(/([,;\\])/g,'\\$1').replace(/\r?\n/g,'\\n');
function calendar(s){
 const start=moment(s), stamp=dateKey(start);
 const dateString=s.time?'DTSTART:'+stamp:'DTSTART;VALUE=DATE:'+s.date.replaceAll('.','');
 const file=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Our Notes Fans//Live//JA','BEGIN:VEVENT',
  'UID:'+d.slug+'-'+stamp+'-'+d.live.indexOf(s)+'@yak9ce3teeh.github.io','DTSTAMP:'+dateKey(new Date()),dateString,
  'SUMMARY:'+icsText(s.title),'LOCATION:'+icsText(s.venue),'URL:'+s.url,'END:VEVENT','END:VCALENDAR',''].join('\r\n');
 const link=document.createElement('a');
 link.download=d.slug+'-'+s.date+'.ics';link.href=URL.createObjectURL(new Blob([file],{type:'text/calendar;charset=utf-8'}));link.click();setTimeout(()=>URL.revokeObjectURL(link.href),3000);
}
const shows=()=>[d.live.filter(s=>s.date>=jst()),d.live.filter(s=>s.date<jst()).reverse()];
if(!shows()[0].length)liveTab=1;
let groupsDay=jst();
function countDown(){
 if(jst()!==groupsDay){groupsDay=jst();liveIndex=0;concerts();return}
 const s=shows()[liveTab][liveIndex],el=$('#timer');if(!s||!el)return;
 let left=moment(s)-Date.now();
 if(left<=0){el.textContent=tr(['演出日','公演当日','演出日']);return}
 let mins=Math.ceil(left/60000);
 el.textContent=tr(s.time?['距离开演','開演まで','距離開演']:['距离演出日','公演日まで','距離演出日'])+'　'+(s.time?Math.floor(mins/1440):Math.ceil(mins/1440))+tr([' 天 ',' 日 ',' 天 '])+(s.time?pad(Math.floor(mins/60)%24)+'h '+pad(mins%60)+'m':'');
}
function concerts(step=0){
 const lists=shows();
 if(!lists[liveTab].length)liveTab=1-liveTab;
 const items=lists[liveTab];if(!items.length)return;
 liveIndex=(liveIndex+step+items.length)%items.length;
 const s=items[liveIndex];
 filters($('#dates'),[[0,['即将举行','これからの公演','即將舉行'],lists[0].length],[1,['往期演出','これまでの公演','過往演出'],lists[1].length]],liveTab,k=>{if(!lists[k].length)return;liveTab=k;liveIndex=0;concerts()});
 $$('#dates button').forEach((b,i)=>b.disabled=!lists[i].length);
 $('#show').innerHTML=`<div class="stub"><strong>${esc(s.date.slice(5))}</strong><span>${esc(s.date.slice(0,4))}　/　LIVE</span></div>
 <div class="desc"><small>${esc(s.date)} ${s.time?' / '+esc(s.time)+' JST':''}</small><h3>${esc(s.title)}</h3><p>${esc(s.venue)}</p>
 <div class="links">${out(s.url,T('演出详情','公演情報','演出詳情'))}${!liveTab?'<button id="ics">'+T('加入日历 ＋','カレンダーに追加 ＋','加入日曆 ＋')+'</button>':''}</div>${!liveTab?'<div id="timer"></div>':''}</div>`;
 if($('#ics'))$('#ics').onclick=()=>calendar(s);
 $('#shows .count').textContent=pad(liveIndex+1)+' / '+pad(items.length);
 $$('#shows button').forEach(b=>b.disabled=items.length<=1);
 $('#allshows').classList.toggle('is-ended',liveTab===1);
 $('#allshows').innerHTML=items.map((r,i)=>'<button aria-pressed="'+(i===liveIndex)+'"><time>'+esc(r.date)+'</time><span>'+esc(r.title)+'</span>'+arrow+'</button>').join('');
 $$('#allshows button').forEach((b,i)=>b.onclick=()=>{liveIndex=i;concerts();$('.ticket').scrollIntoView({block:'center'})});
 countDown();
 document.dispatchEvent(new CustomEvent('notes:live',{detail:{index:liveIndex,tab:liveTab,show:s}}));
}
cycle('shows',concerts);concerts();setInterval(countDown,30000);

const mobile=$('#mobile');
function setMenu(on){mobile.setAttribute('aria-expanded',on);$('#nav').classList.toggle('opened',on)}
mobile.onclick=()=>setMenu(mobile.getAttribute('aria-expanded')!=='true');
document.addEventListener('click',e=>{if(!mobile.contains(e.target))setMenu(false)});
window.addEventListener('keydown',e=>{
 if(e.key==='Escape'){setMenu(false);if(!compact.hidden)openDock(false);else guide.exit()}
});
function language(i){
 lang=i;$('.open-player').setAttribute('aria-label',tr(playerLabel));document.documentElement.lang=keys[i];$('select').value=String(i);
 $$('[data-text]').forEach(el=>el.textContent=tr(JSON.parse(el.dataset.text)));
 player.setLang(i);
 query.placeholder=tr(['搜曲名或专辑','曲名・アルバム','搜尋曲名或專輯']);query.setAttribute('aria-label',query.placeholder);
 countDown();guide?.translate();holdLabel();
}
$('select').onchange=e=>{
 language(Number(e.target.value));
 try{localStorage.setItem('on-language',keys[lang])}catch{}
};
language(lang);
guide=window.mountTour({d,$,$$,motion,player,activeAudio,tr,pad,menu,person,openDock,startIcon,stopIcon,playing:()=>{},
 current:()=>({member,selected,liveTab,liveIndex}),shows, showDate:(tab,i)=>{liveTab=tab;liveIndex=i;concerts()}});

player.sharedEdition(index=>{
 guide?.manual();
 player.select(index);
 highlightSelected();
 const list=$('#songs'),row=$('#songs [data-t="'+index+'"]');
 if(row)list.scrollTop+=row.getBoundingClientRect().top-list.getBoundingClientRect().top;
});
})();
