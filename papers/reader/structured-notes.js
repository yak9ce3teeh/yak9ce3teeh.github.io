import katex from './assets/vendor/katex/katex.mjs';
const $=id=>document.getElementById(id);
const selector='span.math,pre.math,pre.pipeline';
function structure(kind,source){
 const inline=kind==='inline',math=kind!=='pipeline';
 const node=document.createElement(inline?'span':'pre'),mark=inline?'$':'$$';
 node.className=math?'math':'pipeline';
 node.textContent=math?mark+source+mark:source;
 return node;
}
function parse(raw){
 const text=raw.trim();
 for(const [a,b,type] of [['$$','$$','display'],['\\[','\\]','display'],['\\(','\\)','inline'],['$','$','inline']]){
  if(text.length>a.length+b.length&&text.startsWith(a)&&text.endsWith(b)){
   const source=text.slice(a.length,-b.length).trim();
   if(a==='$'&&source.includes('$'))continue;
   if(source)return {source,type};
  }
 }
}
function equation(value,display){
 if(!value||value.length>6000)throw Error('Use 1–6,000 characters.');
 // Only locally rendered MathML enters the preview. Persist the original TeX, never renderer markup.
 const html=katex.renderToString(value,{displayMode:display,output:'mathml',trust:false,strict:'error',
  throwOnError:true,maxSize:20,maxExpand:300,globalGroup:false});
 const template=document.createElement('template');template.innerHTML=html;
 return template.content.querySelector('math');
}
function typeset(node,exporting=false){
 if(node.classList.contains('pipeline'))return;
 const parsed=parse(node.textContent);
 if(!parsed)return;
 const math=equation(parsed.source,node.tagName==='PRE');
 if(!math)return;
 if(exporting){node.replaceChildren(math);return;}
 const host=document.createElement('span');host.textContent=node.textContent;
 // Light DOM remains selectable TeX for copying, independent of the rendering engine.
 host.attachShadow({mode:'open'}).append(math);node.replaceChildren(host);
 node.setAttribute('contenteditable','false');node.title='Double-click to edit LaTeX';
}
export function noteSource(editor){
 if(!editor.querySelector(selector))return editor.innerHTML;
 const copy=editor.cloneNode(true);
 for(const node of copy.querySelectorAll(selector)){
  if(node.classList.contains('math'))node.textContent=node.textContent;
  node.removeAttribute('contenteditable');node.removeAttribute('title');
 }
 return copy.innerHTML;
}
export function typesetExport(root){
 for(const node of root.querySelectorAll(selector))try{typeset(node,true);}catch{}
}
export function installStructures({state,editor,insert,ready,selection,clearSelection,toast,scheduleNoteSave}){
 const dialog=$('structureDialog'),kind=$('structureType'),source=$('structureSource'),preview=$('structurePreview');
 let target=null,page=null,note=null;
 const rendered=new WeakMap();
 function refresh(){
  for(const el of editor.querySelectorAll(selector)){
   if(rendered.get(el)===el.textContent)continue;
   rendered.set(el,el.textContent);
   try{typeset(el);}catch{el.title='LaTeX source · double-click to edit';}
  }
 }
 new MutationObserver(refresh).observe(editor,{subtree:true,childList:true,characterData:true});refresh();
 function showPreview(){
  const pipe=kind.value==='pipeline',value=source.value.trim();
  $('sourceTitle').textContent=pipe?'Steps, arrows or preformatted text':'LaTeX';
  source.placeholder=pipe?'Input → Encoder → Policy → Action':'\\pi(a\\mid s) = \\frac{e^{z_a}}{\\sum_i e^{z_i}}';
  $('structureHint').textContent=pipe?'Line breaks and indentation are preserved. Double-click the block to edit.':'Double-click a formula to edit it. For exact PDF typesetting use Quote layout.';
  preview.replaceChildren();$('applyStructure').disabled=!value;
  if(!value){preview.textContent='Preview';return;}
  try{
   if(pipe){const pre=document.createElement('pre');pre.textContent=source.value;preview.append(pre);}
   else preview.append(equation(parse(value)?.source||value,kind.value==='display'));
  }catch(e){preview.textContent=e.message.slice(0,220);$('applyStructure').disabled=true;}
 }
 function open(type,raw='',existing=null,pageIndex=null){
  if(!ready())return;
  const parsed=parse(raw);
  note=state.selectedNote;target=existing;page=pageIndex;
  kind.value=type==='pipeline'?type:parsed?.type||type;
  source.value=type==='pipeline'?raw:parsed?.source||raw.trim();
  $('structurePage').textContent=page?'Page '+page:'';
  $('applyStructure').textContent=target?'Update':'Insert';
  $('structureTitle').textContent=target?'Edit block':'Add to note';
  showPreview();dialog.showModal();source.focus();
 }
 function fromDocument(type){
  const info=selection(),item=info?.pages?.[0];
  let text=info?.text||'';
  if(!text&&editor.contains(getSelection()?.anchorNode))text=getSelection().toString();
  const page=item&&!state.readingText?item.pageIndex+1:null;
  if(item)clearSelection();
  open(type||(/→|->|⇒/.test(text)?'pipeline':'display'),text,null,page);
 }
 $('btnFormula').onclick=()=>fromDocument('display');
 $('btnPipeline').onclick=()=>fromDocument('pipeline');
 $('selPopup').querySelector('[data-act="structured"]').onclick=()=>fromDocument();
 $('structureSample').onclick=()=>{source.value=source.placeholder;showPreview();source.focus();};
 $('cancelStructure').onclick=()=>dialog.close();
 kind.onchange=showPreview;source.oninput=showPreview;
 editor.addEventListener('dblclick',event=>{
  const el=event.target.closest(selector);
  if(!el||editor.contentEditable!=='true')return;
  const type=el.classList.contains('pipeline')?'pipeline':el.tagName==='PRE'?'display':'inline';
  open(type,el.textContent,el);
 });
 $('structureForm').onsubmit=e=>{
  e.preventDefault();
  if(note!==state.selectedNote||target&&!editor.contains(target)||!ready()){dialog.close();toast('The note changed. Choose the block again.','info');return;}
  const v=kind.value==='pipeline'?source.value:parse(source.value)?.source||source.value.trim();
  const node=structure(kind.value,v);dialog.close();
  if(target){
   // contenteditable=false math can cause insertHTML to edit the next paragraph.
   target.replaceWith(node);
   editor.focus();
   const caret=document.createRange();caret.setStartAfter(node);caret.collapse(true);
   const sel=getSelection();sel.removeAllRanges();sel.addRange(caret);
   scheduleNoteSave();toast(kind.value==='pipeline'?'Pipeline updated.':'Formula updated.','ok',2000);return;
  }
  const credit=page?'<div class="src"><a href="#page='+page+'">Page '+page+'</a></div>':'';
  insert(node.outerHTML+credit+(kind.value==='inline'&&!credit?'&#8203;':'<p><br></p>'),!!page);
  toast(kind.value==='pipeline'?'Pipeline inserted.':'Formula inserted.','ok',2000);
 };
 return text=>{
  const data=parse(text);if(!data||data.source.length>6000)return false;
  try{equation(data.source,data.type==='display');}catch{return false;}
  insert(structure(data.type,data.source).outerHTML+(data.type==='inline'?'&#8203;':'<p><br></p>'));return true;
 };
}
