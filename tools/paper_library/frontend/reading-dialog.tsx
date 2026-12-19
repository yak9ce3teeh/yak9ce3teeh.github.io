import {useEffect,useRef,useState,type FormEvent} from 'react';
import {inspectPdf,submitUpload,MAX_UPLOAD,SMALL_UPLOAD} from './pdf-upload';
import {readerUrl} from './service';
import {captureReading} from './reading-source';
import {materialTypes} from './material-types.mjs';
import CategoryPicker from './category-picker';


const uncategorized='Other readings/Uncategorized';
const empty={materialType:'',source:'',title:'',date:'',category:'',keywords:''};

export default function ReadingDialog({open,close,onBusy,onSaved,categories,spaceName}:{
 open:boolean;close:()=>void;onBusy:(value:boolean)=>void;onSaved:()=>Promise<void>;
 categories:string[];spaceName:string;
}){
 const dialog=useRef<HTMLDialogElement>(null);
 const [form,setForm]=useState(empty);
 const [mode,setMode]=useState<'link'|'file'>('link'),[file,setFile]=useState<File>();
 const [busy,setBusy]=useState(false),[notice,setNotice]=useState('');
 const [saved,setSaved]=useState<{fileId:number;title:string;category:string;keywords:string[]}>();
 const update=(key:keyof typeof empty,value:string)=>setForm(previous=>({...previous,[key]:value}));
 useEffect(()=>{
  const current=dialog.current;
  if(open&&!current?.open){if(saved)reset();current?.showModal();}
  else if(!open&&current?.open)current.close();
 },[open]);
 async function submit(event:FormEvent<HTMLFormElement>){
  event.preventDefault();
  if(busy)return;
  setBusy(true);onBusy(true);setNotice('');setSaved(undefined);
  try{
   const data=new FormData();
   const details={...form,source:'',extractedTitle:'',sample:'',keywords:form.keywords.split(',').map(tag=>tag.trim()).filter(Boolean)};
   let upload=file;
   if(mode==='link'){
    setNotice('Fetching the reading…');
    const response=await captureReading(form.source);
    if(response.headers.get('Content-Type')?.startsWith('application/pdf')){
     details.source=response.headers.get('X-Reading-Source')||form.source;
     const path=new URL(details.source).pathname;
     let filename=path.split('/').at(-1)||'Linked reading';
     try{filename=decodeURIComponent(filename);}catch{}
     upload=new File([await response.blob()],filename.replace(/\.pdf$/i,'')+'.pdf',{type:'application/pdf'});
    }else{
     const capture=await response.json();
     details.source=capture.source;
     details.extractedTitle=capture.title;
     data.set('content',JSON.stringify(capture.blocks));
     upload=undefined;
    }
   }else if(!upload){
    throw new Error('Choose a PDF or DOCX file.');
   }
   if(upload){
    if(upload.size>MAX_UPLOAD)throw new Error('PDF limit: 90 MiB.');
    if(!/\.pdf$/i.test(upload.name)&&upload.size>SMALL_UPLOAD)throw new Error('DOCX limit: 25 MiB.');
    if(/\.pdf$/i.test(upload.name)){
     setNotice('Reading PDF details…');
     Object.assign(details,await inspectPdf(upload));
    }
    data.set('file',upload);
   }
   data.set('metadata',JSON.stringify(details));
   setNotice('Saving to '+spaceName+'…');
   const result=await submitUpload('/api/readings',data,upload);
   setSaved(result.paper);dialog.current?.scrollTo(0,0);
   setNotice(result.already?'This material is already in this space.':'Reading saved.');
   window.dispatchEvent(new Event('papers-space-updated'));
   await onSaved();
  }catch(error){setNotice((error as Error).message);}
  finally{setBusy(false);onBusy(false);}
 }
 function reset(){setSaved(undefined);setNotice('');setForm(empty);setFile(undefined);setMode('link');}
 return <dialog ref={dialog} className="settings-dialog add-paper-dialog" aria-labelledby="add-readings-title"
  onCancel={event=>{if(busy)event.preventDefault();else close();}} onClose={close}>
  <div className="dialog-heading"><div><h2 id="add-readings-title">Add readings</h2><p>{spaceName}</p></div>
   <button type="button" className="dialog-close" aria-label="Close add readings" disabled={busy} onClick={close}>×</button>
  </div>
  <div className="dialog-content">
   {saved?<div className="saved-result" aria-label="Saved reading">
    <h3>{saved.title}</h3><p>{saved.category.replace('/', ' / ')}</p>
    <div className="tags">{saved.keywords.map(keyword=><span className="tag" key={keyword}>{keyword}</span>)}</div>
    <div className="actions"><a className="primary" href={readerUrl(saved.fileId)}>Open reading →</a><button type="button" onClick={reset}>Add another</button></div>
   </div>:<form className="reading-add-form" onSubmit={submit}>
    <label>Material Category<select aria-label="Material Category" value={form.materialType} required disabled={busy} onChange={e=>update('materialType',e.target.value)}>
     <option value="">Choose a type</option>{materialTypes.slice(1).map(([value,label])=><option value={value} key={value}>{label}</option>)}
    </select></label>
    <div className="source-switch" role="group" aria-label="Reading source">
     <label className={mode==='link'?'selected':''}><input type="radio" name="reading-source" checked={mode==='link'} disabled={busy} onChange={()=>{setFile(undefined);setMode('link');setNotice('');}}/>From a link</label>
     <label className={mode==='file'?'selected':''}><input type="radio" name="reading-source" checked={mode==='file'} disabled={busy} onChange={()=>{update('source','');setMode('file');setNotice('');}}/>Upload PDF or Word</label>
    </div>
    {mode==='link'?<label>Website URL<input type="url" value={form.source} placeholder="https://…" required disabled={busy} onChange={e=>update('source',e.target.value)}/></label>
     :<label className="upload-zone"><strong>Choose a PDF or DOCX</strong><span>PDF up to 90 MiB · DOCX up to 25 MiB</span>
      <input type="file" accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document" disabled={busy} onChange={e=>setFile(e.target.files?.[0])}/>
      {file&&<small className="selected-file">{file.name}</small>}
     </label>}
    <details className="source-details">
     <summary>Optional details</summary>
     <label>Title<input disabled={busy} value={form.title} onChange={e=>update('title',e.target.value)} maxLength={500} placeholder="Detect automatically"/></label>
     <label>Date<input disabled={busy} value={form.date} onChange={e=>update('date',e.target.value)} placeholder="YYYY, YYYY-MM or YYYY-MM-DD"/></label>
     <CategoryPicker categories={[...categories,uncategorized]} disabled={busy} required={false} value={form.category} onChange={value=>update('category',value)}/>
     {form.category&&<button type="button" disabled={busy} onClick={()=>update('category','')}>Detect category automatically</button>}
     <label>Keywords<input disabled={busy} value={form.keywords} onChange={e=>update('keywords',e.target.value)} placeholder="Detect automatically, or enter comma-separated keywords"/></label>
    </details>
    <div className="actions"><button className="primary" disabled={busy} type="submit">{busy?'Adding…':'Add reading'}</button></div>
   </form>}
   <p className="form-status" role="status">{notice}</p>
  </div>
 </dialog>;
}
