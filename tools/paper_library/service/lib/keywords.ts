import baseline from './keyword-vocabulary.json';
import {bindings} from './cloud';
import {mergeKeywordVocabulary} from '../public/keywords.mjs';

export async function keywordVocabulary(spaceId:string|null){
 if(!spaceId)return baseline;
 const rows=await bindings().DB.prepare("SELECT json_extract(metadata,'$.keywords') AS tags FROM papers WHERE space_id=? ORDER BY id DESC").bind(spaceId).all();
 const cloud=rows.results.flatMap((row:any)=>JSON.parse(row.tags||'[]')||[]);
 // Existing published spellings win over variant cloud spellings.
 return mergeKeywordVocabulary(baseline,cloud);
}
