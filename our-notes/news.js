'use strict';
(()=>{
  const get=id=>document.getElementById(id),lang=window.MillsageI18n;
  const list=get('news-list'),filters=get('news-filters'),more=get('news-more');
  let feed=JSON.parse(get('news-data').textContent),filter='all',expanded=false;
  const copy={
    ja:['すべて','ゲーム','ライブ','楽曲','番組','グッズ','その他','更新','公式情報','もっと見る','閉じる','開催日','終了','サイト内で見る'],
    'zh-Hans':['全部','手游','演出','音乐','节目','周边','其他','更新','官方来源','查看更多','收起','活动日','已结束','站内查看'],
    'zh-Hant':['全部','手遊','演出','音樂','節目','周邊','其他','更新','官方來源','查看更多','收起','活動日','已結束','站內查看']
  };
  const keys=['all','game','live','music','media','goods','other'];
  // The category stays primary. Extra tags never create extra copies of a story.
  const topics=row=>new Set([row.category,...(Array.isArray(row.tags)?row.tags:[])]
    .map(key=>keys.includes(key)&&key!=='all'?key:'other'));
  const stamp=date=>date.replaceAll('-','.');
  const el=(tag,text,cls)=>{const node=document.createElement(tag);if(cls)node.className=cls;if(text)node.textContent=text;return node};
  let expiryTimer;
  function render(){
    const locale=lang.locale,labels=copy[locale];
    const opened=new Set([...list.querySelectorAll('details[open]')].map(node=>node.dataset.item));
    get('news-stamp').textContent=labels[7]+'  '+stamp(feed.updated)+'   /   JST';
    const available=keys.filter(k=>k==='all'||feed.items.some(row=>topics(row).has(k)));
    if(!available.includes(filter))filter='all';
    filters.replaceChildren(...available.map(k=>{
      const button=el('button',labels[keys.indexOf(k)]);
      button.type='button';button.setAttribute('aria-pressed',String(filter===k));button.dataset.group=k;
      button.onclick=()=>{filter=k;expanded=false;render();filters.querySelector('[aria-pressed=true]').focus({preventScroll:true})};
      return button;
    }));
    const expired=row=>Boolean(row.until&&Date.parse(row.until)<=Date.now());
    const rows=feed.items.filter(r=>filter==='all'||topics(r).has(filter))
      .sort((a,b)=>b.date.localeCompare(a.date));
    clearTimeout(expiryTimer);
    const now=Date.now(),next=Math.min(...rows.map(r=>Date.parse(r.until)).filter(t=>t>now));
    if(Number.isFinite(next))expiryTimer=setTimeout(render,Math.min(next-now,2147483647));
    const visible=expanded?rows:rows.slice(0,4);
    list.replaceChildren(...visible.map(row=>{
      const [title,body]=row[locale],details=el('details'),summary=el('summary'),links=el('div',null,'news-links');
      details.classList.toggle('is-ended',row.offline===true&&expired(row));
      details.dataset.item=row.id;details.open=opened.has(row.id);
      const time=el('time',stamp(row.date));time.dateTime=row.date;
      const info=el('span',null,'news-when');info.append(time);
      if(row.dateType==='event')info.append(el('small',labels[11]));
      const kind=[...topics(row)].map(k=>labels[keys.indexOf(k)]).join(' · ')+(expired(row)?' · '+labels[12]:'');
      summary.append(info,el('span',kind,'news-category'),el('strong',title),el('i'));
      row.sources.forEach((url,i)=>{
        if(!/^https:\/\//.test(url))return;
        const a=el('a',labels[8]+' · '+new URL(url).hostname.replace(/^www\./,'')+' ↗');
        a.href=url;a.target='_blank';a.rel='noopener noreferrer';links.append(a);
      });
      if(row.target&&get(row.target)){
        const a=el('a',labels[13]+' ↓');a.href='#'+row.target;
        a.onclick=e=>{if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;e.preventDefault();navigateTo(a.hash)};
        links.append(a);
      }
      const content=el('div',null,'news-copy');content.append(el('p',body),links);
      details.append(summary,content);return details;
    }));
    more.hidden=rows.length<=4;more.setAttribute('aria-expanded',String(expanded));
    more.textContent=expanded?labels[10]+' −':labels[9]+'  +'+Math.max(0,rows.length-4);
    if(typeof scheduleScrollFrame==='function')scheduleScrollFrame();
  }
  more.onclick=()=>{expanded=!expanded;render()};
  lang.onChange(render);render();
  let checked=Date.now(),last=JSON.stringify(feed),busy=false;
  async function refresh(){
    if(document.hidden||busy||location.protocol==='file:')return;
    if(Date.now()-checked<60000)return;
    busy=true;const previous=checked;checked=Date.now();
    try{
      const result=await fetch('news.json',{cache:'no-store'});
      if(!result.ok)return;
      const incoming=await result.json(),next=JSON.stringify(incoming);
      if(next!==last&&incoming.updated>=feed.updated&&incoming.items?.length){
        feed=incoming;last=next;render();return;
      }
    }catch{/* A failed refresh leaves the published edition in place. */}
    finally{busy=false}
    if(feed.items.some(r=>r.until&&previous<Date.parse(r.until)&&Date.parse(r.until)<=Date.now()))render();
  }
  document.addEventListener('visibilitychange',refresh);
  setInterval(refresh,5*60*1000);
})();
