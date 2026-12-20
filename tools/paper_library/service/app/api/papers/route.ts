import {bindings,json,record} from '../../../lib/cloud';
import {arxiv,validate,limited,MAX_PDF,sourceFetch} from '../../../lib/papers.mjs';
import {keywordVocabulary,categoryVocabulary} from '../../../lib/keywords';
import {AccountError,limit} from '../../../lib/accounts';
import {selectedSpace} from '../../../lib/spaces';
import {bySource,saveMaterial,pdfMetadata,savePdfStream} from '../../../lib/material-store';

export async function GET(request:Request){
 const space=await selectedSpace(request);
 const params=new URL(request.url).searchParams;
 // Old clients expect one response. New clients request bounded pages by immutable row ID.
 const paged=params.has('limit');
 const size=Number(params.get('limit')??2000);
 const before=Number(params.get('before')??Number.MAX_SAFE_INTEGER);
 if(!Number.isSafeInteger(size)||size<1||size>2000||!Number.isSafeInteger(before)||before<1)
  throw new AccountError('Invalid catalogue page.',400);
 const rows=await bindings().DB.prepare('SELECT papers.*, (SELECT SUM(count_delta) FROM reader_notes n WHERE n.paper_id=papers.id) AS delta FROM papers WHERE space_id=? AND id<? ORDER BY id DESC LIMIT ?')
  .bind(space.id,before,size+1).all();
 const papers=rows.results.slice(0,size).map((row:any)=>{
  const entry=record(row);
  return {...entry,notesCount:Math.max(0,Number(entry.notesCount||0)+Number(row.delta||0)),cloudNotes:row.delta!==null};
 });
 const nextBefore=rows.results.length>size?rows.results[size-1].id:null;
 if(paged)return json({papers,nextBefore});
 return json({papers,nextBefore,keywordVocabulary:await keywordVocabulary(space.id)});
}

export async function POST(request:Request){
 const space=await selectedSpace(request);
 try{
  const pdf=pdfMetadata(request);
  if(!pdf&&Number(request.headers.get('content-length'))>MAX_PDF+50000)throw new AccountError('PDF limit: 25 MB.',413);
  await limit(request,'paper-upload',15,space.user_id);
  const form=pdf?new FormData():await request.formData();
  const input=pdf||JSON.parse(String(form.get('metadata')||'{}'));
  const [categories,tags]=await Promise.all([categoryVocabulary(space.id),keywordVocabulary(space.id)]);
  const meta=validate(input,categories,tags);
  const sourceId=meta.source?arxiv(meta.source).id:null;
  if(sourceId){
   const existing=await bySource(space,sourceId);
   if(existing)return json({already:true,paper:record(existing)});
  }
  if(pdf)return await savePdfStream(request,space,sourceId,meta);
  const file=form.get('pdf');
  let data:Uint8Array<ArrayBuffer>;
  if(file instanceof File){
   if(file.size>MAX_PDF)throw new AccountError('PDF limit: 25 MB.',413);
   data=new Uint8Array(await file.arrayBuffer());
  }else{
   if(!sourceId)throw new AccountError('Upload a PDF or enter an arXiv ID.',400);
   const source=arxiv(meta.source);
   data=await limited(await sourceFetch('https://arxiv.org/pdf/'+source.id+source.version,60000),MAX_PDF);
  }
  if(new TextDecoder().decode(data.slice(0,5))!=='%PDF-')throw new AccountError('The paper source did not return a valid PDF.',400);
  return await saveMaterial({space,sourceId,meta,data,format:'pdf'});
 }catch(error){
  if(error instanceof AccountError)throw error;
  if(error instanceof SyntaxError)return json({error:'Invalid paper details.'},400);
  const message=error instanceof Error?error.message:'';
  // Validation errors are user-readable. Storage/backend errors never expose identifiers or credentials.
  if(/^(A paper title|Enter a valid publication|Choose a category|Enter up to|Enter an arXiv|arXiv IDs|Paper source returned|File exceeds)/.test(message))
   return json({error:message},400);
  return json({error:'Could not save this paper. Your form has been kept.'},502);
 }
}
