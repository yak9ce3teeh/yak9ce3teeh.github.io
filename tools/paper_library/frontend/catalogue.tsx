import {useEffect,useState,type ReactNode} from 'react';
import {keywordKey,mergeKeywordVocabulary} from './public/keywords.mjs';
import {categoryName} from '../service/lib/taxonomy.mjs';
import {splitCategory} from './category-model.mjs';
import {readerUrl} from './service';
import {materialType,materialTypes,materialLabel} from './material-types.mjs';

import {groupMaterials,codeLabels,codeStatus,emptyFilters,hasCode,hasNotes,listMaterials} from './catalogue-model.mjs';
import {Icon} from './ui';
const sorted=(values:string[])=>[...new Set(values.filter(Boolean))].sort((a,b)=>a.localeCompare(b,'en'));

export default function Catalogue({papers,state,retry,actions,viewKey}:{papers:any[];state:string;retry:()=>void;actions:(paper:any)=>ReactNode;viewKey:string}){
 const [view,setView]=useState(()=>{
  const initial={...emptyFilters,sort:'code'};
  try{return {...initial,...JSON.parse(sessionStorage.getItem(viewKey)||'{}')};}catch{return initial;}
 });
 const topics=sorted(papers.map(p=>p.category||''));
 const areas=sorted(topics.map(topic=>splitCategory(topic).area));
 const keywords=sorted(mergeKeywordVocabulary(papers.flatMap(paper=>paper.keywords||[])));
 const {search,year,code,notes,material,sort}=view;
 const legacy=categoryName(view.category,topics);
 const area=view.area==='Foundations and Surveys'?'Foundation Models':view.area;
 const category=topics.includes(legacy)?legacy:'';
 const keyword=keywords.map(keywordKey).find(key=>key===view.keyword||key===keywordKey(view.keyword))||'';
 useEffect(()=>{
  if(state!=='ready')return;
  const nextArea=areas.includes(area)?area:'';
  if(view.area!==nextArea||view.keyword!==keyword||view.category!==category)setView(old=>({...old,area:nextArea,category,keyword}));
 },[state,area,keyword,category,papers]);
 const [expanded,setExpanded]=useState(!!(year||code||notes));
 useEffect(()=>{try{sessionStorage.setItem(viewKey,JSON.stringify(view));}catch{}},[view,viewKey]);
 function change(fields:Partial<typeof view>){setView({...view,...fields});}
 function clear(){setView({...emptyFilters,sort});setExpanded(false);}
 const active=Object.keys(emptyFilters).some(k=>!!view[k]);
 const years=sorted(papers.map(p=>(p.date||'').slice(0,4))).reverse();
 const visible=groupMaterials(listMaterials(papers,{...view,area,category,keyword},sort));
 const groups=groupMaterials(papers);
 const tabs=[['','All'],...materialTypes.map(([key,label])=>[key,({paper:'Papers',blog:'Blogs','technical-report':'Technical reports',other:'Other'} as any)[key]||label])];
 return <section className="cloud-catalog" aria-label="Library materials">
  {!!papers.length&&<>
   <div className="material-tabs" role="group" aria-label="Material Category">
    {tabs.map(([key,label])=><button key={key} aria-label={label} aria-pressed={material===key} onClick={()=>change({material:key,code:key&&key!=='paper'?'':code})}>{key==='technical-report'?<><span className="long-label">Technical reports</span><span className="short-label">Reports</span></>:label}<span className="tab-count">{key?groups.filter(([p])=>materialType(p)===key).length:groups.length}</span></button>)}
   </div>
   <div className="search-row">
    <label className="search"><Icon name="search"/><input aria-label="Search library" placeholder="Search topics, tags, aliases, titles or IDs" type="search" value={search} onChange={e=>change({search:e.target.value})}/></label>
    <label className="sort"><Icon name="sort"/><select aria-label="Sort by" value={sort} onChange={e=>change({sort:e.target.value})}>
     <option value="code">Code first</option><option value="date">Newest first</option><option value="title">Title A–Z</option><option value="stars">GitHub stars</option><option value="citations">Citations</option>
    </select></label>
   </div>
   <div className="catalogue-filters" id="filters">
   <label>Research area<select aria-label="Research area" value={area} onChange={e=>{change({area:e.target.value,category:''});}}>
    <option value="">All areas</option>{areas.map(value=><option key={value}>{value}</option>)}
   </select></label>
   <label>Category<select aria-label="Category" value={category} onChange={e=>change({category:e.target.value})}>
    <option value="">All categories</option>{topics.filter(value=>!area||splitCategory(value).area===area).map(value=><option key={value} value={value}>{area?splitCategory(value).topic:value.replace('/', ' / ')}</option>)}
   </select></label>
   <label>Keyword<select aria-label="Keyword" value={keyword} onChange={e=>change({keyword:e.target.value})}>
    <option value="">All keywords</option>{keywords.map(value=><option key={keywordKey(value)} value={keywordKey(value)}>{value}</option>)}
   </select></label>
   <button className="filters-toggle" aria-expanded={expanded} aria-controls="filters" onClick={()=>setExpanded(!expanded)}><Icon name="settings"/>{expanded?'Less':'More'}{!expanded&&[year,code,notes].some(Boolean)?' •':''}</button>
   {expanded&&<><label>Year<select aria-label="Year" value={year} onChange={e=>change({year:e.target.value})}>
    <option value="">All years</option>{years.map(value=><option key={value}>{value}</option>)}{papers.some(p=>!p.date)&&<option value="unknown">Unknown</option>}
   </select></label>
   <label>Code<select aria-label="Code" value={code} disabled={!!material&&material!=='paper'} onChange={e=>change({code:e.target.value})}>
    <option value="">Any status</option>{sorted(papers.filter(paper=>materialType(paper)==='paper').map(codeStatus)).map(value=><option key={value} value={value}>{codeLabels[value]}</option>)}
   </select></label>
   <label>Reading notes<select aria-label="Reading notes" value={notes} onChange={e=>change({notes:e.target.value})}>
    <option value="">Any</option><option value="with">With notes or annotations</option><option value="without">Without notes</option>
   </select></label>
   </>}
   </div>
   <div className="result-count"><span role="status">{visible.length} {visible.length===1?'result':'results'}</span>{active&&<button className="text-button" onClick={clear}>Clear filters ×</button>}</div>
  </>}
  {state==='loading'&&<p role="status">Loading materials…</p>}
  {state==='error'&&<div role="status">Could not load this space. <button type="button" onClick={retry}>Retry</button></div>}
  {state==='ready'&&(papers.length===0?<div className="empty-state"><h3>No materials yet</h3><p>Add a paper or a reading to start your library.</p></div>
   :visible.length===0?<p role="status">No materials match your filters.</p>
   :visible.map(([paper,...copies])=><article className="paper-row" key={paper.fileId} id={'item-'+paper.fileId}>
    <div className="paper-row-main">
     <p className="paper-meta">{[materialLabel(paper),paper.date,paper.category?.replace('/', ' / ')].filter(Boolean).join(' · ')}</p>
     <h3><a href={readerUrl(paper.fileId)}>{paper.title}</a></h3>
     <div className="tags">
      {materialType(paper)==='paper'&&<span className={hasCode(paper)?"tag available":"tag"}>{codeLabels[codeStatus(paper)]}</span>}
      {paper.stars!=null&&<span className="tag">{paper.stars} stars</span>}
      {paper.citations!=null&&<span className="tag">{paper.citations} citations</span>}
      {hasNotes(paper)&&<span className="tag">Reading notes</span>}
      {mergeKeywordVocabulary(paper.keywords||[]).map(tag=>{
       const key=keywordKey(tag);
       return <button type="button" className="tag keyword-filter" key={key} aria-pressed={keyword===key} onClick={()=>change({keyword:keyword===key?'':key})}>{tag}</button>;
      })}
     </div>
     {copies.length>0&&<details className="archive-copies">
      <summary>{copies.length+1} archived copies · separate notes</summary>
      {copies.map(copy=><div key={copy.fileId} className="copy-row"><a href={readerUrl(copy.fileId)}>Open copy #{copy.fileId} · {copy.notesCount||0} notes · {copy.annotationCount||0} annotations</a>{actions(copy)}</div>)}
     </details>}
    </div>
    {actions(paper)}
   </article>))}
 </section>;
}
