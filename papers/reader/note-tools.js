import {installBlocks,pasteBlocks,updateContents} from './blocks.js?v=feedback1';
import {installPick} from './figure-picker.js';
import {installStructures,noteSource,typesetExport} from './structured-notes.js?v=feedback1';
import {installFormat} from './note-format.js?v=book1';
// Only locally encoded bitmap images enter drafts. Never fetch a pasted HTML image URL.
export const hasNoteImage=html=>/<img\b[^>]*\bsrc=["']data:image\//i.test(html||'');
const MAX_SIDE=1900,MAX_INPUT=16*1024*1024,IMAGE_BUDGET=2800000;
const imageType=/^image\/(?:png|jpeg|webp)$/i;
const $=id=>document.getElementById(id);

function bitmapUrl(source,x,y,width,height){
 const canvas=document.createElement('canvas');
 let scale=Math.min(1,MAX_SIDE/Math.max(width,height));
 for(let attempt=0;attempt<4;attempt++){
  canvas.width=Math.max(1,Math.round(width*scale));
  canvas.height=Math.max(1,Math.round(height*scale));
  const ctx=canvas.getContext('2d');
  ctx.drawImage(source,x,y,width,height,0,0,canvas.width,canvas.height);
  const url=canvas.toDataURL('image/webp',.92);
  if(url.startsWith('data:image/')&&url.length<=950000)return url;
  scale*=.74;
 }
 throw Error('Choose a smaller image or clip a smaller area.');
}

export function installNoteTools({state,currentNote,newNote,showTab,goToPage,selection,clearSelection,
 scheduleNoteSave,flushNoteSave,toast,sanitizeHtml}){
 const editor=$('noteEditor'),clip=$('btnClip'),scroll=$('pdfScroll');
 let caret=null,drag=null,encoding=false;
 const ready=()=>state.draftsReady;
 const remember=()=>{
  const sel=window.getSelection();
  if(sel?.rangeCount&&editor.contains(sel.anchorNode)&&editor.contains(sel.focusNode))
   caret={id:state.selectedNote,range:sel.getRangeAt(0).cloneRange()};
 };
 document.addEventListener('selectionchange',remember);
 function editable(){
  if(!ready())return false;
  showTab('notes');
  if(!currentNote()||currentNote().readOnly)newNote();
  return true;
 }
 function insert(html,append=false){
  if(!editable())return;
  const selected=!append&&caret&&caret.id===state.selectedNote&&editor.contains(caret.range.commonAncestorContainer)?caret.range:null;
  editor.focus();
  const range=selected||document.createRange();
  if(!selected){range.selectNodeContents(editor);range.collapse(false);}
  const sel=window.getSelection();sel.removeAllRanges();sel.addRange(range);
  const safe=sanitizeHtml(html);
  let inserted=false;
  // Chromium merges the first pasted block into the current line, losing pre/heading semantics.
  const separate=editor.textContent.trim()&&/^\s*<(?:pre|h[1-6])\b/i.test(safe);
  try{inserted=document.execCommand('insertHTML',false,(separate?'<br>':'')+safe);}catch{}
  if(!inserted){
   const fragment=range.createContextualFragment(safe),last=fragment.lastChild;
   if(!last)return;
   range.deleteContents();range.insertNode(fragment);range.setStartAfter(last);range.collapse(true);
   sel.removeAllRanges();sel.addRange(range);
  }
  if(append){
   const end=document.createRange();end.selectNodeContents(editor);end.collapse(false);
   sel.removeAllRanges();sel.addRange(end);
   editor.scrollTop=editor.scrollHeight;
  }
  remember();scheduleNoteSave();
  const box=sel.rangeCount&&sel.getRangeAt(0).getBoundingClientRect();
  if(box&&box.height&&box.bottom>editor.getBoundingClientRect().bottom)
   editor.scrollTop+=box.bottom-editor.getBoundingClientRect().bottom+24;
 }
 function pageLink(page){
  const link=document.createElement('a');
  link.href='#page='+page;link.textContent='Page '+page;
  link.title='Jump to the source page';
  return link;
 }
 function quoteSelection(){
  const info=selection();
  if(!info?.pages?.length||!ready())return;
  const html=info.pages.map(item=>{
   const block=document.createElement('blockquote');
   block.className='quote-block';
   block.textContent=item.text.trim().replace(/(\p{L})-\s*\n\s*(?=\p{Ll})/gu,'$1').replace(/\s+/g,' ');
   const credit=document.createElement('div');credit.className='src';
   if(state.readingText)credit.textContent=state.paper?.title||'Reading';
   else credit.append(pageLink(item.pageIndex+1));
   block.append(credit);return block.outerHTML;
  }).join('');
  clearSelection();insert(html+'<p><br></p>',true);
  toast('Excerpt added to your note.','ok');
 }
 $('selPopup').querySelector('[data-act="excerpt"]').addEventListener('click',quoteSelection);
 editor.addEventListener('click',event=>{
  const link=event.target.closest('a[href^="#page="]');
  if(!link)return;
  const match=link.getAttribute('href').match(/^#page=(\d+)$/);
  if(match&&state.pdf){event.preventDefault();goToPage(Number(match[1]));}
 });
 function addImage(url,page,label='PDF excerpt'){
  const used=state.notes.reduce((n,note)=>{
   const html=note.id===state.selectedNote?editor.innerHTML:note.html;
   return n+(hasNoteImage(html)?html.length:0);
  },0);
  if(used+url.length>IMAGE_BUDGET)throw Error('Image limit for this document reached. Export the note or use a smaller clip.');
  const figure=document.createElement('figure'),img=document.createElement('img');
  img.alt=page?label+', page '+page:'Note image';img.src=url;
  figure.className='note-figure';figure.append(img);
  if(page){
   const caption=document.createElement('figcaption');caption.append(label+' · ',pageLink(page));figure.append(caption);
  }
  insert(figure.outerHTML+'<p><br></p>',!!page);
  toast('Image added to your note.','ok');
 }
 async function attach(file){
  if(!file||!ready())return;
  if(encoding){toast('Wait for the previous image to finish.','info');return;}
  if(!imageType.test(file.type)||file.size>MAX_INPUT){toast('Choose a PNG, JPEG or WebP up to 16 MiB.','error');return;}
  encoding=true;
  const id=state.selectedNote;
  let bitmap;
  try{
   bitmap=await createImageBitmap(file);
   if(id!==state.selectedNote||!ready())throw Error('The note changed. Insert the image again.');
   addImage(bitmapUrl(bitmap,0,0,bitmap.width,bitmap.height));
  }catch(e){toast(e.message||'Could not insert the image.','error');}
  finally{bitmap?.close();encoding=false;}
 }
 $('btnImage').addEventListener('click',()=>{if(ready())$('noteImage').click();});
 $('noteImage').addEventListener('change',e=>{void attach(e.target.files[0]);e.target.value='';});
 const pasteMath=installStructures({state,editor,insert,ready,selection,clearSelection,toast,scheduleNoteSave});
 document.execCommand('defaultParagraphSeparator',false,'p');
 installBlocks({editor,insert,editable,scheduleNoteSave,toast});
 installFormat({editor,editable,insert,scheduleNoteSave,toast,exportDocument});
 function paste(data){
  if(!data||!ready())return;
  remember();
  const file=Array.from(data.files||[]).find(f=>imageType.test(f.type));
  if(file)return void attach(file);
  const text=data.getData('text/plain');
  if(text&&pasteMath(text))return;
  const rich=pasteBlocks(data,text,sanitizeHtml);
  if(rich){insert(rich);return;}
  if(!text){toast('Paste text or a PNG, JPEG or WebP image.','info');return;}

  const span=document.createElement('span');span.textContent=text;
  insert(span.innerHTML.replace(/\r?\n/g,'<br>'));
 }
 editor.addEventListener('paste',e=>{e.preventDefault();paste(e.clipboardData);});
 editor.addEventListener('dragover',e=>{e.preventDefault();editor.classList.add('drop-ready');});
 editor.addEventListener('dragleave',()=>editor.classList.remove('drop-ready'));
 editor.addEventListener('drop',e=>{
  e.preventDefault();editor.classList.remove('drop-ready');paste(e.dataTransfer);
 });
 editor.addEventListener('keydown',e=>{
  if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='s'){e.preventDefault();void flushNoteSave();}
 });
 function exportDocument(){
  if(!currentNote()){toast('Write or select a note first.','info');return;}
  const title=document.createElement('h1');title.textContent=state.paper.title;
  const copy=document.createElement('template');
  updateContents(editor);
  copy.innerHTML=sanitizeHtml(noteSource(editor));typesetExport(copy.content);
  copy.content.querySelectorAll('h1,h2,h3,h4,h5,h6').forEach((el,i)=>el.id='section-'+i);
  for(const a of copy.content.querySelectorAll('a[href^="#page="]')){
   // Never copy a private session fragment or a local bridge URL into an export.
   const page=a.getAttribute('href').slice(6);
   if(state.cloudOrigin&&/^\d+$/.test(page))a.href=location.origin+'/papers/reader/?id='+state.fileId+'&page='+page;
   else a.removeAttribute('href');
  }
  const html=copy.innerHTML;
  const body='<!doctype html><html lang="en"><meta charset="utf-8">'+
   '<meta name="viewport" content="width=device-width,initial-scale=1">'+
   '<meta http-equiv="Content-Security-Policy" content="default-src &#39;none&#39;; img-src data:; style-src &#39;unsafe-inline&#39;">'+
   '<title>Paper Library note</title><style>body{font:17px/1.65 system-ui;max-width:760px;padding:24px;margin:auto;overflow-wrap:anywhere}img{max-width:100%}nav a{display:block}table{border-collapse:collapse}td,th{border:1px solid #ccc;padding:.4em}blockquote{border-left:3px solid #1268da;padding-left:1em}figure{margin:1em 0}pre{white-space:pre-wrap;overflow-wrap:anywhere}pre.math{text-align:center;font-size:1.15em}pre.pipeline{padding:12px;background:#eef5ff}.note-page-break{break-after:page}figure,pre,blockquote{break-inside:avoid}@page{size:A4;margin:20mm}@media print{body{padding:0}.note-page-break{visibility:hidden;border:none}}</style><body>'+
   title.outerHTML+html+'</body></html>';
  return body;
 }
 $('btnNoteExport').addEventListener('click',async()=>{
  const body=exportDocument();if(!body)return;
  const a=document.createElement('a');a.download='paper-'+state.fileId+'-note.html';
  a.href=URL.createObjectURL(new Blob([body],{type:'text/html;charset=utf-8'}));
  a.click();setTimeout(()=>URL.revokeObjectURL(a.href),8000);
  toast('HTML download started.','ok',2400);
  await flushNoteSave({silent:true});
 });

 async function capture(p,rect,label){
  if(!ready()||!p?.canvas||!p.viewport)throw Error('Wait for the page to finish rendering.');
  const [x,y,right,bottom]=rect,v=p.viewport,w=right-x,h=bottom-y;
  const selected=state.selectedNote;
  if(!(w>0&&h>0))throw Error('No visible area selected.');
  // Re-render a bounded region at print-like resolution, independent of the screen zoom.
  const s=Math.min(3/(v.scale||1),MAX_SIDE/Math.max(w,h));
  const bitmap=document.createElement('canvas');
  bitmap.width=Math.ceil(w*s);bitmap.height=Math.ceil(h*s);
  const page=await state.pdf.getPage(p.num);
  await page.render({canvasContext:bitmap.getContext('2d'),viewport:v,transform:[s,0,0,s,-s*x,-s*y]}).promise;
  if(!ready()||selected!==state.selectedNote)throw Error('The note changed. Select the figure again.');
  addImage(bitmapUrl(bitmap,0,0,bitmap.width,bitmap.height),p.num,label);
 }
 installPick({state,scroll,ready,clearSelection,toast,capture,setClip});
 $('selPopup').querySelector('[data-act="layout"]').onclick=async()=>{
  const pages=selection()?.pages;
  if(pages?.length!==1){toast('Choose part of one page to preserve its layout.','info');return;}
  const {pageIndex,rects}=pages[0],p=state.pages[pageIndex];
  if(!rects?.length||!p?.viewport)return;
  const v=p.viewport,regions=rects.map(([x1,y1,x2,y2])=>[...v.convertToViewportPoint(x1,y1),...v.convertToViewportPoint(x2,y2)]);
  const xs=regions.flatMap(r=>[r[0],r[2]]),ys=regions.flatMap(r=>[r[1],r[3]]),pad=4*v.scale;
  const r=[Math.max(0,Math.min(...xs)-pad),Math.max(0,Math.min(...ys)-pad),Math.min(v.width,Math.max(...xs)+pad),Math.min(v.height,Math.max(...ys)+pad)];
  clearSelection();
  try{await capture(p,r,'Layout');}catch(e){toast(e.message,'error');}
 };
 // Capture a region of the rendered PDF page only. No desktop or tab capture permission.
 const active=()=>clip.getAttribute('aria-pressed')==='true';
 function setClip(value){
  clip.setAttribute('aria-pressed',String(value));scroll.classList.toggle('clip-mode',value);
  drag?.rect.remove();drag=null;
  if(value){
   clearSelection();window.getSelection()?.removeAllRanges();
   toast('Drag around a figure on one PDF page. Press Esc to cancel.','info');
  }
 }
 clip.addEventListener('click',()=>{
  if(!state.pdf||!ready()){toast('Wait for the PDF to load.','info');return;}
  setClip(!active());
 });
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&active())setClip(false);});
 scroll.addEventListener('pointerdown',e=>{
  if(!active()||drag||e.button!==0)return;
  const wrapper=e.target.closest('.pdf-page'),page=state.pages[Number(wrapper?.dataset.page)-1];
  if(!page?.canvas)return;
  e.preventDefault();e.stopPropagation();
  const rect=document.createElement('div');rect.className='clip-rectangle';wrapper.append(rect);
  drag={rect,page,x:e.clientX,y:e.clientY,pointer:e.pointerId};
  scroll.setPointerCapture(e.pointerId);
 },true);
 function bounds(e){
  const b=drag.page.canvas.getBoundingClientRect();
  const x=Math.max(b.left,Math.min(e.clientX,drag.x)),y=Math.max(b.top,Math.min(e.clientY,drag.y));
  return {b,x:x-b.left,y:y-b.top,w:Math.min(b.right,Math.max(e.clientX,drag.x))-x,h:Math.min(b.bottom,Math.max(e.clientY,drag.y))-y};
 }
 scroll.addEventListener('pointermove',e=>{
  if(drag?.pointer!==e.pointerId)return;
  const {x,y,w,h}=bounds(e);
  Object.assign(drag.rect.style,{left:x+'px',top:y+'px',width:w+'px',height:h+'px'});
 });
 scroll.addEventListener('pointerup',e=>{
  if(drag?.pointer!==e.pointerId)return;
  e.preventDefault();e.stopPropagation();
  try{
   const {b,x,y,w,h}=bounds(e),{canvas,num}=drag.page;
   if(w<6||h<6)throw Error('Drag a larger rectangle to clip a figure.');
   const dx=canvas.width/b.width,dy=canvas.height/b.height;
   addImage(bitmapUrl(canvas,x*dx,y*dy,w*dx,h*dy),num);
  }catch(error){toast(error.message,'error');}
  finally{setClip(false);}
 },true);
 scroll.addEventListener('pointercancel',()=>setClip(false));
 scroll.addEventListener('lostpointercapture',()=>{if(drag)setClip(false);});
}
