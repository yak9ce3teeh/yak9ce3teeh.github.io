import {textLines, mentions, referenceIndex, resolveDestination} from './pdf-references.mjs?v=refs2';

function rectangle(x1,y1,x2,y2) {
  return {left:Math.min(x1,x2), top:Math.min(y1,y2),
    width:Math.abs(x1-x2), height:Math.abs(y1-y2)};
}
function viewportBox(vp,[x1,y1,x2,y2]) {
  return rectangle(...vp.convertToViewportPoint(x1,y1),...vp.convertToViewportPoint(x2,y2));
}
function position(el,box) {
  for (const property of ['left','top','width','height']) el.style[property]=box[property]+'px';
}
function intersects(a,b) {
  const dx=Math.min(a.left+a.width,b.left+b.width)-Math.max(a.left,b.left);
  const dy=Math.min(a.top+a.height,b.top+b.height)-Math.max(a.top,b.top);
  // Link rectangles often bleed into the preceding/following text line.
  return dx > Math.min(a.width,b.width)*.25 && dy > Math.min(a.height,b.height)*.45;
}

function sourceBox(line, hit, divs, origin) {
  const parts = line.parts.filter(part => part.start < hit.end && part.end > hit.start);
  const first = parts[0], last = parts.at(-1);
  const start = divs[first?.i]?.firstChild, end = divs[last?.i]?.firstChild;
  if (!start?.isConnected || !end?.isConnected || !start.length || !end.length) return;
  const range = document.createRange();
  range.setStart(start,Math.min(start.length,Math.max(0,hit.start-first.start)));
  range.setEnd(end,Math.min(end.length,hit.end-last.start));
  const r = range.getBoundingClientRect();
  return {left:r.left-origin.left,top:r.top-origin.top,width:r.width,height:r.height};
}

function describe(key) {
  const [type, number, date] = key.split(':');
  if(type==='author') return 'Go to '+number+', '+date;
  return 'Go to '+(type==='ref'?'reference ['+number+']':type+' '+number);
}

function pageLinks(p, annotations, items, divs, index) {
  const links=[];
  const {viewport, wrapper} = p;
  for(const entry of annotations) {
    if(entry.subtype!=='Link' || entry.url || entry.unsafeUrl || entry.attachment ||
        !(typeof entry.dest==='string' || Array.isArray(entry.dest)) ||
        !Array.isArray(entry.rect) || !entry.rect.every(Number.isFinite)) continue;
    const area=viewportBox(viewport,entry.rect);
    if(area.width>0 && area.height>0) links.push({area,nativeArea:area,dest:entry.dest,label:'Follow internal PDF link'});
  }
  if (!items || !divs) return links;
  const lines=textLines(items);
  const {first,targets}=index.remember(p.num,lines);
  const origin=wrapper.getBoundingClientRect();
  const native=links.slice();
  lines.forEach((line,i)=>{
    if (first>=0 && i>=first) return;
    for (const hit of mentions(line.text)) {
      // The figure caption or bibliography label itself isn't a citation.
      if (targets.some(t => t.key===hit.key && Math.abs(t.y-line.y-line.h)<1 && Math.abs(t.x-line.x)<1)) continue;
      const area=sourceBox(line,hit,divs,origin);
      if (!area?.width || !area.height) continue;
      const overlaps=native.filter(link=>intersects(area,link.nativeArea));
      const label=describe(hit.key);
      if (overlaps.length) {
        // Keep precise native hit boxes for multi-link citations. Extend a
        // single linked number over its brackets or 'Figure' prefix.
        for(const link of overlaps) {
          link.label=label;
          link.key=hit.key;
        }
        if(overlaps.length===1) {
          const link=overlaps[0], b=link.area;
          link.area=rectangle(Math.min(area.left,b.left),Math.min(area.top,b.top),
            Math.max(area.left+area.width,b.left+b.width),Math.max(area.top+area.height,b.top+b.height));
        }
      } else links.push({area,key:hit.key,label});
    }
  });
  return links;
}

export function createPdfNavigation({state,renderPage,saveUi,toast,blocked,clearSelection}) {
  const scroll=document.getElementById('pdfScroll');
  const pages=document.getElementById('pagesContainer');
  const back=document.getElementById('btnRefBack');
  const forward=document.getElementById('btnRefForward');
  const index=referenceIndex(state.pdf);
  const past=[], future=[];
  let sequence=0, pressed, hover, marker, releaseAnchor;

  function controls() {
    for(const [button,stack,action] of [[back,past,'Back'],[forward,future,'Forward']]) {
      button.hidden=!stack.length;
      if (stack.length) {
        const page=stack.at(-1).page;
        button.textContent=action==='Back'?'↩ Back to p. '+page:'↪';
        button.title=action+' to page '+page+' (Alt+'+(button===back?'Left':'Right')+')';
        button.setAttribute('aria-label',action+' to page '+page);
      }
    }
    back.parentElement.scrollLeft=0;
  }

  // Save an anchor in PDF coordinates so a resize or zoom between the
  // outbound click and Back does not lose the original paragraph.
  function snapshot() {
    const box=scroll.getBoundingClientRect();
    const middle=box.top+scroll.clientHeight*.35;
    const p=state.pages.find(p=>{
      const r=p.wrapper.getBoundingClientRect();
      return p.viewport && r.top<=middle && r.bottom>=middle;
    }) || state.pages[state.curPage-1];
    if(!p?.viewport) return null;
    const r=p.wrapper.getBoundingClientRect();
    const [x,y]=p.viewport.convertToPdfPoint(box.left+scroll.clientWidth*.5-r.left,middle-r.top);
    return {page:p.num,x,y,restore:true};
  }

  function show(p,target) {
    const vp=p.viewport;
    const [x0,,,y1]=vp.viewBox;
    const x=Number.isFinite(target.x)?target.x:x0;
    const y=Number.isFinite(target.y)?target.y:y1;
    const [left,top]=vp.convertToViewportPoint(x,y);
    const w=Math.min(Math.max(target.width || 135,30),240);
    const h=Math.max(8,Math.min(target.height || 13,36));
    const highlight=viewportBox(vp,[x,y-h,x+w,y]);
    const align=()=>{
      const parent=scroll.getBoundingClientRect(), rect=p.wrapper.getBoundingClientRect();
      const anchor=target.restore ? .35 : target.caption ? .73 : .18;
      const dy=target.restore?top:target.y==null?0:highlight.top;
      const sy=target.restore||target.y!=null?anchor*scroll.clientHeight:10;
      scroll.scrollTop+=rect.top-parent.top+dy-sy;
      const dx=rect.left-parent.left+left;
      if (target.restore) scroll.scrollLeft+=dx-scroll.clientWidth*.5;
      else if(dx<0 || dx+Math.min(highlight.width,120)>scroll.clientWidth)
        scroll.scrollLeft+=dx-scroll.clientWidth*.15;
    };
    align();
    // Nearby lazy pages may finish with a different size than the placeholder.
    // Correct for those shifts only until the next user interaction.
    const observer=new ResizeObserver(align);
    for(const page of state.pages.slice(Math.max(0,p.num-5),p.num+2)) observer.observe(page.wrapper);
    const timeout=setTimeout(stop,1200);
    function stop() {
      observer.disconnect();
      clearTimeout(timeout);
      pages.removeEventListener('page-painted',align);
      if(releaseAnchor===stop) releaseAnchor=null;
    }
    pages.addEventListener('page-painted',align);
    releaseAnchor=stop;
    state.curPage=p.num;
    document.getElementById('pageInput').value=p.num;
    saveUi();
    marker?.remove();
    if (!target.restore) {
      const mark=document.createElement('div');
      mark.className='pdf-ref-target';
      mark.setAttribute('aria-hidden','true');
      position(mark,highlight);
      p.wrapper.append(mark);
      marker=mark;
      setTimeout(()=>mark.remove(),2500);
    }
    scroll.focus({preventScroll:true});
  }

  function cancel() {
    sequence++;
    releaseAnchor?.();
  }

  async function jump(link, stack) {
    cancel();
    const ticket=sequence;
    const current=()=>ticket===sequence;
    const previous=snapshot();
    const slow=setTimeout(()=>{if(current()) toast('Locating reference…','',1600);},500);
    try {
      let target=stack?.at(-1);
      if(link?.dest) {
        try { target=await resolveDestination(state.pdf,link.dest); } catch {}
      }
      if(!target && link?.key) target=await index.find(link.key,current);
      if(!current()) return;
      if(!target) {
        toast('No unique destination found for this reference.','error',2800);
        return;
      }
      await renderPage(target.page);
      if(!current()) return;
      const p=state.pages[target.page-1];
      if(!p.viewport || !p.canvas) throw new Error('Page unavailable');
      if(stack) stack.pop();
      else future.length=0;
      if(previous) {
        const next=stack===past ? future : past;
        next.push(previous);
        if(next.length>80) next.shift();
      }
      clearSelection();
      controls();
      show(p,target);
      if(link) toast('Page '+p.num+' · Use Back to return','',1600);
    } catch {
      if(current()) toast('Could not open this PDF destination.','error');
    } finally { clearTimeout(slow); }
  }
  back.addEventListener('click',()=>jump(null,past));
  forward.addEventListener('click',()=>jump(null,future));
  document.addEventListener('keydown',event=>{
    if (event.target.closest('input,textarea,select,[contenteditable],dialog')) return;
    releaseAnchor?.();
    if(!event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    const stack=event.key==='ArrowLeft'?past:event.key==='ArrowRight'?future:null;
    if(stack?.length) {event.preventDefault();jump(null,stack);}
  });

  // Keep the text layer in charge of pointer events so dragging across
  // a citation still selects, copies, translates and highlights the text.
  function hit(event,touch=event.pointerType==='touch') {
    if(blocked() || event.target.closest('.anno-mark')) return;
    const wrap=event.target.closest('.pdf-page');
    const links=wrap && state.pages[Number(wrap.dataset.page)-1]?.links;
    if(!links?.length) return;
    const r=wrap.getBoundingClientRect();
    const x=event.clientX-r.left, y=event.clientY-r.top;
    let best, distance=touch ? 5 : 0;
    for (const link of links) {
      const a=link.area;
      const dx=Math.max(a.left-x,0,x-a.left-a.width);
      const dy=Math.max(a.top-y,0,y-a.top-a.height);
      if(dx===0 && dy===0) return link;
      if(touch && Math.hypot(dx,dy)<distance) {
        distance=Math.hypot(dx,dy);
        best=link;
      }
    }
    return best;
  }
  function pointTo(link) {
    if(hover===link) return;
    hover?.el.classList.remove('hover');
    hover=link;
    hover?.el.classList.add('hover');
    pages.classList.toggle('over-reference',!!hover);
  }
  scroll.addEventListener('wheel',cancel,{passive:true});
  scroll.addEventListener('scroll',()=>pointTo(null),{passive:true});
  scroll.addEventListener('pointerdown',event=>{
    cancel();
    pressed=event.button===0 && !event.altKey && !event.ctrlKey && !event.metaKey &&
      {x:event.clientX,y:event.clientY,link:hit(event),touch:event.pointerType==='touch'};
  },true);
  scroll.addEventListener('pointercancel',()=>{pressed=null;});
  pages.addEventListener('pointermove',event=>{
    if(pressed && Math.hypot(pressed.x-event.clientX,pressed.y-event.clientY)>5) pressed=null;
    pointTo(event.buttons?null:hit(event));
  });
  pages.addEventListener('pointerleave',()=>pointTo(null));
  pages.addEventListener('click',event=>{
    const down=pressed;
    pressed=null;
    if(!down?.link || event.defaultPrevented || !window.getSelection()?.isCollapsed) return;
    const link=hit(event,down.touch);
    if(link && link===down.link) {pointTo(null);jump(link);}
  });

  async function attach(p,page,items,divs) {
    p.links=[];
    const vp=p.viewport;
    let annotations=[];
    try { annotations=await page.getAnnotations({intent:'display'}); } catch {}
    if(!p.rendered || vp!==p.viewport) return;
    const links=pageLinks(p,annotations,items,divs,index);
    const layer=document.createElement('div');
    layer.className='pdf-refs';
    for(const link of links) {
      const el=document.createElement('button');
      el.type='button';
      el.setAttribute('role','link');
      el.setAttribute('aria-label',link.label);
      el.title=link.label;
      el.className='pdf-ref';
      position(el,link.area);
      el.addEventListener('click',event=>{
        event.stopPropagation();
        if(!blocked()) jump(link);
      });
      layer.append(el);
      link.el=el;
    }
    p.links=links;
    p.wrapper.append(layer);
  }
  return {attach,cancel};
}
