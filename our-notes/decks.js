/* Four local listening shortcuts. The existing player owns audio, timing and queue. */
(() => {
  'use strict';
  const dock = document.querySelector('#dock');
  if (!dock || dock.querySelector('.bank')) return;
  const {slug, tracks, members} = JSON.parse(document.getElementById('data').textContent);
  const banks = {
    mygo: {
      heading:['歌页书签','歌のしおり','歌頁書籤'],
      ids:[2097485069, 2097486090, 2078062132, 2060083093],
      titles:['迷星叫','春日影 (MyGO!!!!! ver.)','詩超絆','栞'],
      labels:['迷星叫','春日影','詩超絆','栞'],
      colors:['#b1e1ff','#ffd4e2','#cbefe7','#e4dfff']
    },
    'ave-mujica': {
      heading:['四元素','四元素','四元素'],
      ids:[2626699173, 2626698253, 2626699175, 2626699171],
      titles:['Symbol I : △','Symbol II : Air','Symbol III : ▽','Symbol IV : Earth'],
      labels:['Ⅰ','Ⅱ','Ⅲ','Ⅳ'],
      colors:['#fcad87','#f5dfab','#94ccf2','#aad9b7']
    },
    ikka: {
      heading:['音箱预设','アンプのプリセット','音箱預設'],
      ids:[3350903187, 3402773892, 3423824079, 3451894746],
      titles:['ホーミー・タイッ！！','Keep on Riddim','ジャイアント・キラー・チューン','アイライク・ユアライク'],
      labels:['CH. 1','CH. 2','CH. 3','CH. 4'],
      colors:['#fd7c5e','#ffdf67','#a2f6bd','#8bcaff']
    },
    yumemita: {
      heading:['成员曲','メンバー曲','成員曲'],
      ids:[2104657120, 2602666391, 2156548410, 2138054860, 2131010643],
      titles:['夢現妄想世界','✞animaるパーティ✞開催中✞','エンプティパペット','限界現実サバイブ天使','ビッグマウス'],
      labels:members.map(m=>m.name.split(' ').pop()),
      colors:members.map(m=>m.color)
    }
  };
  const config=banks[slug];
  if(!config)return;
  const item=(tag,className,parent)=>{
    const e=document.createElement(tag);e.className=className;parent?.append(e);return e;
  };
  const bank=item('div','bank');
  bank.setAttribute('role','group');
  const caption=item('div','bank-caption',bank);
  const heading=item('strong','bank-heading',caption);
  const preview=item('span','bank-preview',caption);
  const jump=item('a','bank-jump',caption);
  jump.hidden=true;
  const strip=item('div','bank-keys',bank);
  const keys=[];
  config.titles.forEach((title,preset)=>{
    const id=tracks.findIndex(t=>t.id===config.ids[preset] && t.title===title);
    if(id<0)return;
    const b=item('button','bank-key',strip);
    b.type='button';
    b.style.setProperty('--pad-color',config.colors[preset]);
    b.title=title;
    if(slug==='ave-mujica'){
      const tip=preset<2?'M12 3 22 20H2Z':'M12 21 22 4H2Z';
      const cross=preset%2?'M2 12H22':'';
      b.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" stroke-linecap="round" fill="none"><path d="'+tip+cross+'"/></svg>';
    }
    if(slug==='yumemita'){
      const portrait=item('span','bank-face',b);
      const face=item('img','bank-portrait',portrait);
      face.alt='';face.loading='lazy';face.src=members[preset].key+'.webp';
    }
    item('span','bank-label',b).textContent=config.labels[preset];
    keys.push({b,id,title,preset});
    b.addEventListener('click',()=>document.dispatchEvent(new CustomEvent('notes:pick',{detail:id})));
    b.addEventListener('keydown',e=>{
      if(!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return;
      e.preventDefault();
      const i=keys.findIndex(it=>it.b===b);
      const next=e.key==='Home'?0:e.key==='End'?keys.length-1:(i+keys.length+(e.key==='ArrowLeft'?-1:1))%keys.length;
      keys[next].b.focus({preventScroll:true});
    });
    for(const evt of ['focus','pointerenter'])b.addEventListener(evt,()=>{if(Number(dock.dataset.track)!==id){preview.textContent=title;jump.hidden=true}});
    for(const evt of ['blur','pointerleave'])b.addEventListener(evt,()=>status());
  });
  if (!keys.length)return;
  strip.style.setProperty('--bank-size',keys.length);
  dock.querySelector('#dock-body').prepend(bank);
  const labelIndex=()=>['zh-Hans','ja','zh-Hant'].indexOf(document.documentElement.lang);
  function status(){
    const chosen=Number(dock.dataset.track);
    const active=keys.find(k=>k.id===chosen);
    const i=labelIndex();
    jump.hidden=true;
    const info=tracks[chosen];
    if (active && slug==='yumemita') {
      const m=members[active.preset];
      preview.textContent=m.role+' '+m.name;
      jump.href='#members';
      jump.textContent=['档案 →','プロフィール →','檔案 →'][i];
      jump.hidden=false;
    } else if(active && slug==='ave-mujica'){
      const names=[['火','风','水','土'],['火','風','水','地'],['火','風','水','土']];
      preview.textContent='ELEMENTS　/　'+names[i][active.preset];
    } else {
      const date=info?.date || '';
      preview.textContent=active?date:['快速选曲','曲を選ぶ','快速選曲'][i];
      const find=document.querySelector('.chapters article[data-cue="'+chosen+'"],.event[id][data-cue="'+chosen+'"]');
      if (find?.id){
        jump.href='#'+find.id;
        jump.textContent=find.classList.contains('event')?['活动 →','イベント →','活動 →'][i]:['读故事 →','物語へ →','讀故事 →'][i];
        jump.hidden=false;
      }
    }
    for(const {b,id} of keys)b.setAttribute('aria-pressed',String(chosen===id));
  }
  // The current chapter or member opens in the existing reader without covering it.
  jump.addEventListener('click',e=>{
    if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
    const k=keys.find(k=>k.id===Number(dock.dataset.track));
    if(k && slug==='yumemita')document.querySelector('#portraits [data-member="'+k.preset+'"]')?.click();
    dock.querySelector('#expand[aria-expanded="true"]')?.click();
  });
  function translate(){
    const i=labelIndex();
    const name=config.heading[i]||config.heading[1];
    heading.textContent=name;
    bank.setAttribute('aria-label',name);
    for(const {b,title,preset} of keys){
      const label=slug==='ave-mujica'?(i===0?['火','风','水','土']:['火','風','水','地'])[preset]:config.labels[preset];
      b.setAttribute('aria-label',label===title?title:label+' · '+title);
    }
    status();
  }
  new MutationObserver(status).observe(dock,{attributes:true,attributeFilter:['data-track']});
  new MutationObserver(translate).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
  translate();
})();
