/* 一家Dumb Rock! — the people on the gig poster lead straight into their stories. */
(() => {
  'use strict';
  const $ = s => document.querySelector(s);
  const cover = $('#cover');
  if (!cover || !document.documentElement.classList.contains('ikka') || cover.classList.contains('gig')) return;
  const {members, order, events} = JSON.parse($('#data').textContent);
  const mobile = matchMedia('(max-width:680px)');
  const lineup = ()=>mobile.matches?[0,1,2,3,4]:[2,0,1,3,4];
  const band = $('.scene .ensemble');
  const portraits = Array.from(document.querySelectorAll('#portraits button[data-member]'));
  const icon = (d, cls='') => '<svg class="'+cls+'" aria-hidden="true" viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="2.85" stroke-linejoin="round" stroke-linecap="round"><path d="'+d+'"/></svg>';
  const home = 'M3 19 20 5l17 14M8 19v16h24V19M17 35V24h6v11M26 10V6h5v8';
  const seed = [
    'M36 20a16 16 0 1 1-32 0 16 16 0 1 1 32 0M10 8q13 3 22 20M9 13l6-6m0 10 5-6m0 10 6-5m-1 11 6-6M6 24q7 0 11 9m-8-4 6-5',
    'M14 27V10l20-5v20M14 16l20-5M14 28a5 4-17 1 1-10 2 5 4-17 1 1 10-2zm20-4a5 4-17 1 1-10 2 5 4-17 1 1 10-2z',
    'M3 7q9-2 17 4 8-6 17-4v23q-9-2-17 4-8-6-17-4ZM20 11v23M9 15h5m-5 6h5m11-6 6-1-4 6h5l-6 6',
    'M5 14h9l17-8v23l-17-8H5zm9 0v7M7 22l3 12h7l-4-12m22-5v2',
    'M9 26V7q5-4 11 0 6-4 11 0v19ZM20 7v19m-9 0v8q3 3 6 0v-8m6 0v8q3 3 6 0v-8M14 11v8m11-8v8'
  ];
  $('.brand svg').outerHTML = icon(home, 'nest-brand');
  const glyphs = [
    seed[3], seed[2], 'M25 13a5 5 0 1 1-10 0 5 5 0 1 1 10 0ZM9 32v-2a11 10 0 0 1 22 0v2ZM8 11a4 4 0 0 0 0 8M32 11a4 4 0 0 1 0 8M9 23a7 7 0 0 0-6 7m28-7a7 7 0 0 1 6 7',
    'M6 10h28v24H6zM6 17h28M13 5v9m14-9v9M13 23h5m5 0h4m-14 5h5', seed[1],
    'M32 14a9 9 0 1 1-18 0 9 9 0 1 1 18 0ZM15 18 4 32l3 3 14-12m3-18 8 9M6 35q6 6 13-1t11-1'
  ];
  document.querySelectorAll('#nav a').forEach((a,i)=>a.insertAdjacentHTML('afterbegin',icon(glyphs[i])));
  function localized(options) {
    const el=document.createElement('span');
    el.dataset.text=JSON.stringify(options);
    el.textContent=options[Number($('select').value)];
    return el;
  }
  function comic() {
    if (band.querySelector('.room')) return;
    const art=Array.from(band.querySelectorAll('img.person'));
    const daily=!!art[0]?.src.endsWith('_2.webp');
    band.classList.toggle('daily',daily);
    if (!art.length) {
      if (band.querySelector('.feature-art') && !band.querySelector('.gig-poster')) {
        const link=document.createElement('a');
        link.className='gig-poster'; link.href='#evt'+events.at(-1).id;
        link.innerHTML='<b>HANGRY!</b><strong></strong><span>EVENT ↗</span>';
        link.querySelector('strong').textContent=events.at(-1).title;
        band.append(link);
      }
      return;
    }
    const rooms=lineup().map((index,pos)=>{
      const m=members[index], photo=art[order.indexOf(index)];
      const card=document.createElement('a');
      card.className='room room-'+index;
      card.href='#profile';
      card.dataset.room=String(index);
      card.setAttribute('aria-label',m.name+' · '+m.role);
      card.style.setProperty('--swatch',m.color);
      card.style.setProperty('--n',pos);
      card.innerHTML='<span class="ink-art"></span><span class="name-strip">'+icon(seed[index])+'<b>'+(daily?m.name.split(' ')[1]:m.roman.split(' ')[0])+'</b><i>↗</i></span>';
      card.firstChild.append(photo);
      card.addEventListener('click',e=>{
        if(!e.ctrlKey&&!e.shiftKey&&!e.metaKey&&!e.altKey) portraits[index].click();
      });
      return card;
    });
    band.replaceChildren(...rooms);
  }
  comic();
  new MutationObserver(comic).observe(band,{childList:true});
  mobile.addEventListener('change',()=>{
    if(!band.querySelector('.room'))return;
    for(const i of lineup()) band.append(band.querySelector('[data-room="'+i+'"]'));
  });
  // Swipe the whole printed spread, without turning a swipe into a member selection.
  const panels=$('.scene');
  let press=null,swipeUntil=0;
  panels.addEventListener('touchstart',e=>{
    swipeUntil=0;
    press=e.touches.length===1?e.touches[0]:null;
  },{passive:true});
  panels.addEventListener('touchend',e=>{
    if(!press||e.touches.length)return;
    const last=e.changedTouches[0];
    const dx=last.clientX-press.clientX,dy=last.clientY-press.clientY;
    press=null;
    if(Math.abs(dx)>48&&Math.abs(dx)>1.25*Math.abs(dy)){
      swipeUntil=performance.now()+350;
      $(dx<0?'#gallery .next':'#gallery .prev').click();
    }
  },{passive:true});
  panels.addEventListener('click',e=>{
    if(e.detail && performance.now()<swipeUntil){e.preventDefault();e.stopImmediatePropagation()}
  },true);
  // Only the incoming poster can receive keyboard focus during the cross-fade.
  new MutationObserver(()=>{
    for (const old of panels.querySelectorAll('.leaving'))old.inert=true;
  }).observe(panels,{childList:true});
  // A changing gallery must not remove the focused link from keyboard users.
  band.addEventListener('focusin',e=>{
    if(e.target.matches(':focus-visible')&&!cover.classList.contains('hold-motion')) $('#hold').click();
  });
  const copy=$('.cover-copy');
  const bridge = document.createElement('div');
  bridge.className='nest-banner';
  bridge.setAttribute('aria-hidden','true');
  bridge.innerHTML='<span>PEACE <em>&</em> GROOVE</span><span>いっかだんらん</span>';
  copy.prepend(bridge);
  $('.actions').append($('.hero-film'));
  $('.scroll-down').innerHTML='NEWS '+$('.scroll-down svg').outerHTML;

  // The two singers answer one another, the other roommates remember a scene.
  const links=[
    [1,['接下一句的主唱','歌い継ぐ相方','接下一句的主唱']],
    [0,['第一个喊我家人的人','最初にファミリーと呼んだ人','第一個喊我家人的人']],
    [4,['来向我拜师的人','弟子入りに来た人','來向我拜師的人']],
    [4,['把毯子借给了谁？','毛布を貸した相手','把毯子借給了誰？']],
    [2,['教我找寻「喜欢」的师父','「好き」を探す師匠','教我找尋「喜歡」的師父']]
  ];
  const tag=document.createElement('button');
  tag.className='nest-note';
  $('.profile-copy').insertBefore(tag,$('.profile-copy>.under'));
  function card(i) {
    const [next,words]=links[i];
    tag.style.setProperty('--swatch',members[next].color);
    tag.innerHTML=icon(seed[next])+'<b>'+members[next].name+' ↗</b>';
    tag.insertBefore(localized(words),tag.lastChild);
    tag.onclick=()=>{ portraits[next].click();tag.focus({preventScroll:true}) };
  }
  document.addEventListener('notes:member',e=>card(e.detail.index));
  card(0);
  const house=document.createElement('div');
  house.className='house-stamp';
  house.innerHTML=icon(home)+'<span>ROARINʼ NEST</span>';
  $('.story-lead h3').prepend(house);
  document.querySelectorAll('#story .chapters article').forEach((ch,i)=>{
    ch.querySelector('small').insertAdjacentHTML('afterbegin',icon([home,seed[4],seed[1],seed[2]][i]));
  });
  const shortcut = document.createElement('a');
  shortcut.className='house-route';
  shortcut.href='#ch0';
  shortcut.innerHTML=icon(home);
  shortcut.append(localized(['从入寮那天读起','入寮の日から読む','從入寮那天讀起']));
  shortcut.append(' ↘');
  $('.story-lead p').after(shortcut);
  // Originals and covers occupy opposite sides of a mixtape. Reels reflect the real playback clock.
  const deck=$('#music .deck'),now=$('#music .now');
  const titleToSide=new Map(JSON.parse($('#data').textContent).tracks.map(t=>[t.title,t.cover?'B':'A']));
  function tape(){
    const record=now.querySelector('.record');
    if (!record||record.querySelector('.reels'))return;
    const side=titleToSide.get(now.querySelector('h3')?.textContent)||'A';
    record.dataset.side=side;
    record.insertAdjacentHTML('beforeend','<div aria-hidden="true" class="reels"><i></i><b>'+side+'</b><i></i></div>');
    deck.style.setProperty('--wound',0);
  }
  tape();
  new MutationObserver(tape).observe(now,{childList:true});
  new MutationObserver(()=>{
    deck.style.setProperty('--wound',$('#dock').style.getPropertyValue('--track-progress')||0);
  }).observe($('#dock'),{attributes:true,attributeFilter:['style']});
  cover.classList.add('gig');
})();
