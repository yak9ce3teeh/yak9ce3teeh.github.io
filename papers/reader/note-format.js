const $=id=>document.getElementById(id);
const color=/^(?:#[\da-f]{3,8}|rgba?\([\d., %]+\)|transparent|black|white|red|blue|green)$/i;
const permitted={
 'color':color,'background-color':color,'text-align':/^(left|right|center|justify)$/,
 'font-family':/^["']?(Arial|Georgia|Times New Roman|Cambria|Consolas|Microsoft YaHei|SimSun)["']?$/i,
 'font-size':/^(?:[89]|[123]\d|4[0-8])(?:px|pt)$/,
 'line-height':/^(?:1|1\.15|1\.5|1\.75|2|2\.5)$/,
 'margin-bottom':/^(0|4|6|8|12|18|24)(pt|px)$/,
 'text-indent':/^(0|2|4|6|8)(em|px)$/,
 'margin-left':/^(0|1|2|3|4|5|6|7|8)(em|px)$/,
 'font-style':/^(italic|normal)$/,'font-weight':/^(normal|bold|[1-9]00)$/,
 'text-decoration':/^(underline|line-through|none)$/
};
export function safeNoteStyle(style){
 const out=[];
 for(const field of style.split(';')){
  const i=field.indexOf(':');if(i<0)continue;
  const key=field.slice(0,i).trim().toLowerCase(),value=field.slice(i+1).trim();
  if(Object.hasOwn(permitted,key)&&permitted[key].test(value))out.push(key+': '+value);
 }
 return out.join('; ');
}

export function installFormat({editor,editable,insert,scheduleNoteSave,toast,exportDocument}){
 const panel=$('formatPanel'),toggle=$('btnFormat');
 let saved,noteId;
 function remember(){
  const s=getSelection();
  if(s.rangeCount&&editor.contains(s.anchorNode)&&editor.contains(s.focusNode)){
   saved=s.getRangeAt(0).cloneRange();
   noteId=editor.dataset.noteId;
  }
 }
 document.addEventListener('selectionchange',remember);
 toggle.onclick=()=>{
  panel.hidden=!panel.hidden;toggle.setAttribute('aria-expanded',String(!panel.hidden));
  if(!panel.hidden)panel.scrollIntoView({block:'nearest'});
 };
 panel.addEventListener('mousedown',e=>{remember();if(e.target.closest('button'))e.preventDefault();});
 function restore(){
  if(!editable())return;
  const s=getSelection(),range=saved&&noteId===editor.dataset.noteId&&editor.contains(saved.commonAncestorContainer)?saved:null;
  editor.focus({preventScroll:true});
  if(range){s.removeAllRanges();s.addRange(range);}
  if(!s.rangeCount||!editor.contains(s.anchorNode))return;
  return s.getRangeAt(0);
 }
 const block='p,div,h1,h2,h3,h4,h5,h6,li,blockquote,pre';
 function paragraphs(range){
  const blocks=Array.from(editor.querySelectorAll(block)).filter(el=>
   range.intersectsNode(el)&&!el.querySelector(block)&&!el.closest('figure,.math,.pipeline'));
  const start=range.startContainer.nodeType===1?range.startContainer:range.startContainer.parentElement;
  if(!blocks.length&&!start.closest('figure,.math,.pipeline')){
   document.execCommand('formatBlock',false,'p');
   const current=getSelection().getRangeAt(0);
   blocks.push(...Array.from(editor.querySelectorAll(block)).filter(el=>current.intersectsNode(el)&&!el.querySelector(block)&&!el.closest('figure,.math,.pipeline')));
  }
  return blocks;
 }
 function apply(cmd,value){
  const range=restore();if(!range)return;
  if(cmd==='page'||cmd==='rule'){
   insert('<hr'+(cmd==='page'?' class="note-page-break"':'')+'><p><br></p>');return;
  }
  if(['noteLine','noteAfter','noteAlign','indent','outdent','removeFormat'].includes(cmd)){
   for(const el of paragraphs(range)){
    if(cmd==='noteLine')el.style.lineHeight=value;
    else if(cmd==='noteAfter')el.style.marginBottom=value.replace(' ','');
    else if(cmd==='noteAlign')el.style.textAlign=value.toLowerCase();
    else if(cmd==='removeFormat')el.removeAttribute('style');
    else el.style.marginLeft=Math.max(0,Math.min(8,(parseInt(el.style.marginLeft)||0)+(cmd==='indent'?1:-1)))+'em';
   }
   if(cmd==='removeFormat')document.execCommand('removeFormat');
  }else if(cmd==='noteSize'){
   if(range.collapsed){toast('Select text to change its size.','info');return;}
   const old=new Set(editor.querySelectorAll('font[size="7"]'));
   document.execCommand('styleWithCSS',false,'false');
   document.execCommand('fontSize',false,'7');
   for(const font of editor.querySelectorAll('font[size="7"]')){
    if(old.has(font))continue;
    font.removeAttribute('size');font.style.fontSize=value+'pt';
   }
  }else{
   if(cmd==='clearText')document.execCommand('removeFormat');
   else if(cmd==='noteFont')document.execCommand('fontName',false,value);
   else if(cmd==='noteColor')document.execCommand('foreColor',false,value);
   else if(cmd==='noteBg')document.execCommand('hiliteColor',false,value);
   else document.execCommand(cmd,false);
  }
  remember();scheduleNoteSave();
 }
 bindQuickFormat({editor,apply,remember,restore,toggle,panel,toast});
 for(const b of panel.querySelectorAll('[data-format]'))b.onclick=()=>apply(b.dataset.format);
 for(const input of panel.querySelectorAll('input,select')){
  input.addEventListener('change',()=>{
   if(input.value)apply(input.id,input.value);
   if(input.tagName==='SELECT')input.value='';
  });
 }
 $('btnPrintNote').onclick=()=>{
  const html=exportDocument();if(!html)return;
  const frame=document.createElement('iframe');
  frame.title='Print note';frame.style.cssText='position:fixed;left:-200vw;top:0;width:800px;height:1000px;border:none';
  frame.onload=()=>{
   frame.contentWindow.addEventListener('afterprint',()=>frame.remove(),{once:true});
   frame.contentWindow.focus();frame.contentWindow.print();
  };
  frame.srcdoc=html;document.body.append(frame);setTimeout(()=>frame.remove(),120000);
 };
}

// Capture a range before a native select or color picker takes focus.
function bindQuickFormat({editor,apply,remember,restore,toggle,panel,toast}){
 const menu=$('noteContext'),font=menu.querySelector('[data-style=noteFont]'),size=menu.querySelector('[data-style=noteSize]');
 const colors=[...menu.querySelectorAll('input[type=color]')];
 const buttons=[...menu.querySelectorAll('[data-format]')];
 for(const option of $('noteFont').options)font.append(option.cloneNode(true));
 size.add(new Option('Size',''));
 for(let n=8;n<=48;n++)size.add(new Option(String(n),String(n)));
 let target;
 function selection(){
  const sel=getSelection();
  if(editor.contentEditable!=='true'||!sel.rangeCount||sel.isCollapsed||
   !editor.contains(sel.anchorNode)||!editor.contains(sel.focusNode)||!sel.toString().trim())return;
  const range=sel.getRangeAt(0);
  if([...editor.querySelectorAll('[contenteditable=false]')].some(el=>range.intersectsNode(el)))return;
  return range;
 }
 function close(){
  menu.hidden=true;
  target=null;
 }
 function focusSelection(){
  if(!target||target.id!==editor.dataset.noteId||target.range.collapsed||!editor.contains(target.range.commonAncestorContainer)){
   close();return false;
  }
  const sel=getSelection();
  editor.focus({preventScroll:true});sel.removeAllRanges();sel.addRange(target.range.cloneRange());
  remember();
  return true;
 }
 function readStyles(){
  const range=selection();
  if(!range){close();return;}
  target={range:range.cloneRange(),id:editor.dataset.noteId};
  const node=range.startContainer;
  const element=node.nodeType===Node.TEXT_NODE?node.parentElement:node.childNodes[range.startOffset]||node;
  const style=getComputedStyle(element.nodeType===Node.ELEMENT_NODE?element:element.parentElement);
  const family=style.fontFamily.split(',')[0].replace(/["']/g,'').trim();
  font.value=[...font.options].find(o=>o.value===family)?.value||'';
  size.value=String(Math.round(parseFloat(style.fontSize)*.75));
  for(const b of buttons)if(b.dataset.format!=='clearText')
   b.setAttribute('aria-pressed',String(document.queryCommandState(b.dataset.format)));
  for(const input of colors){
   const rgb=input.dataset.style==='noteColor'?style.color:style.backgroundColor;
   const parts=rgb.match(/\d+/g);
   input.value=parts?.length===3?'#'+parts.map(v=>Number(v).toString(16).padStart(2,'0')).join('') : $(input.dataset.style).value;
  }
 }
 function hit(event,range){
  return [...range.getClientRects()].some(r=>event.clientX>=r.left-2&&event.clientX<=r.right+2&&event.clientY>=r.top-2&&event.clientY<=r.bottom+2);
 }
 function open(event,keyboard=false){
  const range=selection();
  if(!range||(!keyboard&&(event.shiftKey||!hit(event,range))))return;
  event.preventDefault();
  remember();readStyles();
  menu.hidden=false;
  const area=range.getBoundingClientRect(),width=menu.offsetWidth,height=menu.offsetHeight;
  const x=keyboard?area.left:event.clientX;
  const y=area.bottom+height+14<=innerHeight?area.bottom+6:area.top>=height+14?area.top-height-6:(keyboard?area.bottom:event.clientY)+6;
  menu.style.left=Math.max(8,Math.min(x-12,innerWidth-width-8))+'px';
  menu.style.top=Math.max(8,Math.min(y,innerHeight-height-8))+'px';
  if(keyboard)font.focus({preventScroll:true});
 }
 editor.addEventListener('mousedown',e=>{
  if(e.button!==2||e.shiftKey)return;
  const range=selection();
  if(range&&hit(e,range))e.preventDefault();
 });
 editor.addEventListener('contextmenu',e=>open(e));
 editor.addEventListener('keydown',e=>{
  if(e.key==='ContextMenu'||(e.key==='F10'&&e.shiftKey))open(e,true);
  else if(!menu.hidden&&e.key==='Tab'){e.preventDefault();e.stopImmediatePropagation();font.focus();}
  else if(e.key!=='Escape')close();
 },true);
 menu.addEventListener('mousedown',e=>{if(e.target.closest('button'))e.preventDefault();});
 function format(cmd,value){
  if(!focusSelection())return;
  apply(cmd,value);
  readStyles();
 }
 for(const b of buttons)b.onclick=()=>format(b.dataset.format);
 for(const input of [font,size,...colors])input.onchange=()=>{
  if(input.value)format(input.dataset.style,input.value);
 };
 for(const b of menu.querySelectorAll('[data-clipboard]'))b.onclick=()=>{
  if(!focusSelection())return;
  const command=b.dataset.clipboard,ok=document.execCommand(command);
  close();
  if(ok&&command==='cut')remember();
  toast(ok?(command==='cut'?'Text cut.':'Text copied.'):'Use the keyboard shortcut to '+command+'.',ok?'ok':'info',2000);
 };
 menu.querySelector('[data-more]').onclick=()=>{
  if(!focusSelection())return;
  close();
  if(panel.hidden)toggle.click();
  restore();
  panel.scrollIntoView({block:'nearest'});
 };
 document.addEventListener('pointerdown',e=>{if(!menu.contains(e.target))close();},true);
 document.addEventListener('keydown',e=>{
  if(menu.hidden||e.key!=='Escape')return;
  e.preventDefault();focusSelection();close();
 },true);
 document.addEventListener('focusin',e=>{if(!menu.contains(e.target)&&!editor.contains(e.target))close();});
 // A font-size change can reflow and scroll the pane without a user gesture.
 document.addEventListener('wheel',e=>{if(!menu.hidden&&!menu.contains(e.target))close();},{passive:true});
 window.addEventListener('resize',close);
 document.addEventListener('visibilitychange',close);
}
