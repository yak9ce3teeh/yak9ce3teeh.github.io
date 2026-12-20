import {keywordKey,canonicalKeywords,languageTopic,preferExistingKeywords,suggestKeywords} from './public/keywords.mjs';
import {unzipSync,strFromU8} from 'fflate';

export const MAX_PDF_BYTES=90*1024*1024,MAX_WORD_BYTES=25*1024*1024;
export const arxivId=value=>String(value).trim().match(/^(?:arxiv\s*:\s*|https:\/\/(?:(?:www|export)\.)?arxiv\.org\/(?:abs|pdf)\/)?(\d{4}\.\d{4,5}(?:v\d+)?)(?:\.pdf)?(?:[?#].*)?$/i)?.[1]||'';
export const fileLabel=name=>name.replace(/\.[a-z0-9]{1,6}$/i,'').replace(/[_]+/g,' ').trim().slice(0,500);
export function usefulTitle(value,filename=''){
 const t=String(value||'').replace(/\s+/g,' ').trim();
 return !t||/^(?:untitled|document\d*|microsoft word|powerpoint presentation|main|overleaf|latex|pdf document)(?:\b\s*-.*|\.\w+)?$/i.test(t)
  ||t===filename||t===fileLabel(filename)?'':t.slice(0,500);
}

// The name and the MIME type can both be wrong, e.g. after a browser download.
export async function identifyFile(file){
 if(!file.size)throw Error('The file is empty. Choose a PDF or DOCX.');
 if(file.size>MAX_PDF_BYTES)throw Error('PDF limit: 90 MiB. DOCX limit: 25 MiB.');
 const header=await file.slice(0,8).text();
 if(header.startsWith('%PDF-'))return 'pdf';
 if(!header.startsWith('PK\u0003\u0004'))throw Error('Unsupported file. Choose a PDF or Word DOCX, or export the document as PDF.');
 if(file.size>MAX_WORD_BYTES)throw Error('DOCX limit: 25 MiB.');
 return 'docx';
}
export function wordParts(bytes){
 const parts=new Set(['word/document.xml','docProps/core.xml']);
 let files;
 try{
  files=unzipSync(bytes,{filter:entry=>{
   if(!parts.delete(entry.name))return false;
   if(entry.originalSize>5000000)throw Error();
   return true;
  }});
 }catch{throw Error('Could not read this DOCX. Try exporting it as a PDF.');}
 if(!files['word/document.xml'])throw Error('This file is not a Word document. Choose a PDF or DOCX.');
 return {body:strFromU8(files['word/document.xml']),core:files['docProps/core.xml']?strFromU8(files['docProps/core.xml']):''};
}
export async function inspectWord(file){
 const {body,core}=wordParts(new Uint8Array(await file.arrayBuffer()));
 const xml=s=>new DOMParser().parseFromString(s,'application/xml');
 const elements=(root,tag)=>Array.from(root.getElementsByTagNameNS('*',tag));
 const doc=xml(body);
 if(doc.querySelector('parsererror'))throw Error('The Word document is damaged. Try exporting it as a PDF.');
 const paragraphs=[];
 let length=0,heading='';
 for(const p of elements(doc,'p')){
  const text=elements(p,'t').map(n=>n.textContent).join('').trim();
  if(!text)continue;
  const style=elements(p,'pStyle')[0]?.getAttribute('w:val')||'';
  if(!heading&&/^(title|heading1)$/i.test(style))heading=text;
  paragraphs.push(text);length+=text.length;
  if(length>=15000)break;
 }
 if(!paragraphs.length)throw Error('No readable Word paragraphs. Try exporting this document as PDF.');
 const title=core&&elements(xml(core),'title')[0]?.textContent;
 return {extractedTitle:usefulTitle(title,file.name)||heading.slice(0,500)||(paragraphs[0].length<=140?paragraphs[0]:fileLabel(file.name)),
  sample:paragraphs.join('\n').slice(0,15000)};
}

export function paperDate(text,id=''){
 const date=text.slice(0,250).match(/(?:^|\n|(?:published|released|dated)\s*:?\s*)\s*((?:19|20)\d\d)[/.-](0[1-9]|1[012])(?:[/.-](0[1-9]|[12]\d|3[01]))?(?=\s|$)/i);
 if(date){
  const value=date.slice(1).filter(Boolean).join('-');
  if(new Date(value).toISOString().startsWith(value))return value;
 }
 // An arXiv identifier encodes its first submission month.
 const stamp=id.match(/^(\d\d)(0[1-9]|1[0-2])\./);
 return stamp?'20'+stamp[1]+'-'+stamp[2]:'';
}
export function readingKind(format,title,text){
 if(/\b(?:technical (?:report|white paper)|tech[ -]report|whitepaper|technical note)\b/i.test(title+' '+text.slice(0,600)))return 'technical-report';
 if(format==='web')return 'blog';
 return /\babstract\b/i.test(text)&&/\b(?:introduction|contents|methods|experiments)\b/i.test(text)?'technical-report':'other';
}
export const methodName=title=>title.match(/^([A-Za-z][\w-]{1,29}):/)?.[1]||'';
export function keywordsForSave(raw,vocabulary){
 const known=new Map(vocabulary.map(word=>[keywordKey(word),word]));
 const parts=raw.split(/[,，;；、\n]+/).map(s=>s.trim()).filter(Boolean);
 const seen=new Set(),result=[];
 for(const word of parts){
  const k=keywordKey(word)||word.toLowerCase();
  if(!seen.has(k)){seen.add(k);result.push(known.get(k)||word);}
 }
 return canonicalKeywords(result,vocabulary);
}

const rules=[
 [/\b(?:diffusion polic(?:y|ies)|policy diffusion|visuomotor control)\b/i,'Diffusion Policies'],
 [/\b(?:multi[- ]?agent.*(?:cooperation|planning)|planning.*multi[- ]?agent)\b/i,'Embodied Cooperation'],
 [/\b(?:zero[- ]shot (?:rl|reinforcement)|behavio(?:u)?ral? foundation model|behavior foundation model|BFM)\b/i,'Behavior Foundation'],
 [/\b(?:humanoid (?:robot )?locomotion|bipedal balance)\b/i,'Locomotion and Balance'],
 [/\b(?:loco[- ]manipulation|whole[- ]body|closed kinematic loop|ankle mechanism)/i,'Whole-Body'],
 [/\b(?:world (?:action )?models?|[a-z]*jepa)\b/i,'World Action Model Methods'],
 [/\b(?:zero[- ]shot (?:rl|reinforcement)|behavior foundation model)/i,'Behavior Foundation'],
 [/\b(?:motion tracking|motion skill|motion imitation)/i,'Motion Skills'],
 [/\b(?:vision[- ]language[- ]action|VLA)\b/i,'VLA and Contact'],
 [/\b(?:vln|language[- ]vision navigation|vision[- ]language navigation)/i,'Language-Vision Navigation'],
 [/\bnavigation\b/i,'Navigation Methods'],
 [/\b(?:tactile|contact sensing)\b/i,'Tactile and Contact'],
 [/\b(?:spatial reasoning|mental rotation)\b/i,'Spatial Reasoning'],
 [/\b(?:task planning|task planner)\b/i,'Robot Task Planning'],
 [/\b(?:chain of thought|reasoning agent)\b/i,'Reasoning and Chain'],
 [/\b(?:multi[- ]agent|swarm)\b/i,'Communication and System'],
 [/\b(?:efficient inference|model compression|quantization)\b/i,'Efficient Foundation'],
 [/\b(?:dexterous|grasping)\b/i,'Dexterous Manipulation'],
 [/\bscene graphs?\b/i,'3D Scene Graphs'],
 [/\b(?:rag|embodied memory|retrieval-augmented)\b/i,'Retrieval and Embodied'],
 [/\b(?:humanoids?|unitree g1)\b/i,'Whole-Body']
];
export function proposals(title,abstract,categories,vocabulary,papers=[]){
 const text=title+' '+abstract;
 const concepts=[];
 if(/\bmujoco\b/i.test(text))concepts.push('MuJoCo');
 if(/\bclosed (?:kinematic loops?|chains?)\b|\bclosed[- ]loop (?:mechanism|linkage|transmission)\b/i.test(text))concepts.push('Closed-chain kinematics');
 if(/\bunitree\s+g1\b/i.test(text))concepts.push('Unitree G1');
 const candidates=suggestKeywords({title,abstract},vocabulary);
 const keywords=preferExistingKeywords([...concepts,...candidates],vocabulary);
 const tags=new Set(keywords.map(keywordKey));
 const evidence=new Map();
 for(const paper of papers){
  const common=(paper.keywords||[]).filter(k=>tags.has(keywordKey(k))).length;
  if(common>=2)evidence.set(paper.category,Math.max(common,evidence.get(paper.category)||0));
 }
 let category=languageTopic(title,abstract);
 if(!categories.includes(category))category='';
 for(const text of [title,abstract.slice(0,3500)]){
  if(category)break;
  if(/\b(?:world (?:action )?models?)\b/i.test(text)&&/\b(?:survey|review|overview)\b/i.test(title)){
   category=categories.find(c=>c.includes('Surveys and Foundation Models'))||'';
   if(category)break;
  }
  for(const [pattern,topic] of rules){
   if(!pattern.test(text))continue;
   category=categories.find(c=>c.includes(topic))||'';
   if(category)break;
  }
  if(category)break;
 }
 if(!category)category=categories.filter(c=>evidence.has(c)).sort((a,b)=>evidence.get(b)-evidence.get(a))[0]||'';
 return {category,keywords:keywords.join(', ')};
}
