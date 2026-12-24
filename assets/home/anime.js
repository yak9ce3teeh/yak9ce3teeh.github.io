(() => {
  const log = document.getElementById('anime');
  const season = log.querySelector('select');
  let active = null;

  function closeSong() {
    if (!active) return;
    const {button, panel} = active;
    panel.querySelector('.player-mount').replaceChildren();
    panel.hidden = true;
    button.setAttribute('aria-expanded', 'false');
    button.title = button.dataset.playLabel;
    button.setAttribute('aria-label', button.title);
    active = null;
  }

  function play() {
    const panel = active.panel;
    const picker = panel.querySelector('.pick-track');
    const tracks = panel.querySelectorAll('.track');
    const track = tracks[picker ? picker.selectedIndex : 0];
    const id = new URL(track.querySelector('a').href).searchParams.get('id');
    if (!/^\d+$/.test(id)) return;
    for (const item of tracks) item.hidden = item !== track;
    // Only the provider handles media and availability. Leave the original
    // song link visible even when a cross-origin frame cannot report an error.
    const frame = document.createElement('iframe');
    frame.title = 'NetEase Cloud Music · ' + (picker ? picker.selectedOptions[0].text : track.querySelector('b').textContent);
    frame.allow = 'autoplay';
    frame.referrerPolicy = 'strict-origin-when-cross-origin';
    frame.src = 'https://music.163.com/outchain/player?type=2&id=' + id + '&auto=1&height=66';
    const status = document.createElement('p');
    status.setAttribute('role', 'status');
    status.textContent = 'Loading NetEase player…';
    const slow = setTimeout(() => {
      if (status.isConnected) status.textContent = 'Taking a while? Try the NetEase link above.';
    }, 9000);
    frame.addEventListener('load', () => {
      clearTimeout(slow);
      status.remove();
    }, {once:true});
    frame.addEventListener('error', () => {
      clearTimeout(slow);
      frame.remove();
      status.textContent = 'Player unavailable. Open this song on NetEase.';
    }, {once:true});
    panel.querySelector('.player-mount').replaceChildren(status, frame);
    const row = panel.closest('li');
    const rect = row.getBoundingClientRect();
    if (rect.top < 0 || rect.bottom > window.innerHeight) {
      (rect.height <= window.innerHeight ? row : panel).scrollIntoView({block:'nearest'});
    }
  }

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
    button.title = 'Close player';
    button.setAttribute('aria-label', button.title);
    panel.hidden = false;
    play();
  });
  log.addEventListener('change', event => {
    if (active && event.target.matches('.pick-track')) play();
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
