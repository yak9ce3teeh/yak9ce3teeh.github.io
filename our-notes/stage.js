(() => {
  'use strict';
  const cover = document.getElementById('cover');
  const scene = cover?.querySelector('.scene');
  const dial = scene?.querySelector('.ornament');
  if (!dial || cover.querySelector('.stage-far')) return;

  // Only the scenery moves. The gallery can replace all its artwork independently.
  function layer(name, parent, before) {
    const el = document.createElement('div');
    el.className = name;
    el.setAttribute('aria-hidden', 'true');
    parent.insertBefore(el, before);
    return el;
  }
  const far = layer('stage-far', scene, dial);
  const near = layer('stage-near', cover, cover.querySelector('.cover-copy'));
  dial.setAttribute('aria-hidden', 'true');

  function drawing(cls, box, content) {
    return `<svg class="${cls}" viewBox="0 0 ${box}" fill="none" stroke="currentColor"
      stroke-linecap="round" stroke-linejoin="round">${content}</svg>`;
  }
  // Fixed positions make the composition reproducible and leave room for faces and text.
  function scatter(cls, points) {
    return points.map(([x,y,size], i) =>
      `<i class="${cls}" style="--left:${x}%;top:${y}%;--size:${size}px;--phase:${-((i*17+6)%29)*0.31}s;--tilt:${(i*39)%90-45}deg"></i>`
    ).join('');
  }
  const rim = [[2,33,14],[3,64,8],[18,11,10],[28,85,18],[25,19,11],[41,94,12],[55,88,17],[73,80,8],[97,67,15],[95,5,12]];
  const sky = Array.from({length:25}, (_,i) => [(i*37+4)%101,(i*43+8)%97, 4+i%6]);
  const theme = document.documentElement.classList;
  if (theme.contains('mygo')) {
    far.innerHTML = scatter('stage-rain', sky);
    near.innerHTML = drawing('stage-flight','420 98',`
      <path class="stage-trail" stroke-width="1.7" stroke-dasharray="5 7"
        d="M-14 30C80 10 131 105 183 77C219 58 186 21 164 41C125 77 220 112 331 51"/>
      <g class="stage-plane" stroke-width="1.9">
        <path d="M313 38L406 11L355 78L344 52L331 67L333 47Z" fill="#fafeff"/>
        <path d="M333 47L406 11L344 52L331 67Z" fill="#98d3f5"/>
        <path d="M333 47L331 67L344 52Z" fill="#69b2df"/>
        <path d="M350 55L355 67M357 57L359 61M304 28L317 31M302 52L319 49"/>
      </g>`) + drawing('stage-staff','820 126',`
      <path d="M-10 104Q181 0 466 68T854 8M-5 110Q170 14 465 76T852 32M-8 126Q200 23 452 83T848 62"/>
      <path stroke-width="2.4" d="M93 114C271 32 320 114 510 98S835 34 846 15"/>
      <path stroke-dasharray="1 9" stroke-width="3" d="M32 93Q234 26 466 93T831 38"/>
      `) + scatter('stage-paper', [[2,58,22],[31,81,23],[48,90,30],[68,84,13],[97,71,25],[91,6,12]])
      + scatter('stage-glint', rim)
      + scatter('stage-rain', [[6,31,5],[2,68,7],[13,5,5],[33,67,5],[37,80,9],[78,87,4]]);
  } else if (theme.contains('ave-mujica')) {
    far.innerHTML = scatter('stage-ember', sky);
    near.innerHTML = drawing('stage-moon','360 120',`
      <g opacity=".7"><path d="M0 -3Q53 90 149 31T373 4M0 4Q53 96 149 33T373 9"/>
      <path d="M0 -16Q102 142 280 -8" stroke-dasharray="1 5" stroke-width="2"/>
      <path d="M46 35V63M91 49V88M129 41V65M242 0V37M279 0V18"/>
      <path d="M91 66L98 82L91 99L84 82ZM242 35L246 44L242 54L238 44Z"/></g>
      <path fill="currentColor" d="M46 56L48 62L52 63L48 64L46 71L44 64L40 63L44 62Z
        M91 73L94 82L91 91L88 82ZM129 54L131 62L135 64L131 65L129 73L127 65L122 64L127 62Z
        M279 14L281 20L286 21L281 22L279 29L277 22L272 21L277 20Z"/>
      <g class="stage-crescent">
        <path d="M193 0V34M193 23L199 34L193 44L187 34Z"/>
        <circle cx="193" cy="75" r="35" stroke-dasharray=".35 4"/>
        <path fill="currentColor" d="M188 48A27 27 0 1 0 219 85A24 24 0 0 1 188 48Z"/>
        <path d="M207 45L209 60L218 62L209 64L207 79L205 64L196 62L205 60Z" fill="#fff6d3"/>
      </g>`) + scatter('stage-petal',[[3,48,19],[8,10,13],[24,83,24],[27,16,16],[36,92,12],[45,78,21],[59,94,19],[73,82,15],[97,60,18],[94,6,16]])
      + scatter('stage-glint', rim);
  } else if (theme.contains('ikka')) {
    far.innerHTML = scatter('stage-chip', sky);
    near.innerHTML = drawing('stage-burst','266 111',`
      <g stroke-width="4" stroke="#201c14">
        <path class="stage-hit" d="M16 56L34 48L26 14L52 35L61 23L63 43L87 41L70 57L84 85L55 70L36 91L39 67Z" fill="#fffdf7"/>
        <path d="M92 45L118 20L114 38L153 9L125 57L129 36Z" fill="#201c14"/>
        <path class="stage-hit" d="M165 9L129 65L166 54L148 99L226 29L189 37L218 1Z" fill="#fffef0"/>
        <path d="M171 14L143 55L178 45L164 78L209 37L178 47L207 8Z" fill="#ff7427" stroke="none"/>
        <path d="M244 58L247 68L261 69L249 78L250 92L240 83L226 88L233 75L226 65L238 67Z" fill="#cbff34"/>
      </g>`) + drawing('stage-riff','265 76',`
      <path stroke-width="6" d="M3 64L40 21L23 58L65 15L44 62L89 11L69 57L107 14L89 49L135 11L114 49L150 24L140 45L166 20"/>
      <path stroke="#fff" stroke-width="6" d="M73 70L151 50M182 34L211 5M193 45L240 30M194 56L228 62"/>`)
      + scatter('stage-chip', rim);
  } else if (theme.contains('yumemita')) {
    const hearts = ['#f555ac','#ff9ecb','#ffefff'].map((color,i) =>
      `<g transform="translate(${i*26} 1)">
         <path stroke-width="1.5" fill="${color}" d="M1 4H4V1H8V4H12V1H16V4H19V10H16V13H13V16H11V18H9V16H7V13H4V10H1Z"/>
         <path stroke="white" stroke-width="2" d="M4 7V5H6"/></g>`).join('');
    far.innerHTML = scatter('stage-bit', sky);
    near.innerHTML = drawing('stage-hearts','72 22', hearts) + scatter('stage-plus', rim)
      + scatter('stage-bit',[[3,78,8],[15,88,9],[25,14,7],[32,81,13],[46,88,8],[62,95,11],[93,77,9],[96,11,13]]);
  }

  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const fine = matchMedia('(pointer: fine)');
  let onScreen = true, active, frame = 0, x = 0, y = 0;
  function render() {
    frame = 0;
    const offset = Math.min(50, Math.max(0, scrollY) * .07);
    far.style.transform = `translate(${-x}px,${offset-y}px)`;
    dial.style.translate = `${x*.55}px ${offset*.6+y*.5}px`;
    near.style.transform = `translate(${x}px,${y-offset*.29}px)`;
  }
  function queue() {
    if (active && !frame) frame = requestAnimationFrame(render);
  }
  function point(event) {
    if (!active || !fine.matches || event.pointerType !== 'mouse') return;
    const box = cover.getBoundingClientRect();
    x = ((event.clientX-box.left)/box.width-.5)*16;
    y = ((event.clientY-box.top)/box.height-.5)*10;
    queue();
  }
  function reset() { x = y = 0; queue(); }
  function sync() {
    const moving = onScreen && !document.hidden && !reduced.matches && !cover.classList.contains('hold-motion');
    if (moving === active) return;
    active = moving;
    cover.classList.toggle('stage-idle', !active);
    if (active) {
      window.addEventListener('scroll',queue,{passive:true});
      queue();
    } else {
      window.removeEventListener('scroll',queue);
      cancelAnimationFrame(frame);
      frame = 0;
      if (onScreen && !reduced.matches) return;
      x = y = 0;
      far.style.transform = near.style.transform = dial.style.translate = '';
    }
  }
  cover.addEventListener('pointermove', point, {passive:true});
  cover.addEventListener('pointerleave', reset);
  document.addEventListener('visibilitychange', sync);
  reduced.addEventListener('change', sync);
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => { onScreen = entry.isIntersecting; sync(); }).observe(cover);
  }
  new MutationObserver(sync).observe(cover,{attributes:true, attributeFilter:['class']});
  sync();
})();
