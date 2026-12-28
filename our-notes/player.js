(() => {
  'use strict';

  const labels = {
    player: ['音乐播放器', '音楽プレーヤー', '音樂播放器'],
    back: ['上一首', '前の曲', '上一首'],
    next: ['下一首', '次の曲', '下一首'],
    repeat: ['单曲循环', '1曲リピート', '單曲循環'],
    play: ['播放', '再生', '播放'],
    pause: ['暂停', '一時停止', '暫停'],
    mute: ['静音', 'ミュート', '靜音'],
    unmute: ['取消静音', 'ミュート解除', '取消靜音'],
    seek: ['播放进度', '再生位置', '播放進度'],
    duration: ['目录时长', '収録時間', '目錄時長'],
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
    repeat: '<path d="M4 10V8a3 3 0 0 1 3-3h12m-3-3 3 3-3 3M20 14v2a3 3 0 0 1-3 3H5m3-3-3 3 3 3M10 11l2-1.5v5"/>',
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
      <audio preload="metadata" playsinline controlslist="nodownload" hidden></audio>
      <span class="na-standby" hidden></span>
      <div class="na-time" dir="ltr">
        <span>--:--</span>
        <input type="range" min="0" step="0.01" value="0" disabled>
        <span>--:--</span>
      </div>
      <div class="na-controls">
        <div class="na-transport">
          <button type="button" class="na-back">${icon('back')}</button>
          <button type="button" class="na-play"></button>
          <button type="button" class="na-next">${icon('next')}</button>
        </div>
        <button type="button" class="na-repeat" aria-pressed="false">${icon('repeat')}</button>
        <div class="na-volume">
          <button type="button"></button>
          <input type="range" min="0" max="100" value="100">
        </div>
      </div>
      <div class="na-files">
        <input type="file" accept="audio/*,video/mp4,.mp4,.m4a,.flac,.ogg,.opus,.wav,.mp3,.aac,.webm" hidden>
        <button type="button" class="na-choose">${icon('choose')}<span></span></button>
        <span class="na-status" role="status"></span>
        <button type="button" class="na-clear" hidden>${icon('clear')}</button>
      </div>`;

    const find = selector => root.querySelector(selector);
    const [elapsed, slider, total] = find('.na-time').children;
    const [back, play, next] = find('.na-transport').children;
    const repeat = find('.na-repeat');
    const [mute, volume] = find('.na-volume').children;
    const [file, choose, status, clear] = find('.na-files').children;

    // Removing a playing element from the document pauses it. Keep the outgoing
    // deck connected and isolate its media events from the public <audio>.
    const standby = find('.na-standby').attachShadow({mode: 'closed'});
    let audio = find('audio');
    let other = audio.cloneNode();
    standby.append(other);
    const decks = [audio, other];
    const gain = new Map([[audio, 1], [other, 0]]);
    const levels = new Map();
    let nativeVolume = false, context;
    try {
      other.volume = 0.5;
      nativeVolume = other.volume === 0.5;
    } catch {} // Some mobile browsers reserve media volume for hardware buttons.
    volume.hidden = !nativeVolume;
    const local = new Map();
    const failed = new Set();
    const source = i => local.get(i)?.url || tracks[i]?.src?.trim();
    // MediaElementSource permanently routes a deck through Web Audio. A later
    // no-CORS response would produce silence, even if the first URL was a blob.
    const nativeOnly = tracks.some(({src}) =>
      src && new URL(src, document.baseURI).origin !== location.origin);
    const hasSource = (i = index) => !!source(i) && !failed.has(i);
    let index = 0, state = 'empty', queue = tracks.map((_, i) => i);
    let fileTarget, pendingSeek = 0, scrubbing = false;
    let master = 1, lastVolume = 1, muted = false;
    let revision = 0, frame, bufferTimeout;

    const t = key => labels[key][lang] ?? labels[key][0];
    const label = (el, name) => {
      el.title = t(name);
      el.setAttribute('aria-label', el.title);
    };

    function render() {
      const item = local.get(index);
      const action = audio.paused || state === 'error' ? 'play' : 'pause';
      const sound = muted || !master ? 'unmute' : 'mute';
      const title = tracks[index]?.title;
      const name = Array.isArray(title) ? title[lang] || title[0] : title;
      root.dataset.state = state;
      root.setAttribute('aria-label', [t('player'), name].filter(Boolean).join(' · '));
      label(play, source(index) ? action : 'listen');
      play.innerHTML = icon(action);
      label(mute, sound);
      mute.innerHTML = icon(sound);
      volume.value = muted ? 0 : Math.round(master * 100);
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
      const valid = Number.isFinite(d) && d > 0 && hasSource() && !audio.error;
      const time = valid ? scrubbing ? slider.valueAsNumber : audio.currentTime : 0;
      const fill = (valid ? Math.min(1, time / d) * 100 : 0) + '%';
      slider.disabled = !valid;
      slider.max = valid ? d : 1;
      if (!scrubbing) slider.value = time;
      slider.style.setProperty('--fill', fill);
      root.style.setProperty('--na-progress', fill);
      elapsed.textContent = valid ? clock(time) : '--:--';
      const duration = Math.round(tracks[index]?.ms / 1000);
      total.textContent = valid ? clock(d) : duration > 0 ? clock(duration) : '--:--';
      total.title = !valid && duration > 0 ? t('duration') : '';
      slider.setAttribute('aria-valuetext', elapsed.textContent + ' / ' + total.textContent);
    }

    function setLang(value) {
      lang = value;
      root.lang = ['zh-Hans', 'ja', 'zh-Hant'][lang] || 'zh-Hans';
      label(slider, 'seek');
      label(volume, 'volume');
      label(back, 'back');
      label(next, 'next');
      label(repeat, 'repeat');
      label(clear, 'clear');
      timeline();
      render();
    }

    // On devices where HTMLMediaElement.volume is read-only, connect local
    // audio to Web Audio only after the listener has granted playback.
    async function enableMixer() {
      if (nativeVolume || nativeOnly || !window.AudioContext) return;
      try {
        context ??= new AudioContext();
        if (context.state !== 'running') await context.resume();
        if (context.state !== 'running' || levels.size) return;
        for (const deck of decks) {
          const level = context.createGain();
          context.createMediaElementSource(deck).connect(level).connect(context.destination);
          levels.set(deck, level);
        }
        volume.hidden = false;
        mix();
      } catch {
        // Fall back to system volume and never overlap two full-volume decks.
        volume.hidden = true;
      }
    }

    // Master volume and transient deck gains are independent, including while
    // the user changes the volume or mutes in the middle of a crossfade.
    function mix() {
      for (const deck of decks) {
        const level = levels.get(deck);
        deck.muted = muted || master === 0 || (!nativeVolume && !level && deck !== audio);
        if (level) level.gain.value = master * gain.get(deck);
        else if (nativeVolume) deck.volume = master * gain.get(deck);
      }
    }

    function cancelTransition() {
      revision++;
      clearTimeout(bufferTimeout);
      cancelAnimationFrame(frame);
    }

    function fade(incoming, ms) {
      cancelAnimationFrame(frame);
      if (!nativeVolume && levels.size !== 2) return settle();
      const began = performance.now();
      const outgoing = gain.get(other);
      const tick = now => {
        // requestAnimationFrame is suspended when the page is hidden.
        const p = document.hidden ? 1 : Math.min(1, Math.max(0, (now - began) / ms));
        if (incoming) gain.set(audio, Math.sin(p * Math.PI / 2));
        gain.set(other, p === 1 ? 0 : outgoing * Math.cos(p * Math.PI / 2));
        mix();
        if (p < 1) frame = requestAnimationFrame(tick);
        else other.pause();
      };
      tick(began);
    }

    function settle() {
      cancelAnimationFrame(frame);
      other.pause();
      gain.set(audio, 1);
      gain.set(other, 0);
      mix();
    }

    document.addEventListener('visibilitychange', () => {
      if (document.hidden) settle();
    });

    function pause() {
      cancelTransition();
      audio.pause();
      settle();
      if (hasSource() && !audio.error) state = 'paused';
      render();
    }

    function fail(blocked = false) {
      pause();
      if (!blocked) failed.add(index);
      state = blocked ? 'retry' : 'error';
      timeline();
      render();
    }

    async function start() {
      cancelTransition();
      enableMixer();
      const ticket = revision;
      if (audio.ended) audio.currentTime = 0;
      gain.set(audio, 0.005);
      mix();
      if (!other.paused) bufferTimeout = setTimeout(() => fade(false, 240), 1500);
      try {
        await audio.play();
      } catch (err) {
        if (ticket === revision && err.name !== 'AbortError') fail(err.name === 'NotAllowedError');
        return;
      }
      if (ticket !== revision || audio.paused) return;
      clearTimeout(bufferTimeout);
      fade(true, other.paused ? 360 : 680);
    }

    function seek(seconds) {
      if (!hasSource() || !Number.isFinite(seconds)) return false;
      pendingSeek = Math.max(0, seconds);
      if (audio.readyState && Number.isFinite(audio.duration)) {
        audio.currentTime = Math.min(pendingSeek, Math.max(0, audio.duration - 0.05));
        pendingSeek = 0;
        timeline();
      }
      return true;
    }

    function load(autoplay, position = 0, changed = false) {
      cancelTransition();
      const src = source(index);
      // On a rapid third selection retain the louder of the two live decks.
      if (changed && !audio.paused && (other.paused || gain.get(audio) >= gain.get(other))) {
        standby.append(audio);
        root.prepend(other);
        [audio, other] = [other, audio];
      }
      audio.pause();
      scrubbing = false;
      pendingSeek = Number.isFinite(position) ? Math.max(0, position) : 0;
      if (hasSource()) audio.src = src;
      else audio.removeAttribute('src');
      audio.load();
      state = !src ? 'empty' : hasSource() ? 'loading' : 'error';
      if (autoplay && hasSource()) start();
      else if (!other.paused) fade(false, 240);
      else settle();
      timeline();
      render();
    }

    function select(i, autoplay = !audio.paused, positionSeconds = 0) {
      if (!Number.isInteger(i) || !tracks[i]) return;
      if (i === index) {
        if (arguments.length >= 3) {
          if (hasSource()) seek(positionSeconds);
          else pendingSeek = positionSeconds;
        }
        if (autoplay && audio.paused && hasSource()) start();
        else if (!autoplay && !audio.paused) pause();
        return;
      }
      index = i;
      updateButtons();
      load(autoplay, positionSeconds, true);
      onChange(i, audio);
    }

    function toggle() {
      if (!tracks[index]) return;
      if (!source(index)) pickFile();
      else if (failed.delete(index)) load(true);
      else if (audio.paused) start();
      else pause();
    }

    function updateButtons() {
      back.disabled = next.disabled = !queue.some(i => i !== index);
      play.disabled = choose.disabled = repeat.disabled = !tracks.length;
    }
    function setQueue(list) {
      queue = [...new Set(list.filter(i => Number.isInteger(i) && tracks[i]))];
      updateButtons();
    }
    function adjacent(step, automatic = false) {
      let pos = queue.indexOf(index);
      if (pos < 0 && step < 0) pos = 0;
      const at = n => queue[(pos + step * n + queue.length) % queue.length];
      // Paused listeners can browse the full catalogue to assign local files.
      if (automatic || !audio.paused) {
        for (let n = 1; n <= queue.length; n++) {
          const i = at(n);
          if (hasSource(i) && (automatic || i !== index)) return i;
        }
        if (automatic) return;
      }
      return at(1);
    }
    back.onclick = () => select(adjacent(-1));
    next.onclick = () => select(adjacent(1));
    play.onclick = toggle;
    repeat.onclick = () => repeat.setAttribute('aria-pressed', repeat.getAttribute('aria-pressed') !== 'true');

    slider.onpointerdown = () => { scrubbing = true; };
    slider.oninput = () => scrubbing ? timeline() : seek(slider.valueAsNumber);
    // A touch tap can release capture without firing a change event.
    slider.onchange = slider.onpointerup = slider.onlostpointercapture = () => {
      if (!scrubbing) return;
      scrubbing = false;
      seek(slider.valueAsNumber);
    };
    slider.onpointercancel = () => { scrubbing = false; timeline(); };
    slider.onkeydown = e => {
      if (!['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(e.key)) return;
      e.preventDefault();
      const step = e.shiftKey ? 5 : 1;
      seek(audio.currentTime + (['ArrowRight', 'ArrowUp'].includes(e.key) ? step : -step));
    };
    volume.oninput = () => {
      muted = false;
      master = volume.valueAsNumber / 100;
      if (master > 0) lastVolume = master;
      mix();
      render();
    };
    mute.onclick = () => {
      if (!master) {
        master = lastVolume;
        muted = false;
      } else muted = !muted;
      mix();
      render();
    };

    // Object URLs live only for this page. Never upload a local file.
    function pickFile() {
      fileTarget = index;
      enableMixer();
      file.click();
    }
    choose.onclick = pickFile;
    file.oncancel = () => { fileTarget = undefined; };
    function removeLocal(i) {
      if (local.has(i)) URL.revokeObjectURL(local.get(i).url);
      local.delete(i);
      failed.delete(i);
    }
    file.onchange = () => {
      const selection = file.files[0];
      const target = fileTarget ?? index;
      fileTarget = undefined;
      if (!selection) return;
      removeLocal(target);
      local.set(target, { name: selection.name, url: URL.createObjectURL(selection) });
      file.value = '';
      if (target === index) load(true, pendingSeek);
      else select(target, true);
    };
    clear.onclick = () => {
      removeLocal(index);
      load(false);
      choose.focus();
    };

    for (const deck of decks) {
      const listen = (event, callback) => deck.addEventListener(event, () => {
        if (deck === audio) callback();
      });
      for (const event of ['timeupdate', 'durationchange', 'seeked']) listen(event, timeline);
      listen('loadedmetadata', () => {
        if (pendingSeek > 0) seek(pendingSeek);
        if (audio.paused && state === 'loading') state = 'ready';
        timeline();
        render();
      });
      listen('playing', () => {
        if (!audio.paused) { state = 'playing'; render(); }
      });
      listen('waiting', () => {
        if (!audio.paused) { state = 'loading'; render(); }
      });
      listen('pause', () => {
        if (audio.paused && !audio.error && audio.readyState && !audio.ended && state === 'playing') pause();
      });
      listen('error', () => { if (audio.error && source(index)) fail(); });
      listen('ended', () => {
        if (!audio.ended || state === 'paused') return;
        state = 'ended';
        render();
        const ticket = revision;
        // Let story readers handle this boundary before queue continuation.
        setTimeout(() => {
          if (ticket !== revision || deck !== audio || !audio.ended) return;
          const i = repeat.getAttribute('aria-pressed') === 'true' ? index : adjacent(1, true);
          if (i !== undefined) select(i, true, 0);
        }, 0);
      });
    }
    updateButtons();
    setLang(lang);
    load(false);
    return { select, setLang, toggle, pause, setQueue, seek, hasSource, get audio() { return audio; } };
  };
})();
