import {OPS} from 'pdfjs-dist/build/pdf.mjs';

// Replay the graphics state for positioned images, including images in Form XObjects.
// Coordinates here and in the picked rectangles are in the active PDF.js viewport.
const unit=[0,0,1,1];
function box(m,[a,b,c,d]){
 const pts=[[a,b],[a,d],[c,b],[c,d]].map(([x,y])=>m.transformPoint({x,y}));
 return [Math.min(...pts.map(p=>p.x)),Math.min(...pts.map(p=>p.y)),Math.max(...pts.map(p=>p.x)),Math.max(...pts.map(p=>p.y))];
}
const intersect=(a,b)=>[Math.max(a[0],b[0]),Math.max(a[1],b[1]),Math.min(a[2],b[2]),Math.min(a[3],b[3])];
const area=r=>(r[2]-r[0])*(r[3]-r[1]);
const hit=(r,x,y)=>r[0]<=x&&r[1]<=y&&x<=r[2]&&y<=r[3];
export function embeddedImages(ops,view){
 let m=new DOMMatrix(view.transform),clip=[0,0,view.width,view.height];
 const stack=[],images=[];
 const transform=arr=>{if(arr?.length===6)m=m.multiply(new DOMMatrix(Array.from(arr)));};
 const save=()=>stack.push([m,clip]);
 const add=matrix=>{
  const r=intersect(box(matrix,unit),clip);
  if(r[2]-r[0]>3&&r[3]-r[1]>3)images.push(r);
 };
 for(let i=0;i<ops.fnArray.length;i++){
  const op=ops.fnArray[i],a=ops.argsArray[i]||[];
  if(op===OPS.save)save();
  else if(op===OPS.restore||op===OPS.paintFormXObjectEnd||op===OPS.endGroup){
   if(stack.length)[m,clip]=stack.pop();
  }else if(op===OPS.transform)transform(a);
  else if(op===OPS.paintFormXObjectBegin){
   save();transform(a[0]);if(a[1]?.length===4)clip=intersect(clip,box(m,a[1]));
  }else if(op===OPS.beginGroup){
   save();transform(a[0]?.matrix);
  }else if(op===OPS.paintImageXObject||op===OPS.paintInlineImageXObject||op===OPS.paintImageMaskXObject)add(m);
  else if(op===OPS.paintImageXObjectRepeat){
   const [,sx,sy,xy]=a;
   for(let j=0;j+1<xy.length;j+=2)add(m.multiply(new DOMMatrix([sx,0,0,sy,xy[j],xy[j+1]])));
  }else if(op===OPS.paintInlineImageXObjectGroup){
   for(const part of a[1]||[])if(part.transform)add(m.multiply(new DOMMatrix(Array.from(part.transform))));
  }
 }
 return images.sort((a,b)=>area(a)-area(b));
}

// For vector figures and multi-panel layouts, find the nearest separated ink band.
// Rows of ordinary body text are not useful candidates. Deliberately show a preview.
function layoutBands(canvas,v){
 const w=840,h=Math.round(w*v.height/v.width);
 if(!h||h>3600)return [];
 const mini=document.createElement('canvas');mini.width=w;mini.height=h;
 const ctx=mini.getContext('2d');ctx.fillStyle='#fff';ctx.fillRect(0,0,w,h);ctx.drawImage(canvas,0,0,w,h);
 const data=ctx.getImageData(0,0,w,h).data;
 const ink=(x,y)=>{const i=(y*w+x)*4;return Math.min(data[i],data[i+1],data[i+2])<227;};
 const bands=[];
 function scan(left,right){
  let y0=-1,y1=0,x0=right,x1=0,tall=0,streak=0;
  function finish(){
   if(y0>=0&&y1-y0>26&&x1-x0>46&&tall>=19&&y1-y0<h*.84){
    const sx=v.width/w,sy=v.height/h;
    bands.push(intersect([0,0,v.width,v.height],[(x0-3)*sx,(y0-3)*sy,(x1+4)*sx,(y1+4)*sy]));
   }
   y0=-1;x0=right;x1=0;tall=0;streak=0;
  }
  for(let y=0;y<h;y++){
   let first=right,last=0,n=0;
   for(let x=left;x<right;x++)if(ink(x,y)){first=Math.min(first,x);last=x;n++;}
   if(n>=2){
    if(y0<0)y0=y;y1=y;x0=Math.min(x0,first);x1=Math.max(x1,last);
    tall=Math.max(tall,++streak);
   }else{
    streak=0;
    if(y0>=0&&y-y1>8)finish();
   }
  }
  finish();
 }
 scan(0,w);
 let gutter=0;
 for(let y=0;y<h;y++)for(let x=414;x<426;x++)if(ink(x,y)){gutter++;break;}
 if(gutter<h*.075){scan(0,420);scan(420,w);}
 return bands.sort((a,b)=>area(a)-area(b));
}

export function installPick({state,scroll,ready,clearSelection,toast,capture,setClip}){
 const toggle=document.getElementById('btnPick'),clip=document.getElementById('btnClip');
 const cache=new WeakMap(),outline=document.createElement('div');
 outline.className='image-target';
 let enabled=false,revision=0,frame=0,pending;
 function reset(){revision++;pending=null;cancelAnimationFrame(frame);frame=0;outline.remove();}
 function mode(on){
  enabled=on;reset();toggle.setAttribute('aria-pressed',String(on));
  scroll.classList.toggle('picking',on);
  if(on){setClip(false);clearSelection();toast('Point at an image and click to quote. Hold Shift for the surrounding layout. Esc cancels.','info',5500);}
 }
 toggle.addEventListener('click',()=>{if(ready()&&state.pdf)mode(!enabled);});
 clip.addEventListener('click',()=>mode(false));
 document.addEventListener('keydown',e=>{if(enabled&&e.key==='Escape')mode(false);});
 scroll.addEventListener('scroll',reset,{passive:true});
 scroll.addEventListener('pointerleave',reset);
 function candidates(p){
  if(!cache.has(p.canvas)){
   const {canvas,viewport}=p;
   cache.set(canvas,(async()=>{
    const page=await state.pdf.getPage(p.num);
    let images=[];
    try{images=embeddedImages(await page.getOperatorList(),viewport);}catch{}
    return {images,layout:()=>layoutBands(canvas,viewport)};
   })());
  }
  return cache.get(p.canvas);
 }
 async function pick(event,confirm){
  const job=++revision;
  const wrapper=event.target.closest('.pdf-page'),p=state.pages[Number(wrapper?.dataset.page)-1];
  if(!p?.rendered||!p?.canvas){outline.remove();if(confirm&&p)toast('This page is still loading. Wait for the blue outline.','info');return;}
  const {canvas,viewport:v}=p,b=canvas.getBoundingClientRect();
  const x=(event.clientX-b.left)*v.width/b.width,y=(event.clientY-b.top)*v.height/b.height;
  try{
   const data=await candidates(p);
   if(!enabled||job!==revision||canvas!==p.canvas)return;
   const image=data.images.find(r=>hit(r,x,y)&&area(r)<v.width*v.height*.92);
   const region=(!image||event.shiftKey)?(data.bands??=data.layout()).find(r=>hit(r,x,y)&&(!image||area(r)>area(image))):null;
   const r=region||image;
   if(!r){
    outline.remove();
    if(confirm)toast('No separate image here. Use Clip PDF to select the exact region.','info');
    return;
   }
   const label=region?'Layout':'Image';
   if(confirm){mode(false);await capture(p,r,label);return;}
   const parent=wrapper.getBoundingClientRect();
   outline.textContent=label+' · Click to add';
   Object.assign(outline.style,{left:(b.left-parent.left+r[0]*b.width/v.width)+'px',top:(b.top-parent.top+r[1]*b.height/v.height)+'px',width:(r[2]-r[0])*b.width/v.width+'px',height:(r[3]-r[1])*b.height/v.height+'px'});
   if(outline.parentElement!==wrapper)wrapper.append(outline);
  }catch(e){outline.remove();if(confirm)toast(e.message||'Could not extract this figure. Use Clip PDF.','error');}
 }
 function updateModifier(e){
  if(!enabled||!pending||e.key!=='Shift'||e.repeat)return;
  const {clientX,clientY,target}=pending;
  if(!target.isConnected)return reset();
  cancelAnimationFrame(frame);frame=0;
  void pick({target,clientX,clientY,shiftKey:e.type==='keydown'},false);
 }
 document.addEventListener('keydown',updateModifier);
 document.addEventListener('keyup',updateModifier);
 scroll.addEventListener('page-painted',e=>{
  if(enabled&&pending&&document.elementFromPoint(pending.clientX,pending.clientY)?.closest('.pdf-page')===e.target){
   const {clientX,clientY,shiftKey}=pending;
   pending={target:e.target,clientX,clientY,shiftKey};void pick(pending,false);
  }
 });
 scroll.addEventListener('pointermove',event=>{
  if(!enabled)return;pending=event;
  if(!frame)frame=requestAnimationFrame(()=>{frame=0;if(enabled)void pick(pending,false);});
 });
 scroll.addEventListener('pointerdown',e=>{if(enabled&&e.button===0){e.stopPropagation();if(e.pointerType==='mouse')e.preventDefault();}},true);
 scroll.addEventListener('click',e=>{
  if(!enabled)return;e.preventDefault();e.stopPropagation();
  cancelAnimationFrame(frame);frame=0;void pick(e,true);
 },true);
}
