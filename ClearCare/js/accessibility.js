'use strict';
const switches={
  lines:'Increase line spacing',letters:'Increase letter spacing',
  contrast:'High contrast',dark:'Dark mode',underline:'Underline links',
  focus:'Enhance focus indicators',motion:'Reduce motion',quiet:'Reduce visual distractions',
  simple:'Simplify navigation',guide:'Show a reading guide'
};
function applyPreferences(){
  const root=document.documentElement;
  for(const k in switches)root.classList.toggle(k,!!prefs[k]);
  root.style.fontSize=prefs.size+'%';
  root.style.setProperty('--measure',prefs.width+'ch');
  root.classList.toggle('large',prefs.size>110);
  $('#guide').hidden=!prefs.guide;
  store('preferences',prefs,true);
}
function moveGuide(y){
  if(prefs.guide)$('#guide').style.top=Math.min(innerHeight-10,Math.max(0,y+8))+'px';
}
document.addEventListener('pointermove',e=>moveGuide(e.clientY));
document.addEventListener('focusin',e=>moveGuide(e.target.getBoundingClientRect().bottom));
document.addEventListener('keydown',e=>{
  if(prefs.guide&&e.altKey&&['ArrowUp','ArrowDown'].includes(e.key)){
    e.preventDefault();
    moveGuide($('#guide').getBoundingClientRect().top-8+(e.key==='ArrowUp'?-32:32));
  }
});
function accessibility(){
  return back()+`<h1>Accessibility centre</h1>
  <p>Changes apply straight away and stay on this device. You can use your browser’s zoom at any time.</p>${btn('resetPrefs','Reset preferences')}
  <div id="preferences" class="stack">
  ${panel(`<h2>Reading and display</h2>
  <label class="select">Text size <output id="sizeValue">${prefs.size}%</output><input type="range" name="size" min="100" max="200" step="10" value="${prefs.size}"></label>
  ${select('width','Reading width',{45:'Narrow',55:'Medium',65:'Full'},prefs.width)}
  <p>Use this sentence to check how comfortable it is to read a longer line of text with your current settings.</p>
  ${Object.entries(switches).map(([k,label])=>choice(k,'on',label,prefs[k],'checkbox')).join('')}
  <p>The reading guide follows your pointer or keyboard focus. Use Alt and the up or down arrow keys to move it.</p>`)}
  ${panel(`<h2>Language and listening</h2>${select('format','Preferred letter format',formats,prefs.format)}
  <p>Easy Read is a prototype. All letters include written text. You can listen to them in supported browsers.</p>${speechSettings()}
  ${link('letters','Read a letter','inline')}`)}
  ${panel('<h2>Contact and appointment support</h2>'+actions(link('details','Choose how we contact you','inline'),link('support','Request an interpreter or other support','inline'))+glossary())}
  </div>`;
}
function preferenceChange(input){
  const key=input.name;
  prefs[key]=input.type==='checkbox'?input.checked:key==='size'?Number(input.value):input.value;
  if(key==='size')$('#sizeValue').textContent=prefs.size+'%';
  applyPreferences();
  if(key==='simple')chromeUI();
}
function detailsPage(){
  return back()+'<h1>My details</h1>'+panel(`<h2>${esc(state.name)}</h2><p>Fictional patient · ClearCare number CC 102 445</p><p>Your choice applies to new bookings. No messages are sent outside this demonstration.</p>${form('details',contactChoices(state.contact),'Save contact preference')}`)+link('accessibility','Accessibility centre','inline');
}
