import categories from './categories.json';
import {categoryList} from './taxonomy.mjs';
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

export async function categoryVocabulary(spaceId:string){
 const rows=await bindings().DB.prepare("SELECT DISTINCT json_extract(metadata,'$.category') AS category FROM papers WHERE space_id=? ORDER BY category").bind(spaceId).all();
 return categoryList(categories,rows.results.map((row:any)=>row.category));
}
