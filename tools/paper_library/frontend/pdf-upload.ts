import {api} from './service';

export const MAX_UPLOAD=90*1024*1024;
export const SMALL_UPLOAD=25*1024*1024;

// Large files must reach the Worker as a raw stream with a known length.
export function submitUpload(path:string,data:FormData,file?:File){
 if(!file||file.size<=SMALL_UPLOAD)return api(path,{method:'POST',body:data});
 if(file.size>MAX_UPLOAD)throw Error('Choose a PDF up to 90 MiB.');
 const bytes=new TextEncoder().encode(String(data.get('metadata')));
 if(bytes.length>67500)throw Error('Shorten the abstract or the keywords and try again.');
 let binary='';
 for(let i=0;i<bytes.length;i+=8192)binary+=String.fromCharCode(...bytes.subarray(i,i+8192));
 return api(path,{method:'POST',body:file,signal:AbortSignal.timeout(300000),
  headers:{'Content-Type':'application/pdf','X-Library-Metadata':btoa(binary)}});
}

function firstHeading(items:any[]){
 const lines:{text:string;size:number;y:number}[]=[];
 for(const item of items){
  if(!item.str?.trim()||!item.transform)continue;
  const size=Math.abs(item.height||item.transform[3]),y=item.transform[5];
  const prev=lines.at(-1);
  if(prev&&Math.abs(prev.y-y)<size*.3)prev.text+=' '+item.str.trim();
  else lines.push({text:item.str.trim(),size,y});
  if(lines.length>22)break;
 }
 const start=lines.reduce((best,line,i)=>line.text.length>8&&line.size>(lines[best]?.size||0)?i:best,-1);
 if(start<0)return '';
 const title=[lines[start].text],size=lines[start].size;
 for(let i=start+1;i<Math.min(lines.length,start+4);i++){
  if(Math.abs(lines[i].size-size)>size*.08||Math.abs(lines[i-1].y-lines[i].y)>size*1.8)break;
  title.push(lines[i].text);
 }
 return title.join(' ').replace(/\s+/g,' ').trim();
}

export async function inspectPdf(file:File){
 const fallback=file.name.replace(/\.pdf$/i,'').slice(0,500);
 if(await file.slice(0,5).text()!=='%PDF-')throw Error('Choose a valid PDF file.');
 let task;
 try{
  const modulePath='/papers/add/pdfjs/legacy/pdf.mjs';
  const pdfjs=await import(modulePath);
  pdfjs.GlobalWorkerOptions.workerSrc='/papers/add/pdfjs/legacy/pdf.worker.mjs?v=20261104-pdf-compat-1';
  const assets=new URL('/papers/reader/assets/vendor/pdfjs/',location.href).href;
  task=pdfjs.getDocument({data:await file.arrayBuffer(),isEvalSupported:false,
   cMapUrl:assets+'cmaps/',cMapPacked:true,standardFontDataUrl:assets+'standard_fonts/',wasmUrl:assets+'wasm/'});
  const doc=await task.promise;
  let text='',heading='';
  for(let page=1;page<=Math.min(3,doc.numPages)&&text.length<15000;page++){
   const {items}=await (await doc.getPage(page)).getTextContent();
   if(page===1)heading=firstHeading(items);
   for(const item of items)if('str' in item)text+=item.str+(item.hasEOL?'\n':' ');
   text+='\n';
  }
  const meta=await doc.getMetadata().catch(()=>null);
  const title=typeof meta?.info?.Title==='string'?meta.info.Title.trim():'';
  return {extractedTitle:(title&&!/^untitled$/i.test(title)?title:heading||fallback).slice(0,500),sample:text.slice(0,15000)};
 }catch{
  return {extractedTitle:fallback,sample:''};
 }finally{await task?.destroy().catch(()=>{});}
}
