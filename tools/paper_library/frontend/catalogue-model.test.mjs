import {keywordKey} from './public/keywords.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {listMaterials} from './catalogue-model.mjs';
const data=[
 {title:'B',category:'Robotics/Control',source:'https://arxiv.org/abs/2610.12345',authors:['A. Smith'],keywords:['RL'],codeStatus:'open',date:'2024-09',stars:0,annotationCount:2},
 {title:'C',category:'Robotics/Vision',codeStatus:'public',date:'2025-10',citations:7},
 {title:'A',date:'2026-10',stars:11},
 {title:'Blog',materialType:'blog'}
];
const titles=(filters={},sort='code')=>listMaterials(data,filters,sort).map(p=>p.title);
test('available code first, newest inside groups, unknown metrics come last',()=>{
 assert.deepEqual(titles(),['C','B','A','Blog']);
 assert.deepEqual(titles({},'stars'),['A','B','C','Blog']);
 assert.deepEqual(titles({},'citations'),['C','A','B','Blog']);
 assert.deepEqual(titles({},'date'),['A','C','B','Blog']);
 assert.equal(data[0].title,'B');
});
test('combined material, author, ID, taxonomy and notes filters',()=>{
 assert.deepEqual(titles({area:'Robotics',search:'smith 2610.12345',keyword:keywordKey('RL'),notes:'with'}),['B']);
 assert.deepEqual(titles({category:'Robotics/Vision',code:'open'}),[]);
 assert.deepEqual(titles({year:'unknown',material:'blog'}),['Blog']);
 assert.deepEqual(titles({code:'unverified'}),['A']);
});
