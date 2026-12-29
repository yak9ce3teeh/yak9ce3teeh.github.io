// Public song picker. Keep the tour's selection API, but never load a media
// source or navigate when a scene, shortcut or language changes.
(() => {
  'use strict';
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
  document.head.append(styles);

  window.createPlayer = (root, tracks, lang = 0, onChange = () => {}, artist = '') => {
    root.classList.add('notes-audio');
    root.setAttribute('role', 'group');
    root.innerHTML = `
      <div class="na-platforms">
        <button type="button" class="na-back">${svg('M5 5v14M19 5 8 12l11 7z')}</button>
        <a class="na-cloud" target="_blank" rel="noopener noreferrer"><b></b>${external}</a>
        <button type="button" class="na-next">${svg('M19 5v14M5 5l11 7-11 7z')}</button>
        <div class="na-search">
          <a class="na-spotify" target="_blank" rel="noopener noreferrer">Spotify <span></span>${external}</a>
          <a class="na-qq" target="_blank" rel="noopener noreferrer"><b></b> <span></span>${external}</a>
        </div>
      </div>`;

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
    function render() {
      const song = tracks[index];
      const query = artist + ' ' + song.title;
      const term = encodeURIComponent(query);
      const visit = (link, url, title) => {
        link.href = url;
        describe(link, [title, query, text('external')].join(' · '));
      };
      root.setAttribute('aria-label', text('services') + ' · ' + song.title);
      visit(cloud, 'https://music.163.com/song?id=' + song.id, text('netease'));
      visit(quick, cloud.href, text('netease'));
      // Match this release only. A separate release of the same title may have
      // different platform IDs. Label the fallback explicitly as a search.
      const musicLink = (link, platform, direct, search) => {
        const suffix = direct ? '' : text('search');
        link.querySelector('span').textContent = suffix;
        visit(link, direct || search, platform + (direct ? '' : ' ' + suffix));
      };
      const spotifyURL = /^https:\/\/open\.spotify\.com\/track\/[A-Za-z0-9]{22}$/.test(song.spotify) && song.spotify;
      const qqURL = /^https:\/\/y\.qq\.com\/n\/ryqq(?:_v2)?\/songDetail\/[A-Za-z0-9]+$/.test(song.qq) && song.qq;
      musicLink(spotify, 'Spotify', spotifyURL, 'https://open.spotify.com/search/' + term);
      musicLink(qq, text('qq'), qqURL, 'https://y.qq.com/n/ryqq/search?w=' + term);
      updateButtons();
    }
    function setLang(code) {
      lang = code;
      root.lang = ['zh-Hans','ja','zh-Hant'][code] || 'zh-Hans';
      describe(back, text('back'));
      describe(next, text('next'));
      find('.na-cloud b').textContent = text('netease');
      find('.na-qq b').textContent = text('qq');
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
    return {select, setQueue, setLang, hasSource: () => false, audio: Object.freeze({paused:true})};
  };
})();
