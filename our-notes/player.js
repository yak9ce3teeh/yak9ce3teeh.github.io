(() => {
  'use strict';

  const labels = {
    player: ['音乐播放器', '音楽プレーヤー', '音樂播放器'],
    back: ['上一首', '前の曲', '上一首'],
    next: ['下一首', '次の曲', '下一首'],
    play: ['播放', '再生', '播放'],
    pause: ['暂停', '一時停止', '暫停'],
    mute: ['静音', 'ミュート', '靜音'],
    unmute: ['取消静音', 'ミュート解除', '取消靜音'],
    seek: ['播放进度', '再生位置', '播放進度'],
    volume: ['音量', '音量', '音量'],
    choose: ['选择本地音频', '音声を選択', '選擇本機音訊'],
    listen: ['选择本地音频并播放', '音声を選んで再生', '選擇本機音訊並播放'],
    replace: ['更换音频', '音声を変更', '更換音訊'],
    clear: ['移除本地音频', '選択を解除', '移除本機音訊'],
    empty: ['暂无音源', '音源なし', '尚無音源'],
    private: ['文件不会上传', '送信しません', '檔案不會上傳'],
    loading: ['正在加载…', '読み込み中…', '載入中…'],
    error: ['无法播放此音频', '再生できません', '無法播放此音訊'],
    retry: ['请点击播放', '再生を押してください', '請點選播放'],
    ready: ['已就绪', '再生できます', '已就緒'],
    playing: ['正在播放', '再生中', '播放中'],
    paused: ['已暂停', '一時停止中', '已暫停'],
    ended: ['播放结束', '再生終了', '播放完畢']
  };

  const icons = {
    back: '<path d="M5 5v14M19 5 8 12l11 7z"/>',
    next: '<path d="M19 5v14M5 5l11 7-11 7z"/>',
    play: '<path fill="currentColor" d="M7 4.5 19.5 12 7 19.5z"/>',
    pause: '<path stroke-width="3.6" d="M8 5.5v13m8-13v13"/>',
    mute: '<path d="M3 9h4l5-4v14l-5-4H3zM16 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13"/>',
    unmute: '<path d="M3 9h4l5-4v14l-5-4H3zM16 9.5l5 5m0-5-5 5"/>',
    choose: '<path d="M2.5 18V5.5h7L12 8h9.5v10.5h-19z"/>',
    clear: '<path d="m6 6 12 12M6 18 18 6"/>'
  };
  const icon = name => `<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor"
    stroke-linecap="round" stroke-linejoin="round" stroke-width="1.7">${icons[name]}</svg>`;
  const clock = seconds => {
    const digits = value => String(Math.floor(value)).padStart(2, '0');
    return `${digits(seconds / 60)}:${digits(seconds % 60)}`;
  };

  window.createPlayer = (root, tracks, lang = 0, onChange = () => {}) => {
    root.classList.add('notes-audio');
    root.setAttribute('role', 'group');
    root.innerHTML = `
      <audio preload="metadata" hidden></audio>
      <div class="na-time" dir="ltr">
        <span>--:--</span>
        <input type="range" min="0" step="1" value="0" disabled>
        <span>--:--</span>
      </div>
      <div class="na-controls">
        <div class="na-transport">
          <button type="button" class="na-back">${icon('back')}</button>
          <button type="button" class="na-play"></button>
          <button type="button" class="na-next">${icon('next')}</button>
        </div>
        <div class="na-volume">
          <button type="button"></button>
          <input type="range" min="0" max="100" value="100">
        </div>
      </div>
      <div class="na-files">
        <input type="file" accept="audio/*,.flac,.m4a,.ogg,.opus,.wav,.mp3,.aac" hidden>
        <button type="button" class="na-choose">${icon('choose')}<span></span></button>
        <span class="na-status" role="status"></span>
        <button type="button" class="na-clear" hidden>${icon('clear')}</button>
      </div>`;

    const find = selector => root.querySelector(selector);
    const audio = find('audio');
    const [elapsed, seek, total] = find('.na-time').children;
    const [back, play, next] = find('.na-transport').children;
    const [mute, volume] = find('.na-volume').children;
    const [file, choose, status, clear] = find('.na-files').children;
    const local = new Map();
    let index = 0;
    let fileTarget;
    let state = 'empty';
    let previousVolume = 1;
    const t = key => labels[key][lang] ?? labels[key][0];
    const source = i => local.get(i)?.url || tracks[i]?.src?.trim();
    const label = (el, name) => {
      el.title = t(name);
      el.setAttribute('aria-label', el.title);
    };

    function render() {
      const item = local.get(index);
      const action = audio.paused || state === 'error' ? 'play' : 'pause';
      const sound = audio.muted || !audio.volume ? 'unmute' : 'mute';
      const title = tracks[index]?.title;
      const name = Array.isArray(title) ? title[lang] || title[0] : title;
      root.setAttribute('aria-label', [t('player'), name].filter(Boolean).join(' · '));
      label(play, source(index) && state !== 'error' ? action : 'listen');
      play.innerHTML = icon(action);
      label(mute, sound);
      mute.innerHTML = icon(sound);
      volume.value = audio.muted ? 0 : Math.round(audio.volume * 100);
      volume.style.setProperty('--fill', volume.value + '%');
      volume.setAttribute('aria-valuetext', volume.value + '%');
      choose.lastElementChild.textContent = t(item ? 'replace' : 'choose');
      choose.title = t('private');
      clear.hidden = !item;
      const showName = item && ['ready', 'playing', 'paused'].includes(state);
      const message = showName ? item.name : t(state);
      const text = state === 'empty' ? message + ' · ' + t('private') : message;
      if (status.textContent !== text) status.textContent = text;
      status.title = text;
    }

    function timeline() {
      const d = audio.duration;
      const valid = Number.isFinite(d) && d > 0 && !audio.error;
      seek.disabled = !valid;
      seek.max = valid ? d : 1;
      seek.value = valid ? audio.currentTime : 0;
      seek.style.setProperty('--fill', (valid ? audio.currentTime / d * 100 : 0) + '%');
      elapsed.textContent = valid ? clock(audio.currentTime) : '--:--';
      total.textContent = valid ? clock(d) : '--:--';
      seek.setAttribute('aria-valuetext', elapsed.textContent + ' / ' + total.textContent);
    }

    function setLang(value) {
      lang = value;
      root.lang = ['zh-Hans', 'ja', 'zh-Hant'][lang] || 'zh-Hans';
      label(seek, 'seek');
      label(volume, 'volume');
      label(back, 'back');
      label(next, 'next');
      label(clear, 'clear');
      render();
    }

    function start() {
      const url = audio.src;
      audio.play().catch(error => {
        if (error.name === 'AbortError' || audio.src !== url) return;
        state = error.name === 'NotAllowedError' ? 'retry' : 'error';
        render();
      });
    }

    function load(autoplay) {
      const src = source(index);
      audio.pause();
      if (src) audio.src = src;
      else audio.removeAttribute('src');
      audio.load();
      state = src ? 'loading' : 'empty';
      timeline();
      render();
      if (autoplay && src) start();
    }

    function select(i, autoplay = !audio.paused) {
      if (i === index || !Number.isInteger(i) || !tracks[i]) return;
      index = i;
      setQueue(queue);
      load(autoplay);
      onChange(i);
    }

    function toggle() {
      if (!tracks[index]) return;
      if (!source(index) || state === 'error') pickFile();
      else if (audio.paused) start();
      else audio.pause();
    }

    back.disabled = next.disabled = tracks.length < 2;
    play.disabled = choose.disabled = !tracks.length;
    let queue = tracks.map((_, i) => i);
    function setQueue(list) {
      queue = list.slice();
      back.disabled = next.disabled = !queue.length || (queue.length === 1 && queue[0] === index);
    }
    function adjacent(step) {
      const pos = queue.indexOf(index);
      if (pos < 0) return step > 0 ? queue[0] : queue.at(-1);
      return queue[(pos + step + queue.length) % queue.length];
    }
    back.onclick = () => select(adjacent(-1));
    next.onclick = () => select(adjacent(1));
    play.onclick = toggle;
    seek.oninput = () => {
      audio.currentTime = seek.valueAsNumber;
      timeline();
    };
    volume.oninput = () => {
      audio.muted = false;
      audio.volume = volume.valueAsNumber / 100;
      if (audio.volume > 0) previousVolume = audio.volume;
      render();
    };
    mute.onclick = () => {
      if (!audio.volume) {
        audio.volume = previousVolume;
        audio.muted = false;
      } else audio.muted = !audio.muted;
    };

    // One object URL per track. No storage or uploads, and the original src stays intact.
    function pickFile() {
      fileTarget = index; // Playback may advance while the file chooser is open.
      file.click();
    }
    choose.onclick = pickFile;
    file.oncancel = () => { fileTarget = undefined; };
    function removeLocal(i) {
      URL.revokeObjectURL(local.get(i).url);
      local.delete(i);
    }
    file.onchange = () => {
      const selection = file.files[0];
      const target = fileTarget ?? index;
      fileTarget = undefined;
      if (!selection) return;
      if (local.has(target)) removeLocal(target);
      local.set(target, { name: selection.name, url: URL.createObjectURL(selection) });
      file.value = '';
      if (target === index) load(true);
      else select(target, true);
    };
    clear.onclick = () => {
      removeLocal(index);
      load(false);
      choose.focus();
    };

    audio.ontimeupdate = audio.ondurationchange = timeline;
    audio.onvolumechange = render;
    audio.onloadedmetadata = () => {
      state = audio.paused ? 'ready' : 'playing';
      timeline();
      render();
    };
    audio.onplaying = () => { state = 'playing'; render(); };
    audio.onwaiting = () => { state = 'loading'; render(); };
    audio.onpause = () => {
      if (audio.paused && !audio.error && audio.readyState && !audio.ended) {
        state = 'paused';
        render();
      }
    };
    audio.onerror = () => {
      if (!audio.error) return;
      state = 'error';
      timeline();
      render();
    };
    audio.onended = () => {
      state = 'ended';
      render();
      const pos = queue.indexOf(index);
      if (pos >= 0) {
        const nextLocal = queue.slice(pos + 1).find(i => source(i));
        if (nextLocal !== undefined) select(nextLocal, true);
      }
    };

    setLang(lang);
    load(false);
    return { select, setLang, toggle, setQueue };
  };
})();
