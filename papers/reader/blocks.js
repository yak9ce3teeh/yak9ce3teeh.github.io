const $=id=>document.getElementById(id);
const heading='h1,h2,h3,h4,h5,h6';
function caret(node){
 const r=document.createRange();r.selectNodeContents(node);r.collapse(true);
 const s=getSelection();s.removeAllRanges();s.addRange(r);
 node.scrollIntoView({block:'nearest'});
}
function current(editor){
 const node=getSelection().anchorNode;
 if(!node||!editor.contains(node))return null;
 return node.nodeType===1?node:node.parentElement;
}
function toc(editor){
 const list=document.createElement('nav');list.className='note-toc';list.contentEditable='false';
 const label=document.createElement('strong');label.textContent='Contents';list.append(label);
 editor.querySelectorAll(heading).forEach((h,i)=>{
  if(!h.textContent.trim())return;
  const a=document.createElement('a');a.href='#section-'+i;a.textContent=h.textContent;
  a.style.marginLeft=(Number(h.tagName[1])-1)+'em';list.append(a);
 });
 if(!list.querySelector('a'))list.append(document.createTextNode('Add headings using the paragraph menu.'));
 return list;
}
export function updateContents(editor){
 for(const menu of editor.querySelectorAll('nav.note-toc')){
  menu.contentEditable='false';const next=toc(editor);if(menu.innerHTML!==next.innerHTML)menu.replaceWith(next);
 }
}
const esc=text=>{const el=document.createElement('div');el.textContent=text;return el.innerHTML;};
function table(rows,header){
 return '<table><tbody>'+rows.map((cells,i)=>{
  const tag=header&&!i?'th':'td';
  return '<tr>'+cells.map(cell=>'<'+tag+'>'+(esc(cell)||'<br>')+'</'+tag+'>').join('')+'</tr>';
 }).join('')+'</tbody></table>';
}
function richText(text){
 const lines=text.replace(/\r/g,'').split('\n');
 if(lines.length>1&&text.includes('\t')&&lines.filter(s=>s.trim()).every(line=>line.includes('\t'))){
  return table(lines.filter(Boolean).map(line=>line.split('\t')),false);
 }
 if(/\.{3,}\s*\d+\s*$/m.test(text))return '<pre>'+esc(text)+'</pre>';
 if(!/^(?:#{1,6} |[-*+] |[0-9]+[.)] |[>|]|~~~|===|---|\x60{3})/m.test(text))return '';
 let html='';
 for(let i=0;i<lines.length;i++){
  const line=lines[i],h=line.match(/^(#{1,6})\s+(.+)/),list=line.match(/^\s*([-*+]|\d+[.)])\s+(.*)/);
  if(h){html+='<h'+h[1].length+'>'+esc(h[2])+'</h'+h[1].length+'>';continue;}
  if(/^(\x60{3}|~~~)/.test(line)){
   const code=[];while(++i<lines.length&&!lines[i].startsWith(line.slice(0,3)))code.push(lines[i]);
   html+='<pre><code>'+esc(code.join('\n'))+'</code></pre>';continue;
  }
  if(line.includes('|')&&/^\s*\|?\s*:?-{3,}/.test(lines[i+1]||'')){
   const cells=l=>l.trim().replace(/^\||\|$/g,'').split('|').map(s=>s.trim());
   const rows=[cells(line)];i++;while(lines[i+1]?.includes('|'))rows.push(cells(lines[++i]));
   html+=table(rows,true);continue;
  }
  if(list){
   const ordered=/^\d/.test(list[1]),tag=ordered?'ol':'ul',re=ordered?/^\s*\d+[.)]\s+(.*)/:/^\s*[-*+]\s+(.*)/;
   html+='<'+tag+'>';do{
    html+='<li>'+esc(lines[i].match(re)[1].replace(/^\[([ xX])\] /,(_,x)=>x===' '?'☐ ':'☑ '))+'</li>';
   }while(re.test(lines[i+1]||'')&&++i);
   html+='</'+tag+'>';continue;
  }
  if(/^---+$/.test(line)){html+='<hr>';continue;}
  if(/^>/.test(line)){html+='<blockquote>'+esc(line.slice(1))+'</blockquote>';continue;}
  html+='<p>'+(esc(line)||'<br>')+'</p>';
 }
 return html;
}
export function pasteBlocks(data,text,sanitize){
 const rich=data.getData('text/html');
 if(rich&&(/<(?:p|span|div)\b[^>]*\bstyle\s*=/i.test(rich)||/<(?:table|ul|ol|mark|u|del|s|h[1-6]|pre|blockquote|code|strong|em|b|i|sub|sup|nav|details|dl|hr|a|figure)\b/i.test(rich))){
  const t=document.createElement('template');t.innerHTML=sanitize(rich);
  for(const el of t.content.querySelectorAll('img,video,audio,source,track,object,iframe,svg,link,style,form'))el.remove();
  for(const el of t.content.querySelectorAll('*')){
   for(const attr of [...el.attributes])if(!['colspan','rowspan','href','style','start','title','class'].includes(attr.name))el.removeAttribute(attr.name);
   if(!['math','pipeline','note-toc','note-page-break'].includes(el.className))el.removeAttribute('class');
   if(el.hasAttribute('href')&&!/^(https?:|mailto:|#)/i.test(el.getAttribute('href')))el.removeAttribute('href');
  }
  if(t.content.textContent.trim())return t.innerHTML;
 }
 return richText(text);
}
export function installBlocks({editor,insert,editable,scheduleNoteSave,toast}){
 const panel=$('blockMenu');
 const select=$('addBlock');
 select.onchange=()=>{
  const type=select.value,label=select.selectedOptions[0].textContent;select.value='';
  if(!type||!editable())return;
  if(type==='contents'){
   const old=editor.querySelector('nav.note-toc');
   if(old){updateContents(editor);scheduleNoteSave();toast('Table of contents updated.','ok',2000);return;}
   const outline=toc(editor);
   editor.prepend(outline);
   toast(editor.querySelector(heading)?'Table of contents inserted.':'Contents inserted. Add headings to fill it in.','ok',2800);
   if(!outline.nextSibling)editor.insertAdjacentHTML('beforeend','<p><br></p>');
   scheduleNoteSave();return;
  }
  const blocks={
   table:table([['Heading','Heading','Heading'],['','',''],['','','']],true),
   code:'<pre><code>Code</code></pre>',callout:'<blockquote><strong>Note</strong><p>Write here…</p></blockquote>',
   checklist:'<ul><li>☐ Task</li></ul>',details:'<details open><summary>Section</summary><p>Details</p></details>',
   quote:'<blockquote>Quote</blockquote>',divider:'<hr>',page:'<hr class="note-page-break">',
   definition:'<dl><dt>Term</dt><dd>Definition</dd></dl>'
  };
  if(blocks[type]){insert(blocks[type]+'<p><br></p>');toast(label+' inserted.','ok',1900);}
 };
 editor.addEventListener('click',e=>{
  const link=e.target.closest('.note-toc a');
  if(!link)return;e.preventDefault();
  const dest=editor.querySelectorAll(heading)[Number(link.getAttribute('href').slice(9))];
  if(dest){editor.focus();caret(dest);dest.scrollIntoView({block:'nearest'});}
 });
 let cell;
 document.addEventListener('selectionchange',()=>{
  const node=current(editor);if(!node)return;
  cell=node.closest('td,th');panel.hidden=!cell;
 });
 panel.addEventListener('mousedown',event=>event.preventDefault());
 panel.onclick=event=>{
  const op=event.target.dataset.cell;
  if(!op||!cell||!editor.contains(cell))return;
  const row=cell.parentElement,grid=cell.closest('table'),i=cell.cellIndex;
  if(op==='removeRow'&&grid.rows.length===1){toast('Keep at least one row.','info');return;}
  if(op==='removeColumn'&&!Array.from(grid.rows).every(r=>r.cells.length>1)){toast('Keep at least one column.','info');return;}
  if(op==='row')addRow(row);
  if(op==='column')for(const r of grid.rows)r.insertCell(Math.min(i+1,r.cells.length)).innerHTML='<br>';
  if(op==='removeRow'&&grid.rows.length>1)row.remove();
  if(op==='removeColumn'&&Array.from(grid.rows).every(r=>r.cells.length>1))for(const r of grid.rows)r.cells[i]?.remove();
  panel.hidden=true;scheduleNoteSave();
  toast(({row:'Row added.',column:'Column added.',removeRow:'Row removed.',removeColumn:'Column removed.'})[op],'ok',1700);
 };
 function addRow(row){
  const next=row.closest('table').insertRow(row.rowIndex+1);
  for(let i=0;i<row.cells.length;i++)next.insertCell().innerHTML='<br>';
  return next.cells[0];
 }
 editor.addEventListener('keydown',event=>{
  if(event.isComposing||editor.contentEditable!=='true')return;
  const node=current(editor);if(!node)return;
  if(event.key==='Enter'&&(event.ctrlKey||event.metaKey)){
   const parent=node.closest('table,pre,blockquote,details,ul,ol');
   if(parent){event.preventDefault();const p=document.createElement('p');p.innerHTML='<br>';parent.after(p);caret(p);scheduleNoteSave();}return;
  }
  if(event.key!=='Tab'||event.ctrlKey||event.altKey||event.metaKey)return;
  event.preventDefault();event.stopPropagation();
  const back=event.shiftKey,td=node.closest('td,th');
  if(td){
   const cells=[...td.closest('table').querySelectorAll('th,td')];
   const next=cells[cells.indexOf(td)+(back?-1:1)];
   caret(next||(back?td:addRow(td.parentElement)));
  }else if(node.closest('pre')){
   if(!back)document.execCommand('insertText',false,'    ');
   else {const s=getSelection(),n=s.anchorNode,i=s.anchorOffset;if(n.nodeType===3&&n.data.slice(Math.max(0,i-4),i)==='    '){n.deleteData(i-4,4);s.collapse(n,i-4);}}
  }else if(node.closest('li'))document.execCommand(back?'outdent':'indent');
  else{
   let p=node.closest('p,h1,h2,h3,h4,h5,h6,div');
   if(!p||p===editor){
    document.execCommand('formatBlock',false,'p');
    p=current(editor)?.closest('p,div');
    if(!p||p===editor){p=document.createElement('p');p.innerHTML='<br>';editor.append(p);caret(p);}
   }
   if(!getSelection().rangeCount)caret(p);
   const r=getSelection().getRangeAt(0);
   const blocks=r.collapsed?[p]:Array.from(editor.querySelectorAll('p,div,h1,h2,h3,h4,h5,h6')).filter(b=>r.intersectsNode(b)&&!b.querySelector('p,div'));
   for(const b of blocks)b.style.textIndent=Math.min(8,Math.max(0,(parseInt(b.style.textIndent)||0)+(back?-2:2)))+'em';
  }
  scheduleNoteSave();
 });
}
