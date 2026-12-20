import {serviceFetch} from './service';
import {useRef,useState} from 'react';
import KeywordField from './keyword-field';
import CategoryPicker from './category-picker';
import {keywordsForSave,proposals} from './intake.mjs';

export default function KeywordEditor({paper,onSaved,vocabulary,categories,onBusy}:{paper:any;vocabulary:string[];categories:string[];onSaved:(paper:any)=>void;onBusy:(value:boolean)=>void}){
 const dialog=useRef<HTMLDialogElement>(null);
 const [initial,setInitial]=useState<any>(),[draft,setDraft]=useState(''),[category,setCategory]=useState(''),[busy,setBusy]=useState(false),[notice,setNotice]=useState('');
 function edit(){
  setInitial(paper);setDraft((paper.keywords||[]).join(', ')+',');setCategory(paper.category||'');setNotice('');
  dialog.current?.showModal();
 }
 async function save(e:React.FormEvent){
  e.preventDefault();if(busy)return;
  setBusy(true);onBusy(true);setNotice('Saving changes…');
  try{
   const keywords=keywordsForSave(draft,vocabulary);
   if(!keywords.length)throw Error('Enter at least one keyword.');
   const response=await serviceFetch('/api/papers/'+paper.fileId+'/keywords',{method:'PATCH',redirect:'error',headers:{'Content-Type':'application/json'},
    body:JSON.stringify({keywords,category,expectedCategory:initial.category||'',expectedKeywords:initial.keywords||[]})});
   const result=await response.json();if(!response.ok)throw Error(result.error||'Could not save changes.');
   if(result.paper.category!==category)setNotice('Saved under '+result.paper.category);
   onSaved(result.paper);dialog.current?.close();
  }catch(e){setNotice((e as Error).message);}finally{setBusy(false);onBusy(false);}
 }
 return <div><button type="button" onClick={edit}>Edit category &amp; keywords</button>
  <dialog ref={dialog} className="settings-dialog metadata-dialog" aria-label="Edit category and keywords" onCancel={e=>{if(busy)e.preventDefault();}} onClose={()=>setInitial(undefined)}>
   {initial&&<form onSubmit={save}>
    <div className="dialog-heading"><div><h2>Category &amp; keywords</h2><p>{initial.title}</p></div><button type="button" aria-label="Close editor" disabled={busy} onClick={()=>dialog.current?.close()}>×</button></div>
    <div className="dialog-content">
     <CategoryPicker categories={categories} value={category} disabled={busy} onChange={setCategory}/>
     <KeywordField value={draft} vocabulary={vocabulary} disabled={busy} onChange={setDraft}/>
     <button type="button" className="text-button" disabled={busy} onClick={()=>{
       const proposed=proposals(paper.title, paper.abstract||'',categories,vocabulary);
       setDraft(keywordsForSave(draft+','+proposed.keywords,vocabulary).join(', ')+',');
     }}>Suggest more keywords</button>
     {notice&&<p role="status">{notice}</p>}
     <div className="actions"><button type="button" disabled={busy} onClick={()=>dialog.current?.close()}>Cancel</button><button className="primary" disabled={busy} type="submit">Save changes</button></div>
    </div>
   </form>}
  </dialog></div>;
}
