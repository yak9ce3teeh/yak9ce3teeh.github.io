import assert from 'node:assert/strict';
import test from 'node:test';
import {readFile} from 'node:fs/promises';
import {zipSync,strToU8} from 'fflate';
import {arxivId,identifyFile,keywordsForSave,methodName,paperDate,proposals,readingKind,usefulTitle,wordParts} from './intake.mjs';
const categories=JSON.parse(await readFile(new URL('../service/lib/categories.json',import.meta.url)));
const vocabulary=['Motion tracking','Reinforcement learning','Whole-body control','Humanoid robotics','Robot locomotion','JEPA'];

test('recognizes PDF by signature even without a matching name or MIME',async()=>{
 assert.equal(await identifyFile(new File(['%PDF-1.7'],'book.docx')),'pdf');
 assert.equal(await identifyFile(new File(['%PDF-1.7'],'download')),'pdf');
 await assert.rejects(identifyFile(new File(['<html>broken</html>'],'paper.pdf')),/Unsupported/);
 await assert.rejects(identifyFile(new File([],'empty.docx')),/empty/);
 await assert.rejects(identifyFile({size:90*1024*1024+1}),/90 MiB/);
});
test('only actual Word archives contain the required document',async()=>{
 const bytes=zipSync({'word/document.xml':strToU8('<w:document/>')});
 assert.equal(await identifyFile(new File([bytes],'file.pdf')),'docx');
 assert.match(wordParts(bytes).body,/document/);
 assert.throws(()=>wordParts(zipSync({'other':strToU8('book')})),/Word/);
});
test('source parsing, explicit dates, paper-only month fallback',()=>{
 assert.equal(arxivId('https://arxiv.org/pdf/2610.23127v2.pdf?download=true'),'2610.23127v2');
 assert.equal(arxivId('arXiv: 2610.23127'),'2610.23127');
 assert.equal(arxivId('https://other.example/abs/2610.23127'),'');
 assert.equal(paperDate('2026-12-18\nTitle'),'2026-12-18');
 assert.equal(paperDate('2026-02-29\nTitle'),'');
 assert.equal(paperDate('','2610.23127v2'),'2026-10');
 assert.equal(paperDate('unknown date'),'');
 assert.equal(usefulTitle('Microsoft Word - main.docx'),'');
 assert.equal(usefulTitle('Paper   Title'),'Paper Title');
});
test('technical report, article and other suggestions are distinct',()=>{
 const title='SuperSONIC: Scaling and Unifying Perceptive Skills for Humanoid Loco-manipulation';
 const sample='Abstract\nReinforcement learning and motion tracking. Contents. Introduction.';
 assert.equal(methodName(title),'SuperSONIC');
 assert.equal(readingKind('pdf',title,sample),'technical-report');
 assert.equal(readingKind('web','A post','Text'),'blog');
 assert.equal(readingKind('web','Technical Report','Text'),'technical-report');
 assert.equal(readingKind('docx','Field notes','Text'),'other');
 const suggested=proposals(title,sample,categories,vocabulary);
 assert.match(suggested.category,/Whole-Body/);
 assert.match(suggested.keywords,/Motion tracking/);
 assert.match(proposals('Learning World Models','',categories,vocabulary).category,/World Action Model Methods/);
 assert.match(proposals('Closing the Loop','Kinematics in MuJoCo using closed kinematic loops',categories,vocabulary).keywords,/MuJoCo/);
 assert.equal(proposals('Ocean','',categories,vocabulary).category,'');
});
test('canonical tags first, pasted lists and unfinished input are retained',()=>{
 assert.deepEqual(keywordsForSave('jepa，JEPA; Motion tracking、Custom\nRobotics',vocabulary),['JEPA','Motion tracking','Custom','Robotics']);
 assert.throws(()=>keywordsForSave('e'.repeat(101),vocabulary),/100 characters/);
});
