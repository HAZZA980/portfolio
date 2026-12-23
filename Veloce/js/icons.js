const paths={
 arrow:'M3 12h18m-7-7 7 7-7 7',down:'M12 3v18m-7-7 7 7 7-7',
 chevron:'m5 9 7 7 7-7',close:'m5 5 14 14M5 19 19 5',plus:'M4 12h16M12 4v16',minus:'M4 12h16',
 bookmark:'M6 4q0-1 1-1h10q1 0 1 1v17l-6-4-6 4z',
 camera:'M2 7h5l2-3h6l2 3h5v13H2zM16 13a4 4 0 1 1-8 0 4 4 0 0 1 8 0',
 compare:'M12 2v20M9 5H3v14h6m6 0h6V5h-6',
 door:'M3 12 9 4h12v16H3zM3 12h18m-6 3h3',
 reset:'M3 5v6h6M3 11a9 9 0 1 1 2 7',
 sun:'M17 12a5 5 0 1 1-10 0 5 5 0 0 1 10 0M12 1v2m0 18v2M1 12h2m18 0h2M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2',
 orbit:'M9 6C-2 7-2 16 10 17m5 0c10-1 10-9 0-11m-4 8 4 3-4 3M12 6v5',
 undo:'M4 10h10a6 6 0 0 1 0 12M9 5l-5 5 5 5',redo:'M20 10H10a6 6 0 0 0 0 12m5-17 5 5-5 5',
 frame:'M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6M16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0',
 expand:'M4 10V4h6m4 0h6v6m0 4v6h-6m-4 0H4v-6'
}
export function icons(){
 for(const i of document.querySelectorAll('[data-icon]')){
  const p=i.parentNode
  if(p.title)p.setAttribute('aria-label',p.title)
  i.outerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+paths[i.dataset.icon]+'"/></svg>'
 }
}
