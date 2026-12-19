import {bindings,json,record} from './cloud';
import {AccountError,hex} from './accounts';
import {storage,type Space} from './spaces';

export function bySource(space:Space,sourceId:string){
 return bindings().DB.prepare('SELECT * FROM papers WHERE space_id=? AND source_id=? ORDER BY id LIMIT 1')
  .bind(space.id,sourceId).first();
}

export async function saveMaterial({
 space,sourceId,meta,data,format
}:{
 space:Space;sourceId:string|null;meta:object;data:Uint8Array<ArrayBuffer>;format:'pdf'|'text'
}){
 const {DB}=bindings();
 const sha=hex(await crypto.subtle.digest('SHA-256',data));
 const byHash=()=>DB.prepare('SELECT * FROM papers WHERE space_id=? AND sha256=? ORDER BY id LIMIT 1').bind(space.id,sha).first();
 const existing=await byHash();
 if(existing)return json({already:true,paper:record(existing)});
 const store=await storage(space);
 const key='paper-library/'+space.id+'/'+format+'/'+crypto.randomUUID()+(format==='pdf'?'.pdf':'.json');
 await store.put(key,data,format==='pdf'?'application/pdf':'application/json');
 return commitObject(space,sourceId,meta,sha,key,data.length,store);
}

// Large files bypass formData() and arrayBuffer(). The same bytes go to R2 and
// the digest stream with backpressure. Only complete, validated objects enter D1.
export function pdfMetadata(request:Request){
 if(request.headers.get('Content-Type')!=='application/pdf')return null;
 const size=Number(request.headers.get('Content-Length'));
 if(!Number.isSafeInteger(size)||size<5||!request.body)throw new AccountError('A PDF with a known length is required.',400);
 if(size>90*1024*1024)throw new AccountError('PDF limit: 90 MiB.',413);
 const raw=request.headers.get('X-Library-Metadata')||'';
 if(raw.length>90000)throw new AccountError('Shorten the paper details and try again.',413);
 try{
  const data=JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(raw),c=>c.charCodeAt(0))));
  if(data&&typeof data==='object'&&!Array.isArray(data))return data;
 }catch{}
 throw new AccountError('Invalid PDF details.',400);
}

export async function savePdfStream(request:Request,space:Space,sourceId:string|null,meta:object){
 const size=Number(request.headers.get('Content-Length'));
 const store=await storage(space);
 const key='paper-library/'+space.id+'/pdf/'+crypto.randomUUID()+'.pdf';
 const fixed=new FixedLengthStream(size);
 const digest=new crypto.DigestStream('SHA-256');
 const hash=digest.getWriter(),out=fixed.writable.getWriter();
 const marker=new TextEncoder().encode('%PDF-');
 let count=0;
 const pipe=request.body!.pipeTo(new WritableStream({
  async write(chunk:Uint8Array){
   for(let i=0;i<chunk.length&&count+i<marker.length;i++){
    if(chunk[i]!==marker[count+i])throw new AccountError('Choose a valid PDF file.',422);
   }
   count+=chunk.length;
   if(count>size)throw new AccountError('Unexpected PDF length.',400);
   await hash.write(chunk);
   await out.write(chunk);
  },
  async close(){
   if(count!==size)throw new AccountError('The PDF upload was incomplete.',400);
   await hash.close();
   await out.close();
  }
 }));
 const put=store.put(key,fixed.readable,'application/pdf');
 let sha:string;
 try{
  const [, ,result]=await Promise.all([pipe,put,digest.digest]);
  sha=hex(result);
 }catch(error){
  await Promise.allSettled([out.abort(error),hash.abort(error),fixed.readable.cancel(error),put,pipe]);
  await store.remove(key).catch(()=>{});
  throw error;
 }
 // Archived entries predate the partial unique index. Keep their stable IDs.
 let existing;
 try{
  existing=await bindings().DB.prepare('SELECT * FROM papers WHERE space_id=? AND sha256=? ORDER BY id LIMIT 1').bind(space.id,sha).first();
 }catch(error){await store.remove(key);throw error;}
 if(existing){await store.remove(key);return json({already:true,paper:record(existing)});}
 return commitObject(space,sourceId,meta,sha,key,size,store);
}

async function commitObject(space:Space,sourceId:string|null,meta:object,sha:string,key:string,size:number,store:Awaited<ReturnType<typeof storage>>){
 const {DB}=bindings();
 const byHash=()=>DB.prepare('SELECT * FROM papers WHERE space_id=? AND sha256=? ORDER BY id LIMIT 1').bind(space.id,sha).first();
 let row;
 try{
  row=await DB.prepare(`INSERT INTO papers(source_id,sha256,metadata,created,space_id,object_key,byte_size)
   VALUES(?,?,?,?,?,?,?) ON CONFLICT DO NOTHING RETURNING *`)
   .bind(sourceId,sha,JSON.stringify(meta),new Date().toISOString(),space.id,key,size).first();
 }catch(error){
  // A transport failure can follow a successful commit. Check before deleting the object.
  const committed=await DB.prepare('SELECT * FROM papers WHERE object_key=?').bind(key).first();
  if(committed)return json({already:false,paper:record(committed)},201);
  await store.remove(key);
  throw error;
 }
 if(row)return json({already:false,paper:record(row)},201);
 await store.remove(key);
 const duplicate=await byHash()||(sourceId?await bySource(space,sourceId):null);
 if(duplicate)return json({already:true,paper:record(duplicate)});
 throw new AccountError('Cloud save failed. Your form has been kept.',502);
}
