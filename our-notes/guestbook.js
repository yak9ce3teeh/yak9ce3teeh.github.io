// The notebook and its paper use the same motifs as each room's navigation.
function guestDesign(slug) {
  const svg = (art,wide=false) => '<svg aria-hidden="true" focusable="false" '+
    (wide?'width="82" height="48" viewBox="0 0 82 48"':'width="30" height="30" viewBox="0 0 30 30"')+
    ' fill="none" stroke="currentColor" stroke-width="1.45" stroke-linejoin="round" stroke-linecap="round">'+art+'</svg>';
  const star = '<path d="M0-6Q.5-.6 5 0 .5.6 0 6-.5.6-5 0-.5-.6 0-6Z" fill="currentColor" stroke="none"/>';
  const lines = '<path d="M0 0h73M0 4h73M0 8h73M0 12h73M0 16h73" opacity=".52" stroke-width=".8"/>';
  const mask = '<path d="M-15-4Q-9-9 0-4Q9-9 15-4C12 6 7 3 4 4L0 7-4 4C-7 3-12 6-15-4Z" fill="#f8daae"/><path d="M-11-3Q-6-4-3 1Q-8 2-11-3ZM11-3Q6-4 3 1Q8 2 11-3Z" fill="#351228" stroke="none"/>';
  const pixel = '<path d="M0 3h3V0h6v3h3V0h6v3h3v6h-3v3h-3v3h-3v3H9v-3H6v-3H3V9H0Z" fill="#f04093" stroke="none"/><path d="M3 6V3h3v3Z" fill="white" stroke="none"/>';
  const themes = {
    mygo: {
      // A loose-leaf notebook, an ochre strip of tape and Tomori's sky.
      icon: `<path fill="#81c4de" d="M6 4l17-2 2 23-18 2Z"/><path d="M5 6h18v21H5z" fill="#fffdf7"/>
      <path d="M2 10h5m-5 5h5m-5 5h5M10 21h7m-7 3h5"/><path d="M10 15l4-4 5 2" stroke="#6195b6"/>
      <circle cx="10" cy="15" r="1" fill="#3b97be"/><g transform="translate(15 10) scale(.74)">${star}</g>
      <path d="M18 20 25 8l3 2-7 12-4 3Z" fill="#f7cd73"/><path d="m18 20 3 2"/> `,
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
      // A gilded theatre programme with a mask suspended on silk.
      icon: `<rect x="4" y="2.5" width="21" height="25" rx="2" fill="#52192c"/><path d="M8 3v24M5 24h19M13 4v5m8-5v5" stroke-width="1"/>
      <g transform="translate(17.3 13) scale(.65)">${mask}</g><path d="M17 18v4m-2-2h4"/>`,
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
      // A sticker-covered memo pad from the bulletin board.
      icon: `<g transform="rotate(-7 15 15)" stroke-width="1.7"><path d="M4 5h20v22H4z" fill="#fff9e5"/><path d="M4 5h20v5H4z" fill="#1baf8f"/><path d="M8 2v5m6-5v5m6-5v5M8 15h5m-5 4h4m-4 4h4"/>
      <path d="m20 11 8-1-5 6 5 1-13 9 4-7-5-1Z" fill="#ff7524"/></g>`,
      decor: `<g stroke-width="2.2"><path d="M8 29 23 15l11 3-2-13 15 8 18-8-1 15 13 15-19-2-7 11-14-10-14 6 3-11Z" fill="#fff6cf"/>
      <path d="M43 3h18L48 18l13-2-28 28 7-19-11 1Z" fill="#ff6926"/>
      <path d="M9 12l9 4M5 20h8M63 38l7 4M70 16l7-5"/></g>`,
      css: `
        :host{--ink:#211a19;--faint:#6f432d;--paper:#fff6d9;--key:#9e2f0c;--edge:#211a19;--field:#fffdf2;--radius:0px;--side:18px}
        .toggle,.book,header{background:radial-gradient(#ad4b1b46 .85px,transparent 1px) 0 0/5px 5px,#ffda58}
        .toggle,.book{border:2px solid;box-shadow:4px 4px 0 #1c1514,0 5px 16px #0003}
        .toggle{transform:skewX(-5deg) rotate(-1deg);font-weight:900}
        .toggle::before{content:"";position:absolute;inset:0 auto 0 0;width:5px;background:#f45e1a;border-right:2px solid}
        .toggle>svg:first-child{margin-left:3px}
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
      // Pixel reply, graph paper and a miniature cat console.
      icon: `<g transform="translate(0 1)" stroke-linejoin="miter"><path d="M4 6h3V3h17v3h2v19H7v-2H4Z" fill="#83efff"/><path d="M8 3h16v3h2v19H8z" fill="#fffcff"/><path d="M12 21h9M4 10h5m-5 7h5"/>
      <g transform="translate(11 7.5) scale(.58)">${pixel}</g></g>`,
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
      // Ivory keys, an indigo cloth binding and a lily laid on staff paper.
      icon: `<path d="M4 4Q4 2 7 2H25V27H7Q4 27 4 24Z" fill="#fffaf3"/><path d="M4 5Q4 2 7 2H10V24H7Q4 24 4 26Z" fill="#564569"/><path d="M5 24H25"/>
      <path d="M20 9v8c-1-1-5-1-5 1s5 2 5-1M20 9l-5 1V8l5-1Z" fill="currentColor"/><path d="M12 12h11M12 14.8h11M12 17.5h11" opacity=".5" stroke-width=".8"/>`,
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
      --btn:45px;--gutter:10px;--side:20px;--on:white;--error:#a42735;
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
    .toggle>svg:first-child{width:30px;height:30px}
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
    @media(max-width:820px),(max-height:580px){
      :host{--from-top:calc(var(--head,54px) + 57px);--btn:43px}
      .toggle{min-width:44px;gap:0;padding-inline:5px}
      .toggle span,.toggle .chev{display:none}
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
 .delete[data-confirm]{font-weight:bold;text-decoration:underline}
 @supports not (height:1dvh){.book{max-height:calc(100vh - var(--from-top) - var(--btn) - var(--gutter) - var(--inset))}}
 </style>
 <button type="button" class="toggle" aria-controls="notebook" aria-expanded="false">${theme.icon}<span></span><svg class="chev" viewBox="0 0 16 16" aria-hidden="true"><path d="m3 6 5 5 5-5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" fill="none"/></svg></button>
 <section id="notebook" class="book" aria-labelledby="book-title" hidden>
  <header><div class="titles"><small></small><h2 id="book-title"></h2></div><div class="decor">${theme.decoration}</div><button type="button" class="close">×</button></header>
  <div class="scroll">
   <form autocomplete="off">
    <label class="nick"><span></span><input dir="auto" type="text" autocomplete="off" maxlength="40" autocapitalize="off"></label>
    <label class="note"><textarea dir="auto" rows="3" maxlength="480" aria-describedby="privacy"></textarea><output>0 / 240</output></label>
    <div class="submit"><span class="hint" id="privacy"></span><button type="submit"></button></div>
   </form>
   <p class="status" role="status" aria-live="polite"></p>
   <div class="feedhead"><h3></h3><button type="button" class="refresh"></button></div>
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
   const title=t('留言本','寄せ書き','留言簿');
   toggle.title=title;toggle.setAttribute('aria-label',title);$('.toggle span').textContent=title;
   $('.close').setAttribute('aria-label',t('收起留言本','ノートを閉じる','收起留言簿'));
   $('.titles small').textContent=bands[slug][0];$('h2').textContent=bands[slug][1+locale()];
   $('.nick span').textContent=t('昵称','名前','暱稱');
   nick.placeholder=t('留空即匿名 · 最多 20 字','空欄で匿名・20字まで','留空即匿名 · 最多 20 字');
   note.placeholder=t('想给这里留一句什么？','ここに、ひと言残しませんか？','想給這裡留一句什麼？');
   note.setAttribute('aria-label',t('留言内容','メッセージ','留言內容'));
   $('.hint').textContent=t('提交后公开 · 草稿仅存本机','投稿後に公開 · 下書きはこの端末のみ','送出後公開 · 草稿僅存本機');
   submit.textContent=t('写下留言','書き込む','寫下留言');
   $('h3').textContent=t('到访留言','みんなのひと言','到訪留言');
   refresh.textContent=t('刷新','更新','重新整理');
   more.textContent=t('更早的留言','前のページを読む','更早的留言');
   say(message,bad);render();
 }
 async function request(payload=null,before=null){
   const stop=new AbortController(),id=setTimeout(()=>stop.abort(),18000);
   try{
     const r=await fetch(endpoint+(before?'?before='+before:''),{
       credentials:'omit',cache:'no-store',referrerPolicy:'no-referrer',signal:stop.signal,
       ...(payload?{method:'POST',headers:{'Content-Type':'text/plain;charset=UTF-8'},body:JSON.stringify(payload)}:{})
     });
     const result=await r.json();
     if(!r.ok)throw Error(result.error||'request');
     return result;
   }finally{clearTimeout(id)}
 }
 async function load(older=false){
   if(loading||sending)return;
   const id=++epoch;
   loading=true;controls();say('loading');
   try{
     const data=await request(null,older?rows.at(-1)?.id:null);
     if(id!==epoch)return;
     if(!Array.isArray(data.items))throw Error('format');
     rows=older?[...rows,...data.items.filter(x=>!rows.some(y=>y.id===x.id))]:data.items;
     canLoad=!!data.more;loaded=true;say();render();
   }catch{if(id===epoch)say('offline',true)}
   finally{if(id===epoch){loading=false;controls()}}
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
   }finally{sending=false;controls()}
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
   finally{sending=false;controls()}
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
   if(show){load();if(toggle.matches(':focus-visible'))$('.close').focus({preventScroll:true})}
   else if(refocus)toggle.focus({preventScroll:true});
 }
 toggle.onclick=()=>open(book.hidden);$('.close').onclick=()=>open(false,true);
 refresh.onclick=()=>load();more.onclick=()=>load(true);
 for(const type of ['click','keydown','wheel','touchmove','touchstart','pointerdown'])
   root.addEventListener(type,e=>{e.stopPropagation();if(type==='keydown'&&e.key==='Escape'&&!e.isComposing){e.preventDefault();open(false,true)}});
 document.addEventListener('pointerdown',e=>{if(!book.hidden&&!e.composedPath().includes(host))open(false)},true);
 document.addEventListener('focusin',e=>{if(!book.hidden&&!e.composedPath().includes(host))open(false)});
 function visibility(){host.hidden=$doc.classList.contains('view-only');if(host.hidden)open(false)}
 new MutationObserver(changes=>{if(changes.some(x=>x.attributeName==='lang'))language();visibility()}).observe($doc,{attributes:true,attributeFilter:['lang','class']});
 language();visibility();document.body.append(host);
})();
