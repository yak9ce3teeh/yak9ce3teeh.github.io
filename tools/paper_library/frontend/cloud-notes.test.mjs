import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {safeNoteStyle} from '../../../papers/reader/note-format.js';

const source=await readFile(new URL('../../../papers/reader/cloud-notes.js',import.meta.url),'utf8');
const build=new Function('accountApi','accountSession','window','document','setInterval','setTimeout',
 source.replace(/^import .*$/m,'').replace('export function notebook','function notebook')+'\nreturn notebook;');
function client(remote){
 const session={token:'development'};
 let current=session,offline=false;
 const message={};
 const dom={getElementById(){return message;},addEventListener(){}};
 const api=async (url,opts)=>{
  assert.ok(url.startsWith('/api/papers/7/notes?space=dev'));
  if(offline)throw Error('offline');
  if(!opts.body){
   if(!url.includes('&id='))return {notes:[...remote.values()]};
   return remote.get(new URL(url,'http://localhost').searchParams.get('id'));
  }
  const value=JSON.parse(opts.body);
  if((remote.get(value.id)?.revision||0)!==value.revision)throw Object.assign(Error('conflict'),{status:409});
  const saved={...value,revision:value.revision+1,deleted:value.html===null};
  remote.set(value.id,saved);
  return saved;
 };
 const notebook=build(api,()=>current,dom,dom,()=>{},()=>{});
 const state={book:{revs:{},names:{},dirty:{},removed:{}},data:{notes:[]},notes:[],local:{notes:{}},tombstones:{},pending:[],
   cloudSession:session,cloudSpaceId:'dev',fileId:7};
 const book=notebook({state,uuid:()=>crypto.randomUUID(),sanitize:s=>s,normalizeNote:n=>n,persist(){},refresh(){},toast(){}});
 function edit(id,html){
  state.notes=state.notes.filter(n=>n.id!==id);
  if(html!==null)state.notes.push({id,html});
  book.mark(id,html===null);
 }
 return {state,edit,sync:book.sync,message,offline:v=>offline=v,logout:()=>current=null};
}
test('a second browser restores named notes independently, including deletion and undo',async()=>{
 const remote=new Map(),a=client(remote),b=client(remote);
 a.edit('first','<p>One</p>');a.edit('second','<table></table>');
 a.state.book.names.second='Results';await a.sync();await b.sync();
 assert.equal(b.state.notes.length,2);assert.equal(b.state.book.names.second,'Results');
 b.edit('first',null);await b.sync(false);await a.sync();
 assert.deepEqual(a.state.notes.map(n=>n.id),['second']);
 b.edit('first','<p>One</p>');await b.sync(false);await a.sync();
 assert.equal(a.state.notes.length,2);assert.equal(remote.get('second').revision,1);
});
test('retry retains concurrent changes and logout stops queued uploads',async()=>{
 const remote=new Map(),a=client(remote),b=client(remote);
 a.edit('id','start');await a.sync();await b.sync();
 a.offline(true);a.edit('id','offline');await a.sync(false);assert.match(a.message.textContent,/Offline/);
 b.edit('id','live');await b.sync(false);a.offline(false);await a.sync();await b.sync();
 assert.deepEqual(b.state.notes.map(n=>n.html).sort(),['live','offline']);
 b.edit('id','pending');b.logout();await b.sync(false);
 assert.equal(remote.get('id').html,'live');assert.match(b.message.textContent,/Sign in/);
});
test('only permitted paragraph indents survive storage',()=>{
 assert.match(safeNoteStyle('text-indent:2em'),/2em/);
 assert.doesNotMatch(safeNoteStyle('text-indent:999em'),/999/);
});
