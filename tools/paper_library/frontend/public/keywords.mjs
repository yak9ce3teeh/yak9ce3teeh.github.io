// Shared, free keyword extraction for metadata, uploaded PDFs and MiniLM candidates.
// These are suggestions grounded in the supplied title/abstract, never invented tags.
const terms=[
 ['Humanoid robotics',/\bhumanoid\b/i],['World models',/\bworld[ -]models?\b/i],
 ['Unsupervised reinforcement learning',/\bunsupervised (?:reinforcement learning|RL)\b/i],
 ['Reinforcement learning',/\breinforcement learning\b|\bRL\b/],['Goal-conditioned learning',/\bgoal[ -]conditioned\b/i],
 ['Joint-embedding predictive architecture',/\bJEPA\b|joint[ -]embedding predictive/i],
 ['Motion tracking',/\bmotion[ -]tracking\b/i],['Whole-body control',/\bwhole[ -]body\b/i],
 ['Robot manipulation',/\bmanipulation\b/i],['Dexterous manipulation',/\bdexterous\b/i],
 ['Vision-language-action models',/\bvision[ -]language[ -]action\b|\bVLA\b/],
 ['Vision-language models',/\bvision[ -]language models?\b|\bVLMs?\b/],
 ['Large language models',/\blarge language models?\b|\bLLMs?\b/],
 ['Mixture of experts',/\b(?:mixture[- ]of[- ]experts|MoE)\b/i],['Multimodal language models',/\b(?:MLLMs?|multimodal (?:large )?language models?)\b/i],
 ['Long context',/\blong[- ]context\b|\b\d+[mk][- ]token context/i],['Sparse attention',/\bsparse attention\b/i],
 ['Open weights',/\bopen[- ]weights?\b/i],['Distillation',/\b(?:knowledge )?distillation\b/i],
 ['Foundation models',/\bfoundation models?\b/i],['Diffusion models',/\bdiffusion\b/i],
 ['Imitation learning',/\bimitation learning\b/i],['Offline reinforcement learning',/\boffline (?:reinforcement learning|RL)\b/i],
 ['Model predictive control',/\bmodel[ -]predictive control\b|\bMPC\b/],
 ['Visual navigation',/\bvisual navigation\b/i],['Vision-language navigation',/\bvision[ -]language navigation\b|\bVLN\b/],
 ['Robot navigation',/\bnavigation\b/i],['Spatial reasoning',/\bspatial reasoning\b/i],
 ['3D scene graphs',/\b(?:3D )?scene graphs?\b/i],['Embodied memory',/\b(?:embodied|robot(?:ic)?|spatial) memory\b/i],
 ['Multi-agent systems',/\bmulti[ -]agent\b/i],['Task planning',/\btask planning\b/i],
 ['Chain-of-thought reasoning',/\bchain[ -]of[ -]thought\b/i],['Tactile sensing',/\btactile\b/i],
 ['Contact-rich manipulation',/\bcontact[ -]rich\b/i],['Zero-shot transfer',/\bzero[ -]shot\b/i],
 ['Sim-to-real transfer',/\bsim[ -]to[ -]real\b/i],['Human motion priors',/\bhuman motion\b/i],
 ['Robot locomotion',/\blocomo(?:tion|tor)\b/i],['Representation learning',/\brepresentation learning\b/i],
 ['Retrieval-augmented generation',/\bretrieval[ -]augmented\b|\bRAG\b/],
 ['Efficient inference',/\befficient inference\b/i],['Model compression',/\b(?:model compression|(?:model |weight )?quantization|knowledge distillation)\b/i],
 ['Robotic grasping',/\bgrasp(?:ing)?\b/i],['Robot learning',/\brobot learning\b/i]
];
const stop=new Set('a an the of for and or in on to via with from by at as into towards toward using through beyond based novel new approach method model models framework study learning paper research experiments results performance'.split(' '));
export function normalizeKeywords(value){
 if(!Array.isArray(value)||value.length>30||value.some(x=>typeof x!=='string'||x.length>100))throw new Error('Enter up to 30 keywords, each up to 100 characters.');
 const seen=new Set();return value.map(x=>x.trim().replace(/\s+/g,' ')).filter(x=>x&&!seen.has(x.toLowerCase())&&seen.add(x.toLowerCase()));
}
export function keywordCandidates(meta,existing=[]){
 const title=String(meta.title||'').slice(0,500),abstract=String(meta.abstract||'').slice(0,15000),text=title+' '+abstract;
 const matchedTerms=terms.filter(([,pattern])=>pattern.test(text));
 if(languageTopic(title,abstract)==='Foundation Models/Large Language Models'&&!matchedTerms.some(([label])=>label==='Large language models'))
  matchedTerms.unshift(['Large language models',/^.+/]);
 const matched=matchedTerms.map(([label])=>label);
 const method=title.match(/^([A-Za-z][\w-]{1,29}):/)?.[1];
 const chunks=title.split(/[^A-Za-z0-9-]+/).reduce((out,word)=>{if(!word||stop.has(word.toLowerCase()))out.push([]);else out[out.length-1].push(word);return out;},[[]]);
 const phrases=[];for(const chunk of chunks){for(let n=Math.min(3,chunk.length);n>=1;n--)for(let i=0;i<=chunk.length-n;i++){const phrase=chunk.slice(i,i+n).join(' ');if(phrase.length>=3&&/[A-Za-z]/.test(phrase)&&phrase!==method)phrases.push(phrase);}}
 const generated=normalizeKeywords([...new Set([...(method?[method]:[]),...matched,...phrases])].slice(0,30));
 if(!existing.length)return matched.length?matched:generated.filter(p=>p!==method).slice(0,1);
 const textKey=' '+plain(text)+' ';
 const relevant=mergeKeywordVocabulary(existing).filter(tag=>
  textKey.includes(' '+plain(tag)+' ')||aliasWords.get(keywordKey(tag))?.some(word=>textKey.includes(' '+word+' '))||matched.some(label=>keywordKey(label)===keywordKey(tag)));
 // Title fragments and method names are fallback proposals, not extra tags to fill a quota.
 const uncovered=matchedTerms.filter(([label,pattern])=>{
  if(relevant.some(tag=>keywordKey(tag)===keywordKey(label)))return false;
  const phrases=[...text.matchAll(new RegExp(pattern.source,pattern.flags.replace('g','')+'g'))].map(match=>plain(match[0]));
  // A broad rule (e.g. "navigation") must not invent a new label when a
  // specific existing tag ("Zero-shot navigation") already covers its evidence.
  return phrases.some(phrase=>!relevant.some(tag=>(' '+plain(tag)+' ').includes(' '+phrase+' ')));
 }).map(([label])=>label);
 const fallback=chunks.filter(chunk=>chunk.length).map(chunk=>chunk.join(' ')).filter(phrase=>phrase.length>=3&&phrase.length<=100);
 return preferExistingKeywords([...relevant,...(matched.length?uncovered:relevant.length?[]:fallback)],existing,30);
}
export function selectKeywords(candidates,limit=6){
 const selected=[];for(const value of candidates){const words=value.toLowerCase().replace(/s\b/g,'');if(selected.some(v=>{const prior=v.toLowerCase().replace(/s\b/g,'');return prior.includes(words)||words.includes(prior);} ))continue;selected.push(value);if(selected.length===limit)break;}return selected;
}
// The first spelling is the default for a new space. A space's existing spelling wins.
export const aliasGroups=[
 ['Large language models','LLM','LLMs','Large language model','大语言模型','大模型','语言大模型'],
 ['Foundation models','Foundation model','Base model','Base models','基模','基础模型','基座模型'],
 ['Multimodal language models','Multimodal large language models','MLLM','MLLMs','多模态大模型'],
 ['Mixture of experts','MoE','Mixture-of-experts','混合专家'],
 ['Long context','Long-context modeling','长上下文'],
 ['Sparse attention','稀疏注意力'],['Open weights','Open-weight','Open-weights'],
 ['Distillation','Knowledge distillation','知识蒸馏'],['Pretraining','Pre-training','预训练'],
 ['Reinforcement learning','RL','强化学习'],['Unsupervised RL','Unsupervised reinforcement learning','无监督强化学习'],
 ['Offline RL','Offline reinforcement learning','离线强化学习'],['Zero-shot RL','Zero-shot reinforcement learning','零样本强化学习'],
 ['Hierarchical RL','Hierarchical reinforcement learning'],
 ['JEPA','Joint-embedding predictive architecture'],
 ['VLA','VLA models','VLAs','Vision-language-action','Vision-language-action models','视觉语言动作模型'],
 ['Vision-language models','VLM','VLMs','视觉语言模型'],
 ['Vision-language navigation','VLN','Vision and language navigation','Language-Vision Navigation','视觉语言导航'],
 ['RAG','Retrieval-augmented generation','检索增强生成'],
 ['Sim-to-real','Sim-to-real transfer','Sim2Real','仿真到现实'],
 ['Chain of thought','CoT','Chain-of-thought reasoning','思维链'],
 ['Manipulation','Robot manipulation','Robotic manipulation','机器人操作'],
 ['Robot locomotion','Locomotion','Robotic locomotion'],
 ['Model predictive control','MPC','模型预测控制'],
 ['Multi-agent cooperation','Multi-agent collaboration','Multiagent cooperation','Multiagent collaboration','多智能体协作'],
 ['Multi-agent systems','Multiagent systems','MAS','多智能体系统'],
 ['Whole-body control','WBC','全身控制'],['Loco-manipulation','Locomanipulation','移动操作控制'],
 ['World models','World model','世界模型'],['World action models','WAM','WAMs','世界动作模型'],
 ['Behavior foundation models','Behavioral foundation models','BFM','BFMs','行为基础模型'],
 ['Humanoid robotics','Humanoid robots','人形机器人'],['Motion tracking','动作跟踪'],
 ['Imitation learning','IL','模仿学习'],['Spatial reasoning','空间推理'],
 ['Embodied navigation','具身导航'],['Embodied AI','具身智能'],['Agents','智能体'],
 ['Diffusion policy','Diffusion policies','扩散策略'],['Survey','Surveys','综述']
];
export const foldText=value=>String(value??'').normalize('NFKC').toLowerCase()
 .replace(/[^\p{L}\p{N}+#]+/gu,' ').trim();
// Avoid stripping arbitrary final "s" (e.g. physics, bias) or discarding non-Latin tags.
const plain=value=>foldText(value).replace(/\bpolicies\b/g,'policy')
 .replace(/\b(models|agents|robots|methods|systems|networks|representations|surveys|policies|actions|graphs|tasks|skills|transformers|experts|weights|architectures)\b/g,w=>w.slice(0,-1));
const equivalent=new Map(aliasGroups.flatMap(group=>group.map(label=>[plain(label),plain(group[0])])));
export const keywordKey=value=>equivalent.get(plain(value))||plain(value)||String(value??'').trim().toLowerCase();
const aliasWords=new Map(aliasGroups.map(group=>[keywordKey(group[0]),group.map(plain)]));
const defaults=new Map(aliasGroups.map(([label])=>[keywordKey(label),label]));
export function canonicalKeywords(values,existing=[]){
 const names=new Map(mergeKeywordVocabulary(existing).map(tag=>[keywordKey(tag),tag]));
 return mergeKeywordVocabulary(normalizeKeywords(values).map(tag=>names.get(keywordKey(tag))||defaults.get(keywordKey(tag))||tag));
}
export function matchingTag(tag,query){
 const term=foldText(query),key=keywordKey(tag);
 return foldText(tag).includes(term)||key===keywordKey(query)||
  aliasWords.get(key)?.some(alias=>alias.includes(term));
}
export function languageTopic(title,abstract=''){
 const headline=String(title||'');
 const specific=/\b(?:navigation|robot(?:ics)?|embodied|manipulation|humanoid|agent[s]?|planning|world models?|chain[- ]of[- ]thought|prompting|reasoning|reward models?)\b/i;
 const model=/\b(?:large language models?|LLMs?|language model pre[- ]?training|MLLMs?|multimodal (?:large )?language models?)\b/i;
 const report=/^(?:(?:the )?[\w.-]+(?:\s+[\w.-]+)?(?::| technical report)|.*technical report)/i;
 if(specific.test(headline)&&!/\btechnical report\b/i.test(headline))return '';
 const sample=String(abstract||'').slice(0,1500);
 if(/\b(?:compression|quantization|efficient inference|pruning)\b/i.test(headline))return 'Foundation Models/Efficient Foundation Models';
 if(/\b(?:MLLMs?|multimodal (?:large )?language models?)\b/i.test(headline))return 'Foundation Models/Multimodal Language Models';
 if(model.test(headline)||(/\b(?:minimax[- ]m\d|qwen\d|deepseek[- ]v\d|llama[- ]?\d)/i.test(headline)&&!/\b(?:using|with|via|for)\b/i.test(headline))||
    (report.test(headline)&&(/\b(?:language model|LLMs?|MLLMs?)\b/i.test(sample)||(/\bmixture[- ]of[- ]experts\b/i.test(sample)&&/\btokens?\b/i.test(sample)))))
  return 'Foundation Models/Large Language Models';
 return '';
}
export function mergeKeywordVocabulary(...lists){
 const seen=new Set();return lists.flat().filter(x=>typeof x==='string'&&x.trim()&&x.length<=100).map(x=>x.trim().replace(/\s+/g,' ')).filter(x=>!seen.has(keywordKey(x))&&seen.add(keywordKey(x)));
}
export function preferExistingKeywords(candidates,existing=[],limit=6){
 const vocabulary=mergeKeywordVocabulary(existing),known=new Map(vocabulary.map(x=>[keywordKey(x),x]));
 const canonical=candidates.map(x=>known.get(keywordKey(x))||x);
 const coverage=value=>' '+keywordKey(value).replace(/\brl\b/g,'reinforcement learning')+' ';
 const reused=canonical.filter(x=>known.has(keywordKey(x))).filter(value=>!canonical.some(other=>
  known.has(keywordKey(other))&&coverage(other)!==coverage(value)&&coverage(other).includes(coverage(value))));
 const rawProposals=canonical.filter(x=>!known.has(keywordKey(x))).filter(value=>!reused.some(prior=>
  coverage(prior).includes(coverage(value))||(keywordKey(value)==='humanoid robotics'&&keywordKey(prior).startsWith('humanoid '))));
 const proposed=rawProposals.filter(value=>!rawProposals.some(other=>coverage(other)!==coverage(value)&&coverage(other).includes(coverage(value))));
 return [...reused,...proposed].filter((value,index,all)=>{
  const key=keywordKey(value);return !all.slice(0,index).some(prior=>keywordKey(prior)===key);
 }).slice(0,limit);
}
export function suggestKeywords(meta,existing=[]){return preferExistingKeywords(keywordCandidates(meta,existing),existing);}
