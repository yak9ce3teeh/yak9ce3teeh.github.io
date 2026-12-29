// Public song picker. Keep the tour's selection API, but never load a media
// source or navigate when a scene, shortcut or language changes.
(() => {
  'use strict';
// This edition sends visitors to the chosen service only on a real link click.
// The platform travels via the map. Song links never include visitor settings.
function musicLinks(){
 const platforms=['netease','spotify','qq'],storageKey='on-platform';
 const here=new URL(location.href);
 let stored,hydrated=false;
 try{stored=localStorage.getItem(storageKey)}catch{}
 let preferred=platforms.includes(stored)?stored:'netease';
 const incoming=here.searchParams.get('platform');
 if(platforms.includes(incoming)){
   preferred=incoming;
   try{localStorage.setItem(storageKey,incoming)}catch{}
   here.searchParams.delete('platform');
   try{history.replaceState(history.state,'',here.href)}catch{}
 }
 const labels={
  share:['分享单曲','曲を共有','分享單曲'],
  copied:['链接已复制','コピーしました','連結已複製'],
  copy:['复制下方链接','下のリンクをコピー','複製下方連結'],
  online:['在新标签页打开','新しいタブで開く','在新分頁開啟'],
  main:['常用平台','優先サービス','常用平台'],
  more:['其他版本','別のリリース','其他版本'],
  id:['歌曲链接','曲のリンク','歌曲連結']
 };
 const words=k=>labels[k][/Hant|TW|HK/i.test(document.documentElement.lang)?2:/^zh/i.test(document.documentElement.lang)?0:1];
 let rerender=()=>{};
 function prefer(key,save=true){
   if(!platforms.includes(key))return;
   if(save)try{localStorage.setItem(storageKey,key)}catch{}
   if(key===preferred)return;
   preferred=key;
   // Don't reorder or rewrite anchors while the browser opens a link.
   setTimeout(rerender,0);
   window.dispatchEvent(new CustomEvent('notes:platform',{detail:key}));
 }
 window.addEventListener('storage',event=>{if(event.key===storageKey)prefer(event.newValue||'netease',false)});
 function listen(el){
   const choose=e=>{if(!e.defaultPrevented&&e.button<2)prefer(el.dataset.platform)};
   el.addEventListener('click',choose);
   el.addEventListener('auxclick',choose);
 }
 function shareButton(){
   const button=document.createElement('button'),copy=document.createElement('input');
   button.className='na-copy';button.type='button';
   button.innerHTML='<svg width="15" height="15" aria-hidden="true" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" fill="none"><path d="M9 14a5 5 0 0 0 7 0l4-4a5 5 0 0 0-7-7l-2 2m4 5a5 5 0 0 0-7 0l-4 4a5 5 0 0 0 7 7l2-2"/></svg><span aria-live="polite"></span>';
   copy.readOnly=true;copy.hidden=true;copy.className='na-link';copy.type='text';
   const caption=button.querySelector('span');
   let link='',task=0,timer;
   const reset=()=>{task++;clearTimeout(timer);caption.textContent=words('share');copy.hidden=true;copy.value=''};
   button.onclick=async()=>{
     const request=++task;clearTimeout(timer);
     try{
       await navigator.clipboard.writeText(link);
       if(task!==request)return;
       copy.hidden=true;caption.textContent=words('copied');
       timer=setTimeout(reset,2300);
     }catch{
       if(task!==request)return;
       caption.textContent=words('copy');
       copy.value=link;copy.hidden=false;copy.focus();copy.select();
     }
   };
   copy.onfocus=()=>copy.select();
   copy.onkeydown=e=>{if(e.key==='Escape'){e.stopPropagation();reset();button.focus()}};
   return {button,copy,set(id,title){
     reset();
     const url=new URL(location.pathname,location.origin);
     url.searchParams.set('song',String(id));url.hash='music';link=url.href;
     button.title=words('share')+' · '+title;copy.setAttribute('aria-label',words('id'));
     // A pasted link must continue to describe the selected edition after a switch.
     const live=new URL(location.href);
     if(hydrated&&live.hash==='#music'&&live.searchParams.has('song')&&live.searchParams.get('song')!==String(id)){
       live.searchParams.set('song',String(id));try{history.replaceState(history.state,'',live.href)}catch{}
     }
   }};
 }
 function restore(ids,select){
   function pick(){
     const url=new URL(location.href),key=url.searchParams.get('song');
      hydrated=true;
     if(!key||url.hash!=='#music')return;
     const index=ids.indexOf(key);
     if(index>=0)select(index);
   }
   // Read after the scene controller has installed its first screen.
   if(document.readyState==='loading'||document.readyState==='interactive')document.addEventListener('DOMContentLoaded',pick,{once:true});
   else pick();
   window.addEventListener('popstate',pick,true);
 }
 return {words,shareButton,listen,restore,watch(fn){rerender=fn},get current(){return preferred}};
}
  const releaseLinks=musicLinks();
  const labels = {
    services: ['选择音乐平台', '配信サービスを選ぶ', '選擇音樂平台'],
    back: ['上一首', '前の曲', '上一首'],
    next: ['下一首', '次の曲', '下一首'],
    netease: ['网易云音乐', 'NetEase', '網易雲音樂'],
    qq: ['QQ音乐', 'QQ Music', 'QQ音樂'],
    search: ['搜索', 'で検索', '搜尋'],
    external: ['在新标签页打开', '新しいタブで開く', '在新分頁開啟']
  };
  const svg = path => '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8"><path d="'+path+'"/></svg>';
  const external = svg('M6 18 18 6M7 6h11v11');
  const styles = document.createElement('style');
  styles.textContent = `
    #player-mount:has(.na-platforms){min-height:0}
    #expand[aria-expanded=true]+#quick{display:none}
    .na-platforms{display:grid;grid-template-columns:42px minmax(0,1fr) 42px;align-items:center;gap:7px 8px;padding:7px 3px 10px;--curve:8px}
    .na-platforms :is(a,button){display:flex;align-items:center;justify-content:center;gap:.3em;min-height:40px;border:1px solid var(--line);border-radius:var(--curve);color:var(--ink);font:650 13px/1.25 var(--body);touch-action:manipulation}
    .na-platforms button{width:100%;height:100%}
    .na-platforms .na-cloud{background:var(--accent);border-color:var(--accent);color:var(--paper);font-size:14px}
    .na-platforms .na-search{display:grid;grid-column:1/-1;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}
    .na-platforms a svg{width:14px;height:14px}
    .na-platforms a{padding:5px 3px;flex-wrap:wrap}
    .na-platforms a span{font-size:11px;font-weight:500}
    .na-platforms a span:empty{display:none}
    .na-platforms :is(a,button):focus-visible{outline:2px solid var(--accent);outline-offset:1px}
    .mygo .na-platforms{--curve:4px 9px 4px 4px}
    .mygo .na-platforms .na-cloud{background:#205778}
    .ave-mujica .na-platforms{--curve:0}
    .ave-mujica .na-platforms .na-cloud{box-shadow:inset 0 0 0 2px var(--paper)}
    .ikka .na-platforms{--curve:3px}
    .ikka .na-platforms :is(a,button){border:2px solid var(--ink);box-shadow:2px 2px var(--ink);font-weight:800}
    .ikka .na-platforms .na-cloud{color:#201916;background:#ffdc45;border-color:#201916}
    .ikka #dock .na-platforms :is(a,button){box-shadow:1px 2px #151317;border-color:var(--line)}
    .ikka #dock .na-platforms .na-cloud{background:#e2ff42}
    .yumemita .na-platforms :is(a,button){border:1.5px solid var(--ink);box-shadow:2px 2px var(--ink)}
    @media(hover:hover){.na-platforms :is(a,button:enabled):hover{box-shadow:0 0 0 2px var(--accent);border-color:var(--accent)}}
    @container(max-width:290px){.na-platforms .na-search a{font-size:12px;gap:3px}.na-platforms .na-search a svg{display:none}}
  `;
  styles.textContent+=`
   .na-platforms :is(a,button){min-height:44px}
   .na-platforms .na-search a>span{font-size:12px}
   .edition-actions{display:flex;gap:7px;align-items:center;justify-content:space-between;flex-wrap:wrap;margin:-4px 0 6px}
   .edition-actions button,.na-releases button{width:auto;height:auto;max-width:100%;display:flex;align-items:center;gap:6px;font:600 13px/1.35 var(--body);min-height:34px;color:inherit;letter-spacing:0;touch-action:manipulation}
   .edition-actions .na-copy{margin-inline-start:auto}
   .edition-actions button:focus-visible,.na-releases button:focus-visible{outline:2px solid var(--accent);outline-offset:1px}
   .edition-actions svg{width:15px;height:15px}
   .edition-actions button:hover,.na-releases button:hover{color:var(--accent)}
   .edition-actions .na-link{flex:1 0 100%;font:14px var(--body);color:inherit;border:1px solid var(--line);background:transparent;padding:6px;width:100%;min-width:0}
   .na-releases{display:grid;gap:4px;max-height:200px;overflow:auto;scrollbar-width:thin;margin:0 0 12px}
   .na-releases button{text-align:start;justify-content:space-between;flex-wrap:wrap;min-height:44px;padding:6px;border-block-start:1px solid var(--line);overflow-wrap:anywhere}
   .na-releases small{font-size:12px;font-weight:500}
   .na-releases[hidden],.edition-actions [hidden]{display:none!important}
   @media(pointer:coarse){.edition-actions button{min-height:44px}}
  `;
  document.head.append(styles);

  window.createPlayer = (root, tracks, lang = 0, onChange = () => {}, artist = '') => {
    root.classList.add('notes-audio');
    root.setAttribute('role', 'group');
    root.innerHTML = `
      <div class="na-platforms">
        <button type="button" class="na-back">${svg('M5 5v14M19 5 8 12l11 7z')}</button>
        <a class="na-cloud" target="_blank" rel="noopener noreferrer"><b></b><span></span>${external}</a>
        <button type="button" class="na-next">${svg('M19 5v14M5 5l11 7-11 7z')}</button>
        <div class="na-search">
          <a class="na-spotify" target="_blank" rel="noopener noreferrer"><b></b> <span></span>${external}</a>
          <a class="na-qq" target="_blank" rel="noopener noreferrer"><b></b> <span></span>${external}</a>
        </div>
      </div>
      <div class="edition-actions"><button type="button" class="na-editions" aria-expanded="false" aria-controls="na-releases"></button></div>
      <div class="na-releases" id="na-releases" hidden></div>`;

    const find = selector => root.querySelector(selector);
    const back = find('.na-back'), next = find('.na-next');
    const cloud = find('.na-cloud'), spotify = find('.na-spotify'), qq = find('.na-qq');
    const quick = document.getElementById('quick');
    const text = key => labels[key][lang] || labels[key][0];
    let index = 0;
    let queue = tracks.map((_, i) => i);

    function describe(el, label) {
      el.title = label;
      el.setAttribute('aria-label', label);
    }
    function updateButtons() {
      back.disabled = next.disabled = !queue.some(i => i !== index);
    }
    const slots=[cloud,spotify,qq];
    const actions=find('.edition-actions'), alternate=find('.na-editions'), versions=find('.na-releases');
    const share=releaseLinks.shareButton();
    actions.append(share.button,share.copy);
    for(const el of [...slots,quick])releaseLinks.listen(el);
    const matches=(key,song)=>key==='netease'?'https://music.163.com/song?id='+song.id:
      key==='spotify'?(/^https:\/\/open\.spotify\.com\/track\/[A-Za-z0-9]{22}$/.test(song.spotify)&&song.spotify):
      (/^https:\/\/y\.qq\.com\/n\/ryqq(?:_v2)?\/songDetail\/[A-Za-z0-9]+$/.test(song.qq)&&song.qq);
    const platformName=key=>key==='spotify'?'Spotify':text(key);
    function revealVersions(show){
      alternate.setAttribute('aria-expanded',String(show));
      versions.hidden=!show;
    }
    alternate.onclick=()=>revealVersions(versions.hidden);
    releaseLinks.watch(render);
    function render() {
      const song = tracks[index];
      const query = artist + ' ' + song.title;
      const term = encodeURIComponent(query);
      const searches={spotify:'https://open.spotify.com/search/'+term,qq:'https://y.qq.com/n/ryqq/search?w='+term};
      const main=releaseLinks.current;
      const services=[main,...['netease','spotify','qq'].filter(key=>key!==main)];
      root.setAttribute('aria-label',text('services')+' · '+song.title);
      slots.forEach((link,i)=>{
        const key=services[i],direct=matches(key,song),name=platformName(key);
        const action=direct?'':text('search');
        link.dataset.platform=key;
        link.href=direct||searches[key];
        link.querySelector('b').textContent=name;
        link.querySelector('span').textContent=action;
        describe(link,[name+(action?' '+action:''),query,song.release,song.date,text('external')].filter(Boolean).join(' · '));
      });
      quick.href=cloud.href;quick.dataset.platform=main;describe(quick,cloud.title);
      const editions=tracks.filter(t=>t.title===song.title&&t.id!==song.id);
      alternate.hidden=!editions.length;
      alternate.textContent=releaseLinks.words('more')+' ('+editions.length+')';
      revealVersions(false);
      versions.replaceChildren(...editions.map(t=>{
        const button=document.createElement('button'),title=document.createElement('span'),status=document.createElement('small');
        button.type='button';
        title.textContent=[t.date,t.release,'ID '+t.id].filter(Boolean).join(' · ');
        status.textContent=services.filter(key=>matches(key,t)).map(platformName).join(' / ');
        button.append(title,status);
        button.onclick=()=>{
          document.dispatchEvent(new CustomEvent('notes:pick',{detail:tracks.indexOf(t)}));
          alternate.focus({preventScroll:true});
        };
        return button;
      }));
      share.set(song.id,song.title);
      updateButtons();
    }
    function setLang(code) {
      lang = code;
      root.lang = ['zh-Hans','ja','zh-Hant'][code] || 'zh-Hans';
      describe(back, text('back'));
      describe(next, text('next'));
      render();
    }
    function select(i) {
      if (!Number.isInteger(i) || !tracks[i] || i === index) return;
      index = i;
      render();
      onChange(i);
    }
    function setQueue(ids) {
      queue = [...new Set(ids.filter(i => Number.isInteger(i) && tracks[i]))];
      updateButtons();
    }
    function step(by) {
      if (!queue.length) return;
      const here = queue.indexOf(index);
      const at = here < 0 ? (by > 0 ? 0 : queue.length - 1) : (here + by + queue.length) % queue.length;
      select(queue[at]);
    }
    back.onclick = () => step(-1);
    next.onclick = () => step(1);
    setLang(lang);

    // tour.js falls back to its independent reading clock when hasSource is false.
    return {select, setQueue, setLang, sharedEdition:fn=>releaseLinks.restore(tracks.map(t=>String(t.id)),fn), hasSource: () => false, audio: Object.freeze({paused:true})};
  };
})();
