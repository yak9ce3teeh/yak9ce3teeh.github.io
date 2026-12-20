import {aliasGroups,foldText,keywordKey} from './public/keywords.mjs';
import {splitCategory} from './category-model.mjs';
import {materialType,materialLabel} from './material-types.mjs';

export const emptyFilters={search:'',area:'',category:'',keyword:'',year:'',code:'',notes:'',material:''};
export const codeLabels={
 open:'Open source',public:'Public code',restricted:'Restricted code',resources:'Resources only',
 not_released:'Not released',not_found:'Code not found',not_applicable:'Not applicable',unverified:'Unverified'
};
export const codeStatus=paper=>Object.hasOwn(codeLabels,paper.codeStatus)?paper.codeStatus:'unverified';
export const hasCode=paper=>materialType(paper)==='paper'&&['open','public'].includes(codeStatus(paper));
export const hasNotes=paper=>Number(paper.notesCount)>0||Number(paper.annotationCount)>0;
const byDate=(a,b)=>(b.date||'').localeCompare(a.date||'')||a.title.localeCompare(b.title);
const searchableGroups=[...aliasGroups,
 ['Foundations and surveys','Foundation models'],['Technical report','Tech report','技术报告'],
 ['Robot task planning','Task planning','任务规划'],['Multi-agent','Multiagent','多智能体'],
 ['Humanoid','人形'],['Navigation','导航'],['Robotics','机器人'],['Language model','语言模型'],
 ['Embodied','具身'],['Reasoning','推理'],['Vision language','视觉语言'],
 ['Transformer','Transformers'],['Blog','博客'],['Paper','论文'],['Efficient foundation models','高效基模']
].map(group=>group.map(foldText));
const indexes=new WeakMap();
const tokenize=text=>foldText(text).replace(/\b(llm|vlm|mllm|vla|model|agent|robot|bfm|wam)s\b/g,'$1');
function searchIndex(paper){
 if(indexes.has(paper))return indexes.get(paper);
 const fields=[paper.title,paper.method,...[paper.authors].flat(),paper.source,paper.arxivId,materialLabel(paper),paper.category,...(paper.keywords||[])].filter(Boolean);
 const words=' '+fields.map(foldText).join('  ')+' ';
 const aliases=searchableGroups.filter(group=>group.some(t=>words.includes(' '+t+' '))).flat();
 const index={text:' '+tokenize(words+' '+aliases.join(' '))+' ',compact:fields.map(f=>foldText(f).replaceAll(' ',''))};
 indexes.set(paper,index);return index;
}
function matches(paper,query){
 const {text,compact}=searchIndex(paper);
 return query.every(term=>(term.length<=3||term==='foundation')&&/^[a-z0-9]+$/.test(term)
  ?text.includes(' '+term+' '):text.includes(term)||term.length>=4&&compact.some(s=>s.includes(term)));
}

// Keep every archive ID and its own reader, notes and controls available.
export function groupMaterials(rows){
 const groups=new Map();
 for(const row of rows){
  const key=row.archived&&row.date&&row.title?.length>=20
    ?JSON.stringify([materialType(row),row.date,row.title.trim().toLowerCase().replace(/\s+/g,' ')])
    :row;
  const group=groups.get(key)||[];group.push(row);groups.set(key,group);
 }
 return [...groups.values()].map(group=>group.sort((a,b)=>
  ((b.annotationCount||0)+(b.notesCount||0))-((a.annotationCount||0)+(a.notesCount||0))||a.fileId-b.fileId));
}
export function listMaterials(papers,filters,sort){
 const {search,area,material,category,keyword,year,code,notes}={...emptyFilters,...filters};
 const query=tokenize(search).replace(/(\p{Script=Han})(?=[a-z0-9])|([a-z0-9])(?=\p{Script=Han})/gu,'$1$2 ').split(/\s+/).filter(Boolean);
 const visible=papers.filter(paper=>{
  const topic=paper.category||'';
  if(area&&splitCategory(topic).area!==area||material&&materialType(paper)!==material||category&&topic!==category)return false;
  if(keyword&&!paper.keywords?.some(tag=>keywordKey(tag)===keyword))return false;
  if(year&&(year==='unknown'?paper.date:!paper.date?.startsWith(year)))return false;
  if(code&&(materialType(paper)!=='paper'||codeStatus(paper)!==code))return false;
  if(notes&&hasNotes(paper)!==(notes==='with'))return false;
  if(!query.length)return true;
  return matches(paper,query);
 });
 return visible.sort((a,b)=>{
  if(sort==='title')return a.title.localeCompare(b.title);
  if(sort==='stars'||sort==='citations')return (b[sort]??-1)-(a[sort]??-1)||byDate(a,b);
  if(sort==='code')return Number(hasCode(b))-Number(hasCode(a))||byDate(a,b);
  return byDate(a,b);
 });
}
