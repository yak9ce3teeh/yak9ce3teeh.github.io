import {bindings,paper,json,record} from '../../../../../lib/cloud';
import {AccountError} from '../../../../../lib/accounts';
import {categoryVocabulary,keywordVocabulary} from '../../../../../lib/keywords';
import {categoryName} from '../../../../../lib/taxonomy.mjs';
import {canonicalKeywords} from '../../../../../public/keywords.mjs';

// Preserve keyword-only clients. Changes to a category also require its old value.
export async function PATCH(request:Request,{params}:{params:Promise<{id:string}>}){
 try{
  const {id}=await params,row=await paper(request,id);
  if(!row)return json({error:'Material not found.'},404);
  if(Number(request.headers.get('content-length'))>32000)return json({error:'Update is too large.'},413);
  const value:any=await request.json(),meta=JSON.parse(row.metadata);
  const changing=value?.category!==undefined;
  if(!Array.isArray(value?.expectedKeywords))return json({error:'Missing original keywords.'},400);
  if(JSON.stringify(meta.keywords||[])!==JSON.stringify(value.expectedKeywords)||
    (changing&&value.expectedCategory!==(meta.category||'')))return json({error:'Details changed in another window. Reload before editing.'},409);
  let category=meta.category;
  if(changing){
   category=categoryName(value.category,await categoryVocabulary(row.space_id));
   if(!category)return json({error:'Choose a category or enter a valid area and topic.'},400);
  }
  const vocabulary=await keywordVocabulary(row.space_id);
  let keywords;
  try{keywords=canonicalKeywords(value.keywords,vocabulary);}
  catch{return json({error:'Enter up to 30 keywords, each up to 100 characters.'},400);}
  if(!keywords.length)return json({error:'Enter at least one keyword.'},400);
  const updated=JSON.stringify({...meta,category,keywords});
  const result=await bindings().DB.prepare('UPDATE papers SET metadata=? WHERE id=? AND space_id=? AND metadata=?')
   .bind(updated,row.id,row.space_id,row.metadata).run();
  if((result.meta?.changes??(result as any).changes)!==1)return json({error:'Details changed. Reload before editing.'},409);
  return json({paper:record({...row,metadata:updated})});
 }catch(e){
  if(e instanceof AccountError)throw e;
  return e instanceof SyntaxError?json({error:'Invalid details.'},400):json({error:'Could not save changes.'},500);
 }
}
