import {accountSession,accountApi} from './account-client.js?v=study-1';

// Each note has its own revision. Only dirty notes are uploaded, independent of Zotero.
export function notebook({state,normalizeNote,refresh,persist,toast,sanitize,uuid,onRecovery}){
 const book=state.book,session=state.cloudSession;
 const path='/api/papers/'+state.fileId+'/notes?space='+encodeURIComponent(state.cloudSpaceId);
 const current=()=>session?.token&&accountSession()?.token===session.token;
 const lookup=id=>state.notes.find(n=>n.id===id);
 const originals=new Set((state.data.notes||[]).map(n=>String(n.id||n.key)));
 let active=null,again=false,readAgain=false,timer,busy=false,offline=false,problem='';
 const savedAt=book.savedAt??={};
 let conflictsSeen=0,waitingForRetry=false;
 function result(){
  if(!current())return {kind:'error',message:'Sign in to save'};
  if(problem)return {kind:'error',message:problem};
  if(offline)return {kind:'pending',message:'Offline · retry Save'};
  if(Object.keys(book.dirty).length)return {kind:'pending',message:'On device · pending'};
  return {kind:'ok',message:state.selectedNote?(book.revs[state.selectedNote]?'Cloud saved':'Library copy'):'Cloud ready'};
 }
 const status=()=>{
  const el=document.getElementById('noteSaveState');
  if(!el||state.editorDirty)return;
  const {kind,message}=result();
  const saving=busy&&Object.keys(book.dirty).length>0;
  const at=savedAt[state.selectedNote];
  const date=at&&new Date(at);
  const timed=!saving&&kind==='ok'&&date&&!isNaN(date);
  const time=timed?date.toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit',second:'2-digit'}):'';
  const label=saving?'Syncing…':message+(time?' · '+time:'');
  if(el.textContent!==label)el.textContent=label;
  if(el.dataset)el.dataset.state=saving?'busy':kind;
  el.title=timed?'Last cloud save · '+date.toLocaleString():message;
 };
 const validKey=id=>typeof id==='string'&&/^[\w.:-]{1,160}$/.test(id)&&!Object.hasOwn(Object.prototype,id);
 function mark(id,deleted=false){
  if(!validKey(id)){problem='Unsupported note ID';status();return;}
  book.dirty[id]={seq:uuid(),deleted};
  clearTimeout(timer);timer=setTimeout(()=>sync(false),180);
 }
 function setNote(remote){
  const id=remote.id,old=lookup(id);
  if(remote.deleted){
   state.notes=state.notes.filter(n=>n.id!==id);
   delete book.names[id];delete state.local.notes[id];book.removed[id]=true;
  }else{
   const html=sanitize(remote.html);
   const note=normalizeNote({...old,id,html,local:true,dateModified:remote.modified});
   if(old)Object.assign(old,note);else state.notes.push(note);
   state.local.notes[id]=html;
   book.names[id]=remote.title||'';delete book.removed[id];
  }
  book.revs[id]=remote.revision;
  savedAt[id]=remote.modified;
  if(!remote.deleted)delete state.tombstones[id];
  // A stale local Zotero edit must not replay over the newer cloud copy on reopen.
  state.pending=state.pending.filter(p=>p.kind!=='note'||p.id!==id);
 }
 async function api(url,options={}){
  if(!current())throw Error('Session changed');
  const result=await accountApi(url,{...options,signal:AbortSignal.timeout(18000)},session);
  if(!current())throw Error('Session changed');
  return result;
 }
 async function pull(){
  const {notes}=await api(path);
  for(const row of notes){
   const id=row.id;
   if(!validKey(id)||book.revs[id]===row.revision)continue;
   if(state.editorDirty&&id===state.selectedNote)continue;
   const remote=row.deleted?row:await api(path+'&id='+encodeURIComponent(id));
   if(state.editorDirty&&id===state.selectedNote)continue;
   const dirty=book.dirty[id],local=lookup(id);
   if(dirty){
    if(!remote.deleted&&!dirty.deleted&&local&&sanitize(remote.html)===local.html&&(remote.title||'')===(book.names[id]||'')){
     book.revs[id]=remote.revision;savedAt[id]=remote.modified;delete book.dirty[id];continue;
    }
    conflictsSeen++;
    if(!dirty.deleted&&local){
     const copyId=uuid();
     state.notes.push(normalizeNote({id:copyId,html:local.html,local:true,dateModified:new Date().toISOString()}));
     state.local.notes[copyId]=local.html;
     book.names[copyId]=('Conflict copy · '+(book.names[id]||'Recovered note')).slice(0,140);
     book.dirty[copyId]={seq:uuid(),deleted:false};
     if(state.selectedNote===id)state.selectedNote=copyId;
     toast('Another device changed this note. Your edit is in a separate conflict copy.','info',7500);
    }else if(!remote.deleted)toast('Another device edited this note. Deletion cancelled.','info');
    delete book.dirty[id];
   }
   setNote(remote);
   refresh(id);
  }
 }
 async function push(){
  for(const [id,change] of Object.entries(book.dirty)){
   const note=lookup(id);
   if(change!==book.dirty[id]||(!change.deleted&&!note))continue;
   const value={id,revision:book.revs[id]||0,html:change.deleted?null:note.html,title:book.names[id]||'',original:originals.has(id)};
   const result=await api(path,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(value)});
   book.revs[id]=result.revision;
   savedAt[id]=result.modified||new Date().toISOString();
   if(result.deleted)book.removed[id]=true;else delete book.removed[id];
   if(change===book.dirty[id])delete book.dirty[id];
  }
 }
 function sync(read=true){
  if(!current()){problem='Sign in to save';status();return Promise.resolve();}
  clearTimeout(timer);readAgain||=read;
  if(active){again=true;return active;}
  active=(async()=>{
   busy=true;problem='';status();
   try{
    let conflicts=0;
    do{
     again=false;
     if(readAgain||offline){readAgain=false;await pull();}
     try{await push();}
     catch(e){
      if(e.status!==409||++conflicts>2)throw e;
      if(state.editorDirty)break;
      again=true;readAgain=true;
     }
     offline=false;
    }while(again);
   }catch(e){
    offline=true;
    if(Object.keys(book.dirty).length)waitingForRetry=true;
    if(e.status===413)problem='Note too large · export a copy';
    else if(e.status===401)problem='Sign in to save';
    else if(e.status)problem='Sync failed · retry Save';
   }finally{
    busy=false;active=null;
    status();
    if(waitingForRetry&&current()&&!state.editorDirty&&result().kind==='ok'){
     waitingForRetry=false;
     onRecovery?.();
    }
    if(current()){
     try{await persist();}catch{if(offline)problem='Save failed · export a copy';status();}
    }
   }
  })();
  return active;
 }
 window.addEventListener('online',()=>sync());
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)sync();});
 setInterval(()=>{if(!document.hidden&&navigator.onLine)sync();},30000);
 async function save(){
  const before=conflictsSeen;
  await sync();
  const outcome=result();
  return {...outcome,conflict:before!==conflictsSeen};
 }
 return {sync,mark,status,save};
}
