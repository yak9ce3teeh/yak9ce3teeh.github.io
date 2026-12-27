/* Interludes run on the existing tour clock. The title span belongs to tour.js. */
(() => {
  'use strict';
  const wipe=document.getElementById('wipe');
  if (!wipe || wipe.dataset.wings) return;
  const band=['mygo','ave-mujica','ikka','yumemita'].find(s=>document.documentElement.classList.contains(s));
  if (!band) return;
  const bandLayer=wipe.querySelector('.wipe-band');
  const title=wipe.querySelector('.wipe-name');
  const text=title.querySelector('span');
  const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
  const svg=(cls,box,inside,stretch=false)=>'<svg aria-hidden="true" class="'+cls+'" viewBox="0 0 '+box+'" '+(stretch?'preserveAspectRatio="none"':'')+' fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round">'+inside+'</svg>';
  const star='<path d="M0 -14Q1 -1 12 0Q1 1 0 14Q-1 1 -12 0Q-1 -1 0 -14Z" fill="currentColor"/>';
  if (band==='mygo') {
    bandLayer.innerHTML='<i class="w-paper w-cover"></i><i class="w-paper w-blue"></i><i class="w-paper w-leaf"></i>'+
      svg('w-sky','800 480',`
      <g stroke-width="1.6">
        <path d="M-160 331Q-20 354 126 349C440 338 693 141 750 32" stroke-dasharray="2 7"/>
        <path d="M68 411Q-26 370 146 245Q303 133 641 126Q861 127 946 165" opacity=".35"/>
        <path class="w-ink" pathLength="1" d="M-200 346C-34 446 135 455 446 337C717 234 678 65 565 111C467 151 597 235 700 152L882 -13"/>
      </g><path d="M120 165L151 112L243 83M564 375L661 357L727 266" stroke-dasharray="4 4"/>
      ${[[120,165],[151,112],[243,83],[564,375],[661,357],[727,266],[455,53],[401,389]].map(([x,y],i)=>'<g transform="translate('+x+' '+y+') scale('+(i%3?.96:.65)+')">'+star+'</g>').join('')}
      <g class="w-plane" stroke-width="2.7">
        <path fill="#fff" d="M571 98 720 35 649 157 621 118 600 145 599 113Z"/>
        <path fill="#99d5f0" d="M599 113 720 35 621 118 600 145Z"/>
        <path fill="#469aca" d="M600 145 621 118 601 114Z"/><path d="M639 124 650 140M562 122l13-4m-26-4 17-5"/>
      </g>`);
    title.insertAdjacentHTML('beforeend',svg('w-scratch','370 34','<path stroke-width="2.5" d="M4 22Q214 0 364 13L49 28Q168 13 327 22"/>'));
  }
  if (band==='ave-mujica') {
    const rope=svg('w-rope','400 680',`
      <g stroke="#dca964" stroke-width="2"><path d="M30 0Q130 310 287 79T376 176"/><path d="M0 0Q150 390 299 90T376 203" stroke-dasharray="1 7" stroke-width="4"/></g>
      <path d="M362 -5V685M370 -5V685" stroke-width="2"/>
      ${repeat(7,i=>'<g transform="translate(366 '+(55+92*i)+')"><path d="M0 -22 9 0 0 22 -9 0Z" fill="#66152c"/>'+star+'</g>')}
      <path d="M157 155v44m-16 0 16-18 16 18-16 23Zm16 23-18 64h36Z" fill="currentColor"/>
    `,true);
    bandLayer.innerHTML='<div class="w-curtain w-left">'+rope+'</div><div class="w-curtain w-right">'+rope+'</div>'+
      svg('w-valance','1200 230',`
       <defs><linearGradient id="red-silk" x2="0" y2="1"><stop stop-color="#240413"/><stop offset=".68" stop-color="#96172c"/><stop offset="1" stop-color="#471023"/></linearGradient></defs>
       <path fill="url(#red-silk)" stroke="none" d="M-10 -5H1210V204Q951 200 879 42Q600 274 321 42Q249 200 -10 204Z"/>
       <path d="M-10 204Q249 200 321 42Q600 274 879 42Q951 200 1210 204M-10 196Q249 192 321 35Q600 267 879 35Q951 192 1210 196" stroke-width="2"/>
       <path d="M-10 182Q217 176 321 24Q600 227 879 24Q981 176 1210 182M-10 147Q217 156 321 8Q600 147 879 8Q981 156 1210 147" stroke="#260511" stroke-width="10" opacity=".52"/>
       ${[321,879].map(x=>'<g transform="translate('+x+' 44)"><path d="M0 -38V73m0 0-9 17L0 109 9 90Z" fill="currentColor"/><g transform="scale(2)">'+star+'</g></g>').join('')}`,true);
    const wing=`<path fill="#230d20" stroke-width="2.2" d="M0 -6Q-21 -37 -58 -23Q-88 -12 -126 -46Q-120 -16 -103 0Q-100 49 -49 35Q-9 20 0 57"/>
       <path stroke-width="2" fill="#febc74" d="M-20 12Q-46 -13 -83 -6Q-70 25 -20 12Z"/><path fill="#742137" d="M-29 9Q-48 -6 -74 -3Q-58 13 -29 9Z"/>
       <path d="M-3 -4Q-24 -31 -59 -17Q-91 -7 -114 -30M-89 -3q18 40 71 20M-44 32v18m0 0-4 7 4 9 4-9Z"/>
       <g transform="translate(-94 -10) scale(.66)">${star}</g>`;
    title.insertAdjacentHTML('afterbegin',svg('w-mask','280 171',`
      <circle cx="140" cy="82" r="75" stroke-dasharray="1 6" stroke-width="2"/>
      <g transform="translate(140 86)">${wing}<g transform="scale(-1 1)">${wing}</g><path fill="#a72538" d="M0 -39 10 -11 0 25 -10 -11Z"/><path d="M0 -45V-68"/>${star}
      <g transform="translate(0 -63) scale(.8)">${star}</g></g>`));
  }
  if (band==='ikka') {
    const ray='M2 74 67 13 53 47 140 3 89 71 100 50 38 85 48 57Z';
    const bolt=svg('w-bolt','144 92','<path d="'+ray+'" fill="#d9ff37" stroke="#191314" stroke-width="5"/>');
    const burst=repeat(40,i=>{const a=i*Math.PI/20,r=i%2?.69:.87+.11*Math.sin(i*63);return (200+199*r*Math.cos(a)).toFixed(2)+','+(120+119*r*Math.sin(a)).toFixed(2)+' '});
    bandLayer.innerHTML='<i class="w-impact"></i><i class="w-stripe w-upper"></i><i class="w-stripe w-lower"></i>'+
      svg('w-burst','400 240','<polygon fill="#fffced" stroke="#1d1516" stroke-width="3.5" points="'+burst+'"/>',true)+bolt+bolt;
  }
  if (band==='yumemita') {
    bandLayer.innerHTML=repeat(96,i=>{
      const x=i%12,y=Math.floor(i/12);
      const lag=Math.round((x+y)*4.9+((11*x+7*y)%13));
      return '<i class="w-pixel" style="--lag:'+lag+'ms;--tint:'+((x*19+y*7)%5)+'"></i>';
    });
    const heart=svg('w-heart','22 19','<path fill="#ff649f" stroke-width="1.5" d="M1 4H4V1H8V4H13V1H17V4H21V10H18V13H15V16H12V18H10V16H7V13H4V10H1Z"/><path d="M4 8V5H7" stroke="#fff"/>');
    title.insertAdjacentHTML('afterbegin','<i class="w-channels">'+heart.repeat(3)+'</i>');
    title.insertAdjacentHTML('beforeend','<i class="w-load"></i>');
  }
  const index=['','News','Story','Members','Events','Music','Live'];
  const roman=['','I','II','III','IV','V','VI'];
  function setCue(){
    const name=text.textContent;
    const i=index.indexOf(name);
    const format={
      mygo:i>0?'Page 0'+i:'MyGO!!!!!',
      'ave-mujica':i>0?'ACT  '+roman[i]:'AVE  MUJICA',
      ikka:i>0?'# 0'+i:'DUMB ROCK!',
      yumemita:i>0?'CH. 0'+i:'ON AIR'
    };
    title.dataset.cue=format[band];
    title.classList.toggle('w-long',name.length>9);
  }
  new MutationObserver(setCue).observe(text,{childList:true,characterData:true,subtree:true});
  wipe.dataset.wings=band;
})();
