import {useId,useState} from 'react';
import {keywordKey} from './public/keywords.mjs';
import {keywordsForSave} from './intake.mjs';

type Props={value:string;vocabulary:string[];disabled:boolean;onChange:(value:string)=>void};
export default function KeywordField({value,vocabulary,disabled,onChange}:Props){
 const id=useId(),[error,setError]=useState('');
 // The last token is part of the controlled value even before Enter, so Submit
 // and draft persistence include it. A trailing comma denotes committed chips.
 const parts=value.split(','),draft=parts.pop()||'';
 const tags=parts.map(s=>s.trim()).filter(Boolean);
 const known=new Set(vocabulary.map(keywordKey));
 const used=new Set(tags.map(keywordKey));
 const matches=draft.trim()?vocabulary.filter(tag=>!used.has(keywordKey(tag))&&
  (tag.toLowerCase().includes(draft.trim().toLowerCase())||keywordKey(tag)===keywordKey(draft))).slice(0,5):[];
 function change(next:string[],pending=''){
  setError('');
  onChange((next.length?next.join(', ')+',':'')+pending);
 }
 function commit(text:string){
  try{change(keywordsForSave([...tags,text].join(','),vocabulary));}
  catch(e){setError((e as Error).message);}
 }
 return <div className="keyword-field">
  <label htmlFor={id}>Keywords</label>
  <div className="keyword-box">
   {tags.map((tag,i)=><button key={tag+i} type="button" className={known.has(keywordKey(tag))?'':'proposal'} disabled={disabled}
    aria-label={'Remove '+tag} onClick={()=>change(tags.filter((_,j)=>j!==i),draft)}>
    {tag}{!known.has(keywordKey(tag))&&<small>New</small>} <span aria-hidden="true">×</span>
   </button>)}
   <input id={id} disabled={disabled} value={draft} autoComplete="off" aria-describedby={id+'-hint'} placeholder="Add keyword…"
    onKeyDown={e=>{
     if(e.nativeEvent.isComposing)return;
     if(e.key==='Enter'){e.preventDefault();if(draft.trim())commit(draft);}
     if(e.key==='Backspace'&&!draft&&tags.length)change(tags.slice(0,-1));
    }}
    onChange={e=>{
     const next=e.target.value;
     if(/[,，;；、\n]/.test(next))commit(next);
     else change(tags,next);
    }}
    onPaste={e=>{const pasted=e.clipboardData.getData('text');if(/[,，;；、\n]/.test(pasted)){e.preventDefault();commit(draft+pasted);}}}/>
  </div>
  {matches.length>0&&<div className="keyword-suggestions" aria-label="Existing tags">{matches.map(tag=>
   <button key={tag} type="button" disabled={disabled} onClick={()=>commit(tag)}>+ {tag}</button>)}</div>}
  <small id={id+'-hint'}>Press Enter or paste a list. New tags are marked in amber.</small>
  {error&&<small role="alert">{error}</small>}
 </div>;
}
