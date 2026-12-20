import {api} from './service';
import {fileLabel,usefulTitle,MAX_PDF_BYTES,MAX_WORD_BYTES} from './intake.mjs';

export const MAX_UPLOAD=MAX_PDF_BYTES;
export const SMALL_UPLOAD=MAX_WORD_BYTES;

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

// This comparison is local to the selected space. D1 still checks every
// upload, including concurrent saves and documents absent from this browser.
export async function knownPdf(file:File,papers:any[]){
 if(!crypto.subtle||!papers.some(p=>p.sha256))return;
 try{
  const digest=await crypto.subtle.digest('SHA-256',await file.arrayBuffer());
  const hash=Array.from(new Uint8Array(digest),n=>n.toString(16).padStart(2,'0')).join('');
  return papers.find(p=>p.sha256===hash);
 }catch{return undefined;}
}

export async function inspectPdf(file:File){
 const fallback=fileLabel(file.name);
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
  return {extractedTitle:(usefulTitle(title,file.name)||heading||fallback).slice(0,500),sample:text.slice(0,15000)};
 }catch(error){
  if((error as Error).name==='InvalidPDFException')throw Error('This PDF is incomplete or damaged. Choose another copy.');
  return {extractedTitle:fallback,sample:''};
 }finally{await task?.destroy().catch(()=>{});}
}
