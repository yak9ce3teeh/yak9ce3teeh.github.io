import {useState} from 'react';
import {categoryGroups,selectionFor} from './category-model.mjs';
import {categoryName} from '../service/lib/taxonomy.mjs';

const create=':new:';
export default function CategoryPicker({categories,value,onChange,disabled,required=true}:{categories:string[];value:string;onChange:(value:string)=>void;disabled:boolean;required?:boolean}){
 const [manual,setManual]=useState(''),[custom,setCustom]=useState<null|{area:string;topic:string;newArea:boolean}>(null);
 const current=categoryName(value,categories)||value;
 const groups=categoryGroups([...new Set([...categories,...(current?[current]:[])])]);
 const selected=selectionFor(current,manual),topics=groups.get(selected.area)||[];
 function start(newArea:boolean){
  const area=newArea?'':selected.area;
  setCustom({area,topic:'',newArea});setManual(area);onChange('');
 }
 function input(field:'area'|'topic'){
  if(!custom)return null;
  return <input autoFocus={field===(custom.newArea?'area':'topic')} disabled={disabled} required maxLength={80}
   placeholder={field==='area'?'e.g. Computational Biology':'e.g. Model Evaluation'}
   value={custom[field]} onChange={e=>{
    const next={...custom,[field]:e.target.value};setCustom(next);
    e.target.setCustomValidity(categoryName('Test/'+e.target.value)?'':'Use a descriptive name without a slash.');
    onChange(categoryName(next.area+'/'+next.topic,categories));
   }}/>;
 }
 if(custom)return <div className="category-entry">
  <div className="fields">
   {custom.newArea?<label>New area{input('area')}</label>:<label>Area<input disabled value={custom.area}/></label>}
   <label>New topic{input('topic')}</label>
  </div>
  <div className="detail-line"><small>{current&&categories.includes(current)?'Using existing category · '+current.replace('/',' / '):'Saved to this space with the material.'}</small>
   <button type="button" className="text-button" disabled={disabled} onClick={()=>{setCustom(null);onChange('');}}>Use existing</button>
  </div>
 </div>;
 return <div className="fields">
  <label>Area<select required={required} disabled={disabled} value={selected.area} onChange={e=>{
   if(e.target.value===create)return start(true);
   setManual(e.target.value);onChange('');
  }}><option value="">Choose an area</option>
   {Array.from(groups.keys()).map((area:string)=><option key={area} value={area}>{area}</option>)}
   <option value={create}>+ Add area…</option></select></label>
  <label>Topic<select required={required||!!selected.area} disabled={disabled||!selected.area} value={current}
    onChange={e=>e.target.value===create?start(false):onChange(e.target.value)}><option value="">Choose a topic</option>
   {topics.map((topic:{value:string;label:string})=><option key={topic.value} value={topic.value}>{topic.label}</option>)}
   {selected.area&&<option value={create}>+ Add topic…</option>}</select></label>
 </div>;
}
