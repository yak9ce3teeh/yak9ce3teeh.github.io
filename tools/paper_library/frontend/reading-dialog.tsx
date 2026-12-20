import {useEffect,useRef,useState,type FormEvent} from 'react';
import {inspectPdf,knownPdf,submitUpload} from './pdf-upload';
import {identifyFile,inspectWord,keywordsForSave,proposals,readingKind} from './intake.mjs';
import {readerUrl} from './service';
import {captureReading} from './reading-source';
import {materialTypes} from './material-types.mjs';
import CategoryPicker from './category-picker';
import KeywordField from './keyword-field';

const uncategorized='Other readings/Uncategorized';
const empty={materialType:'',title:'',date:'',category:'',keywords:''};
type Preview={format:'web'|'pdf'|'docx';file?:File;blocks?:any[];source:string;extractedTitle:string;sample:string};
type Saved={fileId:number;title:string;category:string;keywords:string[]};

async function readFile(input:File,source=''):Promise<Preview>{
 const format=await identifyFile(input);
 const details=format==='pdf'?await inspectPdf(input):await inspectWord(input);
 // The Worker also validates the document and expects a .docx name for Word.
 const file=format==='docx'&&!/\.docx$/i.test(input.name)?new File([input],input.name+'.docx',
  {type:'application/vnd.openxmlformats-officedocument.wordprocessingml.document'}):input;
 return {...details,format,file,source};
}
async function readLink(address:string):Promise<Preview>{
 const response=await captureReading(address);
 if(response.headers.get('Content-Type')?.startsWith('application/pdf')){
  const source=response.headers.get('X-Reading-Source')||address;
  let name=new URL(source).pathname.split('/').at(-1)||'Linked reading';
  try{name=decodeURIComponent(name);}catch{}
  return readFile(new File([await response.blob()],name.replace(/\.pdf$/i,'')+'.pdf',{type:'application/pdf'}),source);
 }
 const {blocks,title,source}=await response.json();
 return {format:'web',source,blocks,extractedTitle:title||new URL(source).hostname,
  sample:blocks.map((block:any)=>block.text).join('\n').slice(0,15000)};
}

export default function ReadingDialog({open,close,onBusy,onSaved,categories,spaceName,vocabulary,papers}:{
 open:boolean;close:()=>void;onBusy:(value:boolean)=>void;onSaved:()=>Promise<void>;
 categories:string[];spaceName:string;vocabulary:string[];papers:any[];
}){
 const dialog=useRef<HTMLDialogElement>(null);
 const [form,setForm]=useState(empty);
 const [mode,setMode]=useState<'link'|'file'>('link'),[source,setSource]=useState(''),[file,setFile]=useState<File>();
 const [preview,setPreview]=useState<Preview>(),[saved,setSaved]=useState<Saved>();
 const [pending,setPending]=useState(false),[saving,setSaving]=useState(false);
 const [notice,setNotice]=useState(''),[error,setError]=useState('');
 const revision=useRef(0),manual=useRef(new Set<keyof typeof empty>());
 function update(key:keyof typeof empty,value:string){
  manual.current.add(key);setForm(previous=>({...previous,[key]:value}));setError('');
 }
 useEffect(()=>{
  const current=dialog.current;
  if(open&&!current?.open){if(saved)reset();current?.showModal();}
  else if(!open&&current?.open)current.close();
 },[open]);
 useEffect(()=>()=>{revision.current++;},[]);

 function invalidate(){
  revision.current++;setPending(false);setError('');setNotice('');setPreview(undefined);setFile(undefined);
  // A chosen material type can precede the upload. Never carry over a previous document's metadata.
  const keep=manual.current.has('materialType');
  manual.current.clear();
  if(keep)manual.current.add('materialType');
  setForm(prev=>({...empty,materialType:keep?prev.materialType:''}));
 }
 function switchMode(value:'link'|'file'){invalidate();setMode(value);setSource('');}
 function reset(){manual.current.clear();setSaved(undefined);switchMode('link');dialog.current?.scrollTo(0,0);}

 async function inspect(input:File|string){
  const job=++revision.current;
  setError('');setPending(true);
  setNotice(typeof input==='string'?'Fetching reading details…':'Checking format and reading details…');
  try{
   if(typeof input!=='string'&&await identifyFile(input)==='pdf'){
    const existing=await knownPdf(input,papers);
    if(job!==revision.current)return;
    if(existing){
     setFile(undefined);setSaved(existing);setNotice('Already in this space. No upload needed.');
     dialog.current?.scrollTo(0,0);return;
    }
   }
   const item=typeof input==='string'?await readLink(input):await readFile(input);
   if(job!==revision.current)return;
   const {extractedTitle:title,sample,format}=item;
   const result=proposals(title,sample,categories,vocabulary,papers);
   const suggestions={title,materialType:readingKind(format,title,sample),category:result.category||uncategorized,
    keywords:result.keywords?result.keywords+',':''};
   const overrides=new Set(manual.current);
   setForm(prev=>{
    const next={...prev};
    for(const [key,value] of Object.entries(suggestions)){
     if(!overrides.has(key as keyof typeof empty))next[key as keyof typeof empty]=value;
    }
    return next;
   });
   setPreview(item);setNotice('');
  }catch(e){
   if(job!==revision.current)return;
   setError((e as Error).message);setNotice('');
  }finally{if(job===revision.current)setPending(false);}
 }
 function changeSource(value:string){
  if(value===source)return;
  invalidate();setSource(value);
 }
 useEffect(()=>{
  if(!open||mode!=='link'||preview||pending||saving||error)return;
  let url;
  try{url=new URL(source.trim());}catch{return;}
  if(!/^https?:$/.test(url.protocol)||!url.hostname.includes('.')||url.username||url.password)return;
  const job=revision.current;
  const timer=setTimeout(()=>{if(job===revision.current)void inspect(source.trim());},700);
  return ()=>clearTimeout(timer);
 },[open,mode,source,preview,pending,saving,error]);
 function chooseFile(input?:File){
  if(!input)return;
  invalidate();setFile(input);void inspect(input);
 }
 function suggest(){
  if(!preview)return;
  const result=proposals(form.title,preview.sample,categories,vocabulary,papers);
  setForm(prev=>({...prev,category:result.category||prev.category,keywords:result.keywords?result.keywords+',':prev.keywords}));
 }
 function titleBlur(){
  if(!preview||!form.title.trim()||!manual.current.has('title'))return;
  const result=proposals(form.title,preview.sample,categories,vocabulary,papers);
  const category=manual.current.has('category')?form.category:result.category||uncategorized;
  const keywords=manual.current.has('keywords')?form.keywords:result.keywords?result.keywords+',':'';
  setForm(prev=>({...prev,category,keywords}));
 }
 async function submit(event:FormEvent<HTMLFormElement>){
  event.preventDefault();
  if(saving||pending)return;
  if(!preview){
   if(mode==='link'&&source.trim())return inspect(source.trim());
   setError('Choose a PDF or DOCX file.');return;
  }
  setSaving(true);onBusy(true);setNotice('Saving to '+spaceName+'…');setError('');
  try{
   const {file:upload,source,blocks,sample,extractedTitle}=preview;
   const data=new FormData();
   const details={...form,title:form.title.trim(),date:form.date.trim(),source,extractedTitle,
    sample:preview.format==='pdf'?sample:'',keywords:keywordsForSave(form.keywords,vocabulary)};
   if(upload)data.set('file',upload);
   if(blocks)data.set('content',JSON.stringify(blocks));
   data.set('metadata',JSON.stringify(details));
   const result=await submitUpload('/api/readings',data,upload);
   setSaved(result.paper);setFile(undefined);setPreview(undefined);dialog.current?.scrollTo(0,0);
   setNotice(result.already?'This material is already in this space.':'Reading saved.');
   window.dispatchEvent(new Event('papers-space-updated'));
   await onSaved();
  }catch(e){setNotice('');setError((e as Error).message);}
  finally{setSaving(false);onBusy(false);}
 }
 return <dialog ref={dialog} className="settings-dialog add-paper-dialog reading-dialog" aria-labelledby="add-readings-title"
  onCancel={event=>{if(saving)event.preventDefault();else close();}} onClose={close}>
  <div className="dialog-heading"><div><h2 id="add-readings-title">Add readings</h2><p>{spaceName}</p></div>
   <button type="button" className="dialog-close" aria-label="Close add readings" disabled={saving} onClick={close}>×</button>
  </div>
  <div className="dialog-content">
   {saved?<div className="saved-result" aria-label="Saved reading">
    <p className="form-status" role="status">{notice}</p>
    <h3>{saved.title}</h3><p>{saved.category.replace('/', ' / ')}</p>
    <div className="tags">{saved.keywords.map(keyword=><span className="tag" key={keyword}>{keyword}</span>)}</div>
    <div className="actions"><a className="primary" href={readerUrl(saved.fileId)}>Open reading →</a><button type="button" onClick={reset}>Add another</button></div>
   </div>:<form className="reading-add-form" onSubmit={submit}>
    <div className="source-switch" role="group" aria-label="Reading source">
     <label className={mode==='link'?'selected':''}><input type="radio" name="reading-source" checked={mode==='link'} disabled={saving} onChange={()=>switchMode('link')}/>From a link</label>
     <label className={mode==='file'?'selected':''}><input type="radio" name="reading-source" checked={mode==='file'} disabled={saving} onChange={()=>switchMode('file')}/>Upload PDF or Word</label>
    </div>
    {mode==='link'?<div><label htmlFor="reading-url">Website URL</label><div className="source-entry">
     <input id="reading-url" type="url" value={source} placeholder="https://…" required disabled={saving}
      onKeyDown={e=>{if(e.key==='Enter'){e.preventDefault();if(!pending&&source.trim())void inspect(source.trim());}}}
      onChange={e=>changeSource(e.target.value)}/>
     <button type="button" disabled={pending||saving||!source.trim()} onClick={()=>inspect(source.trim())}>{pending?'Fetching…':preview?'Refresh':'Fetch details'}</button>
    </div></div>:<label className="upload-zone">
     <strong>{file?file.name:'Choose a PDF or DOCX'}</strong><span>{file?(file.size/1048576).toFixed(2)+' MiB · Click to replace':'Drop a file here · PDF up to 90 MiB · DOCX up to 25 MiB'}</span>
     <input type="file" aria-label="Choose a PDF or DOCX" accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document" disabled={saving}
      onChange={e=>{chooseFile(e.target.files?.[0]);e.target.value='';}}/>
    </label>}
    {notice&&<p className="form-status" role="status">{notice}</p>}
    {error&&<p className="form-status" role="alert">{error}</p>}
    <div className="fields">
     <label>Material Category<select aria-label="Material Category" value={form.materialType} required={!!preview} disabled={saving} onChange={e=>update('materialType',e.target.value)}>
      <option value="" disabled>Detect automatically</option>{materialTypes.slice(1).map(([value,label])=><option value={value} key={value}>{label}</option>)}
     </select></label>
     {preview?<label>Date (optional)<input disabled={saving} value={form.date} onChange={e=>update('date',e.target.value)} placeholder="YYYY, YYYY-MM or YYYY-MM-DD"/></label>
     :<small className="type-hint">We’ll suggest a type, title and tags for you to review.</small>}
    </div>
    {preview&&<>
     <div className="detail-line"><span className="format-badge">{preview.format.toUpperCase()}</span>
      <button type="button" className="text-button" disabled={saving||pending} onClick={suggest}>Suggest category &amp; keywords</button></div>
     <label>Title<input required disabled={saving} value={form.title} onChange={e=>update('title',e.target.value)} maxLength={500} placeholder="Reading title" onBlur={titleBlur}/></label>
     <CategoryPicker key={preview.source||preview.file?.name} categories={[...categories,uncategorized]} disabled={saving} required={false} value={form.category} onChange={value=>update('category',value)}/>
     <KeywordField vocabulary={vocabulary} value={form.keywords} disabled={saving} onChange={value=>update('keywords',value)}/>
    </>}
    <div className="save-section">
     <button type="button" className="text-button" onClick={reset} disabled={saving}>Clear form</button>
     <button className="primary" disabled={saving||pending||!preview} type="submit">{saving?'Adding…':'Add reading'}</button>
    </div>
   </form>}
  </div>
 </dialog>;
}
