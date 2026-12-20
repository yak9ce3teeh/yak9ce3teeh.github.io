import {useState} from 'react';
import {Icon} from './ui';

const scenes=[
 ['seaside','Summer coast'],
 ['study','Autumn study'],
 ['lakeside','Spring camp']
];
const storageKey='pl.library.landscape';
export default function Landscape(){
 const [scene,setScene]=useState(()=>{
  try{return Math.max(0,scenes.findIndex(([key])=>key===localStorage.getItem(storageKey)));}catch{return 0;}
 });
 function select(index:number){
  setScene(index);
  try{localStorage.setItem(storageKey,scenes[index][0]);}catch{}
 }
 return <div className={'library-hero '+scenes[scene][0]}>
  <div>
   <div className="book-label"><Icon name="book"/>My collection</div><h1>Paper Library</h1>
   <div className="landscape-picker" role="group" aria-label="Library artwork">
    {scenes.map(([key,name],i)=><button key={key} type="button" title={name} aria-label={name}
     aria-pressed={scene===i} onClick={()=>select(i)}><span/></button>)}
   </div>
  </div>
 </div>;
}
