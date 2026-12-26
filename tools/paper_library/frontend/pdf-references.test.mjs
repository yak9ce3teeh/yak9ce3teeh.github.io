import test from 'node:test';
import assert from 'node:assert/strict';
import {mentions, textLines, pageTargets, referenceIndex, resolveDestination} from '../../../papers/reader/pdf-references.mjs';

function item(str,x=10,y=800,hasEOL=true) {
  return {str, height:10, width:5*str.length, transform:[10,0,0,10,x,y],hasEOL};
}
const lines = (...strings) => textLines(strings.map((text,i) => item(text,20,750-14*i)));

test('split PDF spans preserve citation offsets and separate columns', () => {
  const parts = textLines([item('See [',10,800,false),item('18',35,800,false),
    item('] and Fig.',45,800,false),item('3(a)',98,800,false),item('Other column',330,800)]);
  assert.equal(parts.length,2);
  assert.equal(parts[0].text,'See [18] and Fig. 3(a)');
  assert.equal(parts[0].parts[1].start,5);
  assert.deepEqual(mentions(parts[0].text).map(m=>m.key),['ref:18','figure:3']);
});

test('grouped citations and figure ranges have individual click targets', () => {
  const s = 'See [2, 14–17; 63], Figs. 3 and 5, Table IV, Eq. (7) and Section 4.1.';
  assert.deepEqual(mentions(s).map(m=>[s.slice(m.start,m.end),m.key]),[
    ['2','ref:2'],['14','ref:14'],['17','ref:17'],['63','ref:63'],
    ['Figs. 3','figure:3'],['5','figure:5'],['Table IV','table:iv'],['Eq. (7)','equation:7'],['Section 4.1','section:4.1']
  ]);
  assert.deepEqual(mentions('图 3 和表2').map(m=>m.key), ['figure:3','table:2']);
  assert.deepEqual(mentions('ordinary text and y[foo] and [0]'),[]);
});

test('captions, equations and headers are distinct from inline references', () => {
  const data=pageTargets(lines('Figure 3 shows results', 'Fig. 3. Baselines', 'TABLE IV', '2.3 Training', '(7)', 'REFERENCES', '[7] A. Author'));
  assert.deepEqual(data.targets.filter(t=>!t.isolated).map(t=>t.key),
    ['figure:3','table:iv','section:2.3','equation:7','ref:7']);
  assert.equal(data.targets[0].y,746);
});

test('resolve indirect names, page offsets and fit rectangles without changing magnification', async () => {
  const pdf={numPages:6, getDestination:async name=>name==='cite.a'?[{num:10,gen:0},{name:'XYZ'},40,690,2]:null,
    getPageIndex:async ref=>ref.num===10?2:99};
  assert.deepEqual(await resolveDestination(pdf,'cite.a'),{page:3,x:40,y:690});
  assert.deepEqual(await resolveDestination(pdf,[0,{name:'FitH'},580]),{page:1,y:580});
  assert.deepEqual(await resolveDestination(pdf,[1,{name:'FitR'},1,5,41,100]),{page:2,x:1,y:100,width:40,height:95});
  assert.deepEqual(await resolveDestination(pdf,[4,{name:'Fit'}]),{page:5});
  for (const bad of ['missing',[6,{name:'Fit'}],[-1,{name:'XYZ'}],[1,{name:'Launch'}],null])
    assert.equal(await resolveDestination(pdf,bad),null);
});

test('lazy index reuses text, handles a single last reference and skips ambiguous authors',async () => {
  const entries = [
    ['See Fig. 1 and [3].','Fig. 1: Training'],
    ['References','[1] One', '[2] Two'],
    ['[3] Last', 'Li, A. 2023. One.', 'Li, B. 2023. Two.']
  ];
  const reads=[];
  const pdf={numPages:3,async getPage(n) {
    reads.push(n);
    return {getTextContent:async()=>({items:entries[n-1].map(s=>item(s))})};
  }};
  const index=referenceIndex(pdf);
  const yes=()=>true;
  assert.equal(await index.find('ref:2',()=>false),null);
  assert.deepEqual(reads,[]);
  assert.equal((await index.find('ref:3',yes)).page,3);
  assert.equal((await index.find('figure:1',yes)).page,1);
  assert.equal(await index.find('author:li:2023',yes),null);
  assert.equal(await index.find('ref:500',yes),null);
  assert.equal(reads.length,3);
});
