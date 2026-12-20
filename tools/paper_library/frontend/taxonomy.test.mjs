import {test} from 'node:test';
import assert from 'node:assert/strict';
import {categoryName,categoryList} from '../service/lib/taxonomy.mjs';
import {keywordsForSave,proposals} from './intake.mjs';
import {listMaterials,groupMaterials} from './catalogue-model.mjs';
import {keywordKey,canonicalKeywords,matchingTag} from './public/keywords.mjs';
const categories=['Foundation Models/Large Language Models','Foundation Models/Efficient Foundation Models','Agent Foundations/Robot Task Planning'];
test('all entry points share categories and accept new topics',()=>{
 assert.equal(categoryName('基模/LLMs',categories),categories[0]);
 assert.equal(categoryName('Foundations and Surveys/Efficient Foundation Models',categories),categories[1]);
 assert.equal(categoryName('A/ /b',categories),'');
 assert.equal(categoryName('A/<script>',categories),'');
 assert.equal(categoryList(categories,['Foundation models/LLM','Research/Topics','research/topics']).length,4);
 assert.equal(proposals('Example-7B: A technical report','We train a multimodal Mixture-of-Experts model on 100B tokens.',categories,[]).category,categories[0]);
 assert.equal(proposals('Robot task planning using large language models','',categories,[]).category,categories[2]);
});
test('aliases work in both directions and different subjects remain separate',()=>{
 assert.deepEqual(canonicalKeywords(['LLMs','Large language models','MoE','混合专家']),['Large language models','Mixture of experts']);
 assert.deepEqual(keywordsForSave('强化学习，RL', ['Reinforcement learning']),['Reinforcement learning']);
 assert.ok(matchingTag('Large language models','LLM'));
 assert.notEqual(keywordKey('中文标签'),keywordKey('其他标签'));
 assert.notEqual(keywordKey('C++'),keywordKey('C#'));
 const item={title:'Example-M4',category:categories[0],keywords:['Large language models','Mixture of experts'],materialType:'technical-report'};
 for(const search of ['llm','LLMs','large language model','大语言模型','基模 M4','LLM MoE','基模LLM','technical report','examplem4','基础模型','混合专家'])
  assert.deepEqual(listMaterials([item],{search}),[item],search);
 assert.equal(listMaterials([{title:'World models'}],{search:'RL'}).length,0);
 assert.equal(listMaterials([{title:'A',keywords:['LLM']}],{search:'large language models'}).length,1);
});
test('only dated, matching archive copies share a row, all file IDs survive',()=>{
 const first={title:'A sufficiently descriptive title',archived:true,date:'2025-03-12',fileId:12};
 const groups=groupMaterials([first,{...first,fileId:13,notesCount:1},{...first,archived:false,fileId:14}]);
 assert.deepEqual(groups.map(g=>g.map(p=>p.fileId)),[[13,12],[14]]);
});
