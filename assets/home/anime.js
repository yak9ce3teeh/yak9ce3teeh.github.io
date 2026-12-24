(() => {
  const log = document.getElementById('anime');
  const season = log.querySelector('.head select');
  const player = document.getElementById('soundtrack');
  const playButton = player.querySelector('.play');
  const volume = player.querySelector('.volume');
  const seek = player.querySelector('.scrub');
  const elapsed = player.querySelector('.clock');
  const message = player.querySelector('[role=status]');
  const base = 'https://yak-home-anime-audio.aper--ibrary--ervice.workers.dev/v1/listen/';
  let active = null;
  let audio = null;
  let muted = false;

  function label(button, text) {
    button.title = text;
    button.setAttribute('aria-label', text);
  }

  function format(seconds) {
    return Math.floor(seconds / 60) + ':' + String(Math.floor(seconds % 60)).padStart(2, '0');
  }

  function updatePosition() {
    const total = Number.isFinite(audio.duration) ? audio.duration : 0;
    const time = audio.currentTime || 0;
    seek.disabled = !total;
    seek.max = total || 1;
    seek.value = time;
    seek.style.setProperty('--position', (total ? 100 * time / total : 0) + '%');
    elapsed.textContent = format(time) + ' / ' + (total ? format(total) : '–:––');
    seek.setAttribute('aria-valuetext', elapsed.textContent);
  }

  function updateButtons() {
    const playing = !audio.paused && !audio.ended && !audio.error;
    playButton.classList.toggle('playing', playing);
    label(playButton, audio.error ? 'Retry playback' : playing ? 'Pause' : audio.ended ? 'Replay' : 'Play');
    volume.classList.toggle('muted', audio.muted);
    label(volume, audio.muted ? 'Unmute' : 'Mute');
  }

  function releaseAudio() {
    const old = audio;
    audio = null;
    if (!old) return;
    old.pause();
    old.removeAttribute('src');
    old.load();
    old.remove();
  }

  function closeSong() {
    if (!active) return;
    releaseAudio();
    const {button, panel} = active;
    panel.hidden = true;
    label(button, button.dataset.playLabel);
    button.setAttribute('aria-expanded', 'false');
    active = null;
  }

  function startAudio() {
    const current = audio;
    message.textContent = 'Loading…';
    current.play().catch(error => {
      if (current !== audio || error.name === 'AbortError') return;
      updateButtons();
      message.textContent = error.name === 'NotAllowedError'
        ? 'Press play to start.' : 'Could not play this song. Press play to retry.';
    });
  }

  function selectTrack() {
    releaseAudio();
    const panel = active.panel;
    const choice = panel.querySelector('.pick-track');
    const tracks = panel.querySelectorAll('.track');
    const selected = choice ? choice.value : tracks[0].dataset.song;
    for (const track of tracks) track.hidden = track.dataset.song !== selected;
    panel.querySelector('.player-mount').append(player);
    player.hidden = false;
    const current = new Audio();
    audio = current;
    current.muted = muted;
    if (location.protocol === 'https:') current.crossOrigin = 'anonymous';
    current.preload = 'none';
    current.setAttribute('controlslist', 'nodownload noremoteplayback');
    current.disableRemotePlayback = true;
    player.append(current);
    // A late event from an old request must never change the next song's controls.
    const on = (event, callback) => current.addEventListener(event, () => {
      if (audio === current) callback();
    });
    for (const event of ['durationchange', 'timeupdate', 'seeked']) on(event, updatePosition);
    on('playing', () => { message.textContent = ''; updateButtons(); });
    on('pause', () => { if (!current.error) message.textContent = ''; updateButtons(); });
    on('waiting', () => { if (!current.paused) message.textContent = 'Buffering…'; });
    on('ended', () => { message.textContent = ''; updateButtons(); });
    on('error', () => {
      message.textContent = 'Audio unavailable. Press play to retry.';
      updateButtons();
    });
    current.src = base + selected;
    updatePosition();
    updateButtons();
    startAudio();
    const row = panel.closest('li');
    const rect = row.getBoundingClientRect();
    if (rect.top < 0 || rect.bottom > innerHeight) {
      (rect.height <= innerHeight ? row : panel).scrollIntoView({block:'nearest'});
    }
  }

  playButton.addEventListener('click', () => {
    if (!audio) return;
    if (audio.error) selectTrack();
    else if (audio.paused || audio.ended) startAudio();
    else audio.pause();
  });
  volume.addEventListener('click', () => {
    muted = !muted;
    audio.muted = muted;
    updateButtons();
  });
  seek.addEventListener('input', () => {
    if (!Number.isFinite(audio.duration)) return;
    audio.currentTime = seek.valueAsNumber;
    updatePosition();
  });
  log.addEventListener('click', event => {
    const button = event.target.closest('.song-toggle');
    if (!button) return;
    const closing = active?.button === button;
    closeSong();
    if (closing) return;
    const panel = document.getElementById(button.getAttribute('aria-controls'));
    active = {button, panel};
    button.setAttribute('aria-expanded', 'true');
    button.dataset.playLabel = button.title;
    label(button, 'Close player');
    panel.hidden = false;
    selectTrack();
  });
  log.addEventListener('change', event => {
    if (active && event.target.matches('.pick-track')) selectTrack();
  });
  log.addEventListener('keydown', event => {
    if (event.key === 'Escape' && active) {
      active.button.focus();
      closeSong();
    }
  });
  function filter() {
    closeSong();
    log.querySelectorAll('li').forEach(row => {
      row.hidden = !!season.value && row.dataset.season !== season.value;
    });
  }
  season.addEventListener('change', filter);
  window.addEventListener('pagehide', closeSong);
  window.addEventListener('pageshow', filter);
})();
