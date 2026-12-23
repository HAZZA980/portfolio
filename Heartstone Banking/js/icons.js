// Original inline line icons. Text on the surrounding control supplies its name.
const shapes={
 accounts:'M3 9h18L12 3 3 9ZM3 21h18M5 18h14M6 9v9m6-9v9m6-9v9',
 history:'M3 5v5h5M3 10a9 9 0 1 1 2 8M12 7v5l3 2',
 more:'M5 12h.01M12 12h.01M19 12h.01M6 12a1 1 0 1 1-2 0 1 1 0 1 1 2 0m7 0a1 1 0 1 1-2 0 1 1 0 1 1 2 0m7 0a1 1 0 1 1-2 0 1 1 0 1 1 2 0',
 savings:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM15 8a3 3 0 0 0-5 2v4l-1 3h7M8 12h5',
 download:'M12 3v12m-5-5 5 5 5-5M3 16v4h18v-4',
 lock:'M6 10h12q2 0 2 2v8q0 2-2 2H6q-2 0-2-2v-8q0-2 2-2ZM7 10V7a5 5 0 0 1 10 0v3M12 15v2',
 exit:'M10 4H5q-2 0-2 2v12q0 2 2 2h5M10 12h11m-5-5 5 5-5 5',
 sliders:'M3 7h3m5 0h10M3 17h10m5 0h3 M11 7a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0M18 17a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0',
 arrow:'M4 12h16m-7-7 7 7-7 7', back:'M20 12H4m7 7-7-7 7-7', next:'m9 6 6 6-6 6',up:'M5 19 19 5M6 5h13v13',down:'M19 5 5 19M18 19H5V6',
 close:'M5 5l14 14M5 19 19 5', check:'m4 12 5 5L20 6', plus:'M4 12h16M12 4v16',
 home:'M3 10 12 3l9 7v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1Z',
 payments:'M3 7h17l-5-5M21 17H4l5 5', card:'M4 5h16q2 0 2 2v10q0 2-2 2H4q-2 0-2-2V7q0-2 2-2ZM2 10h20M6 15h4',
 help:'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0M9 9a3 3 0 1 1 5 2q-2 1-2 3m0 3h.01',
 plane:'m3 9 7 1 7-7q2-2 4 0 1.5 1.5-1 4l-6 6 1 7-2 2-3-7-4 3v3l-1 1-3-4 1-1h2l3-4-7-2Z',
 bag:'M4.5 7h15L21 19q0 2-2 2H5q-2 0-2-2ZM9 9V6a3 3 0 0 1 6 0v3',
 eye:'M1.5 12Q12 -4 22.5 12 12 28 1.5 12ZM15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0',
 hidden:'m3 3 18 18M9 5Q16 3 22 12l-3 4M5 7l-3 5q5 9 14 6',
 user:'M15 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0M3 20a8 6 0 0 1 11-5m3 0 5 5m0-5-5 5',
 clock:'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0M12 6v6l4 3',
 book:'M12 6Q7 3 2 5v15q5-2 10 1 5-3 10-1V5q-5-2-10 1v15',
 layers:'M2 8 12 3l10 5-10 5Zm0 5 10 5 10-5M2 17l10 5 10-5',
 mail:'M4 4h16q2 0 2 2v12q0 2-2 2H4q-2 0-2-2V6q0-2 2-2ZM2 6l10 8L22 6',
 warn:'M10 4q2-3 4 0l8 14q1 3-2 3H4q-3 0-2-3ZM12 9v4m0 4h.01',
 reset:'M4 10a8.5 8.5 0 1 1 1 7M4 4v6h6',
 snow:'M12 2v20M3 7l18 10M3 17 21 7M9 4l3 3 3-3M9 20l3-3 3 3M3 11l4-1-1-4M21 13l-4 1 1 4M3 13l4 1-1 4M21 11l-4-1 1-4',
 link:'M10 14a4 4 0 0 0 6 0l5-5a4 4 0 0 0-6-6l-3 3M14 10a4 4 0 0 0-6 0l-5 5a4 4 0 0 0 6 6l3-3'
};
function icon(name) {
  return '<svg class="icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="'+shapes[name]+'"/></svg>';
}
