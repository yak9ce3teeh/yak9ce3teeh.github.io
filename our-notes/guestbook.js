// The notebook and its paper use the same motifs as each room's navigation.
function guestDesign(slug) {
  const svg = (art,wide=false) => '<svg aria-hidden="true" focusable="false" '+
    (wide?'width="82" height="48" viewBox="0 0 82 48"':'width="48" height="48" viewBox="0 0 64 64"')+
    ' fill="none" stroke="currentColor" stroke-width="1.45" stroke-linejoin="round" stroke-linecap="round">'+art+'</svg>';
  const star = '<path d="M0-6Q.5-.6 5 0 .5.6 0 6-.5.6-5 0-.5-.6 0-6Z" fill="currentColor" stroke="none"/>';
  const lines = '<path d="M0 0h73M0 4h73M0 8h73M0 12h73M0 16h73" opacity=".52" stroke-width=".8"/>';
  const mask = '<path d="M-15-4Q-9-9 0-4Q9-9 15-4C12 6 7 3 4 4L0 7-4 4C-7 3-12 6-15-4Z" fill="#f8daae"/><path d="M-11-3Q-6-4-3 1Q-8 2-11-3ZM11-3Q6-4 3 1Q8 2 11-3Z" fill="#351228" stroke="none"/>';
  const pixel = '<path d="M0 3h3V0h6v3h3V0h6v3h3v6h-3v3h-3v3h-3v3H9v-3H6v-3H3V9H0Z" fill="#f04093" stroke="none"/><path d="M3 6V3h3v3Z" fill="white" stroke="none"/>';
  const themes = {
    mygo: {
      // A ring-bound night sky with a penguin bookmark peeking over the edge.
      icon: `<defs>
        <linearGradient id="notebook-sky" x1="0" x2=".35" y1="0" y2="1">
          <stop stop-color="#142e61"/><stop offset=".49" stop-color="#1e6ba7"/><stop offset="1" stop-color="#6bd1d9"/>
        </linearGradient>
      </defs>
      <g transform="rotate(-10 28 31)" stroke="#123e60" stroke-width="2.3">
        <rect x="10" y="9" width="38" height="49" rx="3" fill="#4695ba"/>
        <rect x="10" y="5" width="37" height="51" rx="3" fill="#fff9e2"/>
        <path d="M44 13h7v10h-7Z" fill="#f79aac"/><path d="M44 24h8v8h-8Z" fill="#ffc768"/>
        <rect x="9" y="5" width="38" height="46" rx="3" fill="url(#notebook-sky)"/>
        <path d="M15 7v42" stroke="#173e70" stroke-width="1.5"/>
        <path d="M14 8v40" stroke="#abfafb" stroke-width="1" opacity=".78"/>
        <path d="M6 13h6M6 22h6M6 31h6M6 40h6" stroke-width="5"/>
        <path d="M5 12.5h6M5 21.5h6M5 30.5h6M5 39.5h6" stroke-width="2.4" stroke="#e3f9ff"/>
        <path d="M20 33 25 20 35 24 40 12M25 20l-5-7" stroke-width="1.35" stroke="#9fd8ff"/>
        <g stroke="none" fill="#fff8d9"><circle cx="20" cy="13" r="1.7"/><circle cx="35" cy="24" r="2"/><circle cx="20" cy="33" r="1.6"/></g>
        <g transform="translate(25 20) scale(1.25)" color="#ffe17e">${star}</g>
        <g transform="translate(40 12) scale(.76)" color="#fff">${star}</g>
        <path d="M17 44q5-5 10-3t8 2t9-5v10H17Z" fill="#cdeef6" stroke="none"/>
      </g>
      <g stroke="#103557" stroke-width="2.1">
        <path d="M34 55l-3 4 1 2 9-1 1-5m6 1v4l9 1 1-2-5-5" fill="#ffb44e"/>
        <path d="M32 35Q32 23 44 23t12 13q0 6 6 13-2 3-6 0 0 9-12 9T32 49q-7-3-9-11 5-2 9 2Z" fill="#164368"/>
        <path d="M34 35c0-6 7-8 10-2 5-7 10-2 10 2v12q0 9-10 9t-10-9Z" fill="#fffdf3" stroke="none"/>
        <path d="M39 36h.1m10 0h.1" stroke-width="3.3"/>
        <path d="M41 39q3-4 6 0l-3 3Z" fill="#ffae32" stroke="none"/>
        <path d="M31 42q14 6 25 0l1 5q-16 5-26 0Z" fill="#64efeb" stroke-width="1.8"/>
        <path d="m38 48-1 6 5-1 1-5Z" fill="#41b8d8" stroke-width="1.4"/>
      </g>`,
      decor: `<path d="M4 31 20 19l17 10L54 9l17 14M37 29l9 10" stroke-dasharray="2.5 3" stroke="#397c9f"/>
      <g fill="#5399b2" stroke="none"><circle cx="4" cy="31" r="2"/><circle cx="37" cy="29" r="2.5"/><circle cx="46" cy="39" r="2"/><circle cx="71" cy="23" r="2"/></g>
      <g transform="translate(20 19)">${star}</g><g transform="translate(54 9) scale(1.4)" color="#d69941">${star}</g><g transform="translate(69 36) scale(.65)">${star}</g>`,
      css: `
        :host{--ink:#1c445b;--faint:#43667a;--paper:#fffcf2;--key:#08618d;--edge:#78a7bc;--field:#fffefa;--radius:5px;--side:19px}
        .toggle,.book{background-color:var(--paper);background-image:repeating-linear-gradient(transparent 0 23px,#8ebdd440 23px 24px);border-radius:4px 10px 7px 3px}
        .toggle{border-bottom:2px dashed #4887a4;transform:rotate(-1.7deg);color:#125776}
        .toggle::before,.titles::after{content:"";position:absolute;top:-4px;right:20%;width:36%;height:9px;transform:rotate(7deg);background:repeating-linear-gradient(112deg,#ebbf6eaf 0 5px,#fae4a8bf 5px 8px);pointer-events:none}
        .book{border-left:5px solid #307a9c;box-shadow:inset 0 -3px #f2e4c9,0 3px #81abc3,0 6px #286189,var(--depth)}
        .book::before{content:"";position:absolute;inset:0 auto 0 4px;width:13px;pointer-events:none;background:radial-gradient(circle at 4px 13px,#407b9b 0 2px,#bfd1d7 2.5px 3.5px,transparent 4px) 0 8px/10px 24px repeat-y;border-right:1px solid #db86865c}
        .titles::after{left:8%;top:-6px;width:68px;height:12px;transform:rotate(-5deg)}
        header,.scroll{padding-left:calc(var(--side) + 10px)}
        header{border-bottom:1px dashed var(--edge)}
        .titles small{font:700 19px/1 Notebook,cursive;letter-spacing:.03em}
        .note{background:repeating-linear-gradient(transparent 0 25px,#add1df80 25px 26px) 0 8px/100% 26px,var(--field)}
        textarea{line-height:26px;padding-top:8px}
        .submit button{border-radius:3px 7px 4px 3px;box-shadow:0 2px #11456b}
        .feedhead h3{background:linear-gradient(transparent 64%,#f6d4879e 64% 96%,transparent 96%)}
        article{border-top:1px dashed #96b8c8}
        article .meta:before{content:"";align-self:center;width:7px;height:7px;background:#2182a9;transform:rotate(45deg)}
        article:nth-child(3n+2) .meta:before{background:#d4838b}article:nth-child(3n) .meta:before{background:#d29d39}
        .book{animation-name:leaf}
        @keyframes leaf{from{opacity:.15;transform:perspective(900px) rotateX(-16deg) rotateZ(-1deg) translateY(-7px)}}
      `
    },
    'ave-mujica': {
      // A burgundy velvet programme, a suspended gilt mask, a garnet drop.
      icon: `<defs>
        <linearGradient id="notebook-gilt" x1=".2" x2=".6" y1="0" y2="1">
          <stop stop-color="#fffce6"/><stop offset=".35" stop-color="#ffe598"/><stop offset=".7" stop-color="#d48936"/><stop offset="1" stop-color="#ffe5ae"/>
        </linearGradient>
        <linearGradient id="notebook-velvet" x2="1" y2=".2">
          <stop stop-color="#490d24"/><stop offset=".29" stop-color="#c31e42"/><stop offset=".62" stop-color="#761330"/><stop offset="1" stop-color="#360b22"/>
        </linearGradient>
      </defs>
      <g transform="rotate(6 30 31)" stroke="#f7ce88" stroke-width="1.9">
        <path d="M8 10q0-5 5-5h38v53H13q-5 0-5-5Z" fill="#380d26"/>
        <path d="M12 50h38v6H12q-4-2 0-6Z" fill="#ffedb6" stroke="none"/>
        <path d="M12 54h36" stroke="#bc7a45" stroke-width="1"/>
        <path d="M20 53h6v9l-3-3-3 3Z" fill="#d31842" stroke="#380d26" stroke-width="1"/>
        <path d="M8 10q0-5 5-5h39v45H13q-4 0-5 4Z" fill="url(#notebook-velvet)"/>
        <path d="M16 6v43M9 14h6M9 40h6" stroke="#efb66f"/>
        <path d="M20 45V10h27v35ZM20 15l5-5m17 0 5 5M20 40l5 5m17 0 5-5" stroke-width="1.2"/>
        <path d="M21 11v24c1-14 8-8 12-24Zm25 0v24c-1-14-8-8-12-24Z" fill="#a50d2d" stroke="none"/>
        <path d="M20 10q14 15 27 0m-22 4v13m18-13v13" stroke-width="1.65"/>
        <path d="M33 16v5m-3-2.5h6" stroke="#fff8c1" stroke-width="1.5"/>
      </g>
      <g transform="rotate(-9 36 33)">
        <path d="M15 23q10-5 21 2 10-7 22-2-4 16-13 16l-3 .1-6 5-6-5h-2q-11 0-13-16Z" fill="url(#notebook-gilt)" stroke="#350f24" stroke-width="2.6"/>
        <path d="M18 24q7-3 17 3m4 0q8-6 16-3" stroke="#fffada" stroke-width="1.6"/>
        <path d="M21 27q7 0 12 7-9 2-12-7Zm31 0q-7 0-12 7 9 2 12-7Z" stroke="#390b23" fill="#390b23"/>
        <path d="M36 23l-3-4 3-5 3 5Z" fill="#e51c47" stroke="#fcd17a" stroke-width="1.5"/>
        <path d="M36 43q-7 7 0 9 7-2 0-9Z" fill="#fe234f" stroke="#ffce7b" stroke-width="1.75"/>
      </g>`,
      decor: `<path d="M9 2v26M25 1v13M56 1v13M72 2v26M9 8Q41 27 72 8" stroke-width=".85" opacity=".83"/>
      <g transform="translate(40.5 20) scale(1.34)">${mask}</g>
      <path d="M41 31v6M9 27l3 4-3 4-3-4ZM72 27l3 4-3 4-3-4Z" stroke-width="1.25"/><g transform="translate(41 39) scale(.85)">${star}</g>`,
      css: `
        :host{color-scheme:dark;--ink:#fff0db;--faint:#dfbfad;--paper:#210e1c;--key:#f2cb8b;--on:#3b1021;--edge:#b68652;--field:#180d1a;--radius:1px;--error:#ff999f;--title:var(--mincho)}
        .toggle,.book{outline:1px solid #cb9a5f;outline-offset:-5px;background:linear-gradient(127deg,#551c30,#28101f 50%,#190d18);color:var(--key)}
        .toggle{padding-inline:13px 15px}
        .toggle::after{content:"";position:absolute;left:calc(50% - 4px);bottom:-4px;transform:rotate(45deg);width:7px;height:7px;background:#f5d293;border:1px solid #803f42}
        .book{color:var(--ink);padding:5px;background:radial-gradient(ellipse at 50% -10%,#57212d,transparent 64%),var(--paper)}
        .book::after{content:"";position:absolute;inset:4px;pointer-events:none;border:1px solid #ba894e;background:linear-gradient(135deg,#d7ad72 0 9px,transparent 9px),linear-gradient(-135deg,#d7ad72 0 9px,transparent 9px),linear-gradient(45deg,#d7ad72 0 9px,transparent 9px),linear-gradient(-45deg,#d7ad72 0 9px,transparent 9px)}
        header{background:linear-gradient(90deg,#410b2399,transparent,#410b2399),repeating-linear-gradient(90deg,#260e20,#5a1c30 13px,#230e20 29px);border-bottom:3px double var(--edge)}
        .titles small{font-family:Opera,Georgia,serif;font-size:15px;letter-spacing:.14em;text-transform:uppercase}
        h2{font-weight:500;letter-spacing:.09em}
        .submit button{background:linear-gradient(157deg,#fae2ad,#deb174);outline:1px solid #6d392c;outline-offset:-4px}
        .feedhead::after{content:"";flex:1;height:1px;background:linear-gradient(90deg,var(--edge),transparent)}
        .feedhead .refresh{order:2}
        article{border-top:1px solid #b3885a70}
        article .meta:before{content:"";width:6px;height:6px;transform:rotate(45deg);border:1px solid var(--key)}
        .book{animation-name:curtain;animation-duration:.38s}
        @keyframes curtain{from{clip-path:inset(0 49.8%);opacity:.2}to{clip-path:inset(0)}}
      `
    },
    ikka: {
      // A spiral pad with a guitar pick and a hand-cut lightning sticker.
      icon: `<g stroke="#241832" stroke-width="2.8" transform="rotate(-10 29 32)">
        <path d="M10 10h38v45H10Z" fill="#d54e2d"/>
        <path d="M7 7h38v44H7Z" fill="#03bb92"/>
        <path d="M8 16h36v31H8Z" fill="#fffcdf" stroke-width="1.7"/>
        <path d="M12 23h19m-19 6h16m-16 6h18m-18 6h11" stroke="#9297b2" stroke-width="1.6"/>
        <path d="M15 4v7M25 4v7M35 4v7" stroke-width="6.2"/>
        <path d="M14.5 4v6M24.5 4v6M34.5 4v6" stroke-width="2.4" stroke="#fff"/>
        <path d="m7 39 1 12 13-1Z" fill="#ffac17"/>
      </g>
      <g stroke="#1b1124" stroke-width="2.9">
        <path d="M14 30 8 17l14 7 2-5 11 12-7 11-12-4 4-4Z" fill="#f66b28"/>
        <path d="M19 40C8 23 50 13 58 26c6 10-4 32-11 33Q35 60 19 40Z" fill="#02af8e"/>
        <path d="M22 37c-6-12 25-19 32-10 3 6-3 27-8 27-6 0-19-11-24-17Z" fill="#3de3ac" stroke-width="1.4"/>
        <path d="M36 16 60 10 45 29l11-2-32 31 10-20-12 2Z" fill="#ff6517" stroke-width="3.6"/>
        <path d="m38 18 16-5-15 18 12-2-19 18 6-12-12 2Z" fill="#ffe633" stroke="none"/>
        <path d="m49 39 4 4m-4 0 4-4M17 55l-3 5m-1-8-6 3" stroke-width="2.5"/>
      </g>`,
      decor: `<g stroke-width="2.2"><path d="M8 29 23 15l11 3-2-13 15 8 18-8-1 15 13 15-19-2-7 11-14-10-14 6 3-11Z" fill="#fff6cf"/>
      <path d="M43 3h18L48 18l13-2-28 28 7-19-11 1Z" fill="#ff6926"/>
      <path d="M9 12l9 4M5 20h8M63 38l7 4M70 16l7-5"/></g>`,
      css: `
        :host{--ink:#211a19;--faint:#6f432d;--paper:#fff6d9;--key:#9e2f0c;--edge:#211a19;--field:#fffdf2;--radius:0px;--side:18px}
        .toggle,.book,header{background:radial-gradient(#ad4b1b46 .85px,transparent 1px) 0 0/5px 5px,#ffda58}
        .toggle,.book{border:2px solid;box-shadow:4px 4px 0 #1c1514,0 5px 16px #0003}
        .toggle{transform:skewX(-5deg) rotate(-1deg);font-weight:900}
        .toggle::before{content:"";position:absolute;inset:0 auto 0 0;width:5px;background:#f45e1a;border-right:2px solid}
        .book{background:var(--paper);box-shadow:4px 4px #241817,var(--depth)}
        header{border-bottom:3px solid;isolation:isolate}
        .titles small{display:inline-block;background:#231817;color:#fff;padding:3px 10px 3px 8px;transform:skew(-8deg);border-left:5px solid #f95a18;font-style:italic;letter-spacing:.01em}
        h2,h3{font-style:italic;font-weight:950;letter-spacing:-.025em}
        header .decor{color:var(--ink)}
        .nick input,.note{border:1.7px solid var(--edge);box-shadow:2px 2px var(--ink)}
        .submit button{background:var(--ink);color:white;box-shadow:4px 3px #f56322;transform:skew(-6deg);font-style:italic;font-weight:900}
        article{border:1.6px solid var(--edge);background:#fffdf3;padding:12px;margin-block:7px 12px;box-shadow:3px 3px 0 #201916}
        article:nth-child(odd) .meta strong{background:linear-gradient(transparent 45%,#ffdf76 45%)}
        article:nth-child(even) .meta strong{background:linear-gradient(transparent 45%,#91efcf 45%)}
        .book{animation-name:slap;animation-duration:.23s}
        @keyframes slap{0%{transform:translate(-8px,-10px) rotate(-3deg) scale(.95);opacity:.25}68%{transform:rotate(.65deg)}}
      `
    },
    yumemita: {
      // A pixel diary with kitty ears, a heart tab and a tiny game pad.
      icon: `<g stroke="none">
        <path fill="#492163" d="M7 12h7V3h12v5h5v4h6V8h4V3h12v13h4v38h-4v5H10v-4H7Z"/>
        <path fill="#fbfbff" d="M10 15h8V6h5v5h5v4h12v-4h4V6h6v13h4v31h-4v5H11Z"/>
        <path fill="#4debf2" d="M11 15h8v34h-8ZM19 7h3v5h-3Zm31 38h4v7h-4ZM13 52h36v3H13Z"/>
        <path fill="#fa83da" d="M45 7h4v5h-4Zm-22 9h28v30H23Z"/>
        <path fill="#432363" d="M17 16h36v34H17ZM4 20h11v6H4Zm0 10h11v6H4Zm0 10h11v6H4Z"/>
        <path fill="#fff" d="M5 21h8v2H5Zm0 10h8v2H5Zm0 10h8v2H5Z"/>
        <path fill="#a892ff" d="M20 19h30v28H20Z"/>
        <path fill="#4a2279" d="M21 20h28v19H21Z"/>
        <path fill="#fffaff" d="M23 20h24v16H23Z"/>
        <path fill="#442268" d="M26 23h4v6h-4Zm14 0h4v6h-4Zm-11 6h3v3h-3Zm3 3h6v2h-6Zm6-3h3v3h-3ZM25 39h3v8h-3Zm-2 3h8v3h-8Z"/>
        <path fill="#ff70ab" d="M24 30h4v2h-4Zm18 0h4v2h-4Zm0 10h5v5h-5Z"/>
        <path fill="#64ffff" d="M35 42h4v4h-4Z"/>
        <path fill="#462466" d="M43 47h4v-4h5v4h3v-4h5v4h3v8h-4v4h-3v3h-6v-3h-4v-4h-3Z"/>
        <g transform="translate(45 46) scale(.74)">${pixel}</g>
      </g>`,
      decor: `<g stroke-linejoin="miter" stroke-width="2"><path d="M12 34V15h3V7h5v4h5v4h12v-4h5V7h5v9h3v18h-4v4H16v-4Z" fill="#fff"/>
      <path d="M18 24h3m17 0h3m-15 3v2h4v-2m4 0v2h-4m24-1h7m-3-3v6M7 10H2m3-3v6" stroke-linecap="square"/>
      <path d="M17 30h4m18 0h4" stroke="#f68bbc"/><path d="M19 37v-3h6v3m10 0v-3h6v3"/>
      <g transform="translate(55 6) scale(.9)">${pixel}</g></g>`,
      css: `
        :host{--ink:#3d206a;--faint:#675184;--paper:#fff9ff;--key:#6634ae;--edge:#8150bc;--field:#fff;--radius:11px}
        .toggle,header{background:linear-gradient(90deg,#fff9 1px,transparent 1px) 0 0/14px 14px,linear-gradient(#fff9 1px,transparent 1px) 0 0/14px 14px,linear-gradient(115deg,#b5f3ff,#edd6ff 50%,#ffcde9)}
        .toggle,.book{border:1.5px solid var(--key);box-shadow:-2px -2px #83f4ff,3px 3px #ed84cf,0 4px 16px #21085033;border-radius:15px 15px 15px 2px}
        header{border-bottom:1px solid var(--edge)}
        header .decor{color:var(--ink)}
        .titles small{font-family:Bubble,var(--sans);letter-spacing:.045em}
        input,.note{box-shadow:inset 0 3px #eee7ff}
        .submit button{background:linear-gradient(113deg,#5433c4,#8a35b9);box-shadow:2px 3px #80e9ed}
        article{background:#f2e9ff;border-radius:2px 12px 12px 12px;padding:10px 13px;margin-bottom:11px}
        article:nth-child(even){background:#ddf6ff;border-radius:12px 2px 12px 12px}
        .meta:before{content:"";height:9px;width:9px;background:linear-gradient(90deg,#35c5ce 50%,#9154ef 50%) 0 0/6px 100%}
        .book{animation-name:boot;animation-duration:.28s}
        @keyframes boot{0%{clip-path:inset(0 50% 100% 0)}40%{clip-path:inset(0 0 82%)}65%{clip-path:inset(0 0 35%)}to{clip-path:inset(0)}}
      `
    },
    millsage: {
      // A six-petal violet pressed against the indigo scorebook's stave.
      icon: `<defs>
        <linearGradient id="notebook-cloth" x2=".9" y2="1">
          <stop stop-color="#8476c2"/><stop offset=".52" stop-color="#4d387d"/><stop offset="1" stop-color="#25174c"/>
        </linearGradient>
        <linearGradient id="notebook-iris" x1=".5" x2=".5" y1="0" y2="1">
          <stop stop-color="#fffef6"/><stop offset=".47" stop-color="#b5a4ff"/><stop offset="1" stop-color="#7153af"/>
        </linearGradient>
      </defs>
      <g transform="rotate(-8 29 31)" stroke="#372054" stroke-width="2.1">
        <path d="M8 11q0-5 6-5h34v51H13q-5 0-5-5Z" fill="#c5b8f1"/>
        <path d="M13 47h34v8H13q-6-3 0-8Z" fill="#fff4ce" stroke="none"/>
        <path d="M15 53h31" stroke-width="1" stroke="#b69882"/>
        <path d="M20 51v10l4-4 4 4V51Z" fill="#c49ddf" stroke-width="1.5"/>
        <path d="M8 11q0-5 6-5h34v43H14q-5 0-6 4Z" fill="url(#notebook-cloth)"/>
        <path d="M15 7v41M18 9h27v37H18" stroke="#e6c08a" stroke-width="1.25"/>
        <path d="M10 13h4m-4 4h4m-4 21h4m-4 4h4" stroke="#fff2c8" stroke-width="1.5"/>
        <g transform="translate(18 17) scale(.37 .83)" color="#eee5ff">${lines}</g>
        <path d="M25 25v-9l10-2v9" fill="none" stroke-width="2.4" stroke="#ffebaa"/>
        <g fill="#fff2bf" stroke="none"><ellipse cx="22.5" cy="26" rx="3.7" ry="2.8"/><ellipse cx="32.5" cy="24" rx="3.7" ry="2.8"/></g>
      </g>
      <g transform="translate(43 36) rotate(10)" stroke="#422a76" stroke-width="1.9">
        <path d="M-2 2Q-10 8-18 19m9-10q-9-5-12-1 4 6 12 1Zm-6 8q6 2 9-1-2 7-9 1Z" stroke="#8974b8" fill="#d5c6ee"/>
        ${[0,60,120,180,240,300].map(a=>'<g transform="rotate('+a+')"><path d="M0 0Q-10-9 0-21 9-10 0 0Z" fill="url(#notebook-iris)"/><path d="M0-2V-13" stroke-width="1.25" stroke="#5c4498"/></g>').join('')}
        <circle r="3.7" fill="#ffd777"/>
      </g>
      <g transform="translate(53 12)" color="#efb451">${star}</g>`,
      decor: `<g transform="translate(4 20) rotate(-7)">${lines}</g><g transform="translate(40 21) rotate(17)" stroke-width="1.05">
      <path d="M-1 2C-13 7-21 1-22-6Q-9-7-2-2Q-11-12-9-19Q0-16 2-5Q6-17 16-17Q15-7 7-2Q18-5 22 2Q14 6 5 3Q11 8 8 18Q0 14 0 6Q-7 17-16 14Q-13 7-1 2Z" fill="#e2d9ea"/>
      <path d="M0 2Q-3-10-7-14M0 2L11-13M0 2L14-1M0 2L-15-4M0 2L-11 11M0 2L6 13"/>
      <g fill="#957952" stroke="none"><circle r="2.2"/><circle cx="6" cy="-8" r="1.6"/><circle cx="-5" cy="-6" r="1.6"/></g></g>`,
      css: `
        :host{--ink:#3e3050;--faint:#6c596f;--paper:#fdf9f3;--key:#5c4473;--edge:#aa96ad;--field:#fffdf9;--radius:4px;--title:var(--mincho)}
        .toggle,.book{border-radius:3px 7px 7px 3px;border-left:4px solid #614978;background:linear-gradient(103deg,#fffcf6,#f5eef5);box-shadow:0 2px #d6c9c3,0 4px #635470,0 7px 15px #27143433}
        .toggle{font-family:var(--title);letter-spacing:.09em}
        .book{box-shadow:inset 3px 0 6px #57406913,0 2px #d6c9c3,0 4px #635470,var(--depth)}
        header{background:linear-gradient(113deg,#fcf8f4,#e8e2ef);border-bottom:1px solid #bcaeb5}
        .titles small{font-family:Georgia,serif;letter-spacing:.09em;font-size:17px;font-weight:500}
        h2{font-weight:500;letter-spacing:.1em}
        .submit button{box-shadow:inset 0 0 0 1px #755e8b,inset 0 0 0 3px #584167,inset 0 0 0 4px #c9b7ce;letter-spacing:.045em}
        .feedhead::before{content:"";width:4px;height:18px;background:var(--key);box-shadow:6px 0 var(--key),16px 0 var(--key),22px 0 var(--key),28px 0 var(--key);margin-right:28px}
        .feedhead h3{margin-right:auto}
        article{border-top:1px solid #c9bdcc}
        .book{animation-name:nocturne;animation-duration:.36s}
        @keyframes nocturne{from{opacity:0;transform:translateY(-12px)}}
      `
    }
  };
  const theme = Object.prototype.hasOwnProperty.call(themes,slug) ? themes[slug] : themes.mygo;
  const css = `
    :host{
      --left:max(env(safe-area-inset-left,0px),clamp(11px,1.75vw,30px));
      --from-top:calc(var(--head,54px) + 68px);
      --btn:48px;--gutter:10px;--side:20px;--on:white;--error:#a42735;
      --depth:0 6px 17px #100a2530,0 16px 45px #120d2f33;
      --sans:"Hiragino Sans","Yu Gothic","Microsoft YaHei","PingFang SC",system-ui,sans-serif;
      --mincho:Georgia,"Hiragino Mincho ProN","Yu Mincho","Noto Serif CJK JP","Songti SC","Noto Serif TC","Noto Serif SC",serif;
      --title:var(--sans);--inset:calc(var(--rail,64px) + 14px);
      position:fixed;top:var(--from-top);left:var(--left);z-index:54;display:block;width:max-content;pointer-events:none;isolation:isolate;
      font:500 16px/1.5 var(--sans);letter-spacing:normal;text-align:left;color:var(--ink);text-transform:none;
      -webkit-text-size-adjust:100%;-webkit-tap-highlight-color:transparent;
    }
    :host([open]){z-index:80}
    :host([hidden]),[hidden]{display:none!important}
    :host-context(html.view-only){display:none!important}
    *,*::before,*::after{box-sizing:border-box}
    h2,h3,p,small,button,input,textarea,form{font:inherit;margin:0;padding:0;color:inherit;line-height:inherit;letter-spacing:inherit}
    button,input,textarea{appearance:none;border:0;border-radius:0;background:none}
    button{cursor:pointer;touch-action:manipulation;user-select:none;font-size:14px;font-weight:700;line-height:1.4}
    button:disabled{opacity:.58;cursor:default}
    button:focus-visible,input:focus-visible,.note:focus-within{outline:2px solid var(--key);outline-offset:2px}
    button:active:not(:disabled){translate:0 1px}
    button svg,.decor svg{display:block;flex-shrink:0}
    .toggle,.book{pointer-events:auto;border:1px solid var(--edge);background:var(--paper);border-radius:var(--radius)}
    .toggle{position:relative;display:flex;gap:7px;align-items:center;justify-content:center;min-width:44px;height:var(--btn);padding:0 12px 0 8px;white-space:nowrap;box-shadow:0 4px 15px #14163336;transition:translate .18s,transform .2s,filter .18s}
    .toggle:focus-visible{outline:2px solid white;outline-offset:3px;box-shadow:0 0 0 5px #122938}
    .emblem{flex:none;isolation:isolate;display:grid;place-items:center;position:relative;width:46px;height:46px;overflow:visible}
    .emblem>svg{width:100%;height:100%;overflow:visible;filter:drop-shadow(0 1px 0 #fffe) drop-shadow(0 2px 1.5px #1c092349);transform-origin:40% 85%;transition:transform .26s cubic-bezier(.2,1.5,.42,1)}
    :host([unread]) .emblem::after{content:"";position:absolute;z-index:2;right:-2px;top:0;width:14px;height:14px;border-radius:50%;
      border:2px solid #fff;background:#f32246;box-shadow:0 0 0 1px #b11736,0 2px 5px #54102754;
      pointer-events:none;animation:unread-arrival .4s cubic-bezier(.16,1.6,.46,1)}
    @keyframes unread-arrival{from{opacity:0;transform:scale(.38)}}
    @media(hover:hover){.toggle:hover .emblem>svg{transform:translateY(-2px) rotate(-5deg)}}
    .toggle[aria-expanded=true] .emblem>svg{transform:rotate(5deg)}
    .chev{width:13px;height:13px;transition:transform .23s}
    .toggle[aria-expanded=true] .chev{transform:rotate(180deg)}
    .book{overflow:hidden;position:absolute;left:0;top:calc(var(--btn) + var(--gutter));display:flex;flex-direction:column;
      width:min(388px,100vw - var(--left)*2);max-height:calc(100dvh - var(--from-top) - var(--btn) - var(--gutter) - var(--inset));
      box-shadow:var(--depth);transform-origin:10% 0;animation-duration:.26s;animation-timing-function:cubic-bezier(.17,.72,.29,1)}
    header,.submit,.feedhead,.meta,.nick{display:flex;align-items:center;gap:10px}
    header{padding:14px var(--side);flex:none;position:relative;isolation:isolate}
    .titles{flex:1;min-width:0}
    .titles small{display:block;color:var(--key);font:750 13px/1.22 var(--sans);letter-spacing:.055em;overflow-wrap:anywhere}
    h2{font:700 21px/1.35 var(--title);margin-top:2px}
    .decor{color:var(--key);pointer-events:none;flex-shrink:1;min-width:0}
    .decor svg{width:min(82px,18vw);height:auto}
    .close{color:var(--key);width:36px;height:36px;margin-right:-7px;flex:none;font:400 27px/1 Arial,sans-serif;border-radius:var(--radius)}
    .scroll{min-height:0;overflow:auto;overscroll-behavior:contain;scrollbar-width:thin;scrollbar-color:var(--edge) transparent;touch-action:pan-y pinch-zoom;padding:14px var(--side) 18px}
    form{display:grid;grid-template-columns:minmax(0,1fr);gap:12px}
    .nick span{font-size:14px;font-weight:700;flex:none}
    input,.note{display:block;min-width:0;background:var(--field);border-radius:var(--radius);border:1px solid var(--edge);caret-color:var(--key)}
    input,textarea{padding:8px 11px;font-size:16px;font-weight:400;line-height:1.55}
    input{flex:1;height:41px}
    input::placeholder,textarea::placeholder{color:var(--faint);opacity:1}
    textarea{display:block;outline:none;resize:vertical;width:100%;min-height:80px;max-height:200px;max-height:clamp(90px,30dvh,200px);padding-bottom:0}
    output,time{font:500 12px/1.4 var(--sans);color:var(--faint);font-variant-numeric:tabular-nums}
    output{display:block;text-align:right;padding:2px 10px 6px}
    .submit,.feedhead{justify-content:space-between}
    .hint,.status,.empty{font-size:13px;color:var(--faint);line-height:1.6;overflow-wrap:anywhere}
    .hint{flex:1;text-wrap:pretty}
    .submit button,.more{border-radius:var(--radius);min-height:41px;padding:8px 16px;flex:none}
    .submit button{background:var(--key);color:var(--on)}
    .status{font-weight:650;margin-top:10px;color:var(--key)}
    .status:empty,.empty:empty,.feed:empty{display:none}
    .status.error,.status[data-error=true],.status[role=alert]{color:var(--error)}
    .feedhead{margin:14px 0 5px}
    h3{font:700 16px/1.4 var(--title)}
    .refresh,.delete{color:var(--key);padding:5px 3px;min-height:33px;flex:none}
    .delete{font-size:13px;min-height:28px;color:var(--error)}
    .empty{padding:9px 0 3px}
    article{padding:12px 0}
    article:last-child{padding-bottom:5px}
    .meta{gap:7px;line-height:1.4}
    .meta strong{font-size:14px;color:var(--key);overflow-wrap:anywhere;margin-right:auto}
    time{white-space:nowrap;letter-spacing:0}
    article p{font-size:16px;line-height:1.65;font-weight:450;white-space:pre-wrap;overflow-wrap:anywhere;unicode-bidi:plaintext;margin:4px 0 0}
    .more{display:block;color:var(--key);border:1px solid var(--edge);margin:11px auto 0;width:100%}
    @media(hover:hover){
      button.toggle:hover{filter:brightness(1.055);translate:2px -1px;transform:none}
      .close:hover,.more:hover{background:color-mix(in srgb,var(--key) 9%,transparent)}
      .submit button:not(:disabled):hover{filter:brightness(1.14)}
      .refresh:hover,.delete:hover{text-decoration:underline;text-underline-offset:3px}
    }
    ${theme.css}
    .toggle{overflow:visible;padding-inline-start:5px;gap:8px}
    @media(max-width:820px),(max-height:580px){
      :host{--from-top:calc(var(--head,54px) + 57px);--btn:46px}
      .toggle{min-width:48px;gap:0;padding-inline:3px}
      .emblem{width:42px;height:42px}
      .toggle-label,.toggle .chev{display:none}
      .book{width:min(370px,100vw - var(--left)*2)}
    }
    @media(max-width:440px){
      :host{--side:15px;--gutter:8px;--inset:max(14px,env(safe-area-inset-bottom))}
      .meta{flex-wrap:wrap;gap:4px 6px}.nick{gap:8px}
      header{padding-block:12px}.decor svg{width:min(66px,16vw)}
      .submit button{padding-inline:13px}.hint{font-size:12px}
      .titles small{font-size:13px}
    }
    @media(max-width:348px){header .decor{display:none}h2{font-size:19px}.submit button{padding-inline:11px}}
    @media(max-height:675px){
      :host{--inset:max(14px,env(safe-area-inset-bottom))}header{padding-block:8px}.scroll{padding-block:10px 14px}
      form{gap:9px}.feedhead{margin-top:10px}
    }
    @media(max-height:545px){
      :host([open]){--from-top:max(9px,env(safe-area-inset-top));--gutter:6px}
      .book{width:min(420px,100vw - var(--left)*2)}
      header{padding-block:6px}.decor svg{width:52px}
      h2{font-size:18px}.titles small{font-size:12px}
    }
    @media(prefers-reduced-motion:reduce){*,*::before,*::after{animation:none!important;transition:none!important}}
  `;
  return {css,icon:svg(theme.icon),decoration:svg(theme.decor,true)};
}

// Five public guestbooks. Content is rendered only as text nodes.
(() => {
 'use strict';
 const $doc=document.documentElement;
 const data=document.getElementById('set-data');
 if (!data || document.querySelector('on-guestbook')) return;
 const {slug}=JSON.parse(data.textContent);
 const bands={
   mygo:['MyGO!!!!!','灯的留言簿','燈の寄せ書き帳','燈的留言簿'],
   'ave-mujica':['Ave Mujica','散场手记','終演後の芳名帳','散場手記'],
   ikka:['一家Dumb Rock!','合租屋留言板','シェアハウスの伝言板','合租屋留言板'],
   yumemita:['夢限大みゅーたいぷ','虚拟空间留言板','バーチャル伝言板','虛擬空間留言板'],
   millsage:['millsage','车库随笔','ガレージの交換ノート','車庫隨筆']
 };
 if (!Object.hasOwn(bands,slug)) return;
 const endpoint='https://ournotes-guestbook.thebadlyegg.chatgpt.site/v1/'+slug;
 const local='ournotes:guest:1:'+slug+':';
 const host=document.createElement('on-guestbook');
 const root=host.attachShadow({mode:'open'});
 const $=selector=>root.querySelector(selector);
 const theme=guestDesign(slug);
 root.innerHTML=`<style>${theme.css}
 input:read-only,textarea:read-only{opacity:.8}.note{display:block}
 textarea{resize:vertical}.meta strong{min-width:0;unicode-bidi:isolate}
 .meta{flex-wrap:wrap}.note output.over{color:var(--error)}
 .close{display:grid;place-items:center}.hint{max-width:21em}
 .hint,.status,.empty{word-break:normal}.hint{line-height:1.4}
 .service-note{margin:5px 0 0;font:inherit;font-size:11px;line-height:1.5;opacity:.85}
 .service-note a{color:inherit;text-underline-offset:2px}
 .delete[data-confirm]{font-weight:bold;text-decoration:underline}
 @supports not (height:1dvh){.book{max-height:calc(100vh - var(--from-top) - var(--btn) - var(--gutter) - var(--inset))}}
 </style>
 <button type="button" class="toggle" aria-controls="notebook" aria-expanded="false"><span class="emblem" aria-hidden="true">${theme.icon}</span><span class="toggle-label"></span><svg class="chev" viewBox="0 0 16 16" aria-hidden="true"><path d="m3 6 5 5 5-5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" fill="none"/></svg></button>
 <section id="notebook" class="book" aria-labelledby="book-title" hidden>
  <header><div class="titles"><small></small><h2 id="book-title"></h2></div><div class="decor">${theme.decoration}</div><button type="button" class="close">×</button></header>
  <div class="scroll">
   <form autocomplete="off">
    <label class="nick"><span></span><input dir="auto" type="text" autocomplete="off" maxlength="40" autocapitalize="off"></label>
    <label class="note"><textarea dir="auto" rows="3" maxlength="480" aria-describedby="privacy connection"></textarea><output>0 / 240</output></label>
    <div class="submit"><span class="hint" id="privacy"></span><button type="submit"></button></div>
    <div class="service-note" id="connection"><a href="https://web3forms.com/privacy" target="_blank" rel="noreferrer noopener">Web3Forms</a> <span></span></div>
   </form>
   <p class="status" role="status" aria-live="polite"></p>
   <div class="feedhead"><h3></h3><button type="button" aria-live="polite" class="refresh"></button></div>
   <div class="feed"></div><button type="button" class="more" hidden></button>
  </div>
 </section>`;
 const toggle=$('.toggle'),book=$('.book'),form=$('form'),nick=$('input'),note=$('textarea'),count=$('output'),
       submit=$('.submit button'),status=$('.status'),refresh=$('.refresh'),more=$('.more'),feed=$('.feed');
 const locale=()=>/Hant|TW|HK/i.test($doc.lang)?2:/^zh/i.test($doc.lang)?0:1;
 const t=(...s)=>s[locale()];
 const copy={
   loading:['翻开留言本…','ノートを開いています…','翻開留言本…'],
   sent:['已公开。可在此浏览器删除。','公開しました。このブラウザで削除できます。','已公開。可在此瀏覽器刪除。'],
   removed:['留言已删除。','削除しました。','留言已刪除。'],
   busy:['正在保存…','保存中…','正在儲存…'],
   deleting:['正在删除…','削除中…','正在刪除…'],
   missing:['这条留言已移除。','このメッセージは削除されました。','這則留言已移除。'],
   cooldown:['留言太快了，请稍后再试。','少し待ってから、もう一度お試しください。','留言太快了，請稍後再試。'],
   bad:['请填写 1–240 字，最多 10 行。昵称最多 20 字。','本文は1〜240字、10行以内。名前は20字以内です。','請填寫 1–240 字，最多 10 行。暱稱最多 20 字。'],
   offline:['暂时读不到留言，点刷新重试。','読み込めませんでした。更新をお試しください。','暫時讀不到留言，點重新整理再試。'],
   storage:['请允许此网站保存数据，才能保留你的删除凭据。','削除用の控えを保存するため、サイトデータの保存を許可してください。','請允許此網站儲存資料，才能保留刪除憑據。'],
   failed:['未确认保存，草稿已保留。再次提交不会重复发布。','保存を確認できません。下書きを残しました。再送しても重複しません。','未確認儲存，草稿已保留。再次送出不會重複發布。'],
   removeFailed:['删除未确认，请刷新后重试。','削除を確認できません。更新して再度お試しください。','刪除未確認，請重新整理後再試。']
 };
 let rows=[],canLoad=false,loaded=false,loading=false,sending=false,epoch=0,message='',bad=false;
 const read=k=>{try{return localStorage.getItem(local+k)}catch{return null}};
 const save=(k,value)=>{try{if(value===null)localStorage.removeItem(local+k);else localStorage.setItem(local+k,value);return true}catch{return false}};
 const random=()=>Array.from(crypto.getRandomValues(new Uint8Array(32)),x=>x.toString(16).padStart(2,'0')).join('');
 let draft={};
 try{draft=JSON.parse(read('draft')||'{}')||{}}catch{}
 nick.value=typeof draft.name==='string'?draft.name:'';
 note.value=typeof draft.text==='string'?draft.text:'';
 let pending=draft.key||null;
 const receipt=id=>read('remove:'+id);
 // A monotonic read cursor belongs to this band and browser only. Polls never
 // acknowledge posts, replace the open page, or touch text being composed.
 function readCursor(){
   const n=Number(read('seen'));
   return Number.isSafeInteger(n)&&n>0?n:0;
 }
 let seen=readCursor(),pageHead=0,latest=0,checkedOwn=0;
 let timer,checking=false,delay=30000;
 function badge(){
   const unread=latest>seen&&!receipt(latest);
   host.toggleAttribute('unread',unread);
   const title=t('留言本','寄せ書き','留言簿');
   const label=unread?title+t(' · 有新留言','・新着あり',' · 有新留言'):title;
   toggle.title=label;toggle.setAttribute('aria-label',label);$('.toggle-label').textContent=title;
   const action=unread?t('有新留言 · 刷新','新着あり・更新','有新留言 · 重新整理'):t('刷新','更新','重新整理');
   if(refresh.textContent!==action)refresh.textContent=action;
 }
 function acknowledge(){
   if(!book.hidden&&!window.__notesSleeping&&!host.hidden&&!document.hidden&&pageHead>seen){
     seen=Math.max(pageHead,readCursor());save('seen',String(seen));
   }
   badge();
 }
 function schedule(wait=delay){
   clearTimeout(timer);
   if(!window.__notesSleeping&&!document.hidden&&navigator.onLine!==false)timer=setTimeout(checkLatest,wait);
 }
 function first(data){
   if(!Array.isArray(data.items)||data.items.some(x=>!Number.isSafeInteger(x?.id)||x.id<1))throw Error('format');
   return data.items[0]?.id||0;
 }
 async function checkLatest(){
   if(window.__notesSleeping||document.hidden||navigator.onLine===false)return;
   if(checking||loading||sending){schedule(3000);return}
   checking=true;
   const id=epoch;
   try{
     const data=await request(null,null,true);
     if(id!==epoch)return;
     const head=data.latest??first(data);
     if(!Number.isSafeInteger(head)||head<0)throw Error('format');
     // Our post might be newer than an unread reply. Look behind it instead
     // of advancing the cursor, including when it was sent in another tab.
     let candidate=head;
     while(candidate>seen&&receipt(candidate)){
       if(candidate===checkedOwn){candidate=0;break}
       const page=await request(null,candidate);
       if(id!==epoch)return;
       if(first(page)>=candidate)throw Error('cursor');
       const foreign=page.items.find(x=>!receipt(x.id));
       candidate=foreign?.id||(page.more?page.items.at(-1)?.id:0)||0;
     }
     if(candidate<=seen&&head>seen)checkedOwn=head;
     latest=candidate;delay=30000;badge();
   }catch{if(id===epoch)delay=Math.min(delay*2,240000)}
   finally{checking=false;if(id===epoch)schedule()}
 }
 const persist=()=>save('draft',(nick.value||note.value||pending)?JSON.stringify({name:nick.value,text:note.value,key:pending}):null);
 function say(id='',fail=false){
   message=id;bad=fail;
   status.textContent=id?t(...copy[id]):'';
   status.classList.toggle('error',fail);
 }
 function controls(){
   const n=[...note.value].length,over=n>240||[...nick.value.trim()].length>20||note.value.trim().split('\n').length>10;
   count.textContent=n+' / 240';count.classList.toggle('over',over);
   submit.disabled=sending||!note.value.trim()||over;
   nick.readOnly=note.readOnly=sending;
   refresh.disabled=more.disabled=loading||sending;
   more.hidden=!canLoad;
   feed.setAttribute('aria-busy',String(loading));
 }
 const el=(tag,text,cl='')=>{const a=document.createElement(tag);a.textContent=text;if(cl)a.className=cl;return a};
 function render(){
   const list=document.createDocumentFragment();
   if(loaded&&!rows.length)list.append(el('p',t('还没有留言。写下第一句吧。','まだ書き込みはありません。最初のひと言をどうぞ。','還沒有留言。寫下第一句吧。'),'empty'));
   for(const item of rows){
     const article=el('article',''),meta=el('div','','meta'),name=el('strong',item.name||t('匿名','匿名','匿名'));
     name.dir='auto';
     const date=new Date(item.created);
     const time=el('time',new Intl.DateTimeFormat(['zh-CN','ja-JP','zh-TW'][locale()],{month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hour12:false,...(date.getFullYear()!==new Date().getFullYear()?{year:'numeric'}:{})}).format(date));
     time.dateTime=date.toISOString();time.title=date.toLocaleString();
     meta.append(name,time);
     if(receipt(item.id)){
       const label=t('删除','削除','刪除'),remove=el('button',label,'delete');remove.type='button';
       remove.onclick=()=>{
         if(sending)return;
         if(remove.hasAttribute('data-confirm')){erase(item.id);return}
         remove.setAttribute('data-confirm','');remove.textContent=t('确认删除','削除する','確認刪除');
         setTimeout(()=>{remove.textContent=label;remove.removeAttribute('data-confirm')},4500);
       };
       meta.append(remove);
     }
     const body=el('p',item.text);body.dir='auto';article.append(meta,body);list.append(article);
   }
   feed.replaceChildren(list);controls();
 }
 function language(){
   host.lang=$doc.lang||'ja';
   badge();
   $('.close').setAttribute('aria-label',t('收起留言本','ノートを閉じる','收起留言簿'));
   $('.titles small').textContent=bands[slug][0];$('h2').textContent=bands[slug][1+locale()];
   $('.nick span').textContent=t('昵称','名前','暱稱');
   nick.placeholder=t('留空即匿名 · 最多 20 字','空欄で匿名・20字まで','留空即匿名 · 最多 20 字');
   note.placeholder=t('想给这里留一句什么？','ここに、ひと言残しませんか？','想給這裡留一句什麼？');
   note.setAttribute('aria-label',t('留言内容','メッセージ','留言內容'));
   $('.hint').textContent=t('提交后公开 · 草稿仅存本机','投稿後に公開 · 下書きはこの端末のみ','送出後公開 · 草稿僅存本機');
   $('.service-note span').textContent=t('可在发布时通知站长。服务可见 IP，不传昵称和正文。','で投稿を管理人に通知する場合があります。IP は伝わりますが、名前と本文は送りません。','可在發布時通知站長。服務可見 IP，不傳暱稱和正文。');
   submit.textContent=t('写下留言','書き込む','寫下留言');
   $('h3').textContent=t('到访留言','みんなのひと言','到訪留言');
   more.textContent=t('更早的留言','前のページを読む','更早的留言');
   say(message,bad);render();
 }
 async function request(payload=null,before=null,peek=false){
   const stop=new AbortController(),id=setTimeout(()=>stop.abort(),18000);
   try{
     const r=await fetch(endpoint+(peek?'?latest=1':before?'?before='+before:''),{
       credentials:'omit',cache:'no-store',referrerPolicy:'no-referrer',signal:stop.signal,
       ...(payload?{method:'POST',headers:{'Content-Type':'text/plain;charset=UTF-8'},body:JSON.stringify(payload)}:{})
     });
     const result=await r.json();
     if(!r.ok)throw Error(result.error||'request');
     if(r.status===201&&payload?.action==='post'&&Number.isSafeInteger(result.item?.id)&&result.notify){
       notifyOwner(result.notify,result.item.created).catch(()=>{});
     }
     return result;
   }finally{clearTimeout(id)}
 }
 // This browser-only notification never changes the outcome of a saved note.
 // Only pass a public form ID, the band, time and canonical guestbook link.
 async function notifyOwner(formID,created){
   if(typeof formID!=='string'||!/^[a-f\d]{8}-(?:[a-f\d]{4}-){3}[a-f\d]{12}$/i.test(formID)||!Number.isSafeInteger(created))return;
   const band=bands[slug][0];
   const url='https://ournotes-fans.onrender.com/'+slug+'?guestbook=1';
   const when=new Intl.DateTimeFormat('zh-CN',{dateStyle:'medium',timeStyle:'medium',timeZone:'Asia/Taipei',hourCycle:'h23'}).format(created);
   const body=new FormData();
   body.set('access_key',formID);
   body.set('from_name','Our Notes');
   body.set('subject','【Our Notes】'+band+' 有新的到访留言');
   body.set('message',band+' 的留言本有一条新留言。\n'+when+'（UTC+8）\n\n打开留言本\n'+url);
   await fetch('https://api.web3forms.com/submit',{method:'POST',headers:{Accept:'application/json'},body,credentials:'omit',referrerPolicy:'origin',keepalive:true});
 }
 async function load(older=false){
   if(loading||sending)return;
   const id=++epoch;
   loading=true;controls();say('loading');
   try{
     const data=await request(null,older?rows.at(-1)?.id:null);
     if(id!==epoch)return;
     const head=first(data);
     rows=older?[...rows,...data.items.filter(x=>!rows.some(y=>y.id===x.id))]:data.items;
     canLoad=!!data.more;loaded=true;say();render();
     if(!older){pageHead=latest=head;delay=30000;acknowledge()}
   }catch{if(id===epoch)say('offline',true)}
   finally{if(id===epoch){loading=false;controls();schedule()}}
 }
 function lock(text){epoch++;loading=false;sending=true;say(text);controls()}
 async function erase(id){
   const key=receipt(id);if(!key||sending)return;
   lock('deleting');
   try{
     const response=await request({action:'remove',id,key});
     if(response.removed!==id)throw Error();
     rows=rows.filter(x=>x.id!==id);save('remove:'+id,null);say('removed');render();
   }catch(err){
     if(err.message==='missing'){say('missing',true);rows=rows.filter(x=>x.id!==id);save('remove:'+id,null);render()}
     else say('removeFailed',true);
   }finally{sending=false;controls();schedule(0)}
 }
 form.addEventListener('submit',async event=>{
   event.preventDefault();
   if(sending||submit.disabled)return;
   const text=note.value.trim(),name=nick.value.trim();
   if(!text||[...text].length>240||[...name].length>20||text.split('\n').length>10){say('bad',true);return}
   pending=pending||random();
   if(!persist()){say('storage',true);return}
   const key=pending;
   lock('busy');
   try{
     const {item}=await request({action:'post',name,text,key});
     if(!Number.isSafeInteger(item?.id))throw Error();
     if(!save('remove:'+item.id,key)){say('storage',true);return}
     note.value='';nick.value='';pending=null;save('draft',null);
     if(!loaded)canLoad=true;
     rows=[item,...rows.filter(x=>x.id!==item.id)];loaded=true;render();say('sent');
     $('.scroll').scrollTop=0;
   }catch(e){say(e.message==='cooldown'?'cooldown':e.message==='input'?'bad':'failed',true)}
   finally{sending=false;controls();schedule(0)}
 });
 form.addEventListener('input',()=>{
   pending=null;controls();
   if(!persist())say('storage',true);
   else if(count.classList.contains('over'))say('bad',true);
   else if(!loading)say();
 });
 function open(show,refocus=false){
   if(book.hidden===!show)return;
   host.toggleAttribute('open',show);book.hidden=!show;toggle.setAttribute('aria-expanded',String(show));
   if(show){pageHead=0;load();if(toggle.matches(':focus-visible'))$('.close').focus({preventScroll:true})}
   else{
     if(loading){epoch++;loading=false;controls();schedule(0)}
     if(refocus)toggle.focus({preventScroll:true});
   }
 }
 toggle.onclick=()=>open(book.hidden);$('.close').onclick=()=>open(false,true);
 refresh.onclick=()=>load();more.onclick=()=>load(true);
 for(const type of ['click','keydown','wheel','touchmove','touchstart','pointerdown'])
   root.addEventListener(type,e=>{e.stopPropagation();if(type==='keydown'&&e.key==='Escape'&&!e.isComposing){e.preventDefault();open(false,true)}});
 document.addEventListener('pointerdown',e=>{if(!book.hidden&&!e.composedPath().includes(host))open(false)},true);
 document.addEventListener('focusin',e=>{if(!book.hidden&&!e.composedPath().includes(host))open(false)});
 function visibility(){host.hidden=$doc.classList.contains('view-only');if(host.hidden)open(false)}
 new MutationObserver(changes=>{if(changes.some(x=>x.attributeName==='lang'))language();visibility()}).observe($doc,{attributes:true,attributeFilter:['lang','class']});
 window.addEventListener('storage',event=>{
   if(event.key===null||event.key===local+'seen'){
     seen=event.newValue===null?0:Math.max(seen,readCursor());
     checkedOwn=0;badge();
   }
   if(event.key===null||event.key?.startsWith(local+'remove:')){checkedOwn=0;badge();schedule(0)}
 });
 window.addEventListener('notes:sleep',()=>clearTimeout(timer));
 window.addEventListener('notes:wake',()=>schedule(0));
 document.addEventListener('visibilitychange',()=>{acknowledge();schedule(0)});
 window.addEventListener('online',()=>schedule(0));
 window.addEventListener('offline',()=>clearTimeout(timer));
 window.addEventListener('pageshow',event=>{if(event.persisted)schedule(0)});
 language();visibility();document.body.append(host);
 if(new URLSearchParams(location.search).get('guestbook')==='1')open(true);
 else schedule(0);
})();
