import {bindings,paper,json} from './cloud';
import {storage} from './spaces';
import {AccountError} from './accounts';

const maxBytes=6*1024*1024;
type Params={params:Promise<{id:string}>};
const encode=new TextEncoder();
async function item(request:Request,params:Params){
 const row=await paper(request,(await params.params).id);
 if(!row)throw new AccountError('Material not found.',404);
 return row;
}
export async function GET(request:Request,params:Params){
 const row=await item(request,params),url=new URL(request.url);
 const id=url.searchParams.get('id');
 if(!id){
  const rows=await bindings().DB.prepare('SELECT note_id AS id,revision,modified,object_key IS NULL AS deleted FROM reader_notes WHERE paper_id=? ORDER BY modified DESC')
   .bind(row.id).all();
  return json({notes:rows.results});
 }
 const record=await bindings().DB.prepare('SELECT * FROM reader_notes WHERE paper_id=? AND note_id=?').bind(row.id,id).first<any>();
 if(!record?.object_key)throw new AccountError('Note no longer available.',404);
 const bucket=await storage({...row,id:row.space_id});
 const bytes=await bucket.get(record.object_key,null);
 if(!bytes)throw new AccountError('Note unavailable. Retry the download.',503);
 const data:any=await new Response(bytes).json();
 if(typeof data?.html!=='string'||typeof data.title!=='string')throw new AccountError('Invalid note content.',502);
 return json({id,revision:record.revision,modified:record.modified,html:data.html,title:data.title});
}
export async function POST(request:Request,params:Params){
 const row=await item(request,params),db=bindings().DB;
 if(Number(request.headers.get('content-length'))>maxBytes+1000)throw new AccountError('Note too large.',413);
 const value:any=await request.json().catch(()=>null);
 if(typeof value?.id!=='string'||!/^[\w.:-]{1,160}$/.test(value.id)||Object.hasOwn(Object.prototype,value.id)
   ||!Number.isSafeInteger(value.revision)||value.revision<0||!(value.html===null||typeof value.html==='string'))
  throw new AccountError('Invalid note.',400);
 const {id,revision,html}=value;
 const prev=await db.prepare('SELECT revision,object_key,count_delta FROM reader_notes WHERE paper_id=? AND note_id=?').bind(row.id,id).first<any>();
 if((prev?.revision||0)!==revision)throw new AccountError('A newer note is available.',409);
 const title=typeof value.title==='string'?value.title.trim().slice(0,140):'';
 const data=encode.encode(html===null?'':JSON.stringify({title,html}));
 if(data.length>maxBytes)throw new AccountError('Note too large.',413);
 const bucket=await storage({...row,id:row.space_id});
 // Immutable versions ensure simultaneous writers never replace each other's object.
 const key=html===null?null:'reader-notes/'+row.space_id+'/'+row.id+'/'+crypto.randomUUID()+'.json';
 if(key)await bucket.put(key,data,'application/json');
 const modified=new Date().toISOString();
 const original=prev?Number(prev.count_delta)-(prev.object_key?1:0):value.original===true?-1:0;
 const fields=[revision+1,key,data.byteLength,modified,original+(key?1:0),row.id,id];
 const query=prev?db.prepare('UPDATE reader_notes SET revision=?,object_key=?,byte_size=?,modified=?,count_delta=? WHERE paper_id=? AND note_id=? AND revision=?').bind(...fields,revision)
  :db.prepare('INSERT OR IGNORE INTO reader_notes(revision,object_key,byte_size,modified,count_delta,paper_id,note_id) VALUES(?,?,?,?,?,?,?)').bind(...fields);
 const result=await query.run();
 if(result.meta.changes!==1){
  if(key)await bucket.remove(key).catch(()=>{});
  throw new AccountError('Another window saved this note.',409);
 }
 if(prev?.object_key)await bucket.remove(prev.object_key).catch(()=>{});
 return json({id,revision:revision+1,modified,deleted:!key});
}
