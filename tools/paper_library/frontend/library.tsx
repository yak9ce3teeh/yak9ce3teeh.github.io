'use client';
import {categoryList} from '../service/lib/taxonomy.mjs';
import {useMemo,useEffect,useState,useRef,type ReactNode} from 'react';
import {mergeKeywordVocabulary} from './public/keywords.mjs';
import baselineKeywords from './public/keyword-vocabulary.json';
import {api,serviceFetch,openPdf,readerUrl,nativeZoteroAvailable} from './service';
import CategoryPicker from './category-picker';
import KeywordEditor from './keyword-editor';
import {inspectPdf,knownPdf,submitUpload} from './pdf-upload';
import {arxivId,identifyFile,keywordsForSave,methodName,paperDate,proposals} from './intake.mjs';
import KeywordField from './keyword-field';
import Landscape from './landscape';
import {Brand,Icon} from './ui';
import Catalogue from './catalogue';
import ReadingDialog from './reading-dialog';
import {materialType} from './material-types.mjs';
import {backUpPaper,connectGithub} from './github-backup.mjs';
const loadBrowser=(name:string)=>import(/* @vite-ignore */ '/papers/add'+name);
const empty={source:'',title:'',date:'',category:'',method:'',keywords:'',authors:[] as string[],abstract:''};
async function fileDraft(draftKey:string,value?:File|null):Promise<File|undefined>{
 // File caching is optional. A blocked database must never stall an upload.
 try{
  return await new Promise(resolve=>{
   const request=indexedDB.open('pl-cloud-upload',1);
   request.onupgradeneeded=()=>request.result.createObjectStore('draft');
   request.onerror=request.onblocked=()=>resolve(undefined);
   request.onsuccess=()=>{
    const db=request.result;
    try{
     const tx=db.transaction('draft',value===undefined?'readonly':'readwrite'),store=tx.objectStore('draft');
     const r=value===null?store.delete(draftKey):value?store.put(value,draftKey):store.get(draftKey);
     tx.oncomplete=()=>resolve(value===undefined?r.result:undefined);
     tx.onabort=tx.onerror=()=>resolve(undefined);
    }catch{resolve(undefined);}
    finally{db.close();}
   };
  });
 }catch{return undefined;}
}
export default function Library({accountId,admin,accountControls,githubConnection,setGithubConnection,owner,categories:defaults,onConnect,destination,destinationName,destinationId,onBusy,settingsOpen,onSettingsChange,settingsView,onSettingsViewChange,connectionSettings,usage}:{accountId:string;admin:boolean;accountControls:ReactNode;githubConnection:any;setGithubConnection:(connection:any)=>void;owner:boolean;categories:string[];onConnect:(view?:string)=>void;destination:ReactNode;destinationName:string;destinationId:string;onBusy:(busy:boolean)=>void;settingsOpen:boolean;onSettingsChange:(open:boolean)=>void;settingsView:string;onSettingsViewChange:(view:string)=>void;connectionSettings:ReactNode;usage:ReactNode}){
 const draftKey='pl.cloud.form.'+accountId+'.'+(destinationId||'unassigned');
 const viewKey=draftKey+'.view';
 const [viewRevision,setViewRevision]=useState(0);
 const [saveError,setSaveError]=useState('');
 const [connectionNotice,setConnectionNotice]=useState(''),[connecting,setConnecting]=useState('');
 const epoch=useRef(0),catalogJob=useRef(0),settingsDialog=useRef<HTMLDialogElement>(null),usageDialog=useRef<HTMLDialogElement>(null);
 const [addOpen,setAddOpen]=useState(false),addDialog=useRef<HTMLDialogElement>(null);
 const [readingsOpen,setReadingsOpen]=useState(false);
 const [githubRepository,setGithubRepository]=useState(''),[githubToken,setGithubToken]=useState('');
 const [githubNotice,setGithubNotice]=useState(''),[zoteroReady,setZoteroReady]=useState(false);
 const [catalogState,setCatalogState]=useState('loading');
 const [usageOpen,setUsageOpen]=useState(false);
 useEffect(()=>{
  const dialog=addDialog.current;
  if(addOpen&&!dialog?.open)dialog?.showModal();
  else if(!addOpen&&dialog?.open)dialog.close();
 },[addOpen]);
 useEffect(()=>{const dialog=settingsDialog.current;if(settingsOpen&&!dialog?.open)dialog?.showModal();else if(!settingsOpen&&dialog?.open)dialog.close();},[settingsOpen]);
 useEffect(()=>{const dialog=usageDialog.current;if(usageOpen&&!dialog?.open)dialog?.showModal();else if(!usageOpen&&dialog?.open)dialog.close();},[usageOpen]);
 useEffect(()=>{
  if(!destinationId||settingsOpen)return;
  function openFromLink(){
   if(location.hash==='#add'||(location.pathname.startsWith('/papers/add/')&&!location.hash)){
    setAddOpen(true);history.replaceState(null,'','/papers/#library');
   }
  }
  openFromLink();window.addEventListener('hashchange',openFromLink);
  return ()=>window.removeEventListener('hashchange',openFromLink);
 },[destinationId,settingsOpen]);
 useEffect(()=>{
  if(!settingsOpen){setGithubToken('');setGithubNotice('');setConnectionNotice('');}
 },[settingsOpen]);
 const openAccess=()=>onConnect('access');
 useEffect(()=>{
  function closeMenus(event:Event){
   document.querySelectorAll<HTMLDetailsElement>('.paper-actions[open]').forEach(menu=>{
    if(event instanceof KeyboardEvent?event.key==='Escape':!event.composedPath().includes(menu))menu.open=false;
   });
  }
  document.addEventListener('click',closeMenus);
  document.addEventListener('keydown',closeMenus);
  return ()=>{document.removeEventListener('click',closeMenus);document.removeEventListener('keydown',closeMenus);};
 },[]);
 const manual=useRef(new Set<string>()),lastLookup=useRef('');
 const [vocabulary,setVocabulary]=useState<string[]>(baselineKeywords);
 const [form,setForm]=useState(empty),[mode,setMode]=useState('link'),[file,setFile]=useState<File>(),[papers,setPapers]=useState<any[]>([]),[busy,setBusy]=useState(''),[notice,setNotice]=useState(''),[aiNotice,setAiNotice]=useState(''),[classifying,setClassifying]=useState(false),[saved,setSaved]=useState<any>(),[syncNotice,setSyncNotice]=useState(''),[backupUrl,setBackupUrl]=useState('');
 const categories=useMemo(()=>categoryList(defaults,papers.map(p=>p.category)),[defaults,papers]);
 useEffect(()=>{onBusy(!!busy||classifying||!!connecting);return ()=>onBusy(false);},[busy,classifying,connecting,onBusy]);
 useEffect(()=>{epoch.current++;setSaved(undefined);setPapers([]);setVocabulary(baselineKeywords);setNotice('');setSyncNotice('');setAiNotice('');if(destinationId)refresh();else catalogJob.current++;},[destinationId]);
 useEffect(()=>{
  try{
   const draft=JSON.parse(localStorage.getItem(draftKey)||'null');
   if(!draft)return;
   setForm({...empty,...draft.form});
   manual.current=new Set(draft.manual||Object.keys(draft.form).filter(k=>draft.form[k]));
   lastLookup.current=draft.form.title?arxivId(draft.form.source):'';
   if(draft.mode==='file'){
    setMode('file');
    const job=epoch.current;
    fileDraft(draftKey).then(restored=>{
     if(job!==epoch.current)return;
     if(restored&&draft.fileName===restored.name&&draft.fileSize===restored.size)setFile(restored);
     else setNotice('Choose the PDF again to continue this draft.');
    });
   }
  }catch{}
 },[draftKey]);
 useEffect(()=>{
  if(!form.title&&!form.source&&!file)return;
  try{localStorage.setItem(draftKey,JSON.stringify({form,mode,manual:[...manual.current],fileName:file?.name,fileSize:file?.size}));}catch{}
 },[form,mode,file,draftKey]);
 function clearDraft(nextMode='link'){
  manual.current.clear();lastLookup.current='';
  epoch.current++;setSaveError('');setMode(nextMode);setForm(empty);setFile(undefined);setAiNotice('');setNotice('');setSaved(undefined);
  try{localStorage.removeItem(draftKey);}catch{}
  void fileDraft(draftKey,null);
 }
 async function afterSave(){
  try{sessionStorage.removeItem(viewKey);}catch{}
  setViewRevision(v=>v+1);
  await refresh();
 }
 async function refresh(){
  const job=++catalogJob.current;
  setCatalogState('loading');
  try{
   const all:any[]=[];
   let before=0,words:string[]=[];
   do{
    const result=await api('/api/papers?limit=150'+(before?'&before='+before:''));
    if(job!==catalogJob.current)return;
    all.push(...result.papers);
    if(result.keywordVocabulary)words=result.keywordVocabulary;
    if(!result.nextBefore)break;
    if(before&&result.nextBefore>=before)throw Error('Invalid catalogue page.');
    before=result.nextBefore;
   }while(before);
   setPapers(all.map(paper=>{
    try{
     const local=JSON.parse(localStorage.getItem('pl.counts.'+accountId+'.'+destinationId+'.'+paper.fileId)||'null');
     if(local&&Number.isInteger(local.notesCount)&&Number.isInteger(local.annotationCount))
      return {...paper,notesCount:paper.cloudNotes?paper.notesCount:local.notesCount,annotationCount:local.annotationCount};
    }catch{}
    return paper;
   }));
   setVocabulary(mergeKeywordVocabulary(baselineKeywords,words,all.flatMap(item=>item.keywords||[])));
   setCatalogState('ready');
  }catch{
   if(job===catalogJob.current)setCatalogState('error');
  }
 }
 const update=(key:string,value:string)=>{
  epoch.current++;setSaveError('');
  if(key==='source'){
   lastLookup.current='';manual.current.clear();setNotice('');setAiNotice('');
   setForm({...empty,source:value});return;
  }
  manual.current.add(key);
  setForm(prev=>({...prev,[key]:value}));
 };
 // Delay until the user finishes typing. Explicit retries never replace manual edits.
 useEffect(()=>{
  const id=arxivId(form.source);
  if(!addOpen||!owner||mode!=='link'||busy||classifying||!id||id===lastLookup.current||!categories.length)return;
  const job=epoch.current;
  const timer=setTimeout(()=>{if(job===epoch.current)void inspect(form.source);},650);
  return ()=>clearTimeout(timer);
 },[form,addOpen,owner,mode,busy,classifying,categories]);
 async function inspect(source=form.source,existingJob?:number){
  const job=existingJob??++epoch.current;
  lastLookup.current=arxivId(source);
  setSaveError('');setBusy('metadata');setNotice('Fetching paper details…');
  try{
   const v=await api('/api/metadata?source='+encodeURIComponent(source.trim()));
   if(job!==epoch.current)return;
   const words=mergeKeywordVocabulary(vocabulary,v.keywordVocabulary||[]);
   setVocabulary(words);
   const suggested=proposals(v.title,v.abstract||'',categories,words,papers);
   const details={title:v.title,abstract:v.abstract||'',source:v.source,date:v.date||paperDate('',arxivId(source)),
    authors:v.authors||[],method:v.method||methodName(v.title),keywords:suggested.keywords?suggested.keywords+',':'',
    category:suggested.category||(v.suggestion?.basis==='Keyword suggestion'?v.suggestion.category:'')};
   const overrides=new Set(manual.current);
   setForm(prev=>({...prev,...Object.fromEntries(Object.entries(details).filter(([k])=>!overrides.has(k)))}));
   setNotice('Details loaded. Review them before saving.');
  }catch(e){
   if(job===epoch.current)setNotice((e as Error).message+(existingJob!==undefined?' The PDF details have been kept.':''));
  }finally{if(job===epoch.current)setBusy('');}
 }
 async function upload(value?:File){
  if(!value)return;
  clearDraft('file');
  const job=epoch.current;
  setBusy('metadata');setNotice('Reading PDF details…');
  try{
   if(await identifyFile(value)!=='pdf')throw Error('For Word documents, use Add readings → Upload PDF or Word.');
   const existing=await knownPdf(value,papers);
   if(job!==epoch.current)return;
   if(existing){
    setSaved(existing);setNotice('Already in this space. No upload needed.');
    addDialog.current?.scrollTo(0,0);return;
   }
   const {extractedTitle:title,sample}=await inspectPdf(value);
   if(job!==epoch.current)return;
   const id=sample.slice(0,3500).match(/arXiv:\s*(\d{4}\.\d{4,5}(?:v\d+)?)/i)?.[1]||arxivId(value.name);
   const abstract=sample.match(/\bAbstract\b[:\s.—-]+([\s\S]{50,8000}?)(?=\n\s*(?:1[. ]+)?(?:Introduction|Contents|Keywords)\b)/i)?.[1]?.trim()||sample.slice(0,8000);
   const suggested=proposals(title,abstract,categories,vocabulary,papers);
   const date=paperDate(sample,id);
   setFile(value);void fileDraft(draftKey,value);
   setForm({...empty,title,abstract,date,method:methodName(title),source:id?'https://arxiv.org/abs/'+id:'',
    category:suggested.category,keywords:suggested.keywords?suggested.keywords+',':''});
   if(id)await inspect(id,job);
   else setNotice('PDF detected. '+(date?'Review the suggested details.':'Enter a publication month to finish.'));
  }catch(error){
   if(job===epoch.current){clearDraft('file');setNotice((error as Error).message);}
  }finally{setBusy('');}
 }
 function titleBlur(){
  if(!form.title.trim()||!manual.current.has('title'))return;
  const result=proposals(form.title,form.abstract,categories,vocabulary,papers);
  const method=manual.current.has('method')?form.method:methodName(form.title);
  const category=manual.current.has('category')?form.category:result.category;
  const keywords=manual.current.has('keywords')?form.keywords:result.keywords?result.keywords+',':'';
  setForm(prev=>({...prev,method,category,keywords}));
 }
 async function classify(){const job=epoch.current;setClassifying(true);setAiNotice('Loading free classification…');try{const m=await loadBrowser('/classification.mjs?v=taxonomy-1');const v=await m.classify(form,categories,(message:string)=>{if(epoch.current===job)setAiNotice(message);},vocabulary);if(epoch.current!==job){setAiNotice('Details changed. Request a fresh classification if needed.');return;}setForm(prev=>({...prev,category:v.category,keywords:v.keywords?.length?v.keywords.join(', ')+',':prev.keywords}));setAiNotice(v.basis);}catch(e){setAiNotice((e as Error).message);}finally{setClassifying(false);}}
 async function save(e:React.FormEvent){e.preventDefault();if(busy||classifying)return;epoch.current++;setSaved(undefined);if(!owner){setNotice('Choose an account storage space to save. Your draft is kept.');return;}setBusy('save');setSaveError('');setNotice(`Saving the paper and its PDF to ${destinationName}…`);try{const data=new FormData();data.set('metadata',JSON.stringify({...form,source:mode==='link'?form.source:form.source||'',keywords:keywordsForSave(form.keywords,vocabulary)}));if(mode==='file'){if(!file)throw new Error('Choose a PDF first.');data.set('pdf',file);}const v=await submitUpload('/api/papers',data,mode==='file'?file:undefined);clearDraft();setSaved(v.paper);addDialog.current?.scrollTo(0,0);window.dispatchEvent(new Event('papers-space-updated'));setNotice(v.already?'Already in the cloud library. The existing record was kept.':`Saved to ${destinationName}. Log in on your other devices to read it.`);await afterSave();}catch(e){setNotice('');setSaveError((e as Error).message);}finally{setBusy('');}}
 const keywordsSaved=(paper:any)=>{setVocabulary(prev=>mergeKeywordVocabulary(prev,paper.keywords||[]));setPapers(prev=>prev.map(p=>p.fileId===paper.fileId?{...p,category:paper.category,keywords:paper.keywords}:p));setSaved((prev:any)=>prev?.fileId===paper.fileId?paper:prev);};
 async function native(){return loadBrowser('/integrations/zotero.mjs');}
 useEffect(()=>{
  if(!admin||!settingsOpen||settingsView!=='integrations')return;
  let active=true;
  native().then(z=>{if(active)setZoteroReady(!!z.connection());}).catch(()=>{if(active)setZoteroReady(false);});
  return ()=>{active=false;};
 },[admin,settingsOpen,settingsView]);
 async function connectZotero(){
  setConnecting('zotero');setConnectionNotice('Connecting to Zotero. Check its authorization prompt…');
  try{
   const z=await native(),r=await z.zotero('/connect',{authorizeZotero:true});
   if(!z.connection({getItem:()=>JSON.stringify(r)})||!r.serverId)throw new Error('Invalid Zotero connection response.');
   localStorage.setItem(z.CONNECTION_KEY,JSON.stringify(r));
   setZoteroReady(true);setConnectionNotice('Zotero connected in this browser.');
  }catch(error){setConnectionNotice((error as Error).message);}
  finally{setConnecting('');}
 }
 async function disconnectZotero(){
  try{
   const z=await native();
   localStorage.setItem(z.CONNECTION_KEY,JSON.stringify({disconnected:true,at:Date.now()}));
   setZoteroReady(false);setConnectionNotice('Zotero disconnected in this browser.');
  }catch(error){setConnectionNotice((error as Error).message);}
 }
 async function connectPrivateGithub(event:React.FormEvent){
  event.preventDefault();
  setConnecting('github');setGithubNotice('Checking private repository access…');
  try{
   setGithubConnection(await connectGithub(githubToken.trim(),githubRepository));
   setGithubToken('');setGithubNotice('Private repository connected for this sign-in.');
  }catch(error){setGithubNotice((error as Error).message);}
  finally{setConnecting('');}
 }
 async function backup(paper:any){
  setSyncNotice('');setBackupUrl('');
  if(!githubConnection){onConnect('integrations');return;}
  if(!window.confirm('Back up this PDF and its details to '+githubConnection.repository+'?'))return;
  setBusy('github');setSyncNotice('Backing up to '+githubConnection.repository+'…');
  try{
   const result=await backUpPaper(githubConnection,destinationId,paper,async()=>{
    const response=await serviceFetch(paper.pdfUrl);
    if(!response.ok)throw new Error('Cloud PDF unavailable.');
    return response.arrayBuffer();
   });
   setSyncNotice(result.unchanged?'This paper is already backed up.':'GitHub backup complete.');
   setBackupUrl(result.url);
  }catch(error){setSyncNotice((error as Error).message);}
  finally{setBusy('');}
 }
 async function download(p:any){
  setBusy('download');setSyncNotice('');setBackupUrl('');
  try{await openPdf(p.pdfUrl);}catch(error){setSyncNotice((error as Error).message);}finally{setBusy('');}
 }
 async function pdf64(p:any){const r=await serviceFetch(p.pdfUrl);if(!r.ok)throw new Error('Cloud PDF unavailable.');const bytes=new Uint8Array(await r.arrayBuffer());let binary='';for(let i=0;i<bytes.length;i+=32768)binary+=String.fromCharCode(...bytes.subarray(i,i+32768));return btoa(binary);}
 async function syncZotero(p:any){if(p.archived&&nativeZoteroAvailable()){location.href=readerUrl(p.fileId);return;}if(!nativeZoteroAvailable()){setSyncNotice('The installed Zotero extension supports the original cloud space only. Your paper and private drafts remain available in this space.');return;}setBackupUrl('');setSyncNotice('Syncing to Zotero…');setBusy('zotero');try{const z=await native(),c=z.connection();if(!c)throw new Error('Use Connections → Connect Zotero. Your cloud paper is already saved.');const r=await z.zotero('/import',{requestId:crypto.randomUUID(),serverId:c.serverId,metadata:p,pdfBase64:await pdf64(p)});await api('/api/papers/'+p.fileId+'/link',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({...r,serverId:c.serverId})});setSyncNotice('Synced to Zotero. The reader can now synchronize notes and annotations.');await refresh();}catch(e){setSyncNotice((e as Error).message);}finally{setBusy('');}}
 function paperActions(paper:any){
  return <details className="paper-actions" onToggle={event=>{
   const menu=event.currentTarget;
   if(menu.open)menu.querySelector('.manage-menu')?.scrollIntoView({block:'nearest'});
  }}>
   <summary aria-label={'Manage '+paper.title} title="Manage material">•••</summary><div className="manage-menu">
   {paper.format!=='text'&&<button type="button" disabled={!!busy} onClick={()=>download(paper)}>Download PDF</button>}
   <KeywordEditor categories={categories} onBusy={flag=>setBusy(flag?'details':'')} paper={paper} vocabulary={vocabulary} onSaved={keywordsSaved}/>
   {admin&&materialType(paper)==='paper'&&<>
    <button type="button" disabled={!!busy||!nativeZoteroAvailable()} onClick={()=>syncZotero(paper)}>{paper.archived?'Open reader to sync':'Sync to Zotero'}</button>
    <button type="button" disabled={!!busy} onClick={()=>backup(paper)}>Back up to GitHub</button>
   </>}
   </div>
  </details>;
 }
 return <main className="cloud-shell">
  <header className="site-header"><Brand/><div className="header-tools"><a href="/">Home</a>{accountControls}</div></header>
  <Landscape/>
  <div className="library-layout">
   <div className="library-results">
    {destinationId?<Catalogue key={viewRevision} viewKey={viewKey} papers={papers} state={catalogState} retry={refresh} actions={paperActions}/>
     :<section className="empty-state"><h2>Choose a cloud space</h2><p>Materials from your selected space will appear here.</p></section>}
   </div>
   <aside className="library-sidebar" aria-label="Library tools">
    {destination}
    <div className="library-sidebar-actions">
     <button type="button" className="primary" disabled={!destinationId||!!busy} aria-haspopup="dialog" onClick={()=>{if(saved)clearDraft();setSyncNotice('');setBackupUrl('');setAddOpen(true);}}><Icon name="add"/>Add paper</button>
     <button type="button" disabled={!destinationId||!!busy} aria-haspopup="dialog" onClick={()=>setReadingsOpen(true)}><Icon name="book"/>Add readings</button>
     {admin&&<button type="button" aria-haspopup="dialog" onClick={()=>onConnect('integrations')}><Icon name="link"/>Connections</button>}
     <button type="button" aria-haspopup="dialog" onClick={()=>setUsageOpen(true)}><Icon name="cloud"/>Storage &amp; usage</button>
     <button type="button" aria-haspopup="dialog" onClick={openAccess}><Icon name="settings"/>Space &amp; account</button>
    </div>
    {!addOpen&&syncNotice&&<p className="form-status" role="status">{syncNotice} {backupUrl&&<a href={backupUrl} target="_blank" rel="noopener noreferrer">View backup ↗</a>}</p>}
   </aside>
  </div>
  <ReadingDialog vocabulary={vocabulary} papers={papers} open={readingsOpen} close={()=>setReadingsOpen(false)} onBusy={active=>setBusy(active?'reading':'')} onSaved={afterSave} categories={categories} spaceName={destinationName}/>
  <dialog className="settings-dialog add-paper-dialog paper-dialog" ref={addDialog} aria-labelledby="add-paper-title" onCancel={event=>{if(busy||classifying)event.preventDefault();else setAddOpen(false);}} onClose={()=>setAddOpen(false)}>
   <div className="dialog-heading"><div><h2 id="add-paper-title">Add paper</h2><p>{destinationName}</p></div><button type="button" className="dialog-close" aria-label="Close add paper" disabled={!!busy||classifying} onClick={()=>setAddOpen(false)}>×</button></div>
   <div className="dialog-content">
    {!saved&&<form className="paper-form" id="add-paper" onSubmit={save}>
     <section className="form-section source-section"><div className="step-heading"><span className="step-number">01</span><h3>Paper source</h3></div>
      <div className="source-switch" role="group" aria-label="Paper source"><label className={mode==='link'?'selected':''}><input disabled={!!busy||classifying} type="radio" name="paper-source" checked={mode==='link'} onChange={()=>clearDraft('link')}/>arXiv link or ID</label><label className={mode==='file'?'selected':''}><input disabled={!!busy||classifying} type="radio" name="paper-source" checked={mode==='file'} onChange={()=>clearDraft('file')}/>Upload PDF</label></div>
      {mode==='link'?<label>arXiv ID or link<div className="source-entry"><input disabled={!!busy} required onKeyDown={e=>{if(e.key==='Enter'){e.preventDefault();if(!busy&&form.source.trim())inspect();}}} placeholder="2610.23127 or https://arxiv.org/abs/…" value={form.source} onChange={e=>update('source',e.target.value)}/><button type="button" className="fetch-button" disabled={!!busy||classifying||!owner||!form.source.trim()} onClick={()=>inspect()}>{busy==='metadata'?'Fetching…':'Fetch details'}</button></div><small>Details load automatically for a complete arXiv link or ID.</small></label>:<label className="upload-zone"><span className="upload-symbol" aria-hidden="true">↑</span><strong>Choose a PDF</strong><span>Up to 90 MiB · details extracted automatically</span><input disabled={!!busy} type="file" accept="application/pdf,.pdf" onChange={e=>{void upload(e.target.files?.[0]);e.target.value='';}}/>{file&&<small className="selected-file">{file.name}</small>}</label>}
      {notice&&busy!=='save'&&<p className="form-status" role="status" aria-live="polite">{notice}</p>}
     </section>
     <section className="form-section"><div className="step-heading"><span className="step-number">02</span><h2>Paper details</h2></div>
      <label>Title<input disabled={!!busy} required value={form.title} onChange={e=>update('title',e.target.value)} placeholder="Paper title" onBlur={titleBlur}/></label>
      <div className="fields"><label>Publication date<input disabled={!!busy} required placeholder="YYYY-MM or YYYY-MM-DD" value={form.date} onChange={e=>update('date',e.target.value)}/></label><label>Method short name<input disabled={!!busy} value={form.method} onChange={e=>update('method',e.target.value)} placeholder="e.g. BeJEPA"/></label></div>
      <CategoryPicker categories={categories} value={form.category} disabled={!!busy} onChange={value=>update('category',value)}/>
      <KeywordField value={form.keywords} vocabulary={vocabulary} disabled={!!busy} onChange={value=>update('keywords',value)}/>
      <div className="ai-row"><button type="button" className="ai-button" disabled={!!busy||classifying||!form.title||!categories.length} onClick={classify}>{classifying?'Suggesting…':'✧ Suggest category & keywords'}<span>Free AI</span></button></div><p className="form-status" role="status">{aiNotice}</p>
      <details className="source-details"><summary>Abstract &amp; authors</summary><label>Abstract<textarea disabled={!!busy} value={form.abstract} onChange={e=>update('abstract',e.target.value)}/></label><p className="authors">{form.authors.join(', ')||'Authors will appear after fetching details.'}</p></details>
     </section>
     {saveError&&<p className="form-status" role="alert">{saveError}</p>}
     {notice&&busy==='save'&&<p className="form-status save-status" role="status" aria-live="polite">{notice}</p>}
     <div className="save-section"><div><p>Save to <strong>{destinationName}</strong></p>{!owner&&<button type="button" className="text-button" aria-haspopup="dialog" onClick={openAccess}>Choose a space to save →</button>}</div><button className="primary save-button" disabled={!!busy||classifying||!owner||!categories.length||(mode==='file'?!file:!form.source.trim())} type="submit">{busy==='save'?'Saving…':'Add to cloud →'}</button></div>
    </form>}
    {saved&&<section className="saved-result" aria-label="Saved paper">
     <p className="form-status" role="status">{notice}</p><h3>{saved.title}</h3>
     <div className="actions">
      <a className="primary" href={readerUrl(saved.fileId)}>{materialType(saved)==='paper'?'Read paper':'Open reading'} →</a>
      <button type="button" disabled={!!busy} onClick={()=>{setSyncNotice('');clearDraft();}}>Add another</button>
      {saved.format!=='text'&&<button type="button" disabled={!!busy} onClick={()=>download(saved)}>Download PDF</button>}
      {admin&&materialType(saved)==='paper'&&<>
       <button type="button" disabled={!!busy||!nativeZoteroAvailable()} onClick={()=>syncZotero(saved)}>{saved.archived?'Open reader to sync':'Sync to Zotero'}</button>
       <button type="button" disabled={!!busy} onClick={()=>{if(!githubConnection)setAddOpen(false);backup(saved);}}>Back up to GitHub</button>
      </>}
     </div>
    </section>}
    {addOpen&&syncNotice&&<p className="form-status" role="status">{syncNotice} {backupUrl&&<a href={backupUrl} target="_blank" rel="noopener noreferrer">View backup ↗</a>}</p>}
   </div>
  </dialog>
  <dialog className="settings-dialog" id="connections" ref={settingsDialog} aria-labelledby="settings-title" onCancel={event=>{event.preventDefault();if(!connecting)onSettingsChange(false);}} onClose={()=>onSettingsChange(false)}>
   <div className="dialog-heading"><div><p className="eyebrow">YOUR LIBRARY</p><h2 id="settings-title">Library settings</h2></div><button type="button" className="dialog-close" aria-label="Close settings" disabled={!!connecting} onClick={()=>onSettingsChange(false)}>×</button></div>
   <div className="dialog-tabs" role="group" aria-label="Settings view"><button type="button" aria-pressed={settingsView==='access'} onClick={()=>onSettingsViewChange('access')}>Cloud spaces</button>{admin&&<button type="button" aria-pressed={settingsView==='integrations'} onClick={()=>onSettingsViewChange('integrations')}>Connections</button>}</div>
   <div className="dialog-content" hidden={settingsView!=='access'}>{settingsOpen&&connectionSettings}</div>
   {admin&&<div className="dialog-content" hidden={settingsView!=='integrations'}>
    <section className="settings-section integration-section">
     <h3>Zotero</h3><p className="helper">Connect the Paper Library Web extension to sync with your local Zotero library.</p>
     <div className="actions">
      <button disabled={!!connecting} onClick={connectZotero}>{connecting==='zotero'?'Connecting…':zoteroReady?'Reconnect Zotero':'Connect Zotero'}</button>
      {zoteroReady&&<button disabled={!!connecting} onClick={disconnectZotero}>Disconnect Zotero</button>}
      <a className="download-link" href="/papers/add/paper-library-web.xpi" download>Download Zotero extension ↗</a>
     </div>
     <p className="inline-notice" role="status">{connectionNotice|| (zoteroReady?'Zotero connection saved in this browser.':'')}</p>
    </section>
    <section className="settings-section integration-section">
     <h3>GitHub</h3><p className="helper">Back up a paper’s PDF and metadata to a private GitHub repository. Use a token limited to that repository with Contents read and write access.</p>
     {githubConnection?<div className="actions"><strong>{githubConnection.repository}</strong>
      <button type="button" disabled={!!busy} onClick={()=>{setGithubConnection(null);setGithubNotice('GitHub disconnected.');}}>Disconnect GitHub</button>
     </div>:<form onSubmit={connectPrivateGithub}>
      <label>Private repository<input required value={githubRepository} placeholder="owner/repository" onChange={e=>setGithubRepository(e.target.value)} disabled={!!connecting}/></label>
      <label>GitHub token<input required type="password" autoComplete="off" value={githubToken} onChange={e=>setGithubToken(e.target.value)} disabled={!!connecting}/></label>
      <button type="submit" disabled={!!connecting}>{connecting==='github'?'Connecting…':'Connect GitHub'}</button>
     </form>}
     {githubNotice&&<p className="inline-notice" role="status">{githubNotice}</p>}
    </section>
   </div>}
  </dialog>
  <dialog className="usage-dialog" ref={usageDialog} aria-labelledby="usage-title" onCancel={()=>setUsageOpen(false)} onClose={()=>setUsageOpen(false)}><div className="dialog-heading"><div><p className="eyebrow">YOUR CLOUD SPACE</p><h2 id="usage-title">Storage &amp; usage</h2></div><button type="button" className="dialog-close" aria-label="Close usage" onClick={()=>setUsageOpen(false)}>×</button></div><div className="dialog-content">{usageOpen&&usage}</div></dialog>
  <footer><span>Paper Library</span><p>WE VIBE THE VIBES</p></footer>
 </main>;
}
