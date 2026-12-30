'use strict';

const members = [
  {
    "id": "hotaru",
    "name": "汐見 蛍",
    "roman": "Shiomi Hotaru",
    "short": "HOTARU",
    "role": "キーボード＆ボーカル",
    "cv": "薬師寺 李有",
    "accent": "#99ff99",
    "tagline": "誰かの幸せを、音に願って。",
    "description": "幼い頃からクラシックピアノに親しんできた少女。奏多との出会いをきっかけに、誰かを幸せにする音楽を求めてmillsageへ。ハッピーエンドを願う、その心の奥にあるものは。",
    "image": "assets/hotaru-official.png",
    "alt": "汐見 蛍の公式立ち絵",
    "instrument": "keys",
    "story": null
  },
  {
    "id": "natsume",
    "name": "伊沢 なつめ",
    "roman": "Izawa Natsume",
    "short": "NATSUME",
    "role": "ギター",
    "cv": "千春",
    "accent": "#ff4444",
    "tagline": "譲れない音を、鳴らす。",
    "description": "自分の感性を信じ、音楽に対しても妥協しないギタリスト。鋭い言葉の奥には、作ることへの誇りがある。誰かの代わりではない、新しいmillsageの響きを探して。",
    "image": "assets/natsume-official.png",
    "alt": "伊沢 なつめの公式立ち絵",
    "instrument": "guitar",
    "story": null
  },
  {
    "id": "nagi",
    "name": "琴平 凪",
    "roman": "Kotohira Nagi",
    "short": "NAGI",
    "role": "ギター",
    "cv": "結川 あさき",
    "accent": "#5555ff",
    "tagline": "変わることと、変わらないこと。",
    "description": "落ち着いた振る舞いの内側に、繊細な感情を隠している少女。まほろ、奏多とは幼なじみ。大切だった時間を守りたい気持ちは、前へ進むことへの戸惑いとも重なっていく。",
    "image": "assets/nagi-official.png",
    "alt": "琴平 凪の公式立ち絵",
    "instrument": "guitar",
    "story": "#event-nagi"
  },
  {
    "id": "mahoro",
    "name": "浜崎 まほろ",
    "roman": "Hamasaki Mahoro",
    "short": "MAHORO",
    "role": "ベース",
    "cv": "伊駒 ゆりえ",
    "accent": "#77ffff",
    "tagline": "笑顔のままで、つないでいたい。",
    "description": "明るく親しみやすく、仲間を大切にするベーシスト。奏多を失ったあとも、バンドをつなごうと懸命になる。笑顔で抱え込んだ痛みも、その言葉と音の一部。",
    "image": "assets/mahoro-official.png",
    "alt": "浜崎 まほろの公式立ち絵",
    "instrument": "bass",
    "story": null
  },
  {
    "id": "houka",
    "name": "和泉 朋花",
    "roman": "Izumi Houka",
    "short": "HOUKA",
    "role": "ドラム",
    "cv": "咲川 ひなの",
    "accent": "#ee99ee",
    "tagline": "才能の輝きに、心を寄せて。",
    "description": "人付き合いが上手で、上品さといたずらっぽさを併せ持つドラマー。圧倒的な才能に強く惹かれる。柔らかな微笑みの奥から、ほかの四人とは違う角度で音楽を見つめている。",
    "image": "assets/houka-official.png",
    "alt": "和泉 朋花の公式立ち絵",
    "instrument": "drums",
    "story": "#event-houka"
  }
];

const tracks = {
  "reflection": {
    "title": "反照は背理",
    "image": "winter-6.webp",
    "video": null,
    "date": "2026.11.29",
    "kind": "original",
    "tag": "ORIGINAL / 2026.11",
    "note": "藤井健太郎　·　光、ゆびのすきまから。",
    "source": "https://bang-dream.com/discographies/4302/",
    "stream": "https://bmu.lnk.to/millsage_Reflectionwe",
    "duration": 240.185011,
    "links": {
      "netease": "https://music.163.com/song?id=3459271670",
      "spotify": "https://open.spotify.com/track/6ZTTSKJj4PMas2eVq2CPK7",
      "qq": "https://y.qq.com/n/ryqq/songDetail/004UU0O74ctoGB"
    }
  },
  "odddice": {
    "title": "Odd Dice",
    "video": "aqVt_zlAwK8",
    "kind": "original",
    "date": "2026.10.18",
    "tag": "オリジナル / 2026.10",
    "note": "水面に広がる波紋のように、いまのmillsageにふれる。",
    "source": "公式Topic音源",
    "image": "assets/odddice-official.jpg",
    "duration": 248.828005,
    "links": {
      "netease": "https://music.163.com/song?id=3446954477",
      "spotify": "https://open.spotify.com/track/0Pi9Szy266mPEdH7C0XGjW",
      "qq": "https://y.qq.com/n/ryqq_v2/songDetail/000KRXS13AEs1C"
    }
  },
  "narasu": {
    "title": "鳴らす",
    "video": "pZgZXej3OCg",
    "kind": "original",
    "date": "2026.09.30",
    "tag": "オリジナル / 1st Single",
    "note": "白くきらめく水面、その奥にある響き。",
    "source": "公式MV",
    "image": "assets/narasu-official.jpg",
    "duration": 232.610998,
    "links": {
      "netease": "https://music.163.com/song?id=3436839603",
      "spotify": "https://open.spotify.com/track/1xkkaCuqzGSC487Qo0AZKy",
      "qq": "https://y.qq.com/n/ryqq/songDetail/000YKS2N05rw6e"
    }
  },
  "everscape": {
    "title": "everscape",
    "video": "nPv1dBYawZQ",
    "kind": "original",
    "date": "2026.08.31",
    "tag": "オリジナル",
    "note": "過去と現在のあいだに、ひとつの音を置く。",
    "source": "公式MV",
    "image": "assets/everscape-official.jpg",
    "duration": 274.045011,
    "links": {
      "netease": "https://music.163.com/song?id=3423824804",
      "spotify": "https://open.spotify.com/track/0utAB6DxbjrUQfdG4pHn2H",
      "qq": "https://y.qq.com/n/ryqq/songDetail/003HVaXF0dMO2W"
    }
  },
  "carnation": {
    "title": "カーネーションの咲く日に",
    "video": "-CFoE43oPOk",
    "kind": "original",
    "date": "2026.07.19",
    "tag": "オリジナル",
    "note": "花を贈る、その手の温度を思いながら。",
    "source": "公式Topic音源",
    "image": "assets/carnation-official.jpg",
    "duration": 238.0,
    "links": {
      "netease": "https://music.163.com/song?id=3400229603",
      "spotify": "https://open.spotify.com/track/618sNpgK4RGCaqF3s5eP1C",
      "qq": "https://y.qq.com/n/ryqq/songDetail/0046XEvW0hRmEK"
    }
  },
  "kishi": {
    "title": "起死開戦",
    "video": "FOfAu3lW1qg",
    "kind": "original",
    "date": "2026.03.02",
    "tag": "オリジナル",
    "note": "白い百合、微笑み、そして光の中にひそむ影。",
    "source": "公式MV",
    "image": "assets/kishi-official.jpg",
    "duration": 195.325011,
    "links": {
      "netease": "https://music.163.com/song?id=3350903186",
      "spotify": "https://open.spotify.com/track/3dhWspMJASIE3VoCDpaNtw",
      "qq": "https://y.qq.com/n/ryqq/songDetail/0007kEoN3wwspZ"
    }
  },
  "dramaturgy": {
    "title": "ドラマツルギー",
    "image": "winter-7.webp",
    "video": "k6DqehuKFu0",
    "date": "2026.12.04",
    "kind": "cover",
    "tag": "COVER / 2026.12",
    "note": "Eve　·　Arr. T4K",
    "source": "https://bang-dream.com/discographies/4306/",
    "stream": "https://bmu.lnk.to/millsage_Dramaturgywe",
    "duration": 245.437007,
    "links": {
      "netease": "https://music.163.com/song?id=3467822984",
      "spotify": "https://open.spotify.com/track/3cMfAZgWWZkVaP1bx7tWtq",
      "qq": "https://y.qq.com/n/ryqq/songDetail/001nGpAH1fsUhP"
    }
  },
  "lower": {
    "title": "ロウワー",
    "video": "jOopfZgVxek",
    "kind": "cover",
    "date": "2026.09.25",
    "tag": "カバー / 期間限定",
    "note": "ぬゆりの楽曲を、millsageの響きで。公式映像は期間限定公開です。",
    "source": "公式カバー映像・期間限定",
    "image": "assets/lower-official.jpg",
    "duration": 228.716009,
    "links": {
      "netease": "https://music.163.com/song?id=3442294924"
    }
  },
  "pretender": {
    "title": "Pretender",
    "video": "FZhB4f7wmzk",
    "kind": "cover",
    "date": "2026.09.15",
    "tag": "カバー",
    "note": "Official髭男dismの楽曲を、millsageの響きで。",
    "source": "公式カバー映像",
    "image": "assets/pretender-official.jpg",
    "duration": 325.056009,
    "links": {
      "netease": "https://music.163.com/song?id=3442294847"
    }
  },
  "aonosumika": {
    "title": "青のすみか",
    "video": "XYpcz_mI4ck",
    "kind": "cover",
    "date": "2026.08.28",
    "tag": "カバー",
    "note": "キタニタツヤの楽曲を、millsageの響きで。",
    "source": "公式Topic音源",
    "image": "assets/aonosumika-official.jpg",
    "duration": 198.947007,
    "links": {
      "netease": "https://music.163.com/song?id=3425582078",
      "spotify": "https://open.spotify.com/track/6JDPZc4xA2biqJeMFcT6Jg",
      "qq": "https://y.qq.com/n/ryqq/songDetail/0046pTXv1gqsPY"
    }
  },
  "unravel": {
    "title": "unravel",
    "video": "uZh2qHvJFTI",
    "kind": "cover",
    "date": "2026.08.21",
    "tag": "カバー",
    "note": "TK from 凛として時雨の楽曲を、millsageの響きで。",
    "source": "公式Topic音源",
    "image": "assets/unravel-official.jpg",
    "duration": 238.612993,
    "links": {
      "netease": "https://music.163.com/song?id=3422543229",
      "spotify": "https://open.spotify.com/track/5rNZ5RjbrhoUpyTQmthprW",
      "qq": "https://y.qq.com/n/ryqq/songDetail/0026bxUk3qBY4a"
    }
  },
  "stellar": {
    "title": "Stellar Stellar",
    "video": "ygfd-2Be0DA",
    "kind": "cover",
    "date": "2026.09.22",
    "tag": "カバー",
    "note": "星街すいせいの楽曲を、millsageの響きで。",
    "source": "公式カバー映像",
    "image": "assets/stellar-official.jpg",
    "duration": 308.540998,
    "links": {
      "netease": "https://music.163.com/song?id=3437303891",
      "spotify": "https://open.spotify.com/track/3JuaBvn8jrAi0i94PkR4mb",
      "qq": "https://y.qq.com/n/ryqq/songDetail/003GUPJ936iqgk"
    }
  }
};
const $ = id => document.getElementById(id);
const i18n=window.MillsageI18n;
const t=(source,values)=>i18n.t(source,values);
let lastNotification='';
const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)');
const delay = ms => new Promise(resolve => setTimeout(resolve, ms));
const clamp = (n,a=0,b=1) => Math.min(b,Math.max(a,n));
let toastTimeout;
function notify(message) {
  clearTimeout(toastTimeout);
  lastNotification=message;
  $('toast').textContent=t(message);
  $('toast').classList.add('visible');
  toastTimeout=setTimeout(()=>$('toast').classList.remove('visible'),4500);
}
// Each member has a separate official transparent image. Decode before the fade
// and use a revision token so a slower, older request cannot replace a new choice.
let selectedMember = 0;
let displayedMember = 0;
let memberRevision = 0;
const portraits = new Map();
function preparePortrait(src) {
  if (portraits.has(src)) return portraits.get(src);
  const ready = new Promise((resolve, reject) => {
    const image = new Image();
    const timeout = setTimeout(() => reject(new Error('Portrait timed out')), 15000);
    image.onload = async () => {
      clearTimeout(timeout);
      try { if (image.decode) await image.decode(); } catch {}
      resolve(image);
    };
    image.onerror = () => { clearTimeout(timeout); reject(new Error('Portrait unavailable')); };
    image.src = src;
  }).catch(error => { portraits.delete(src); throw error; });
  portraits.set(src, ready);
  return ready;
}
function updateMemberTabs(index, focusTab) {
  for (const tab of document.querySelectorAll('.member-tab')) {
    const active = tab.dataset.member === members[index].id;
    tab.classList.toggle('active', active);
    tab.setAttribute('aria-selected', String(active));
    tab.tabIndex = active ? 0 : -1;
  }
  if (focusTab) {
    const tab = $('tab-' + members[index].id);
    tab.focus({preventScroll:true});
    if (window.matchMedia('(max-width:640px)').matches) {
      tab.scrollIntoView({block:'nearest',inline:'nearest',behavior:'instant'});
    }
  }
}
function renderMemberText(index) {
  const member=members[index];
  $('members').style.setProperty('--member-color',member.accent);
  $('members').dataset.activeMember=member.id;
  const content={
    'member-name':member.name,'member-roman':member.roman,'member-role':t(member.role),
    'member-cv':'CV. '+member.cv,'member-tagline':t(member.tagline),
    'member-description':t(member.description),'portrait-name':member.short,
    'portrait-index':String(index+1).padStart(2,'0')+' — 05',
    'member-counter':String(index+1).padStart(2,'0')+' / 05'
  };
  for(const [id,value] of Object.entries(content))$(id).textContent=value;
  $('member-image').alt=t(member.alt);
  $('member-story').disabled=!member.story;
  $('member-story').setAttribute('aria-disabled',String(!member.story));
  $('member-story').dataset.storyTarget=member.story||'';
  $('member-story').dataset.transitionPart=member.id;
  $('member-story-label').textContent=member.story?(member.id==='houka'?'02 · 光、ゆびのすきまから。':'01 · お願い、サイドスロー'):t('個別活動は未収録');
  $('member-story-symbol').textContent=member.story?'↗':'—';
}
const tabMotifRevisions=new Map(),tabMotifTimers=new Map();
function pulseMemberTab(id){
  const tab=$(id==='kanata'?'kanata-presence':'tab-'+id);if(!tab)return;
  const revision=(tabMotifRevisions.get(id)||0)+1;tabMotifRevisions.set(id,revision);
  clearTimeout(tabMotifTimers.get(id));tab.classList.remove('is-pulsing');
  requestAnimationFrame(()=>{
    if(tabMotifRevisions.get(id)!==revision)return;
    tab.classList.add('is-pulsing');
    tabMotifTimers.set(id,setTimeout(()=>tab.classList.remove('is-pulsing'),1700));
  });
}
let instrumentAnimationRevision=0;
let instrumentAnimationTimer;
function animateMemberInstrument(index){
  const revision=++instrumentAnimationRevision,member=members[index],section=$('members');
  clearTimeout(instrumentAnimationTimer);section.classList.remove('is-sounding');
  section.setAttribute('data-instrument',member.instrument);
  section.setAttribute('data-motif',member.id);
  $('member-instrument').setAttribute('href','#part-'+member.instrument);
  requestAnimationFrame(()=>{
    if(revision!==instrumentAnimationRevision)return;
    section.classList.add('is-sounding');
    instrumentAnimationTimer=setTimeout(()=>section.classList.remove('is-sounding'),1500);
  });
}
async function selectMember(index, focusTab = false,fromGuide=false) {
  if(autoRead&&!fromGuide)stopGuidedRead();
  const next = (index + members.length) % members.length;
  const revision = ++memberRevision;
  selectedMember = next;
  pulseMemberTab(members[next].id);
  updateMemberTabs(next, focusTab);
  const panel = $('member-panel');
  panel.classList.remove('is-changing');
  panel.setAttribute('aria-busy', String(next !== displayedMember));
  if (next === displayedMember){animateMemberInstrument(next);return;}
  const member = members[next];
  try { await preparePortrait(member.image); }
  catch {
    if (revision !== memberRevision) return;
    selectedMember = displayedMember;
    updateMemberTabs(displayedMember, focusTab);
    panel.setAttribute('aria-busy', 'false');
    notify('立ち絵を読み込めませんでした。もう一度お試しください。');
    return;
  }
  if (revision !== memberRevision) return;
  if (!motionPreference.matches) {
    panel.classList.add('is-changing');
    await delay(180);
    if (revision !== memberRevision) return;
  }
  renderMemberText(next);
  $('member-image').src=member.image;
  panel.setAttribute('aria-labelledby', 'tab-'+member.id);
  displayedMember = next;
  animateMemberInstrument(next);
  panel.classList.remove('is-changing');
  panel.setAttribute('aria-busy', 'false');
}
for (const tab of document.querySelectorAll('.member-tab')) {
  tab.addEventListener('click', () => selectMember(members.findIndex(m => m.id === tab.dataset.member)));
  tab.addEventListener('keydown', event => {
    let next;
    if (event.key === 'ArrowRight') next = selectedMember+1;
    else if (event.key === 'ArrowLeft') next = selectedMember-1;
    else if (event.key === 'Home') next = 0;
    else if (event.key === 'End') next = members.length-1;
    else return;
    event.preventDefault();
    selectMember(next, true);
  });
}
$('member-story').addEventListener('click',()=>{const member=members[displayedMember];if(member.story)navigateTo(member.story,true,member.id)});
$('member-prev').addEventListener('click', () => selectMember(selectedMember-1));
$('member-next').addEventListener('click', () => selectMember(selectedMember+1));
if ('IntersectionObserver' in window) {
  const preloadObserver = new IntersectionObserver(entries => {
    if (!entries.some(entry => entry.isIntersecting)) return;
    members.forEach(member => preparePortrait(member.image).catch(() => {}));
    preloadObserver.disconnect();
  }, {rootMargin:'500px 0px'});
  preloadObserver.observe($('members'));
}

function setMenu(open) {
  $('main-nav').classList.toggle('open',open);
  $('menu-toggle').setAttribute('aria-expanded',String(open));
  $('menu-toggle').setAttribute('aria-label',t(open?'メニューを閉じる':'メニューを開く'));
  document.body.classList.toggle('menu-open',open);
}
$('menu-toggle').addEventListener('click',()=>setMenu($('menu-toggle').getAttribute('aria-expanded')!=='true'));
document.addEventListener('keydown',event=>{
  if(event.key==='Escape' && $('menu-toggle').getAttribute('aria-expanded')==='true'){
    setMenu(false);$('menu-toggle').focus();
  }
});
window.matchMedia('(min-width:1101px)').addEventListener('change',event=>{if(event.matches)setMenu(false)});

// Chapter times drive reading only. A streaming service opens solely on link activation.
const musicCues={
  "home": {
    "track": "kishi",
    "start": 0,
    "end": 56.84,
    "label": "序章 / 起死開戦"
  },
  "encounter": {
    "track": "everscape",
    "start": 0,
    "end": 52.2,
    "label": "出会い / 記憶のはじまり",
    "art": "encounter"
  },
  "absence": {
    "track": "everscape",
    "start": 52.2,
    "end": 130.4,
    "label": "不在 / 空いた場所",
    "art": "absence"
  },
  "wish": {
    "track": "everscape",
    "start": 130.4,
    "end": 202.85,
    "label": "願い / 幸せのかたち",
    "art": "wish"
  },
  "afterimage": {
    "track": "everscape",
    "start": 202.85,
    "end": 244.46,
    "label": "残響 / 消えない声",
    "art": "afterimage"
  },
  "kanata": {
    "track": "everscape",
    "start": 244.46,
    "end": 274.045,
    "label": "残された音 / 鍵盤と病床"
  },
  "members": {
    "track": "kishi",
    "start": 56.84,
    "end": 143.03,
    "label": "五人の音 / 起死開戦"
  },
  "events": {
    "track": "odddice",
    "start": 0,
    "end": 248.828,
    "label": "活動記録 / お願い、サイドスロー"
  },
  "interlude": {
    "track": "odddice",
    "start": 214.74,
    "end": 248.828,
    "label": "水面に残る、選択の余韻"
  },
  "music": {
    "track": "odddice",
    "start": 0,
    "end": 248.828,
    "label": "音の記録 / Odd Dice"
  },
  "live": {
    "track": "kishi",
    "start": 143.03,
    "end": 195.325,
    "label": "次のステージへ / 起死開戦"
  },
  "event-sidearm-01": {
    "track": "odddice",
    "start": 0,
    "end": 31.39,
    "label": "EPISODE 01 / 翳り"
  },
  "event-sidearm-02": {
    "track": "odddice",
    "start": 31.39,
    "end": 68.17,
    "label": "EPISODE 02 / ４と１"
  },
  "event-sidearm-03": {
    "track": "odddice",
    "start": 68.17,
    "end": 103.84,
    "label": "EPISODE 03 / がんばるということ"
  },
  "event-sidearm-04": {
    "track": "odddice",
    "start": 103.84,
    "end": 134.12,
    "label": "EPISODE 04 / 背を向ける"
  },
  "event-sidearm-05": {
    "track": "odddice",
    "start": 134.12,
    "end": 171.08,
    "label": "EPISODE 05 / 見えない"
  },
  "event-sidearm-06": {
    "track": "odddice",
    "start": 171.08,
    "end": 214.74,
    "label": "EPISODE 06 / 波、逆巻いて"
  },
  "event-sidearm-07": {
    "track": "odddice",
    "start": 214.74,
    "end": 248.828,
    "label": "EPISODE 07 / 羽化を待つ"
  },
  "reflection-01": {
    "track": "reflection",
    "start": 0.0,
    "end": 37.432834,
    "label": "EPISODE 01 / あの光を、もう一度"
  },
  "reflection-02": {
    "track": "reflection",
    "start": 37.432834,
    "end": 64.250491,
    "label": "EPISODE 02 / ただひとつの望み"
  },
  "reflection-03": {
    "track": "reflection",
    "start": 64.250491,
    "end": 108.276404,
    "label": "EPISODE 03 / 偽物の証明"
  },
  "reflection-04": {
    "track": "reflection",
    "start": 108.276404,
    "end": 131.685435,
    "label": "EPISODE 04 / 救いのない世界"
  },
  "reflection-05": {
    "track": "reflection",
    "start": 131.685435,
    "end": 157.385232,
    "label": "EPISODE 05 / 輝きは見えない"
  },
  "reflection-06": {
    "track": "reflection",
    "start": 157.385232,
    "end": 204.09321,
    "label": "EPISODE 06 / この道を選んだのは"
  },
  "reflection-07": {
    "track": "reflection",
    "start": 204.09321,
    "end": 240.185011,
    "label": "EPISODE 07 / 黒く眩しい光"
  },
  "light": {
    "track": "reflection",
    "start": 0.0,
    "end": 240.185011,
    "label": "活動記録 / 光、ゆびのすきまから。"
  },
  "light-outro": {
    "track": "reflection",
    "start": 204.09321,
    "end": 240.185011,
    "label": "喜びをかわして"
  }
};
const trackKeys=Object.keys(tracks);
const musicText=(ja,zh,tw)=>i18n.locale==='zh-Hans'?zh:i18n.locale==='zh-Hant'?tw:ja;
const scoreChapters={light:[
  "reflection-01",
  "reflection-02",
  "reflection-03",
  "reflection-04",
  "reflection-05",
  "reflection-06",
  "reflection-07"
],home:['home'],members:['members'],music:['music'],live:['live'],story:['encounter','absence','wish','afterimage','kanata'],event:['event-sidearm-01','event-sidearm-02','event-sidearm-03','event-sidearm-04','event-sidearm-05','event-sidearm-06','event-sidearm-07']};
let selectedTrack='kishi',followScroll=true,autoRead=false;
let currentSoundScene=null,queuedSoundScene=null,scoreGroup=null;
const readingChapters={
  home:{root:'home',track:'kishi',start:0,end:56.84,scenes:['home'],next:'story'},
  story:{root:'story',track:'everscape',start:0,end:274.045,scenes:['encounter','absence','wish','afterimage','kanata'],next:'members'},
  members:{root:'members',track:'kishi',start:56.84,end:143.03,scenes:['members'],next:'events'},
  events:{root:'events',track:'odddice',start:0,end:248.828,scenes:['event-sidearm-01','event-sidearm-02','event-sidearm-03','event-sidearm-04','event-sidearm-05','event-sidearm-06','event-sidearm-07'],next:'light'},
  light:{root:'light',track:'reflection',start:0,end:tracks.reflection.duration,scenes:scoreChapters.light,next:'music'},
  music:{root:'music',track:'odddice',start:0,end:248.828,scenes:['music'],next:'live'},
  live:{root:'live',track:'kishi',start:143.03,end:195.325,scenes:['live'],next:null}
};
let readingStart=0,readingPosition=0,pausedChapter=null;
let readChapter=null,readingFrame=0,readingRevision=0,readingScrollY=null;
let readingAdvancing=false,lastReadingMember=-1,lastReadingLive=null;
function readingChapterFor(scene){const group=groupForScene(scene);return group==='event'?'events':group}
function stopGuidedRead(){
  pausedChapter=null;readingStart=0;readingRevision++;autoRead=false;readChapter=null;readingAdvancing=false;readingScrollY=null;
  if(readingFrame&&typeof cancelAnimationFrame==='function')cancelAnimationFrame(readingFrame);
  readingFrame=0;
  document.body.classList.remove('is-auto-reading');renderAutoRead();
}
function documentTop(el){return el.getBoundingClientRect().top+window.scrollY}
function guidedScrollTarget(config,position){
  const root=$(config.root),rect=root.getBoundingClientRect();
  const end=Math.max(documentTop(root)-105,documentTop(root)+(rect.height||rect.bottom-rect.top)-window.innerHeight*.72);
  const stops=[{time:config.start,y:Math.max(0,documentTop(root)-105)}];
  if(config.scenes.length>1){
    for(let i=0;i<config.scenes.length;i++){
      const id=config.scenes[i],cue=musicCues[id];
      stops.push({time:i===0?Math.min(cue.end,config.start+8):cue.start,y:Math.max(0,documentTop($(id))-120)});
    }
    const last=$(config.scenes[config.scenes.length-1]),lastRect=last.getBoundingClientRect();
    const lastEnd=documentTop(last)+(lastRect.height||lastRect.bottom-lastRect.top)-window.innerHeight*.62;
    stops.push({time:config.end,y:Math.max(stops[stops.length-1].y,['events','light'].includes(config.root)?end:lastEnd)});
  }else stops.push({time:config.end,y:end});
  let before=stops[0],after=stops[stops.length-1];
  for(const stop of stops){if(stop.time<=position)before=stop;else{after=stop;break}}
  const progress=after.time>before.time?clamp((position-before.time)/(after.time-before.time)):0;
  return Math.max(0,before.y+(after.y-before.y)*progress);
}
function updateGuidedContent(config,position){
  if(readChapter==='story'){
    const cue=cueAt(position);if(cue?.art&&cue.art!==activeStoryArt)setStoryArt(cue.art);
  }else if(readChapter==='members'){
    const index=Math.min(4,Math.floor(clamp((position-config.start)/(config.end-config.start))*5));
    if(index!==lastReadingMember){lastReadingMember=index;selectMember(index,false,true)}
  }else if(readChapter==='live'){
    const events=[...liveEvents].sort((a,b)=>a.date.localeCompare(b.date));
    const index=Math.min(events.length-1,Math.floor(clamp((position-config.start)/(config.end-config.start))*events.length));
    const event=events[index];
    if(event&&event.id!==lastReadingLive){
      lastReadingLive=event.id;liveFilter=isUpcomingLive(event)?'upcoming':'past';
      const target=filteredLiveEvents().findIndex(item=>item.id===event.id);
      selectLive(target,1,true);
    }
  }
}
function startReadingFrame(){
  if(readingFrame||!autoRead||!readChapter)return;
  const revision=readingRevision;
  const frame=()=>{
    readingFrame=0;
    if(revision!==readingRevision||!autoRead||!readChapter)return;
    const config=readingChapters[readChapter];
    const position=(performance.now()-readingStart)/1000;
    const last=cueAt(readingPosition)?.scene;
    readingPosition=position;
    if(position>=config.end-.06){advanceGuidedRead();return}
    updateGuidedContent(config,position);
    const desired=guidedScrollTarget(config,position);
    if(last!==cueAt(position)?.scene)renderCueContext();
    if(readingScrollY===null)readingScrollY=window.scrollY;
    readingScrollY+=(desired-readingScrollY)*.12;
    if(Math.abs(window.scrollY-readingScrollY)>.15)window.scrollTo({top:readingScrollY,behavior:'instant'});
    readingFrame=requestAnimationFrame(frame);
  };
  readingFrame=requestAnimationFrame(frame);
}
function startGuidedRead(chapter,{fromStart=true}={}){
  const config=readingChapters[chapter];if(!config)return;
  const resume=!fromStart&&chapter===pausedChapter&&readingPosition<config.end-.06;
  const cue=!fromStart&&readingChapterFor(currentSoundScene)===chapter&&musicCues[currentSoundScene?.dataset.cue];
  stopGuidedRead();
  readChapter=chapter;autoRead=true;followScroll=true;readingAdvancing=false;
  lastReadingMember=-1;lastReadingLive=null;
  document.body.classList.add('is-auto-reading');
  if(chapter==='events')$('event-full-story').open=true;
  if(chapter==='light')$('light-story').open=true;
  if(!resume)readingPosition=cue?cue.start:config.start;
  readingStart=performance.now()-readingPosition*1000;
  currentSoundScene=queuedSoundScene=$(config.scenes[0]);
  chooseTrack(config.track);
  const start=cueAt(readingPosition);
  if(start)currentSoundScene=queuedSoundScene=$(start.scene);
  renderAutoRead();startReadingFrame();
}
function advanceGuidedRead(){
  if(!autoRead||!readChapter||readingAdvancing)return;
  readingAdvancing=true;
  const next=readingChapters[readChapter].next;
  if(next)startGuidedRead(next);
  else stopGuidedRead();
}
function pauseGuidedRead(){
  const chapter=readChapter;
  stopGuidedRead();
  pausedChapter=chapter;
}
for(const button of document.querySelectorAll('[data-auto-chapter]'))button.addEventListener('click',()=>{
  const chapter=button.dataset.autoChapter;
  if(autoRead&&readChapter===chapter)pauseGuidedRead();else startGuidedRead(chapter,{fromStart:pausedChapter!==chapter});
});

let dockExpanded=false,returnFocus=null;
function setIcon(button,icon){button.querySelector('use').setAttribute('href','#'+icon)}
function groupForScene(scene){
  if(!scene)return null;
  if(['home','members','music','live'].includes(scene.id))return scene.id;
  if(scoreChapters.story.includes(scene.id))return'story';
  if(scene.id==='light'||scene.id==='light-outro'||scoreChapters.light.includes(scene.id))return 'light';
  if(scene.id==='events'||scene.id==='interlude'||scoreChapters.event.includes(scene.id))return'event';
  return null;
}
function cueAt(position){
  const ids=followScroll&&scoreGroup?scoreChapters[scoreGroup]:null;
  if(!ids)return null;
  const id=ids.find(id=>position>=musicCues[id].start&&position<musicCues[id].end)||(position<musicCues[ids[0]].start?ids[0]:ids[ids.length-1]);
  return {...musicCues[id],scene:id};
}
function renderChapterMarkers(){
  const container=$('player-chapters');container.replaceChildren();
  const ids=followScroll&&scoreGroup?scoreChapters[scoreGroup]:[];
  container.hidden=ids.length<2;
  if(container.hidden)return;
  ids.forEach((id,index)=>{
    const cue=musicCues[id],button=document.createElement('button');
    button.type='button';button.dataset.seekCue=id;
    button.style.setProperty('flex-grow','1');
    button.textContent=String(index+1).padStart(2,'0');
    button.setAttribute('aria-label',t('場面を選ぶ')+' · '+t(cue.label));
    button.title=t(cue.label);
    button.addEventListener('click',()=>{
      stopGuidedRead();
      currentSoundScene=queuedSoundScene=$(id);
      alignSceneToCue({...cue,scene:id});renderCueContext();
    });
    container.appendChild(button);
  });
}
function renderCueContext(){
  const cue=autoRead?cueAt(readingPosition):followScroll?musicCues[currentSoundScene?.dataset.cue]:null;
  const active=cue?.scene||currentSoundScene?.id;
  $('player-cue').textContent=cue?t(cue.label):'millsage　/　'+t(tracks[selectedTrack].tag);
  $('player-seek-hint').textContent=$('player-chapters').hidden?'':t('場面を選ぶ');
  for(const button of $('player-chapters').querySelectorAll('button')){
    const selected=active===button.dataset.seekCue;
    button.classList.toggle('is-current',selected);button.setAttribute('aria-pressed',String(selected));
  }
}
// This edition sends visitors to the chosen service only on a real link click.
// The platform travels via the map. Song links never include visitor settings.
function musicLinks(){
 const platforms=['netease','spotify','qq'],storageKey='on-platform';
 const here=new URL(location.href);
 let stored,hydrated=false;
 try{stored=localStorage.getItem(storageKey)}catch{}
 let preferred=platforms.includes(stored)?stored:'netease';
 const incoming=here.searchParams.get('platform');
 if(platforms.includes(incoming)){
   preferred=incoming;
   try{localStorage.setItem(storageKey,incoming)}catch{}
   here.searchParams.delete('platform');
   try{history.replaceState(history.state,'',here.href)}catch{}
 }
 const labels={
  share:['分享单曲','曲を共有','分享單曲'],
  copied:['链接已复制','コピーしました','連結已複製'],
  copy:['复制下方链接','下のリンクをコピー','複製下方連結'],
  online:['在新标签页打开','新しいタブで開く','在新分頁開啟'],
  main:['常用平台','優先サービス','常用平台'],
  more:['其他版本','別のリリース','其他版本'],
  id:['歌曲链接','曲のリンク','歌曲連結']
 };
 const words=k=>labels[k][/Hant|TW|HK/i.test(document.documentElement.lang)?2:/^zh/i.test(document.documentElement.lang)?0:1];
 let rerender=()=>{};
 function prefer(key,save=true){
   if(!platforms.includes(key))return;
   if(save)try{localStorage.setItem(storageKey,key)}catch{}
   if(key===preferred)return;
   preferred=key;
   // Don't reorder or rewrite anchors while the browser opens a link.
   setTimeout(rerender,0);
   window.dispatchEvent(new CustomEvent('notes:platform',{detail:key}));
 }
 window.addEventListener('storage',event=>{if(event.key===storageKey)prefer(event.newValue||'netease',false)});
 function listen(el){
   const choose=e=>{if(!e.defaultPrevented&&e.button<2)prefer(el.dataset.platform)};
   el.addEventListener('click',choose);
   el.addEventListener('auxclick',choose);
 }
 function shareButton(){
   const button=document.createElement('button'),copy=document.createElement('input');
   button.className='na-copy';button.type='button';
   button.innerHTML='<svg width="15" height="15" aria-hidden="true" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" fill="none"><path d="M9 14a5 5 0 0 0 7 0l4-4a5 5 0 0 0-7-7l-2 2m4 5a5 5 0 0 0-7 0l-4 4a5 5 0 0 0 7 7l2-2"/></svg><span aria-live="polite"></span>';
   copy.readOnly=true;copy.hidden=true;copy.className='na-link';copy.type='text';
   const caption=button.querySelector('span');
   let link='',task=0,timer;
   const reset=()=>{task++;clearTimeout(timer);caption.textContent=words('share');copy.hidden=true;copy.value=''};
   button.onclick=async()=>{
     const request=++task;clearTimeout(timer);
     try{
       await navigator.clipboard.writeText(link);
       if(task!==request)return;
       copy.hidden=true;caption.textContent=words('copied');
       timer=setTimeout(reset,2300);
     }catch{
       if(task!==request)return;
       caption.textContent=words('copy');
       copy.value=link;copy.hidden=false;copy.focus();copy.select();
     }
   };
   copy.onfocus=()=>copy.select();
   copy.onkeydown=e=>{if(e.key==='Escape'){e.stopPropagation();reset();button.focus()}};
   return {button,copy,set(id,title){
     reset();
     const url=new URL(location.pathname,location.origin);
     url.searchParams.set('song',String(id));url.hash='music';link=url.href;
     button.title=words('share')+' · '+title;copy.setAttribute('aria-label',words('id'));
     // A pasted link must continue to describe the selected edition after a switch.
     const live=new URL(location.href);
     if(hydrated&&live.hash==='#music'&&live.searchParams.has('song')&&live.searchParams.get('song')!==String(id)){
       live.searchParams.set('song',String(id));try{history.replaceState(history.state,'',live.href)}catch{}
     }
   }};
 }
 function restore(ids,select){
   function pick(){
     const url=new URL(location.href),key=url.searchParams.get('song');
      hydrated=true;
     if(!key||url.hash!=='#music')return;
     const index=ids.indexOf(key);
     if(index>=0)select(index);
   }
   // Read after the scene controller has installed its first screen.
   if(document.readyState==='loading'||document.readyState==='interactive')document.addEventListener('DOMContentLoaded',pick,{once:true});
   else pick();
   window.addEventListener('popstate',pick,true);
 }
 return {words,shareButton,listen,restore,watch(fn){rerender=fn},get current(){return preferred}};
}

const releaseLinks=musicLinks();
const sendTrack=releaseLinks.shareButton();
const shareLine=document.createElement('div');
shareLine.className='music-send';
shareLine.append(sendTrack.button,sendTrack.copy);
$('listen-services').after(shareLine);
releaseLinks.watch(()=>renderServices(tracks[selectedTrack]));
const shareStyle=document.createElement('style');
shareStyle.textContent=`
 #player-dock #listen-services a:first-child{border-color:var(--accent);background:color-mix(in srgb,var(--accent) 15%,transparent);box-shadow:inset 0 -2px var(--accent)}
 #player-dock .music-send{display:flex;align-items:center;justify-content:flex-end;gap:8px;margin:4px 0;flex-wrap:wrap}
 #player-dock .music-send button{display:flex;align-items:center;justify-content:center;gap:7px;min-height:36px;color:inherit;font:600 13px/1.35 var(--sans);letter-spacing:0;padding-inline:5px;border-bottom:1px solid var(--line)}
 #player-dock .music-send button:hover{border-color:var(--accent)}
 #player-dock .music-send button svg{width:15px;height:15px}
 #player-dock .music-send input{flex:1 0 100%;min-width:0;width:100%;font:14px var(--sans);color:inherit;padding:6px;background:transparent;border:1px solid var(--line)}
 #player-dock .music-send input[hidden]{display:none!important}
 @media(pointer:coarse){#player-dock .music-send button{min-height:44px}}
`;
document.head.append(shareStyle);
function renderServices(track){
  const words=encodeURIComponent('millsage '+track.title);
  const labels=[
    ['netease',musicText('網易雲音楽','网易云音乐','網易雲音樂'),'https://music.163.com/#/search/m/?s='+words+'&type=1'],
    ['spotify','Spotify','https://open.spotify.com/search/'+words],
    ['qq',musicText('QQ音楽','QQ音乐','QQ音樂'),'https://y.qq.com/n/ryqq/search?w='+words]
  ];
  const services=$('listen-services');
  sendTrack.set(millSongId(selectedTrack),track.title);
  labels.sort((a,b)=>Number(b[0]===releaseLinks.current)-Number(a[0]===releaseLinks.current));
  services.replaceChildren(...labels.map(([key,label,search])=>{
    const direct=track.links?.[key];
    const link=document.createElement('a'),action=document.createElement('small');
    const verb=direct?musicText('曲を開く','打开歌曲','開啟歌曲'):musicText('検索','搜索','搜尋');
    link.target='_blank';link.rel='noopener noreferrer';link.href=direct||search;
    link.dataset.platform=key;releaseLinks.listen(link);
    link.textContent=label;action.textContent=verb+' ↗';link.append(action);
    link.setAttribute('aria-label',label+' · '+verb+' · millsage '+track.title);
    return link;
  }));
}
const millSongId=key=>Number(new URL(tracks[key].links.netease).searchParams.get('id'));
function shareSceneSelection(){
 const t=tracks[selectedTrack],id=millSongId(selectedTrack);
 if(window.notesCurrentSong?.id===id)return;
 const detail={slug:'millsage',id,key:selectedTrack,title:t.title,release:t.tag,date:t.date,index:trackKeys.indexOf(selectedTrack),video:t.video||null};
 window.notesCurrentSong=detail;
 window.dispatchEvent(new CustomEvent('notes:song',{detail}));
}
shareSceneSelection();
function updateTrackDetails(){
  shareSceneSelection();
  const track=tracks[selectedTrack];
  $('dock-title').textContent=track.title;
  renderServices(track);
  $('mini-sleeve').src=track.image;
  $('record-image').src=track.image;
  $('record-image').alt=t('{title} 公式ビジュアル',{title:track.title});
  $('record-title').textContent=track.title;
  $('record-type').textContent=t(track.tag);
  $('record-date').textContent=track.date;
  $('record-note').textContent=t(track.note);
  $('record-play').dataset.track=selectedTrack;
}
function renderPlayer(){
  const title=musicText('配信で聴く','在平台听歌','在平台聽歌');
  $('sound-label').textContent=title;
  $('player-dock').setAttribute('aria-label',title);
  $('dock-status').textContent=followScroll?t('章の選曲'):'millsage  /  MUSIC';
  $('dock-close').setAttribute('aria-label',musicText('閉じる','关闭','關閉'));
  $('track-index').textContent=String(trackKeys.indexOf(selectedTrack)+1).padStart(2,'0')+' / '+trackKeys.length;
  $('player-status').textContent=musicText('新しいタブで開きます。配信状況は地域により異なります。','将在新标签页打开。可播放范围因地区而异。','將在新分頁開啟。可播放範圍因地區而異。');
  document.querySelector('.audio-collection-note').textContent=musicText('全12曲 · 曲を選ぶと配信サービスのリンクが表示されます。','共 12 首 · 选曲后，在音乐平台打开或搜索。','共 12 首 · 選曲後，在音樂平台開啟或搜尋。');
  for(const button of document.querySelectorAll('[data-track]')){
    const selected=button.dataset.track===selectedTrack;
    button.classList.toggle('active',selected);
    button.setAttribute('aria-pressed',String(selected));
    button.setAttribute('aria-controls','player-dock');
    button.setAttribute('aria-label',title+' · '+tracks[button.dataset.track].title);
  }
  renderCueContext();
}
function renderFollow(){
  for(const id of ['music-follow','player-follow']){
    $(id).setAttribute('aria-pressed',String(followScroll));
    $(id).querySelector('span').textContent=followScroll?'ON':'OFF';
  }
  renderAutoRead();
}
function renderAutoRead(){
  const button=$('player-auto-read');
  button.disabled=!currentSoundScene;
  button.setAttribute('aria-pressed',String(autoRead));
  button.querySelector('span').textContent=autoRead?'ON':'OFF';
  for(const action of document.querySelectorAll('[data-auto-chapter]')){
    const on=autoRead&&readChapter===action.dataset.autoChapter;
    action.setAttribute('aria-pressed',String(on));
    action.querySelector('span').textContent=on?musicText('自動読みを停止','暂停自动阅读','暫停自動閱讀'):['events','light'].includes(action.dataset.autoChapter)?musicText('自動で読む · ネタバレあり','自动阅读 · 含剧透','自動閱讀 · 含劇透'):t('自動で読む');setIcon(action,on?'pause':'play');
  }
}
function renderDockExpanded(){
  const dock=$('player-dock'),details=$('player-details');
  dock.classList.toggle('is-expanded',dockExpanded);
  document.body.classList.toggle('player-expanded',dockExpanded);
  $('dock-expand').setAttribute('aria-expanded',String(dockExpanded));
  $('dock-expand').setAttribute('aria-label',dockExpanded?musicText('折りたたむ','收起','收起'):musicText('リンクをひらく','展开听歌链接','展開聽歌連結'));
  details.setAttribute('aria-hidden',String(!dockExpanded));details.inert=!dockExpanded;
  if(dockExpanded)details.removeAttribute('inert');else details.setAttribute('inert','');
}
function chooseTrack(key){
  if(!tracks[key])return;
  selectedTrack=key;
  scoreGroup=followScroll?groupForScene(currentSoundScene):null;
  updateTrackDetails();renderChapterMarkers();renderPlayer();renderFollow();
}
function showDock(trigger){
  returnFocus=trigger;
  dockExpanded=true;
  $('player-dock').hidden=false;
  $('sound-toggle').setAttribute('aria-pressed','true');
  document.body.classList.add('has-player');renderDockExpanded();
  $('listen-services').querySelector('a').focus({preventScroll:true});
}
function hideDock(){
  dockExpanded=false;renderDockExpanded();
  $('player-dock').hidden=true;
  $('sound-toggle').setAttribute('aria-pressed','false');
  document.body.classList.remove('has-player');
  if(returnFocus?.isConnected&&!returnFocus.closest('[inert]'))returnFocus.focus({preventScroll:true});
  else document.querySelector('.jr-audio')?.focus({preventScroll:true});
}
function alignSceneToCue(cue){
  if(!cue)return;
  const target=$(cue.scene);if(!target)return;
  const disclosure=target.closest('details');if(disclosure)disclosure.open=true;
  for(const el of target.querySelectorAll('.pending'))el.classList.remove('pending');
  target.scrollIntoView({behavior:motionPreference.matches?'instant':'smooth',block:'start'});
  if(cue.art)setStoryArt(cue.art);
}
for(const button of document.querySelectorAll('[data-track]'))button.addEventListener('click',()=>{
  const key=button.dataset.track;
  if(key!==selectedTrack||!button.closest('.chapter-pairing')){
    stopGuidedRead();followScroll=false;chooseTrack(key);
  }
  showDock(button);
});
$('sound-toggle').addEventListener('click',()=>{
  if(!$('player-dock').hidden&&dockExpanded){hideDock();return}
  if(followScroll&&currentSoundScene)chooseTrack(currentSoundScene.dataset.sound);
  showDock(document.querySelector('.jr-audio')||$('sound-toggle'));
});
$('dock-close').addEventListener('click',hideDock);
$('dock-expand').addEventListener('click',()=>{dockExpanded=!dockExpanded;renderDockExpanded()});
for(const [id,direction]of[['player-prev',-1],['player-next',1]])$(id).addEventListener('click',()=>{
  stopGuidedRead();followScroll=false;
  const index=trackKeys.indexOf(selectedTrack);
  chooseTrack(trackKeys[(index+direction+trackKeys.length)%trackKeys.length]);
});
for(const id of ['music-follow','player-follow'])$(id).addEventListener('click',()=>{
  stopGuidedRead();followScroll=!followScroll;
  chooseTrack((followScroll&&currentSoundScene?.dataset.sound)||selectedTrack);
});
$('player-auto-read').addEventListener('click',()=>{
  if(autoRead)pauseGuidedRead();else startGuidedRead(readingChapterFor(currentSoundScene)||'home',{fromStart:false});
});
document.addEventListener('keydown',event=>{
  if(event.key!=='Escape'||$('player-dock').hidden||document.querySelector('dialog[open]'))return;
  event.preventDefault();event.stopImmediatePropagation();hideDock();
});
function stopAutoRead(event){
  if(!autoRead||event.target.closest('aside,button,input,summary,select,a'))return;
  stopGuidedRead();queuedSoundScene=null;scheduleScrollFrame();
}
window.addEventListener('wheel',stopAutoRead,{passive:true});
window.addEventListener('touchstart',stopAutoRead,{passive:true});
document.addEventListener('keydown',event=>{if(event.key==='Escape'&&autoRead)stopGuidedRead();if(['ArrowDown','ArrowUp','PageDown','PageUp','Home','End',' '].includes(event.key)&&!event.target.closest('input'))stopAutoRead(event)});
for(const button of document.querySelectorAll('[data-filter]'))button.addEventListener('click',()=>{
  const filter=button.dataset.filter;
  for(const tab of document.querySelectorAll('[data-filter]')){const selected=tab===button;tab.classList.toggle('active',selected);tab.setAttribute('aria-pressed',String(selected))}
  for(const row of document.querySelectorAll('.track'))row.hidden=filter!=='all'&&row.dataset.kind!==filter;
  scheduleScrollFrame();
});
renderDockExpanded();chooseTrack(selectedTrack);

// All surfaces share one evolving paper color; no detached dark section blocks.
const paletteAnchors=[...document.querySelectorAll('.palette-anchor')];
const soundScenes=[...document.querySelectorAll('.sound-scene')];
const storySteps=[...document.querySelectorAll('.story-step')];
const storyCaptions={encounter:'出会い / 記憶のはじまり',absence:'不在 / 空いた場所',wish:'願い / 幸せのかたち',afterimage:'残響 / 消えない声'};
let activeStoryArt='encounter';
function setStoryArt(art){
  activeStoryArt=art;
  for(const image of document.querySelectorAll('.story-still'))image.classList.toggle('current',image.dataset.still===art);
  $('still-caption').textContent=t(storyCaptions[art]);
  $('still-counter').textContent=String(storySteps.findIndex(el=>el.dataset.art===art)+1).padStart(2,'0')+' — 04';
}

let scrollFrame=0;
function mix(a,b,t){return a.map((v,i)=>Math.round(v+(b[i]-v)*t))}
let priorTint='';
function paintPalette(rgb) {
  const key=rgb.join(',');
  if(priorTint===key)return;
  priorTint=key;
  const linear=rgb.map(value=>{const c=value/255;return c<=.04045?c/12.92:Math.pow((c+.055)/1.055,2.4)});
  const luminance=.2126*linear[0]+.7152*linear[1]+.0722*linear[2];
  const dark=luminance<.179;
  // Near the midtone crossing, use high-contrast ink rather than pale gray.
  const ink=dark?[255,255,255]:luminance<.38?[0,0,0]:[47,38,60];
  const muted=luminance>.10&&luminance<.38?ink:mix(ink,rgb,.30);
  const root=document.documentElement.style;
  root.setProperty('--paper','rgb('+rgb.join(',')+')');
  root.setProperty('--ink','rgb('+ink.join(',')+')');
  root.setProperty('--muted','rgb('+muted.join(',')+')');
  root.setProperty('--line','rgba('+ink.join(',')+',.20)');
  root.setProperty('--glass','rgba('+rgb.join(',')+',.90)');
  root.setProperty('--accent',dark?'#c2a7d9':'#80618f');
  root.setProperty('--logo-filter',dark?'invert(1)':'none');
  document.querySelector('meta[name="theme-color"]').setAttribute('content','rgb('+rgb.join(',')+')');
}
function applyScene(scene) {
  if(autoRead||scene===queuedSoundScene)return;
  queuedSoundScene=scene;
  if(followScroll&&tracks[scene.dataset.sound]){
    if(selectedTrack!==scene.dataset.sound||scoreGroup!==groupForScene(scene))chooseTrack(scene.dataset.sound);
    else renderCueContext();
  }
}
function updateScrollScene() {
  scrollFrame=0;
  const height=window.innerHeight;
  const line=height*.47;
  const palette=paletteAnchors.map(el=>({el,top:el.getBoundingClientRect().top,color:el.dataset.palette.split(',').map(Number)}));
  const scenes=soundScenes.filter(el=>!el.hidden&&(!el.closest('details')||el.closest('details').open)).map(el=>({el,top:el.getBoundingClientRect().top}));
  const steps=storySteps.map(el=>({el,top:el.getBoundingClientRect().top}));
  let before=palette[0],after=palette[palette.length-1];
  for(const anchor of palette){if(anchor.top<=line)before=anchor;else{after=anchor;break}}
  const span=after.top-before.top;
  const fraction=span>0?clamp((line-before.top)/span):0;
  // Smooth interpolation makes both scroll directions feel continuous.
  const eased=fraction*fraction*(3-2*fraction);
  paintPalette(mix(before.color,after.color,eased));
  const chapter=before.el.dataset.chapter;
  if(chapter&&$('chapter-label').textContent!==t(chapter))$('chapter-label').textContent=t(chapter);
  const pageLength=Math.max(1,document.documentElement.scrollHeight-height);
  const progress=clamp(window.scrollY/pageLength);
  $('reading-progress').style.transform='scaleX('+progress+')';
  const percent=String(Math.round(progress*100)).padStart(2,'0');
  if($('reading-number').textContent!==percent)$('reading-number').textContent=percent;
  let scene=scenes[0]?.el;
  for(const item of scenes){if(item.top<=line)scene=item.el;else break}
  if(scene){currentSoundScene=scene;applyScene(scene)}
  let art=steps[0]?.el.dataset.art;
  for(const step of steps){if(step.top<=line)art=step.el.dataset.art;else break}
  if(art&&art!==activeStoryArt&&!autoRead)setStoryArt(art);
  if(!motionPreference.matches&&before.el.closest('#story,.breathing-space,#kanata,#music')){
    document.documentElement.style.setProperty('--story-drift',(Math.sin(progress*Math.PI*4)*9).toFixed(1)+'px');
    document.documentElement.style.setProperty('--flower-turn',(-18+progress*60).toFixed(1)+'deg');
    document.documentElement.style.setProperty('--flower-scale',(.85+Math.sin(progress*Math.PI)*.25).toFixed(3));
  }
  const section=before.el.closest('section')?.id||before.el.id;
  const currentId=({light:'events',interlude:'events','light-outro':'events',kanata:'story'})[section]||section;
  document.body.classList.toggle('past-cover',window.scrollY>45);
  for(const link of document.querySelectorAll('.main-nav>a[href^="#"]'))link.classList.toggle('current',link.getAttribute('href')==='#'+currentId);
}
function scheduleScrollFrame(){if(!scrollFrame)scrollFrame=requestAnimationFrame(updateScrollScene)}
window.addEventListener('scroll',scheduleScrollFrame,{passive:true});
window.addEventListener('resize',scheduleScrollFrame,{passive:true});
for(const detail of document.querySelectorAll('details'))detail.addEventListener('toggle',()=>{if(autoRead&&['event-full-story','light-story'].includes(detail.id)&&!detail.open)stopGuidedRead();scheduleScrollFrame()});
updateScrollScene();

// A clear petal closure covers anchor jumps; native touch and wheel scrolling
// remain untouched. New navigation cancels every older pending destination.
let navigationRevision=0;
let transitionCaptionSource='物語';
const sectionCaptions={news:'News',sidearm:'お願い、サイドスロー',light:'光、ゆびのすきまから。',editions:'白夜奏曲',home:'序章',story:'花飾りのためのデコール',kanata:'残された音',members:'五人の音',events:'Our Notes / 活動記録',music:'音の記録',live:'Live記録'};
function arriveAt(target,hash,push=true) {
  const disclosure=target.closest('details');if(disclosure)disclosure.open=true;
  for(const el of target.querySelectorAll('.pending'))el.classList.remove('pending');
  document.documentElement.classList.add('anchor-jump');
  target.scrollIntoView({behavior:'instant',block:'start'});
  document.documentElement.classList.remove('anchor-jump');
  target.setAttribute('tabindex','-1');target.focus({preventScroll:true});
  if(push && window.location.hash!==hash)history.pushState(null,'',hash);
  updateScrollScene();
}
async function navigateTo(hash,push=true,part=null) {
  if(autoRead)stopGuidedRead();
  const target=$(hash.slice(1));if(!target)return;
  const revision=++navigationRevision;setMenu(false);
  const curtain=$('page-transition');
  const motif=part||target.dataset.transitionPart||null;
  const instrument=({hotaru:'keys',kanata:'keys',natsume:'guitar',mahoro:'bass',houka:'drums'})[motif]||motif;
  curtain.setAttribute('data-motif',motif||'');
  curtain.classList.toggle('is-instrument-transition',!!instrument);
  curtain.setAttribute('data-instrument',instrument||'');
  if(instrument)$('transition-instrument').setAttribute('href','#part-'+(instrument==='nagi'?'guitar':instrument));
  if(motionPreference.matches){curtain.classList.remove('is-visible');arriveAt(target,hash,push);return}
  transitionCaptionSource=target.dataset.transitionCaption||sectionCaptions[target.id]||'祝福の、その奥へ。';
  $('transition-caption').textContent=t(transitionCaptionSource);
  curtain.classList.add('is-visible');
  await delay(instrument?245:145);if(revision!==navigationRevision)return;
  arriveAt(target,hash,push);
  await delay(instrument?105:28);if(revision!==navigationRevision)return;
  curtain.classList.remove('is-visible');
}
for(const link of document.querySelectorAll('a[href^="#"]')){
  if(link.classList.contains('skip-link'))continue;
  link.addEventListener('click',event=>{
    if(event.ctrlKey||event.metaKey||event.shiftKey||event.altKey||event.button>0)return;
    const hash=link.getAttribute('href');if(!$(hash.slice(1)))return;
    event.preventDefault();navigateTo(hash,true,link.dataset.transitionPart);
  });
}
window.addEventListener('popstate',()=>navigateTo(window.location.hash||'#home',false));
if('IntersectionObserver' in window && !motionPreference.matches){
  const observer=new IntersectionObserver(entries=>{
    for(const entry of entries){if(entry.isIntersecting){entry.target.classList.remove('pending');observer.unobserve(entry.target)}}
  },{threshold:.01,rootMargin:'0px 0px -20px 0px'});
  for(const el of document.querySelectorAll('.section-heading,.memory-art,.memory-copy,.live-toolbar,.section-intro,.event-index,.event-feature,.music-layout,.live-carousel,.event-episode,.event-anothers')){
    el.classList.add('reveal');
    if(!el.closest('details:not([open])')&&el.getBoundingClientRect().top>window.innerHeight){el.classList.add('pending');observer.observe(el)}
  }
}
const mvMemory=$('everscape-memory');
let mvVisible=false,mvVersion='empty',mvTimer;
function scheduleMvComparison(){
  clearTimeout(mvTimer);
  if(!mvVisible||document.hidden||motionPreference.matches)return;
  mvTimer=setTimeout(()=>{
    mvVersion=mvVersion==='empty'?'presence':'empty';
    mvMemory.setAttribute('data-version',mvVersion);
    scheduleMvComparison();
  },6800);
}
function setMvMemoryVisible(visible){
  const next=visible&&!document.hidden;
  if(mvVisible===next)return;
  mvVisible=next;scheduleMvComparison();
}
function updateMvMemoryVisibility(){
  const rect=mvMemory.getBoundingClientRect();
  setMvMemoryVisible(rect.top<window.innerHeight&&rect.bottom>0);
}
if('IntersectionObserver'in window){
  const observer=new IntersectionObserver(entries=>setMvMemoryVisible(entries.some(entry=>entry.isIntersecting)),{threshold:.12});
  observer.observe(mvMemory);
}else window.addEventListener('scroll',updateMvMemoryVisibility,{passive:true});
document.addEventListener('visibilitychange',updateMvMemoryVisibility);
motionPreference.addEventListener('change',scheduleMvComparison);
updateMvMemoryVisibility();

// Every card is an officially documented real concert. Filters and card
// navigation never request a soundtrack or reset the reading music.
const liveEvents=[
  {
    "id": "moment-memory-20260301",
    "date": "2026-03-01",
    "status": "past",
    "title": "MyGO!!!!!×Ave Mujica ツーマンライブ「“moment / memory”」",
    "venue": "Kアリーナ横浜",
    "city": "横浜",
    "role": "opening_act",
    "role_ja": "オープニングアクト",
    "role_zh_hans": "开场嘉宾",
    "role_zh_hant": "開場嘉賓",
    "performers": [
      "millsage Key.＆Vo. 汐見蛍役 薬師寺李有 (Vocal)"
    ],
    "format": "real_live_vocal_cast_with_support_band",
    "setlist": [
      "起死開戦"
    ],
    "note_ja": "millsage初のステージ。「起死開戦」を初披露。汐見蛍役・薬師寺李有が歌唱。",
    "official_url": "https://bang-dream.com/events/mygo-avemujica2026/",
    "report_url": "https://prtimes.jp/main/html/rd/p/000009331.000014827.html",
    "source_refs": [
      "turn90view1",
      "turn91view1",
      "turn93search2"
    ],
    "doors_jst": "15:30",
    "start_jst": "17:00",
    "image": "assets/moment-memory-20260301-official.jpg",
    "imageCaption": "公式公演資料 / オープニングアクト出演者",
    "imageAlt": "millsageと一家Dumb Rock!の公式出演者写真"
  },
  {
    "id": "spinup-tokyo-20260621",
    "date": "2026-06-21",
    "status": "past",
    "title": "夢限大みゅーたいぷ 47都道府県制覇の旅「スーパーポジション 〜スピンアップ編〜」東京公演",
    "venue": "SGC HALL ARIAKE",
    "city": "東京",
    "role": "opening_act",
    "role_ja": "オープニングアクト",
    "role_zh_hans": "开场嘉宾",
    "role_zh_hant": "開場嘉賓",
    "performers": [
      "millsage Key.＆Vo. 汐見蛍役 薬師寺李有 (Vocal)"
    ],
    "format": "real_live_vocal_cast_with_support_band",
    "setlist": [
      "起死開戦"
    ],
    "note_ja": "東京公演のオープニングアクトとして「起死開戦」を披露。汐見蛍役・薬師寺李有が歌唱。",
    "official_url": "https://bang-dream.com/yumemita_superposition_spinup_tokyo/",
    "report_url": "https://bushiroad.com/media/12b6cd8f8855df62",
    "source_refs": [
      "turn85view3",
      "turn93search3"
    ],
    "doors_jst": "15:00",
    "start_jst": "16:30",
    "image": "assets/spinup-tokyo-20260621-official.jpg",
    "imageCaption": "公式公演資料 / オープニングアクト出演者",
    "imageAlt": "millsageと一家Dumb Rock!の公式出演者写真"
  },
  {
    "id": "mygo9-day1-20260718",
    "date": "2026-07-18",
    "status": "past",
    "title": "MyGO!!!!! 9th LIVE「つなぎ目の向こうに」DAY1",
    "venue": "ぴあアリーナMM",
    "city": "横浜",
    "role": "opening_act",
    "role_ja": "オープニングアクト",
    "role_zh_hans": "开场嘉宾",
    "role_zh_hant": "開場嘉賓",
    "performers": [
      "millsage Key.＆Vo. 汐見蛍役 薬師寺李有"
    ],
    "format": "real_live_vocal_cast_with_support_band",
    "setlist": [
      "カーネーションの咲く日に",
      "起死開戦"
    ],
    "note_ja": "DAY1に出演。「カーネーションの咲く日に」を初披露。汐見蛍役・薬師寺李有が歌唱。DAY2は一家Dumb Rock!の出演。",
    "official_url": "https://bang-dream.com/events/mygo_9th/",
    "report_url": "https://prtimes.jp/main/html/rd/p/000009627.000014827.html",
    "source_refs": [
      "turn90view0",
      "turn93search1"
    ],
    "doors_jst": "16:30",
    "start_jst": "18:00",
    "image": "assets/mygo9-millsage-official.jpg",
    "imageCaption": "公式公演資料 / 薬師寺李有",
    "imageAlt": "汐見蛍役・薬師寺李有の公式公演写真"
  },
  {
    "id": "kyokuya-20261225",
    "date": "2026-12-25",
    "status": "past",
    "title": "millsage LIVE 001「極夜」",
    "venue": "Spotify O-WEST",
    "city": "東京",
    "role": "headline",
    "role_ja": "単独公演",
    "role_zh_hans": "单独公演",
    "role_zh_hant": "單獨公演",
    "performers": [
      "millsage Key.＆Vo. 汐見蛍役 薬師寺李有"
    ],
    "format": "real_live_vocal_cast_with_support_band",
    "setlist": [
      "鳴らす",
      "起死開戦",
      "反照は背理",
      "Pretender",
      "unravel",
      "青のすみか",
      "Stellar Stellar",
      "INVIOLATE",
      "Odd Dice",
      "カーネーションの咲く日に",
      "白夜奏曲",
      "everscape"
    ],
    "note_ja": "1Fスタンディング6,600円（税込）。会場物販は終了。来場者限定ステッカーのコードは日本国内版で2027年12月25日23:59まで有効。",
    "official_url": "https://bang-dream.com/events/millsage_1st/",
    "source_refs": [
      "turn83search0",
      "turn88search6"
    ],
    "doors_jst": "18:00",
    "start_jst": "19:00",
    "times_tentative": false,
    "image": "assets/live.jpg",
    "imageCaption": "millsage LIVE 001 / OFFICIAL VISUAL",
    "imageAlt": "millsage LIVE 001『極夜』公式告知ビジュアル",
    "support": "Gt. Li-sa-X & Kaho　·　Ba. MINA　·　Dr. Kano　·　Key. モリシタヒビキ",
    "playlist_url": "https://bmu.lnk.to/millsage_1stlivewe",
    "playlist_source": "https://bang-dream.com/news/2492/",
    "report_url": "https://bushiroad.com/media/43f2cb0695bb3e78#page=2"
  },
  {
    "id": "millsage-ikka-special-20270111",
    "date": "2027-01-11",
    "status": "upcoming",
    "title": "millsage×一家Dumb Rock! SPECIAL LIVE",
    "venue": "Kanadevia Hall",
    "city": "東京",
    "role": "co_headline",
    "role_ja": "合同公演",
    "role_zh_hans": "联合公演",
    "role_zh_hant": "聯合公演",
    "performers": [
      "millsage Key.＆Vo. 汐見蛍役 薬師寺李有",
      "一家Dumb Rock! Gt.＆Vo. 須賀蕾叶役 橘めい",
      "一家Dumb Rock! Gt.＆Vo. 馬橋心玖役 涼泉桜花"
    ],
    "format": "real_live_announced",
    "setlist": null,
    "note_ja": "一般発売（スマチケ・1人2枚まで）は受付終了。先行通販は在庫限り。光る応援グッズはチケット特典の特製バングルライトのみ持ち込み・使用可。",
    "official_url": "https://bang-dream.com/events/millsage_ikka-dumb-rock/",
    "source_refs": [
      "turn93search0",
      "turn92search0"
    ],
    "doors_jst": "17:00",
    "start_jst": "18:00",
    "times_tentative": true,
    "announcement_date": "2026-10-09",
    "image": "winter-11.webp",
    "imageCaption": "millsage×一家Dumb Rock! SPECIAL LIVE / OFFICIAL",
    "imageAlt": "millsage×一家Dumb Rock! SPECIAL LIVE",
    "imageType": "photo",
    "support": "Gt. Li-sa-X & Kaho　·　Ba. あいみベイダー　·　Dr. Kano　·　Key. モリシタヒビキ"
  },
  {
    "id": "stage-2027-02-20",
    "date": "2027-02-20",
    "title": "LISANI！TOKYO 2027",
    "venue": "TOYOTA ARENA TOKYO",
    "city": "東京",
    "status": "upcoming",
    "role_ja": "FESTIVAL",
    "note_ja": "一家Dumb Rock!とUPCOMING ARTIST枠で出演。国内一般発売は1月8日12:00〜2月16日18:00、先着順。16時はフェスの開演予定。",
    "official_url": "https://www.lisani.jp/live/",
    "image": "winter-10.webp",
    "imageType": "photo",
    "imageCaption": "LISANI！TOKYO 2027 / OFFICIAL",
    "imageAlt": "LISANI！TOKYO 2027",
    "start_jst": "16:00",
    "doors_jst": "15:00",
    "setlist": null,
    "times_tentative": true,
    "announcement_url": "https://www.lisani.jp/0000325154/",
    "ticket_url": "https://eplus.jp/lisani2027/"
  },
  {
    "id": "stage-2027-05-13",
    "date": "2027-05-13",
    "title": "millsage LIVE 002 · DAY 1",
    "venue": "東京ガーデンシアター",
    "city": "東京",
    "status": "upcoming",
    "role_ja": "単独公演",
    "note_ja": "「白夜奏曲」初回生産分の申込券で最速先行抽選に応募できます。受付日程は後日発表。",
    "official_url": "https://bang-dream.com/events/millsage_2nd/",
    "image": "winter-9.webp",
    "imageType": "photo",
    "imageCaption": "millsage LIVE 002 · DAY 1 / OFFICIAL",
    "imageAlt": "millsage LIVE 002 · DAY 1",
    "start_jst": null,
    "doors_jst": null,
    "setlist": null,
    "support": "Gt. Li-sa-X & Kaho　·　Ba. MINA　·　Dr. Kano　·　Key. モリシタヒビキ"
  },
  {
    "id": "stage-2027-05-14",
    "date": "2027-05-14",
    "title": "millsage LIVE 002 · DAY 2",
    "venue": "東京ガーデンシアター",
    "city": "東京",
    "status": "upcoming",
    "role_ja": "単独公演",
    "note_ja": "「白夜奏曲」初回生産分の申込券で最速先行抽選に応募できます。受付日程は後日発表。",
    "official_url": "https://bang-dream.com/events/millsage_2nd/",
    "image": "winter-9.webp",
    "imageType": "photo",
    "imageCaption": "millsage LIVE 002 · DAY 2 / OFFICIAL",
    "imageAlt": "millsage LIVE 002 · DAY 2",
    "start_jst": null,
    "doors_jst": null,
    "setlist": null,
    "support": "Gt. Li-sa-X & Kaho　·　Ba. MINA　·　Dr. Kano　·　Key. モリシタヒビキ"
  }
];
for(const event of liveEvents){const image=new Image();image.src=event.image}
// Group by the advertised calendar day in Japan; a start time is not an end time.
function japanDay(now){return new Date(now+9*3600000).toISOString().slice(0,10)}
function liveStart(event){
  return event&&/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(event.start_jst)
    ? Date.parse(event.date+'T'+event.start_jst+':00+09:00') : NaN;
}
let liveToday=japanDay(Date.now());
function isUpcomingLive(event){return event.date>=liveToday}
let liveFilter=liveEvents.some(isUpcomingLive)?'upcoming':'past';
let liveIndex=0,liveRevision=0,displayedLiveId=null,livePointer=null;
function filteredLiveEvents(){
  return liveEvents.filter(event=>isUpcomingLive(event)===(liveFilter==='upcoming')).sort((a,b)=>liveFilter==='upcoming'?a.date.localeCompare(b.date):b.date.localeCompare(a.date));
}
function displayedLive(){return liveEvents.find(event=>event.id===displayedLiveId)||filteredLiveEvents()[0]}
function renderLiveNavigation(){
  const items=filteredLiveEvents();
  for(const button of document.querySelectorAll('[data-live-filter]')){
    const group=button.dataset.liveFilter;
    button.querySelector('small').textContent=String(liveEvents.filter(e=>isUpcomingLive(e)===(group==='upcoming')).length).padStart(2,'0');
    button.setAttribute('aria-pressed',String(group===liveFilter));
    button.disabled=!liveEvents.some(event=>isUpcomingLive(event)===(group==='upcoming'));
  }
  $('live-position').textContent=String(liveIndex+1).padStart(2,'0')+' / '+String(items.length).padStart(2,'0');
  $('live-prev').disabled=$('live-next').disabled=items.length<2;
  const dots=$('live-dots');dots.replaceChildren();
  dots.classList.toggle('is-ended',liveFilter==='past');
  items.forEach((event,index)=>{
    const button=document.createElement('button');button.type='button';
    button.setAttribute('aria-label',t('公演を表示：{title}',{title:event.title}));
    button.setAttribute('aria-pressed',String(event.id===displayedLiveId));
    button.setAttribute('title',event.date+' · '+event.title);
    button.addEventListener('click',()=>selectLive(index,index>=liveIndex?1:-1));dots.appendChild(button);
  });
}
function renderLiveCard(event){
  if(!event)return;
  displayedLiveId=event.id;
  $('live-card').classList.toggle('is-ended',!isUpcomingLive(event));
  $('live-card').setAttribute('data-live',event.id);
  $('live-card').setAttribute('aria-label',event.title);
  $('live-card').setAttribute('data-image-type',event.imageType||'photo');
  $('live-image').src=event.image;$('live-image').alt=t(event.imageAlt);
  $('live-image-caption').textContent=t(event.imageCaption);
  $('live-event-status').textContent=t(event.date===liveToday?'本日の公演':isUpcomingLive(event)?'これからの公演':'これまでの公演');
  $('live-event-role').textContent=t(event.role_ja);
  $('live-card-title').textContent=event.title;
  $('live-event-date').textContent=event.date.replaceAll('-','.');
  $('live-event-venue').textContent=event.venue;
  $('live-event-city').textContent=t(event.city);
  $('live-event-note').textContent=t(event.note_ja);
  $('live-event-performers').textContent=event.role_ja==='FESTIVAL'?'':t('millsage：汐見蛍役 薬師寺李有（歌唱）')+(event.support?'　/　'+event.support:'');
  const showTime=event.doors_jst?'開場 {doors} / 開演 {start}（日本時間）':'開演 {start}（日本時間）';
  $('live-event-times').textContent=!Number.isFinite(liveStart(event))?t('時間は公式情報をご確認ください。'):
    t(showTime,{doors:event.doors_jst,start:event.start_jst})+(event.times_tentative?' · '+t('予定'):'');
  $('live-setlist').textContent=event.setlist?t('millsage 演奏曲：{songs}',{songs:event.setlist.join(' / ')}):t('演奏曲は未発表です。');
  if(event.playlist_url){
    const playlist=document.createElement('a');
    playlist.href=event.playlist_url;
    playlist.target='_blank';
    playlist.rel='noopener noreferrer';
    playlist.textContent=t('公式プレイリスト（一部楽曲を除く） ↗');
    if(event.setlist)$('live-setlist').append(document.createElement('br'),playlist);
    else $('live-setlist').replaceChildren(playlist);
  }
  $('live-official').href=event.official_url;
  $('live-report').hidden=!event.report_url;if(event.report_url)$('live-report').href=event.report_url;
  renderLiveNavigation();updateCountdown();
}
async function selectLive(index,direction=1,fromGuide=false){
  if(autoRead&&!fromGuide)stopGuidedRead();
  const items=filteredLiveEvents();if(!items.length)return;
  const next=(index+items.length)%items.length,event=items[next];
  liveIndex=next;
  const revision=++liveRevision,card=$('live-card');
  card.style.setProperty('--live-direction',String(direction));
  if(!motionPreference.matches){card.classList.add('is-changing');await delay(240);if(revision!==liveRevision)return}
  renderLiveCard(event);card.classList.remove('is-changing');
}
for(const [id,direction]of[['live-prev',-1],['live-next',1]])$(id).addEventListener('click',()=>selectLive(liveIndex+direction,direction));
for(const button of document.querySelectorAll('[data-live-filter]'))button.addEventListener('click',()=>{
  if(button.dataset.liveFilter===liveFilter)return;
  liveFilter=button.dataset.liveFilter;selectLive(0,liveFilter==='upcoming'?1:-1);
});
$('live-carousel').addEventListener('keydown',event=>{
  if(!['ArrowLeft','ArrowRight'].includes(event.key)||event.ctrlKey||event.metaKey||event.altKey)return;
  event.preventDefault();const direction=event.key==='ArrowLeft'?-1:1;selectLive(liveIndex+direction,direction);
});
$('live-carousel').addEventListener('pointerdown',event=>{
  if(event.target.closest('button')||event.target.closest('a'))return;
  livePointer={x:event.clientX,y:event.clientY};
});
$('live-carousel').addEventListener('pointerup',event=>{
  if(!livePointer)return;
  const dx=event.clientX-livePointer.x,dy=event.clientY-livePointer.y;livePointer=null;
  if(Math.abs(dx)>55&&Math.abs(dx)>Math.abs(dy)*1.5)selectLive(liveIndex+(dx<0?1:-1),dx<0?1:-1);
});
$('live-carousel').addEventListener('pointercancel',()=>{livePointer=null});
renderLiveCard(filteredLiveEvents()[0]);

function makeCalendar(){
  const event=displayedLive();
  const stamp=new Date().toISOString().replace(/[-:]/g,'').replace(/\.\d{3}Z$/,'Z');
  const start=new Date(liveStart(event)).toISOString().replace(/[-:]/g,'').replace(/\.\d{3}Z$/,'Z');
  const escape=value=>value.replace(/\\/g,'\\\\').replace(/,/g,'\\,').replace(/;/g,'\\;').replace(/\n/g,'\\n');
  return ['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//millsage Fan Concept//Live Calendar//'+i18n.locale,'CALSCALE:GREGORIAN','METHOD:PUBLISH','BEGIN:VEVENT','UID:'+event.id+'@millsage-website.onrender.com','DTSTAMP:'+stamp,'DTSTART:'+start,'SUMMARY:'+escape(event.title),'LOCATION:'+escape(event.venue),'DESCRIPTION:'+escape((event.doors_jst?'Doors '+event.doors_jst+' / ':'')+'Show '+event.start_jst+' JST.'),'URL:'+event.official_url,'END:VEVENT','END:VCALENDAR',''].join('\r\n');
}
$('calendar-button').addEventListener('click',()=>{
  if(!(liveStart(displayedLive())>Date.now()))return;
  const blob=new Blob([makeCalendar()],{type:'text/calendar;charset=utf-8'}),url=URL.createObjectURL(blob),anchor=document.createElement('a');
  anchor.href=url;anchor.download=displayedLive().id+'.ics';document.body.appendChild(anchor);anchor.click();anchor.remove();
  setTimeout(()=>URL.revokeObjectURL(url),10000);notify('公演日程をダウンロードしました。.icsファイルからカレンダーへ追加できます。');
});
function updateCountdown(now=Date.now()){
  const event=displayedLive();
  const remaining=liveStart(event)-now;
  const hidden=!(remaining>0);
  $('calendar-button').hidden=hidden;
  $('live-countdown').hidden=hidden;
  if(hidden)return;
  // With no seconds field, round upwards so the final minute never reads 00:00:00.
  const minutes=Math.ceil(remaining/60000);
  const values=[Math.floor(minutes/1440),Math.floor(minutes/60)%24,minutes%60];
  ['countdown-days','countdown-hours','countdown-minutes'].forEach((id,i)=>$(id).textContent=String(values[i]).padStart(2,'0'));
  $('countdown').setAttribute('aria-label',t('公演まで {days} 日 {hours} 時間 {minutes} 分',{days:values[0],hours:values[1],minutes:values[2]}));
}
let liveClockTimer;
function syncLiveClock(){
  clearTimeout(liveClockTimer);
  if(document.hidden)return;
  const now=Date.now(),today=japanDay(now);
  if(today!==liveToday){
    // Keep the selected show, including a selection mid-transition. Only its group/index may move.
    const selected=filteredLiveEvents()[liveIndex]||displayedLive();
    liveToday=today;
    if(selected){
      liveRevision++;
      $('live-card').classList.remove('is-changing');
      liveFilter=isUpcomingLive(selected)?'upcoming':'past';
      liveIndex=filteredLiveEvents().findIndex(item=>item.id===selected.id);
      renderLiveCard(selected);
    }
  }else updateCountdown(now);
  liveClockTimer=setTimeout(syncLiveClock,60000-Date.now()%60000);
}
document.addEventListener('visibilitychange',syncLiveClock);
window.addEventListener('pageshow',syncLiveClock);
syncLiveClock();

// Kanata appears as a memory rather than a sixth current tab. Hover, focus,
// touch and Escape all expose the same content without changing the five members.
let memoryPinned=false;
let memoryHideTimer;
let ignoreMemoryFocus=false;
const memoryTrigger=$('kanata-presence');
const memoryCard=$('kanata-memory-card');
function showKanataMemory(open) {
  if(open&&autoRead)stopGuidedRead();
  if(open&&memoryTrigger.getAttribute('aria-expanded')!=='true')pulseMemberTab('kanata');
  clearTimeout(memoryHideTimer);
  $('members').classList.toggle('memory-visible',open);
  memoryTrigger.setAttribute('aria-expanded',String(open));
  memoryCard.setAttribute('aria-hidden',String(!open));
  memoryCard.inert=!open;
  if(open)memoryCard.removeAttribute('inert');else memoryCard.setAttribute('inert','');
  $('member-panel').setAttribute('aria-hidden',String(open));
  $('member-panel').inert=open;
  if(open)$('member-panel').setAttribute('inert','');else $('member-panel').removeAttribute('inert');
}
function deferMemoryClose() {
  clearTimeout(memoryHideTimer);
  if(!memoryPinned)memoryHideTimer=setTimeout(()=>showKanataMemory(false),250);
}
memoryTrigger.addEventListener('pointerenter',()=>showKanataMemory(true));
memoryTrigger.addEventListener('pointerleave',deferMemoryClose);
memoryCard.addEventListener('pointerenter',()=>{clearTimeout(memoryHideTimer)});
memoryCard.addEventListener('focusin',()=>{clearTimeout(memoryHideTimer)});
memoryCard.addEventListener('pointerleave',deferMemoryClose);
memoryTrigger.addEventListener('focus',()=>{
  if(ignoreMemoryFocus){ignoreMemoryFocus=false;return}
  showKanataMemory(true);
});
for(const element of [memoryTrigger,memoryCard])element.addEventListener('focusout',event=>{
  if(event.relatedTarget===memoryTrigger || memoryCard.contains(event.relatedTarget))return;
  deferMemoryClose();
});
memoryTrigger.addEventListener('click',()=>{
  memoryPinned=!memoryPinned;showKanataMemory(memoryPinned);
});
function closeKanataMemory(restoreFocus=true) {
  memoryPinned=false;showKanataMemory(false);
  if(restoreFocus && document.activeElement!==memoryTrigger){
    ignoreMemoryFocus=true;memoryTrigger.focus({preventScroll:true});
  }
}
$('kanata-memory-close').addEventListener('click',()=>closeKanataMemory());
document.addEventListener('keydown',event=>{
  if(event.key==='Escape' && memoryTrigger.getAttribute('aria-expanded')==='true')closeKanataMemory();
});
for(const tab of document.querySelectorAll('.member-tab'))tab.addEventListener('click',()=>closeKanataMemory(false));

i18n.onChange(()=>{
  renderMemberText(displayedMember);
  updateTrackDetails();
  renderPlayer();renderFollow();renderLiveCard(displayedLive());updateCountdown();updateScrollScene();
  $('still-caption').textContent=t(storyCaptions[activeStoryArt]);
  $('transition-caption').textContent=t(transitionCaptionSource);
  renderChapterMarkers();renderAutoRead();renderDockExpanded();renderCueContext();
  $('menu-toggle').setAttribute('aria-label',t($('menu-toggle').getAttribute('aria-expanded')==='true'?'メニューを閉じる':'メニューを開く'));
  if($('toast').classList.contains('visible'))$('toast').textContent=t(lastNotification);
});
renderMemberText(displayedMember);
renderFollow();
// The cover is a manual gallery. No timer advances a picture while reading.
{
  const plates=[...$('folio-art').querySelectorAll('img')];
  let chosen=0,token=0;
  async function turn(step){
    const revision=++token;
    chosen=(chosen+step+plates.length)%plates.length;
    const image=plates[chosen];
    try{await image.decode()}catch{if(!image.naturalWidth)return}
    if(revision!==token)return;
    plates.forEach(el=>{
      el.classList.toggle('chosen',el===image);
      el.setAttribute('aria-hidden',String(el!==image));
    });
    $('folio-number').textContent=String(chosen+1).padStart(2,'0');
  }
  $('folio-prev').onclick=()=>turn(-1);
  $('folio-next').onclick=()=>turn(1);
  let start;
  $('folio-art').addEventListener('touchstart',e=>{start=e.touches.length===1?e.touches[0]:null},{passive:true});
  $('folio-art').addEventListener('touchend',e=>{
    if(!start)return;
    const end=e.changedTouches[0],dx=end.clientX-start.clientX,dy=end.clientY-start.clientY;
    if(Math.abs(dx)>55&&Math.abs(dx)>Math.abs(dy)*2)turn(dx<0?1:-1);
    start=null;
  },{passive:true});
  document.addEventListener('pointerdown',e=>{
    if(document.body.classList.contains('menu-open')&&!e.target.closest('.site-header'))setMenu(false);
  });
}

releaseLinks.restore(trackKeys.map(key=>String(millSongId(key))),index=>{
  stopGuidedRead();
  followScroll=false;
  chooseTrack(trackKeys[index]);
  showDock(document.querySelector('.jr-audio')||$('sound-toggle'));
});
