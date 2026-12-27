/* ゆめみた — the five channels follow the songs on スタートライン.
   Official album and shorts are linked directly, without third-party tracking here. */
(() => {
  'use strict';
  const $ = (s,root=document) => root.querySelector(s);
  const $$ = (s,root=document) => Array.from(root.querySelectorAll(s));
  const stage = $('#cover');
  if (!stage || !document.documentElement.classList.contains('yumemita') || $('.y-tv')) return;
  const {members} = JSON.parse($('#data').textContent);
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const lang = () => Number($('.tools select').value);
  const tr = (...labels) => labels[lang()];
  function local(el, ...labels) {
    el.dataset.text = JSON.stringify(labels);
    el.textContent = labels[lang()];
  }
  function make(tag, className, parent) {
    const el = document.createElement(tag);
    el.className = 'y-'+className;
    parent?.append(el);
    return el;
  }
  const icon = (body,view='0 0 24 24') => '<svg viewBox="'+view+'" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linejoin="round" stroke-linecap="round">'+body+'</svg>';
  const heart = icon('<path fill="#ff73aa" d="M2 5h3V3h5v3h4V3h5v2h3v8h-3v3h-3v3h-3v2h-2v-2H8v-3H5v-3H2Z"/><path stroke="white" d="M6 10V7h2"/>');
  const camera = icon('<rect x="2" y="5" width="14" height="14" rx="3" fill="#ff91c5"/><path d="M16 10l6-3v10l-6-3Z" fill="#fff683"/><path d="M6 9h3" stroke="#fff"/>');
  const icons = [
    '<path d="M3 10h6l10-5v14L9 14H3ZM6 14v5l4 1-1-6" fill="#ffd7ed"/><path d="M19 10q5 2 0 4M9 10v4"/>',
    '<path d="M3 6h7l2 3h9v11H3Z" fill="#ffe076"/><path d="M3 11h18"/><path d="M7 15h4" stroke="white"/>',
    '<path d="M4 3h16v18H4ZM7 1v4m10-4v4" fill="#bb9cff"/><circle cx="12" cy="10" r="3" fill="#fff"/><path d="M7 18q5-8 10 0" fill="#fff"/>',
    '<path d="M2 5h20v5q-4 2 0 4v5H2v-5q4-2 0-4Z" fill="#ff9fc0"/><path d="M15 5v3m0 3v2m0 3v3M7 10h4M7 14h2"/>',
    '<rect x="3" y="2" width="18" height="20" rx="3" fill="#8ff7ed"/><path d="M14 14V7l3 1"/><ellipse cx="11" cy="15" rx="3" ry="2.5" fill="#fff"/>',
    '<rect x="2" y="6" width="20" height="15" rx="3" fill="#ffcd6b"/><path d="m7 2 5 4 5-4"/><path d="M9 10v7l6-3.5Z" fill="white"/>'
  ];
  const channels = [
    ['夢現妄想世界','GGxlbJQ23h0','歌声穿过屏幕，扩音器开到最大。','画面の向こうまで、メガホン全開。','歌聲穿過螢幕，擴音器開到最大。'],
    ['✞animaるパーティ✞開催中✞','tYrOQycCOBY','跟上兔子的脚步，一起跳进吉他声里。','うさぎの足取りで、ギターの音に飛び込んで。','跟上兔子的腳步，一起跳進吉他聲裡。'],
    ['エンプティパペット','c5h6SU7A5v8','镜头关了，吉他接着说。','カメラを切っても、ギターは語り続ける。','鏡頭關了，吉他接著說。'],
    ['限界現実サバイブ天使','v9yaFY20KgM','左手赶稿，右手弹键盘。','片手に原稿、もう片手は鍵盤へ。','左手趕稿，右手彈鍵盤。'],
    ['ビッグマウス','DZpTjwXFt7U','把卧室变成舞池，下一拍交给 DJ。','自室がフロアに。次の一拍はDJにおまかせ。','把臥室變成舞池，下一拍交給 DJ。']
  ];
  function shortLink(el,index) {
    el.target='_blank';
    el.rel='noopener noreferrer';
    el.href='https://www.youtube.com/watch?v='+channels[index][1];
    el.replaceChildren();
    const name = make('span','anime',el);
    local(name,'官方迷你动画 ↗','公式ミニアニメ ↗','官方迷你動畫 ↗');
    make('b','title',el).textContent=channels[index][0];
  }

  // Applications on a desktop. The original navigation handles history, focus, and the tour.
  $$('#nav a').forEach((a,i)=>a.insertAdjacentHTML('afterbegin',icon(icons[i])));
  const clock=make('span','clock');
  $('.tools').prepend(clock);
  const fmt=new Intl.DateTimeFormat('ja-JP',{timeZone:'Asia/Tokyo',hourCycle:'h23',hour:'2-digit',minute:'2-digit'});
  function time(){clock.textContent=fmt.format(new Date())+' JST'}
  time();setInterval(time,15000);

  // Keep the original carousel operating in its own viewport between solo selections.
  const copy=$('.cover-copy'), scene=$('.scene'), controls=$('.folio');
  const tv=make('div','tv');
  stage.insertBefore(tv,copy);
  const top=make('div','titlebar',tv);
  top.innerHTML=camera+'<span>YUMEMITA.TV</span><i></i><div>'+heart.repeat(3)+'</div>';
  tv.append(scene);
  const single=make('div','solo',tv);
  single.hidden=true;
  const videoArt=make('img','cutout',single);
  videoArt.alt='';
  const info=make('div','info',single);
  const role=make('strong','part',info), name=make('h3','name',info), line=make('p','line',info);
  const profile=make('a','profile',info);
  profile.href='#members';
  local(profile,'成员档案 →','プロフィール →','成員檔案 →');
  const close=make('button','reset',single);
  close.textContent='×';
  const short=make('a','short');
  const bar=make('div','bar',tv);
  bar.append(controls,short);
  const reaction=make('button','heart',bar);
  reaction.innerHTML=heart;
  const like=make('span','likes',reaction);
  like.setAttribute('aria-live','polite');
  local(like,'应援','応援','應援');
  const effects=make('div','fx',tv);
  effects.setAttribute('aria-hidden','true');
  let count=0;
  reaction.onclick=()=>{
    like.removeAttribute('data-text');like.textContent='×'+(++count);
    if (motion.matches || (current < 0 && stage.classList.contains('hold-motion'))) return;
    for(let k=0;k<5&&effects.childElementCount<25;k++){
      const bit=make('i','bit',effects);bit.innerHTML=heart;
      bit.style.setProperty('--dest',(-3-Math.random()*28)+'vw');
      bit.style.setProperty('--lift',(-70-Math.random()*195)+'px');
      bit.style.animationDelay=k*.06+'s';
      bit.onanimationend=bit.onanimationcancel=()=>bit.remove();
    }
  };
  // The member keys double as a visual index to all five original mini-anime.
  const panel=make('div','panel',copy);
  const label=make('div','tuner',panel);
  label.innerHTML='<b>CH</b>';
  local(make('span','label',label),'切换成员频道','個人チャンネル','切換成員頻道');
  const all=make('button','all',label);
  all.textContent='ALL';
  const keys=make('div','keys',panel);
  const buttons=members.map((m,i)=>{
    const b=make('button','channel',keys);
    b.style.setProperty('--member',m.color);
    b.setAttribute('aria-label',m.name);b.title=m.name;
    const image=make('img','thumb',make('span','avatar',b));
    image.alt='';image.src=m.key+'.webp';
    make('span','alias',b).textContent=m.name.split(' ').pop();
    b.onclick=()=>tune(current===i?-1:i);
    return b;
  });
  const video=$('.hero-film');
  bar.insertBefore(video,reaction);
  let current=-1, autoBefore=false;
  const hold=$('#hold');
  function titles(){
    close.setAttribute('aria-label',tr('返回全员频道','全員に戻る','返回全員頻道'));
    all.title=close.getAttribute('aria-label');
    reaction.setAttribute('aria-label',tr('送出爱心（仅此页）','ハートを送る（このページのみ）','送出愛心（僅此頁）'));
  }
  titles();$('.tools select').addEventListener('change',titles);
  function tune(i){
    if(i===current)return;
    if(current<0){
      autoBefore=!stage.classList.contains('hold-motion');
      if(autoBefore)hold.click();
    }
    current=i;
    const group=i<0;
    all.setAttribute('aria-pressed',group);
    buttons.forEach((b,n)=>b.setAttribute('aria-pressed',i===n));
    single.hidden=short.hidden=group;
    scene.hidden=controls.hidden=video.hidden=!group;
    if(group){
      if(autoBefore && !motion.matches && stage.classList.contains('hold-motion'))hold.click();
    } else {
      const m=members[i];
      single.style.setProperty('--member',m.color);
      videoArt.src=m.key+'.webp';
      name.textContent=m.name;
      role.textContent=m.role;
      local(line,...channels[i].slice(2));
      shortLink(short,i);
    }
    if(!motion.matches){
      const target=group?scene:single;
      target.getAnimations().forEach(a=>a.cancel());
      target.animate([{clipPath:'inset(48% 0)'},{clipPath:'inset(0)'}],{duration:290,easing:'steps(10)'});
    }
  }
  all.setAttribute('aria-pressed','true');
  short.hidden=true;
  buttons.forEach(b=>b.setAttribute('aria-pressed','false'));
  all.onclick=()=>tune(-1);
  close.onclick=()=>{const b=buttons[current];tune(-1);b?.focus({preventScroll:true})};
  profile.onclick=()=>{if(current>=0)$('#portraits').children[current].click()};
  keys.addEventListener('keydown',e=>{
    if(!['ArrowLeft','ArrowRight'].includes(e.key))return;
    e.preventDefault();
    const i=(buttons.indexOf(e.target)+(e.key==='ArrowRight'?1:4))%5;
    tune(i);buttons[i].focus({preventScroll:true});
  });
  tv.addEventListener('keydown',e=>{if(e.key==='Escape'&&current>=0)close.click()});
  // Each member's own short follows touch, keyboard and guided switching too.
  const movie=make('a','short');
  $('.profile-copy').insertBefore(movie,$('.profile-copy .under'));
  shortLink(movie,0);
  document.addEventListener('notes:member',e=>shortLink(movie,e.detail.index));
  const credit=make('a','album',$('footer details .links'));
  credit.href='https://bang-dream.com/discographies/3802/';
  credit.textContent='スタートライン ↗';credit.target='_blank';credit.rel='noopener noreferrer';

  // A private account becomes public in chapter 3. Only the scene switches,
  // never the visibility of an actual account or the availability of the story.
  const chapter=$('#ch2'), eyebrow=$('small',chapter);
  const reveal=make('button','log');
  eyebrow.after(reveal);
  function toggleLog(open){
    chapter.classList.toggle('y-unlocked',open);
    reveal.setAttribute('aria-pressed',open);
    reveal.innerHTML=icon('<rect x="5" y="10" width="14" height="11" rx="2"/><path d="'+(open?'M8 10V6a4 4 0 0 1 8 0':'M8 10V6a4 4 0 0 1 8 0v4')+'M12 14v3"/>');
    const hint=make('span','log-label',reveal);
    if(open)local(hint,'公开的心声 · in my words','公開された言葉 · in my words','公開的心聲 · in my words');
    else local(hint,'翻开あられ的草稿','あられの下書きを開く','翻開あられ的草稿');
  }
  toggleLog(false);
  reveal.onclick=()=>toggleLog(!chapter.classList.contains('y-unlocked'));
  const draft=make('div','draft');
  draft.innerHTML='<i></i><i></i><i></i>';
  const note=make('span','note',draft);
  local(note,'从私密记录里，写出第一句歌词。','鍵のかかった記録から、歌詞の一行目へ。','從私密記錄裡，寫出第一句歌詞。');
  reveal.after(draft);
})();
