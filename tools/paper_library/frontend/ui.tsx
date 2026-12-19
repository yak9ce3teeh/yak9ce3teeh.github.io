const paths = {
 book:'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',
 search:'M18 10a7.5 7.5 0 1 1-15 0 7.5 7.5 0 1 1 15 0M16 16l5 5',
 home:'M20 12H4m7-7-7 7 7 7',
 arrow:'M4 12h16m-7-7 7 7-7 7',
 add:'M12 4v16M4 12h16',
 link:'M9 15l6-6M10 7l2-2a5 5 0 0 1 7 7l-2 2m-3 3-2 2a5 5 0 0 1-7-7l2-2',
 settings:'M3 7h4m4 0h10M3 17h10m4 0h4M7 4v6h4V4zm6 10v6h4v-6z',
 cloud:'M6 18a4.5 4.5 0 1 1 .2-9A6 6 0 0 1 18 10a4 4 0 0 1 0 8z',
 eye:'M2 12Q12 -3 22 12Q12 27 2 12M15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
 hide:'M2 12Q12 -3 22 12Q12 27 2 12M4 3l16 18',
 sort:'M7 3v18m-4-4 4 4 4-4M12 5h9m-9 5h7m-7 5h4',
};
export function Icon({name}:{name:keyof typeof paths}){
 return <svg aria-hidden="true" viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d={paths[name]}/></svg>;
}
export function Brand(){
 return <a className="brand" href="/" aria-label="yak9ce3teeh homepage"><svg viewBox="0 0 40 32" fill="none" stroke="currentColor" strokeWidth="4.5" strokeLinecap="round" aria-hidden="true"><path d="M3 12Q9 2 19 10T37 8M3 23Q9 13 19 21T37 19"/></svg>yak9ce3teeh</a>;
}
