// A space learns custom categories only from its own saved materials.
const clean=part=>part.normalize('NFKC').trim().replace(/\s+/g,' ');
const fold=s=>clean(s).toLowerCase().replace(/[-‐‑–_ ]+/g,' ');
const areaKey=s=>['foundations and surveys','foundation model','foundation models','base models','基模','基础模型'].includes(fold(s))?'foundation models':fold(s);
function topicKey(value,area){
 const key=fold(value);
 if(area==='foundation models'){
  if(['llm','llms','large language model','large language models','大语言模型','语言大模型'].includes(key))return 'large language models';
  if(['mllm','mllms','multimodal large language models'].includes(key))return 'multimodal language models';
 }
 return key;
}
export function categoryName(value,available=[]){
 if(typeof value!=='string'||/[\p{Cc}\p{Cf}<>\\]/u.test(value))return '';
 const parts=value.normalize('NFKC').split('/').map(clean);
 if(parts.length!==2||parts.some(s=>!s||s.length>80||!/\p{L}/u.test(s)))return '';
 const [area,topic]=parts,a=areaKey(area),t=topicKey(topic,a);
 let existingArea='';
 for(const name of available){
  const [parent,leaf]=name.split('/');
  if(!leaf||areaKey(parent)!==a)continue;
  existingArea=existingArea||parent;
  if(topicKey(leaf,a)===t)return name;
 }
 return (existingArea||area)+'/'+topic;
}
export function categoryList(defaults,values){
 const out=[...defaults];
 for(const value of values){
  const name=categoryName(value,out);
  if(name&&!out.includes(name))out.push(name);
 }
 return out.sort((a,b)=>a.localeCompare(b,'en'));
}
