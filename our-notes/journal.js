/* Shared, on-device touring journal. Nothing here reads the guestbook or the listener's library. */
(() => {
'use strict';
const root=document.documentElement, $=(s,p=document)=>p.querySelector(s), all=(s,p=document)=>[...p.querySelectorAll(s)];
const slug=JSON.parse($('#set-data')?.textContent||'{}').slug, map=!slug;
const bands=['mygo','ave-mujica','ikka','yumemita','millsage'], names=['MyGO!!!!!','Ave Mujica','一家Dumb Rock!','夢限大みゅーたいぷ','millsage'];
const hues=['#116c93','#922040','#ae4311','#7d409d','#5d447f'], counts=[3,1,3,3,2];
const N=bands.indexOf(slug), lang=()=>/^ja/i.test(root.lang)?1:/Hant|TW|HK/i.test(root.lang)?2:0;
const tr=(a,b,c)=>[a,b,c||a][lang()], t=s=>tr(...s.split('|'));
const storeKey='on-voyage-1', get=k=>{try{return localStorage.getItem(k)}catch{return null}}, set=(k,v)=>{try{localStorage.setItem(k,v);return true}catch{return false}};
const parse=s=>/^[0-9a-f]{3}([0-9a-f]{3}){4}$/i.test(s||'')?s.match(/.../g).map(x=>parseInt(x,16)&511):[0,0,0,0,0];
const pack=a=>a.map(x=>x.toString(16).padStart(3,'0')).join('');
const visit=1, egg=i=>2<<i, story=i=>16<<i;
const flags=parse(get(storeKey)),merge=vs=>vs.forEach((q,i)=>flags[i]|=q);
const save=()=>{merge(parse(get(storeKey)));return set(storeKey,pack(flags))};
const dest=new URL(location.href), modes=['auto','day','dusk','night'], quality=['auto','low','medium','high'], companies=['netease','spotify','qq'];
// Fragments do not go to the host. Only 5 bit masks and fixed-choice preferences travel between the two Render origins.
const jump=/^#journey-([0-9a-f]{15})-([0-3])([0-3])([0-3])$/.exec(dest.hash);
if(jump){
 merge(parse(jump[1]));save();set('on-light',modes[+jump[2]]);set('on-quality',quality[+jump[3]]);
 if(+jump[4]){const preferred=companies[+jump[4]-1];set('on-platform',preferred);window.dispatchEvent(new StorageEvent('storage',{key:'on-platform',newValue:preferred}))}
 history.replaceState(history.state,'',location.pathname+location.search);
}
if(N>=0){flags[N]|=visit;save()}
const pref=(k,choices)=>Math.max(0,choices.indexOf(get(k)));
function travel(){
 const recipients=['https://millsage-website.onrender.com','https://ournotes-fans.onrender.com','https://yak9ce3teeh.github.io'];
 for(const a of all('a.jr-family,a.beacon,a.pin')){
  const u=new URL(a.href,location.href);
  if(u.origin===location.origin||!recipients.includes(u.origin)||!recipients.includes(location.origin))continue;
  if(u.hash&&!u.hash.startsWith('#journey-'))continue;
  u.hash='journey-'+pack(flags)+'-'+pref('on-light',modes)+pref('on-quality',quality)+(companies.indexOf(get('on-platform'))+1);
  if(a.href!==u.href)a.href=u.href;
 }
}
if(map)travel();
const videos=['亲手收下三颗石头。看看桌面右边，打开「活动」还能靠近它们。|机の右の小箱で、石を三つ拾おう。「イベント」から近づけます。|親手收下三顆石頭。看看桌面右邊，打開「活動」還能靠近它們。',
'从左至右数五盏脚灯。正中起，最左、最右，再从左到右补全空位。|舞台の縁に五つの灯り。中央、左端、右端、残りは左から順に。|從左至右數五盞腳燈。正中起，最左、最右，再從左到右補全空位。',
'冰箱门上、矮桌中央、沙发的一角。三处都留下了生活的痕迹。|冷蔵庫の扉、ローテーブルの上、ソファの隅。三か所に暮らしの跡。|冰箱門上、矮桌中央、沙發的一角。三處都留下了生活的痕跡。',
'像素经纪人跑到「动态」「音乐」「演出」附近了。看看三个装置旁。|ドットのマネージャーを「お知らせ」「楽曲」「ライブ」の装置のそばで探そう。|像素經紀人跑到「動態」「音樂」「演出」附近了。看看三個裝置旁。',
'看看钢琴上的挂件，再低头看看车库右边的水迹。|ピアノの上の小さな飾りと、ガレージ右側の床の水たまりを探そう。|看看鋼琴上的掛件，再低頭看看車庫右邊的水跡。'];
const pages=[
[['一辈子的提问|一生の問い|一輩子的提問','爱音约燈一起组乐队。燈先想知道，这支乐队能走多远。|愛音が燈をバンドに誘う。燈が確かめたいのは、いつまで一緒にいられるか。|愛音約燈一起組樂團。燈先想知道，這支樂團能走多遠。','#ch0'],
['笔记本里的歌|ノートの歌|筆記本裡的歌','《春日影》从燈写下的几行字开始。祥子读过它们，给它们谱了曲。|「春日影」の始まりは、燈がノートに綴った言葉。祥子が読み、曲をつけた。|《春日影》從燈寫下的幾行字開始。祥子讀過它們，給它們譜了曲。','#ch1'],
['第五个叹号|五つ目の感嘆符|第五個驚嘆號','燈在台上说出 MyGO。等演出结束，爱音为五个人添上五个叹号。|ステージで燈が告げた MyGO。終演後、愛音が五人分の「！」を付け足した。|燈在台上說出 MyGO。等演出結束，愛音為五個人添上五個驚嘆號。','#ch3']],
[['第六道光|六つ目の光|第六道光','五盏脚灯点亮，幕布后还有一场谢幕。|五つの灯りが揃ったら、幕の奥でもう一度カーテンコール。|五盞腳燈點亮，幕布後還有一場謝幕。','#cover']],
[['合租屋的家规|シェアハウスの決まり|合租屋的家規','蕾叶提议每个人都添一条家规。心玖也有了想要亲手完成的事。|みんなで一つずつ家の決まりを増やそう、と蕾叶が提案。心玖も自分の望みを口にする。|蕾叶提議每個人都添一條家規。心玖也有了想要親手完成的事。','#ch3'],
['冰棒的另一半|アイスの半分|冰棒的另一半','一根能掰成两半的冰棒，难倒了宁月。要学会说出自己喜欢什么，她想请蓬咲当老师。|半分にできるアイスを前に迷う寧月。自分の「好き」を知るため、蓬咲に先生を頼む。|一根能掰成兩半的冰棒，難倒了寧月。要學會說出自己喜歡什麼，她想請蓬咲當老師。','#events'],
['今晚先住下吧|今夜はここで|今晚先住下吧','宁月还没决定搬不搬进来，ちえり先把自己的毯子借给了她。|ここで暮らすか、まだ迷っていた寧月に、ちえりは自分の毛布を貸した。|寧月還沒決定搬不搬進來，ちえり先把自己的毯子借給了她。','#ch1']],
[['频道已接通|チャンネル接続|頻道已接通','通知栏旁捕获一只像素经纪人。|通知のそばでマネージャーを発見。|通知欄旁捕獲一隻像素經紀人。','#news'],
['耳机里的信号|ヘッドホンの信号|耳機裡的訊號','这次藏在唱盘旁。收下这枚音符。|今度はターンテーブルの横に。音符を一つもらった。|這次藏在唱盤旁。收下這枚音符。','#music'],
['候场中|出番待ち|候場中','开演前，像素经纪人也来确认舞台了。|開演前にマネージャーもステージをチェック。|開演前，像素經紀人也來確認舞台了。','#live']],
[['琴边的熊猫|鍵盤の横のパンダ|琴邊的熊貓','在钢琴旁停一下，翻到写着奏多的那一页。|ピアノのそばで立ち止まり、奏多のページを開く。|在鋼琴旁停一下，翻到寫著奏多的那一頁。','#kanata'],
['水面的七色|水面の七色','车库门边的一点水光，把彩虹留在了地上。|ガレージの片隅。水面のきらめきが床に虹を残した。|車庫門邊的一點水光，把彩虹留在了地上。','#story']]
];
const stampPaths=[
'M9 30Q10 18 21 12L36 9 38 27 46 20M16 36L30 22M12 41L39 14M22 42L45 19M31 42L48 24',
'M12 20Q18 10 28 19Q38 10 44 20L40 34 28 44 16 34Z M16 23L25 26Q19 32 16 23ZM40 23L31 26Q37 32 40 23ZM28 19V12M26 35H30',
'M10 28L28 12 46 28M15 25V42H40V25M32 20L22 31H29L24 40 37 28H29Z',
'M12 19H16V14H20V19H24V22H32V19H36V14H40V19H44V35H40V39H36V42H20V39H16V35H12Z M21 28V31M35 28V31M26 34H30',
'M28 7Q36 22 28 28Q20 23 28 7ZM28 49Q36 34 28 28Q20 33 28 49ZM7 28Q22 20 28 28Q20 36 7 28ZM49 28Q34 20 28 28Q34 36 49 28ZM15 15L41 41M15 41L41 15'];
const mark=i=>'<svg aria-hidden="true" width="50" height="50" viewBox="0 0 56 56" fill="none" stroke="currentColor" stroke-width="2"><circle cx="28" cy="28" r="26"/><circle cx="28" cy="28" r="23" stroke-dasharray="2 2" stroke-width="1"/><path d="'+stampPaths[i]+'" stroke-linejoin="round" stroke-linecap="round"/></svg>';
const symbol='<svg width="23" height="23" viewBox="0 0 26 26" aria-hidden="true" stroke="currentColor" stroke-width="1.7" fill="none" stroke-linejoin="round"><rect x="3" y="2.5" width="19" height="21" rx="3"/><path d="M7 3v20m4-6h7M11 9h7l-1 3-3 2-2-2ZM14 6v4m-2-2h4"/></svg>';
const trigger=document.createElement('button'), panel=document.createElement('dialog'), toast=document.createElement('div'), style=document.createElement('style');
trigger.type='button';trigger.id='on-journal';trigger.setAttribute('aria-haspopup','dialog');
panel.id='on-folio';panel.setAttribute('aria-labelledby','on-heading');
toast.id='on-reward';toast.hidden=true;toast.setAttribute('role','status');
const ink=hues[N]||'#075e6e';
style.textContent=`
#on-journal,#atlas #journey #on-journal{display:inline-flex;align-items:center;justify-content:center;min-width:44px;height:44px;padding:0 5px;gap:5px;background:transparent;border:none;font:bold 14px system-ui;color:inherit;cursor:pointer;flex-shrink:0}
#on-journal:hover,#atlas #journey #on-journal:hover{opacity:.74}
#on-journal svg,#atlas #journey #on-journal svg{width:23px;height:23px;transform:rotate(-8deg)}
@media(max-width:780px){#on-journal span{display:none}}
@media(max-width:525px){#atlas #journey .jr-top{padding-inline:6px;gap:2px}#atlas #journey .jr-top .jr-logo img{max-width:19vw}#atlas #journey .jr-top .jr-archive{font-size:11px}#atlas #journey .jr-top .jr-lang{max-width:17.5vw}#atlas #journey .jr-top .jr-family{width:36px}body>header:has(#on-journal){gap:5px;padding-inline:9px}body>header:has(#on-journal) strong{font-size:12px;padding-left:6px}}
@media(max-width:395px){body>header:has(#on-journal) strong{display:none}#atlas #journey .jr-top .jr-logo img{max-width:16vw}#atlas #journey .jr-top .jr-family{width:30px}}
@media(max-width:344px){#atlas #journey .jr-top .jr-archive{display:none}}
#on-folio,#on-reward{--tone:${ink};--paper:#fffcf3;--text:#232136;--line:#bbb7a7;color:var(--text);font:500 15px/1.55 system-ui,"Noto Sans CJK SC",sans-serif;text-align:left;letter-spacing:0;text-transform:none;text-shadow:none;background:var(--paper);box-shadow:0 12px 45px #190e2d35;border:1px solid var(--line)}
#on-folio{position:fixed;inset:0;padding:0;margin:auto;max-height:min(86vh,820px);max-height:min(88dvh,820px);width:min(534px,94vw);max-width:none;border-radius:4px 16px 16px 4px;overscroll-behavior:contain;overflow:auto;scrollbar-width:thin;z-index:140}
#on-folio:not([open]),#on-reward[hidden]{display:none!important}
#on-folio[open]{display:block}
#on-folio::backdrop{background:#110f21a6;backdrop-filter:blur(3px)}
#on-folio *{box-sizing:border-box;letter-spacing:inherit}
#on-folio button,#on-folio select,#on-reward button{cursor:pointer;min-height:44px;border:none;color:inherit;background:none;font:inherit;padding:0;position:static}
#on-folio .jn-head{position:sticky;top:0;z-index:2;display:flex;align-items:center;justify-content:space-between;padding:14px 18px 12px 25px;background:var(--paper);border-bottom:1px dashed var(--line);color:var(--tone)}
#on-folio .jn-head button,#on-reward .jn-close{width:44px;font:400 27px/1 system-ui}
#on-folio .jn-head strong{display:block;font:700 24px/1.4 Georgia,"Noto Serif CJK JP",serif;color:inherit}
#on-folio .jn-head small{font:700 12px system-ui;letter-spacing:.17em;color:inherit}
#on-folio .jn-page{padding:16px 23px 18px 26px;background:linear-gradient(90deg,#7771,transparent 14px),repeating-linear-gradient(0deg,transparent 0 26px,#6677a012 26px 27px);border-left:5px solid var(--tone)}
#on-folio .jn-rail{display:flex;justify-content:space-between;gap:3px;margin:0 -4px 17px}
#on-folio .jn-rail button{flex:1;border-radius:5px;display:grid;justify-items:center;font:700 13px system-ui;gap:3px;padding:5px 1px;color:var(--c)}
#on-folio .jn-rail button[aria-pressed=true]{box-shadow:0 0 0 2px currentColor;background:#fff9}
#on-folio .jn-rail svg{max-width:100%;width:min(53px,12vw);height:auto;transform:rotate(-9deg)}
#on-folio .jn-rail button:nth-child(even) svg{transform:rotate(7deg)}
#on-folio .jn-rail .unseen svg{opacity:.28;filter:grayscale(1)}
#on-folio .jn-heading{margin:0 0 5px;font:700 21px/1.4 Georgia,serif;color:var(--tone)}
#on-folio .jn-note,#on-folio .jn-clue,#on-folio .jn-read{margin:6px 0;font:inherit;color:inherit;overflow-wrap:anywhere}
#on-folio .jn-stats{display:flex;gap:5px 14px;flex-wrap:wrap;font-size:14px}
#on-folio .jn-clue{border-block:1px dashed var(--line);padding:9px 0;margin:12px 0}
#on-folio .jn-entry{display:block;margin:0;padding:5px 0}
#on-folio .jn-entry b,#on-folio .jn-read{display:block;font-size:14px;font-weight:700}
#on-folio .jn-read{color:var(--tone);text-decoration:underline;text-underline-offset:4px}
#on-folio button:focus-visible,#on-folio select:focus-visible,#on-reward button:focus-visible{outline:3px solid var(--tone);outline-offset:2px}
#on-folio .jn-settings{display:grid;grid-template-columns:1fr 1fr;gap:12px;padding-top:14px;border-top:1px dashed var(--line);margin-top:12px}
#on-folio label{font-size:14px;font-weight:bold;display:block}
#on-folio select{display:block;border:1px solid var(--line);border-radius:5px;background:#fff9;width:100%;padding:4px 7px;margin-top:3px;max-width:none;appearance:auto}
#on-folio .jn-save{font-size:12px;margin:14px 0 0;color:#645e64}
#on-folio .jn-light{display:flex;gap:6px;margin:6px 0;justify-content:center}
#on-folio .jn-light button{border:1px solid var(--line);border-radius:50%;width:44px;background:#fff7}
#on-folio .jn-light button.lit{background:var(--tone);color:white}
#on-folio .jn-light button:disabled{cursor:default;opacity:.44}
#on-folio[data-place="1"]{--paper:#fff5e1;border:4px double #915d30;border-radius:1px}
#on-folio[data-place="2"]{--paper:#fff5c9;border:3px solid #211c18;border-radius:0;box-shadow:7px 7px #281628}
#on-folio[data-place="3"]{--paper:#fff9ff;border-radius:18px;border:2px solid #bb80de}
#on-folio[data-place="3"] .jn-page{background:linear-gradient(90deg,#da76dd16 1px,transparent 1px),linear-gradient(#82cdff22 1px,transparent 1px);background-size:22px 22px}
#on-folio[data-place="4"]{--paper:#f7f4fb;border-radius:2px 17px 17px 2px}
#on-reward{position:fixed;z-index:94;left:50%;bottom:calc(var(--rail,64px) + 15px);transform:translateX(-50%);padding:9px 10px 9px 17px;max-width:94vw;width:max-content;display:flex;align-items:center;gap:6px;border-radius:12px;border-left:5px solid var(--tone)}
#on-reward button:first-child{text-align:left;line-height:1.35;max-width:68vw}
#on-reward b{display:block;color:var(--tone);font-weight:bold}
#on-reward small{font-size:13px}
#on-reward .jn-close{flex:none}
@media(max-width:450px){#on-folio .jn-page{padding:14px}#on-folio .jn-head{padding:8px 12px 8px 19px}}
@media(prefers-reduced-motion:no-preference){#on-folio[open]{animation:jnIn .24s ease-out}@keyframes jnIn{from{opacity:0;translate:0 8px}}}
`;
let place=N<0?0:N,order=[],timer,reading;
const stampName=()=>t('巡礼手账|巡礼手帳|巡禮手帳'),close=t.bind(null,'关闭|閉じる|關閉');
const chIds=i=>i===4?['encounter','absence','wish','afterimage','kanata']:['ch0','ch1','ch2','ch3'];
function updateLabel(){
 trigger.innerHTML=symbol+'<span>'+stampName()+'</span>';
 trigger.setAttribute('aria-label',stampName()+' · '+t('画质与光影|画質と光|畫質與光影'));
 trigger.title=trigger.getAttribute('aria-label');
}
function select(k,options,labels,title){
 return '<label>'+t(title)+'<select name="'+k+'">'+options.map((v,i)=>'<option value="'+v+'" '+(i===pref(k,options)?'selected':'')+'>'+t(labels[i])+'</option>').join('')+'</select></label>';
}
function draw(){
 const seen=flags[place], steps=chIds(place), found=pages[place].filter((_,i)=>seen&egg(i)).length;
 panel.dataset.place=String(place);panel.style.setProperty('--tone',hues[place]);
 const labels=['MyGO','Mujica','一家','夢限大','millsage'];
 const jumps=place===N, target=t('回到场景|シーンへ戻る|回到場景');
 panel.innerHTML='<div class="jn-head"><div><small>OUR NOTES　·　TOKYO</small><strong id="on-heading">'+stampName()+'</strong></div><button type="button" data-x aria-label="'+close()+'">×</button></div>'+
 '<div class="jn-page"><div class="jn-rail">'+bands.map((b,i)=>'<button type="button" data-i="'+i+'" style="--c:'+hues[i]+'" aria-label="'+names[i]+'" aria-pressed="'+(place===i)+'" class="'+(flags[i]&1?'':'unseen')+'">'+mark(i)+labels[i]+'</button>').join('')+'</div>'+
 '<div class="jn-heading">'+names[place]+'</div><div class="jn-stats"><span>'+(seen&1?t('已到访|訪問済み|已到訪'):t('尚未到访|未訪問|尚未到訪'))+'</span><span>'+t('已读|読了|已讀')+' '+steps.filter((id,i)=>seen&story(i)).length+' / '+steps.length+'</span><span>'+t('发现|発見|發現')+' '+found+' / '+counts[place]+'</span></div>'+
 '<p class="jn-clue">'+t(videos[place])+'</p>'+
 (jumps&&N===1?'<div class="jn-light">'+[0,1,2,3,4].map(i=>'<button type="button" data-lamp="'+i+'" class="'+(order.includes(i)?'lit':'')+'" aria-pressed="'+order.includes(i)+'">'+(i+1)+'</button>').join('')+'</div><div id="jn-key" role="status"></div>':'')+
 pages[place].map(([title,body,url],i)=>seen&egg(i)?'<section class="jn-entry"><b>✦　'+t(title)+'</b><p class="jn-note">'+t(body)+'</p>'+(jumps?'<button type="button" class="jn-read" data-href="'+url+'">'+(N===1?t('重看谢幕|もう一度観る|重看謝幕'):target)+'</button>':'')+'</section>':'').join('')+
 (seen&0x1f0?'<div class="jn-stats">'+steps.map((id,i)=>seen&story(i)?'<button type="button" data-href="#'+id+'" '+(jumps?'':'disabled')+'>✓ '+(id==='kanata'?'奏多':'CH. 0'+(i+1))+'</button>':'').join('')+'</div>':'')+
 '<div class="jn-settings">'+select('on-light',modes,['东京时间|東京時間|東京時間','白天|昼','黄昏|夕暮れ|黃昏','夜晚|夜'],'场景光影|シーンの光|場景光影')+select('on-quality',quality,['自动|自動|自動','流畅|軽量|流暢','标准|標準|標準','精细|高精細|精細'],'画质|画質|畫質')+'</div>'+
 '<p class="jn-save">'+(save()?t('本机记录 · 五团到访|このブラウザの記録 · 訪問数|本機記錄 · 五團到訪')+' '+flags.filter(v=>v&1).length+' / 5　·　'+t('彩蛋|発見|彩蛋')+' '+flags.reduce((s,m,j)=>s+pages[j].filter((_,i)=>m&egg(i)).length,0)+' / 12':t('此浏览器仅能暂存进度|記録はこの画面のみです|此瀏覽器僅能暫存進度'))+'</p></div>';
}
function show(){
 toast.hidden=true;place=N<0?place:N;draw();if(!panel.open)panel.showModal();panel.scrollTop=0;
}
function message(a,b){
 clearTimeout(timer);
 toast.innerHTML='<button type="button"><b>'+a+'</b><small>'+b+'</small></button><button type="button" class="jn-close" aria-label="'+close()+'">×</button>';
 toast.firstChild.onclick=show;toast.lastChild.onclick=()=>toast.hidden=true;toast.hidden=false;timer=setTimeout(()=>toast.hidden=true,4600);
}
const send=(key,detail)=>window.dispatchEvent(new CustomEvent('notes:'+key,{detail}));
function find(i){
 if(!Number.isInteger(i)||i<0||N<0||i>=(N===1?5:counts[N]))return;
 if(N===1){
  const wanted=[2,0,4,1,3],ok=wanted[order.length]===i;
  order=ok?[...order,i]:i===2?[2]:[];
  send('lit',{indices:[...order]});
  if(order.length!==5){
   const a=ok?t('脚灯|フットライト|腳燈')+'　'+order.length+' / 5':t('再试一次|もう一度|再試一次');
   if(!panel.open)message(a,t('从正中起，向两边散开|中央から両端へ|從正中起，向兩邊散開'));
   else{all('[data-lamp]',panel).forEach((b,j)=>{b.classList.toggle('lit',order.includes(j));b.setAttribute('aria-pressed',String(order.includes(j)))});$('#jn-key',panel).textContent=a}
   return;
  }
  order=[];if(panel.open)panel.close();i=0;
  if(root.dataset.section!=='cover')location.hash='cover';
  setTimeout(()=>send('reveal',{}),480);
 }
 const first=!(flags[N]&egg(i));flags[N]|=egg(i);save();travel();
 message((first?'✦ ':'')+t(pages[N][i][0]),stampName()+'　·　'+t('查看片段|メモを読む|查看片段'));
}
function markReading(){
 clearTimeout(reading);
 if(document.hidden||N<0||root.dataset.section!=='story'||root.classList.contains('wide-view'))return;
 const active=$('#story .chapters article.jr-current,#story .story-step.jr-current,#kanata.jr-current');
 if(!active)return;
 const i=chIds(N).indexOf(active.id);
 if(i>=0)reading=setTimeout(()=>{if(!document.hidden&&active.getClientRects().length&&!panel.open){flags[N]|=story(i);save();travel()}},2100);
}
function setup(){
 if(!map&&!window.onSet){
  if('IntersectionObserver' in window&&N>=0){
   const observer=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){const i=chIds(N).indexOf(e.target.id);if(i>=0){flags[N]|=story(i);save()}}}),{rootMargin:'-18% 0px -18%'});
   for(const id of chIds(N))if(document.getElementById(id))observer.observe(document.getElementById(id));
  }return;
 }
 const node=map?$('#mode'):$('.jr-divider');if(!node)return;
 document.head.append(style);node.before(trigger);document.body.append(panel,toast);updateLabel();
 trigger.onclick=show;
 panel.addEventListener('close',()=>{trigger.focus({preventScroll:true});markReading()});
 panel.onclick=e=>{
  const b=e.target.closest('button');
  if(!b){if(e.target===panel)panel.close();return}
  if(b.hasAttribute('data-x'))panel.close();
  if(b.dataset.i!==undefined){place=+b.dataset.i;draw();$('[data-i="'+place+'"]',panel).focus({preventScroll:true})}
  if(b.dataset.lamp!==undefined)find(+b.dataset.lamp);
  if(b.dataset.href){panel.close();location.hash=b.dataset.href;if(N===1&&b.dataset.href==='#cover')setTimeout(()=>send('reveal',{}),550)}
 };
 panel.onchange=e=>{
  const k=e.target.name,v=e.target.value;if(!['on-light','on-quality'].includes(k))return;
  set(k,v);send(k.slice(3),v);travel();
 };
 new MutationObserver(()=>{updateLabel();if(panel.open)draw()}).observe(root,{attributes:true,attributeFilter:['lang']});
 window.addEventListener('notes:find',e=>{if(e.detail?.slug===slug)find(e.detail.index)});
 document.addEventListener('route:focus',markReading);document.addEventListener('visibilitychange',markReading);markReading();
 window.addEventListener('storage',e=>{if(e.key===storeKey){merge(parse(e.newValue));travel();if(panel.open)draw()}});
 window.addEventListener('pageshow',()=>{merge(parse(get(storeKey)));travel()});
 window.addEventListener('notes:platform',travel);
 document.addEventListener('pointerdown',e=>{if(e.target.closest?.('.jr-family,.beacon,.pin'))travel()},true);
 travel();
}
if(document.readyState==='complete')setup();else document.addEventListener('DOMContentLoaded',setup,{once:true});
})();
