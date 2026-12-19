import {keywordKey} from './public/keywords.mjs';
import {splitCategory} from './category-model.mjs';
import {materialType} from './material-types.mjs';

export const emptyFilters={search:'',area:'',category:'',keyword:'',year:'',code:'',notes:'',material:''};
export const codeLabels={
 open:'Open source',public:'Public code',restricted:'Restricted code',resources:'Resources only',
 not_released:'Not released',not_found:'Code not found',not_applicable:'Not applicable',unverified:'Unverified'
};
export const codeStatus=paper=>Object.hasOwn(codeLabels,paper.codeStatus)?paper.codeStatus:'unverified';
export const hasCode=paper=>materialType(paper)==='paper'&&['open','public'].includes(codeStatus(paper));
export const hasNotes=paper=>Number(paper.notesCount)>0||Number(paper.annotationCount)>0;
const byDate=(a,b)=>(b.date||'').localeCompare(a.date||'')||a.title.localeCompare(b.title);
export function listMaterials(papers,filters,sort){
 const {search,area,material,category,keyword,year,code,notes}={...emptyFilters,...filters};
 const query=search.trim().toLowerCase().split(/\s+/).filter(Boolean);
 const visible=papers.filter(paper=>{
  const topic=paper.category||'';
  if(area&&splitCategory(topic).area!==area||material&&materialType(paper)!==material||category&&topic!==category)return false;
  if(keyword&&!paper.keywords?.some(tag=>keywordKey(tag)===keyword))return false;
  if(year&&(year==='unknown'?paper.date:!paper.date?.startsWith(year)))return false;
  if(code&&(materialType(paper)!=='paper'||codeStatus(paper)!==code))return false;
  if(notes&&hasNotes(paper)!==(notes==='with'))return false;
  if(!query.length)return true;
  const text=[paper.title,paper.method,paper.authors,paper.source,paper.arxivId,topic,...(paper.keywords||[])].join(' ').toLowerCase();
  return query.every(word=>text.includes(word));
 });
 return visible.sort((a,b)=>{
  if(sort==='title')return a.title.localeCompare(b.title);
  if(sort==='stars'||sort==='citations')return (b[sort]??-1)-(a[sort]??-1)||byDate(a,b);
  if(sort==='code')return Number(hasCode(b))-Number(hasCode(a))||byDate(a,b);
  return byDate(a,b);
 });
}
