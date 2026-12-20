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
 let saved;
 function remember(){
  const s=getSelection();
  if(s.rangeCount&&editor.contains(s.anchorNode)&&editor.contains(s.focusNode))saved=s.getRangeAt(0).cloneRange();
 }
 document.addEventListener('selectionchange',remember);
 toggle.onclick=()=>{
  panel.hidden=!panel.hidden;toggle.setAttribute('aria-expanded',String(!panel.hidden));
  if(!panel.hidden)panel.scrollIntoView({block:'nearest'});
 };
 panel.addEventListener('mousedown',e=>{remember();if(e.target.closest('button'))e.preventDefault();});
 function restore(){
  if(!editable())return;
  const s=getSelection(),range=saved&&editor.contains(saved.commonAncestorContainer)?saved:null;
  editor.focus();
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
   if(cmd==='noteFont')document.execCommand('fontName',false,value);
   else if(cmd==='noteColor')document.execCommand('foreColor',false,value);
   else if(cmd==='noteBg')document.execCommand('hiliteColor',false,value);
   else document.execCommand(cmd,false);
  }
  remember();scheduleNoteSave();
 }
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
