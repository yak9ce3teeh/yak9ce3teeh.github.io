// Member and concert presentation. site.js owns selection, translation and reading.
(() => {
  'use strict';
  const members = document.getElementById('members');
  const live = document.getElementById('live');
  if (!members || !live) return;
  const {members: artists, num} = JSON.parse(document.getElementById('data').textContent);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const ease = 'cubic-bezier(.2,.75,.22,1)';
  const animations = new Set();
  function play(node, frames, duration, delay = 0, done) {
    if (reduce.matches || !node.animate || document.hidden) { done?.(); return; }
    const fx = node.animate(frames, {duration, delay, easing: ease, fill: 'backwards'});
    animations.add(fx);
    fx.onfinish = fx.oncancel = () => { animations.delete(fx); done?.(); };
  }
  function stopMotion() { for (const fx of animations) fx.cancel(); }
  reduce.addEventListener('change', stopMotion);
  document.addEventListener('visibilitychange', () => { if (document.hidden) stopMotion(); });

  // Compact line drawings using the instruments in the band data.
  const guitar = 'M31 24c6 8-1 6-1 11C30 52 6 47 4 35c-1-10 9-12 11-13 5-3 3-10 12-5l-5 3 5 5Z M22 20 35 7l1-3 8-2-2 8-3 1-12 14M13 29l6 6m-4-3 10-10';
  const paths = {
    'Vo.': 'M11 35 21 16a12 12 0 1 1 10 10L13 38Z M21 16l10 10M23 7l17 17M12 37C4 44 3 33 5 29c2-5 5-6 5-13',
    'Gt.': guitar,
    'Gt.&Vo.': guitar + ' M7 13a5 5 0 1 1 7-7 5 5 0 0 1-7 7ZM7 13l-5 8m10-7-7 9',
    'Ba.': 'M19 18c-1 8 6 6 6 6L37 8l3 1-11 18c-1 5 3 4 5 0 1 9-6 6-8 13C20 51 1 40 6 29c3-6 9-5 13-11Z M37 8l1-5 8-1-3 7h-3M12 31l7 5m-2-4 6-7M37 5l-2-1m8 5 1 2',
    'Dr.': 'M6 22a18 6 0 1 0 36 0 18 6 0 1 0-36 0v14a18 6 0 1 0 36 0V22M6 24l8 16 10-12 10 12 8-16M9 5l20 16m9-18L18 22',
    'Key.': 'M3 9h42v30H3ZM3 15h42M8 15v13h4V15m5 0v13h4V15m10 0v13h4V15M10 28v11m9-11v11m7-24v24m7-11v11m6-24v24',
    'DJ&Mp.': 'M3 6h42v36H3ZM6 24a14 14 0 1 0 28 0 14 14 0 1 0-28 0M16 24a4 4 0 1 0 8 0 4 4 0 1 0-8 0M39 14v13l-9 9M37 12h4M8 11h3'
  };
  const instrument = role => `<svg class="part-icon" aria-hidden="true" viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.25" stroke-linejoin="round" stroke-linecap="round"><path pathLength="1" d="${paths[role]}"/></svg>`;
  const tabs = [...members.querySelectorAll('[data-member]')];
  tabs.forEach((tab, i) => tab.insertAdjacentHTML('beforeend', instrument(artists[i].role)));
  const panel = members.querySelector('.portrait-full');
  const image = panel.querySelector('#character');
  const bio = members.querySelector('.bio');
  const repeat = (n, fn) => Array.from({length: n}, (_, i) => fn(i)).join('');
  const chart = {
    1: '<circle r="212"/><circle r="205" stroke-dasharray="1 8" stroke-width="8"/><circle r="169"/><path d="M-240 0h480M0-240v480M-155 128l94-171 212-87-94 183Z"/>',
    2: '<circle r="216"/><circle r="209"/><circle r="150"/>' + repeat(18, i => `<path transform="rotate(${i*20})" d="M0-209Q53-136 0-54Q-53-136 0-209ZM0-202l10 22-10 17-10-17Z"/>`),
    3: '<circle r="210" stroke-width="4" stroke-dasharray="5 13"/><path stroke-width="5" d="M-182-140h16v-16h16v16h16v16h-16v16h-16v-16h-16ZM98-176h20v-10h18v10h18v18h-10v10h-10v10h-16v-10h-10v-10H98ZM170 63h28m-14-14v28M-166 110h32m-16-16v32"/>',
    5: repeat(17, i => `<path fill="currentColor" stroke="none" transform="rotate(${i*360/17})" d="M-26-400 0-52 18-400Z"/>`)
  };
  const staff = repeat(5, i => `<path pathLength="1" transform="translate(0,${i*8})" d="M-20 50Q135-13 240 32T520 11"/>`);
  panel.insertAdjacentHTML('afterbegin', `
    <div class="score-art" aria-hidden="true">
      <svg class="part-chart" viewBox="-250 -250 500 500" stroke="currentColor" fill="none">${chart[num]}</svg>
      <svg class="part-signature" viewBox="0 -40 500 255"><text x="25" y="130" textLength="435" lengthAdjust="spacingAndGlyphs"></text></svg>
      <svg class="part-staff" viewBox="0 0 500 100" stroke="currentColor" fill="none" stroke-width="1.6">${staff}</svg>
    </div>
    <div class="part-seal" aria-hidden="true"></div>`);
  const signature = panel.querySelector('.part-signature');
  const seal = panel.querySelector('.part-seal');
  let previous = -1, lastPose;
  function trace(node, delay) {
    play(node, [{strokeDasharray:'1',strokeDashoffset:1}, {strokeDasharray:'1',strokeDashoffset:0}], 740, delay);
  }
  function renderMember({index, daily, member}) {
    const initial = previous < 0, changed = index !== previous, outfit = daily !== lastPose;
    previous = index;
    lastPose = daily;
    if (changed) {
      members.style.setProperty('--spot-color', member.color);
      signature.firstElementChild.textContent = member.alias || member.roman.split(' ')[0];
      seal.innerHTML = instrument(member.role);
    }
    if (initial || reduce.matches) return;
    if (changed || !outfit) {
      trace(tabs[index].querySelector('.part-icon path'), 0);
      trace(seal.querySelector('path'), 65);
      panel.querySelectorAll('.part-staff path').forEach((p, i) => trace(p, i*47));
    }
    if (changed) {
      play(signature, [{opacity:0,translate:'-6% 0'}, {opacity:1,translate:'0 0'}], 570);
      [...bio.children].forEach((line, i) => {
        play(line, [{opacity:0,translate:'0 11px'}, {opacity:1,translate:'0 0'}], 410, 38*i);
      });
    }
    // Fade the new print in place. The image itself never moves.
    if (outfit || changed) {
      image.getAnimations().filter(fx=>animations.has(fx)).forEach(fx=>fx.cancel());
      const fade = () => play(image, [{opacity:0}, {opacity:1}], 420);
      image.onload = null;
      if (image.complete) fade();
      else image.onload = fade;
    }
  }
  const active = tabs.findIndex(tab => tab.getAttribute('aria-pressed') === 'true');
  renderMember({index: active, daily: image.src.endsWith('_2.webp'), member: artists[active]});
  document.addEventListener('notes:member', e => renderMember(e.detail));

  // A perforated, folding stub. The old stub is inert and never duplicates the
  // calendar, navigation controls, keys or IDs on the incoming concert.
  const show = live.querySelector('#show');
  const ticket = live.querySelector('.ticket');
  const rig = document.createElement('div');
  rig.className = 'spot-rig';
  rig.setAttribute('aria-hidden','true');
  rig.innerHTML = '<i></i><i></i><i></i><i></i>';
  live.prepend(rig);
  let oldStub, oldTab, oldIndex;
  function renderTicket(index, tab) {
    const stub = show.querySelector('.stub');
    if (!stub) return;
    const changed = oldStub && (oldTab !== tab || oldIndex !== index || oldStub.textContent !== stub.textContent);
    if (changed && !reduce.matches) {
      const old = oldStub;
      const direction = oldTab !== tab ? (tab ? -1 : 1) : index < oldIndex ? -1 : 1;
      old.className = 'stub-out';
      old.setAttribute('aria-hidden','true');
      old.inert = true;
      show.append(old);
      const small = matchMedia('(max-width:680px)').matches;
      const axis = small ? 'X' : 'Y';
      const angle = (small ? -1 : 1)*direction;
      const fold = deg => 'perspective(1280px) rotate'+axis+'('+(deg*angle)+'deg)';
      play(old, [{transform:fold(0),opacity:1}, {transform:fold(63),opacity:.95,offset:.7},
        {transform:fold(90),opacity:0}], 290, 0, () => old.remove());
      play(stub, [{transform:fold(-84),opacity:.2}, {transform:fold(0),opacity:1}], 390, 120);
      play(show.querySelector('.desc'), [{opacity:0, translate:18*direction+'px 0'}, {opacity:1,translate:'0 0'}], 440, 55);
    }
    oldStub = stub.cloneNode(true);
    oldTab = tab;
    oldIndex = index;
  }
  const picked = selector => [...live.querySelectorAll(selector+' button')].findIndex(el => el.getAttribute('aria-pressed') === 'true');
  renderTicket(picked('#allshows'), picked('#dates'));
  document.addEventListener('notes:live', e => renderTicket(e.detail.index, e.detail.tab));

  // Reuse the standard buttons so direction changes stop assisted reading.
  function swipe(surface, controls) {
    let start;
    surface.addEventListener('pointerdown', e => {
      start = e.isPrimary && e.pointerType !== 'mouse' && !e.target.closest('button,a') ? e : null;
    });
    surface.addEventListener('pointercancel', () => { start = null; });
    surface.addEventListener('pointerup', e => {
      if (!start || start.pointerId !== e.pointerId) return;
      const dx = e.clientX - start.clientX, dy = e.clientY - start.clientY;
      start = null;
      if (Math.abs(dx) > Math.max(48, Math.abs(dy)*1.6)) controls.querySelector(dx<0?'.next':'.prev').click();
    });
  }
  swipe(panel, members.querySelector('#memberswitch'));
  swipe(show, live.querySelector('#shows'));
  ticket.addEventListener('keydown', e => {
    if (e.altKey || e.ctrlKey || e.metaKey || !['ArrowLeft','ArrowRight'].includes(e.key)) return;
    e.preventDefault();
    ticket.querySelector(e.key === 'ArrowLeft' ? '.prev' : '.next').click();
  });
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) entry.target.classList.toggle('spot-on',entry.isIntersecting);
    });
    observer.observe(panel);
    observer.observe(rig);
  }
})();
