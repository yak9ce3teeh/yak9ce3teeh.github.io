/* MyGO!!!!! — Tomori's found objects. Ave Mujica — the names behind the masks. */
(() => {
  'use strict';
  const $ = (q, node=document) => node.querySelector(q);
  const $$ = (q, node=document) => Array.from(node.querySelectorAll(q));
  const hero = $('#cover');
  if (!hero || hero.hasAttribute('data-playbill')) return;
  const band = JSON.parse($('#data').textContent);
  if (band.num !== 1 && band.num !== 2) return;
  hero.dataset.playbill = band.slug;
  const el = (tag, css, parent, content='') => {
    const node = document.createElement(tag);
    node.className = css;
    node.innerHTML = content;
    parent.append(node);
    return node;
  };
  const lang = () => Number($('.tools select').value);
  const localize = words => {
    const span = document.createElement('span');
    span.dataset.text = JSON.stringify(words);
    span.textContent = words[lang()];
    return span;
  };
  const ink = (path, box='0 0 64 54') => '<svg viewBox="'+ box +'" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">'+path+'</svg>';
  const chapters = $$('.chapters article');
  const sectionNames = $$('.section-title small');
  const nav = $$('#nav a');
  const members = $$('#portraits button');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');

  if (band.num === 1) {
    // A different small keepsake opens every leaf of the notebook. These
    // are reading prompts, not voice lines or quotations from the anime.
    const keepsakes = [
      {
        title:['小石头','小さな石','小石頭'],
        words:['燈习惯把喜欢的东西带回家。那天，爱音想把她带进乐队。','好きなものを拾って帰る燈。その燈に、愛音が声をかけた。','燈習慣把喜歡的東西帶回家。那天，愛音想把她帶進樂團。'],
        drawing:'<path fill="#a1d9ed" d="M5 29 17 11 34 7 48 15 57 33 46 44 18 46 9 41Z"/><path fill="#dff5ff" d="M5 29 17 11 34 7 48 15 29 22 22 36Z"/><path fill="#609cbd" d="M22 36 42 30 57 33 46 44 18 46 9 41 5 29Z"/><path d="m17 11 12 11m13 8 6-15m-26 21-4 10m-6-22 7-9 8-2"/>'
      },{
        title:['压在纸里的叶子','押し葉','壓在紙裡的葉子'],
        words:['翻回旧的一页，《春日影》第一次有了旋律。','前のページに戻ると、初めて「春日影」に旋律がついた日。','翻回舊的一頁，《春日影》第一次有了旋律。'],
        drawing:'<path fill="#abd59a" d="M55 6C46 14 2 0 11 44c41 6 38-22 44-38Z"/><path fill="#d2eabe" d="M11 44C2 0 46 14 55 6 43 20 20 31 11 44Z"/><path d="M5 51C22 27 44 23 55 6M18 36l1-14m-1 14 18 1m-7-9 3-11m-3 11 14-2"/>'
      },{
        title:['创可贴','絆創膏','OK 繃'],
        words:['同一首歌，舞台上的掌声和台下的眼泪。','同じ曲に、ステージの上では拍手が響き、客席では涙がこぼれた。','同一首歌，舞台上的掌聲和台下的眼淚。'],
        drawing:'<g transform="rotate(-32 32 27)"><rect x="1" y="15" rx="10" width="62" height="24" fill="#ffcdc1"/><rect x="20" y="17" rx="4" width="24" height="20" fill="#ffede1"/><path stroke-dasharray="1 4" stroke-width="2" d="M9 23h8M7 27h10m-8 4h8m31-8h8m-8 4h10m-10 4h8"/><path fill="#f99891" d="M32 24q-6-6-6 1 0 3 6 7 6-4 6-7 0-7-6-1Z"/></g>'
      },{
        title:['五颗星','五つの星','五顆星'],
        words:['爱音在名字后面写下五个叹号。一个都不能少。','愛音が名前の後ろに書いた「！」は、五人分。','愛音在名字後面寫下五個驚嘆號。一個都不能少。'],
        drawing:'<path d="m8 17 12 23 11-30 12 25 13-20" stroke-dasharray="3 3"/>'+[[8,17],[20,40],[31,10],[43,35],[56,15]].map(([x,y])=>'<path fill="#ffdf86" d="M'+x+' '+(y-7)+'l2 5 5 2-5 2-2 5-2-5-5-2 5-2Z"/>').join('')
      }
    ];
    const page = $('.cover-copy');
    const scrap = el('div','mn-scrap',page);
    const hints = el('div','mn-index',scrap);
    const caption = el('span','mn-index-label',hints);
    caption.append(localize(['燈的收藏','燈の宝箱','燈的收藏']));
    const peek = el('div','mn-postit',scrap);
    peek.hidden = true;
    const close = el('button','mn-exit',peek,'×');
    const info = el('div','mn-memory',peek);
    info.setAttribute('aria-live','polite');
    let picked = -1;
    const buttons=keepsakes.map((item,i)=>{
      const btn=el('button','mn-object',hints,ink(item.drawing));
      btn.append(localize(item.title));
      btn.setAttribute('aria-expanded','false');
      btn.setAttribute('aria-controls','mn-pocket');
      btn.addEventListener('click',()=>choose(picked===i?-1:i));
      el('span','mn-leaf',chapters[i],ink(item.drawing)).setAttribute('aria-hidden','true');
      return btn;
    });
    peek.id='mn-pocket';
    function choose(i) {
      buttons.forEach((b,j)=>b.setAttribute('aria-expanded',String(i===j)));
      peek.hidden = i<0;
      picked=i;
      info.replaceChildren();
      if(i<0) return;
      const item=keepsakes[i];
      info.append(localize(item.title), localize(item.words));
      const link=el('a','mn-turn',info,'0'+(i+1)+' · ');
      link.href='#ch'+i;
      link.append(localize(band.chapters[i].title), '  ↗');
      link.addEventListener('click',()=>choose(-1));
      if(!motion.matches) peek.animate([{opacity:.35,transform:'rotate(-3deg) translateY(9px)'},{opacity:1,transform:'none'}],{duration:280,easing:'ease-out'});
    }
    function dismiss(){
      if(picked<0)return;
      const origin=buttons[picked];
      choose(-1);
      origin.focus({preventScroll:true});
    }
    close.addEventListener('click', dismiss);
    document.addEventListener('keydown', e=>{if(e.key==='Escape')dismiss()});
    document.addEventListener('click', e=>{if(picked>=0&&!scrap.contains(e.target))choose(-1)});
    scrap.addEventListener('focusout', e=>{if(e.relatedTarget&&!scrap.contains(e.relatedTarget))choose(-1)});
    const describe=()=>{
      close.setAttribute('aria-label',['收起','閉じる','收起'][lang()]);
      buttons.forEach((b,i)=>b.title=keepsakes[i].title[lang()]);
    };
    describe();
    $('.tools select').addEventListener('change',describe);

    // Users can return to any leaf directly from the photograph.
    $$('.still-ticks a').forEach((a,i)=>{
      const tag = el('span','mn-leafmark',a,ink(keepsakes[i].drawing));
      tag.append(' 0'+(i+1));
      tag.setAttribute('aria-hidden','true');
    });
    nav.forEach((a,i)=>a.style.setProperty('--tab',['#c3eafd','#ffd0e1','#c7eccc','#ffe6b8','#cfddff','#f5d2db'][i]));
    members.forEach((b,i)=>b.style.setProperty('--tilt',['-3deg','2deg','-1deg','3deg','-2deg'][i]));
    return;
  }

  const roman = ['I','II','III','IV','V','VI'];
  nav.forEach((a,i)=>a.dataset.act=roman[i]);
  sectionNames.forEach((s,i)=>{s.firstChild.textContent='ACT '+roman[i]+'　/　'});
  chapters.forEach((c,i)=>{$('small',c).textContent='SCENA　'+roman[i]});
  $$('.still-ticks a').forEach((a,i)=>{a.textContent=roman[i]});
  const eye=ink('<path d="M3 11q8 7 16 5t13 5q5-7 13-5t16-5q-3 14-6 18-4 11-17 7l-6 7-6-7Q13 40 9 29 6 25 3 11Z" fill="currentColor" fill-opacity=".16"/><path d="M12 22q7-2 15 7-11 3-15-7Zm40 0q-7-2-15 7 11 3 15-7ZM32 12v7m-6-8 2 4m10-4-2 4M10 34l-4 6m48-6 4 6" stroke-width="2.4"/>');
  const gates=el('div','am-gates',$('.scene'));
  gates.setAttribute('aria-hidden','true');
  const signs=el('div','am-signs',hero);
  const links=band.order.map((n,i)=>{
    const m=band.members[n];
    const panel=el('div','am-frame',gates,ink(
      '<path d="M1 300V88Q1 20 70 1q69 19 69 87v212M5 300V89Q5 25 70 5q65 20 65 84v211M70 8V31M19 44q42 11 51-37 8 48 51 37M9 66Q59 44 70 9q11 35 61 57M70 17l5 9-5 9-5-9Z"/><circle cx="70" cy="25" r="14"/><circle cx="70" cy="25" r="10"/>','0 0 140 300'));
    panel.style.setProperty('--glass',m.color);
    $('svg',panel).setAttribute('preserveAspectRatio','none');
    const a=el('a','am-cast',signs);
    a.href='#members';
    el('span','am-alias',a,m.alias);
    el('span','am-name',a,m.name);
    a.addEventListener('click',()=>members[n].click());
    return a;
  });
  // Independent of the automatic costume carousel, so an unmasked name
  // stays legible while an outfit changes. Avoid changing character art.
  const veil=el('button','am-mask',$('.cover-copy'),eye);
  const veilCaption=el('span','am-caption',veil);
  veil.setAttribute('aria-controls','portraits am-cast-list');
  signs.id='am-cast-list';
  let revealed=false;
  function unmask(){
    document.documentElement.classList.toggle('am-unmasked',revealed);
    veil.setAttribute('aria-pressed',String(revealed));
    veilCaption.textContent=(revealed?['戴上面具','仮面をつける','戴上面具']:['揭开面具','仮面を外す','揭開面具'])[lang()];
    members.forEach((b,n)=>$('strong',b).textContent=revealed?band.members[n].name:band.members[n].alias);
    links.forEach((a,i)=>{
      const m=band.members[band.order[i]];
      a.setAttribute('aria-label',revealed?m.name:m.alias);
    });
  }
  veil.addEventListener('click',()=>{
    if(hero.classList.contains('featured')) $('#gallery .next').click();
    revealed=!revealed;
    unmask();
  });
  $('.tools select').addEventListener('change',unmask);
  unmask();
  const illuminate=(i)=>{
    if(i===-1){hero.removeAttribute('data-spot');return}
    hero.dataset.spot=i;
    hero.style.setProperty('--beam',(10+i*20)+'%');
  };
  links.forEach((a,i)=>{
    a.addEventListener('pointerenter',()=>illuminate(i));
    a.addEventListener('pointerleave',()=>illuminate(-1));
    a.addEventListener('focus',()=>illuminate(i));
    a.addEventListener('blur',()=>illuminate(-1));
  });
  // Keep a keyboard-focused cast member reachable on a slide change.
  const covered=()=> {
    const feature=hero.classList.contains('featured');
    if(feature&&signs.contains(document.activeElement)) veil.focus({preventScroll:true});
    signs.inert=feature;
    if(feature)illuminate(-1);
  };
  new MutationObserver(covered).observe(hero,{attributeFilter:['class']});
  covered();
})();
