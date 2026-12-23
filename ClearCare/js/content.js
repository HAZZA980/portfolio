'use strict';
const icons={
  right:'M9 6l6 6-6 6', down:'M6 9l6 6 6-6',arrow:'M4 12h16m-6-6 6 6-6 6',back:'M20 12H4m6-6-6 6 6 6',
  calendar:'M7 2v5m10-5v5M3 10h18M5 4h14q2 0 2 2v13q0 2-2 2H5q-2 0-2-2V6q0-2 2-2M7 14h1m4 0h1m4 0h.1M7 17.5h1m4 0h1',
  book:'M7 2v5m10-5v5M3 10h18m-11 11H5q-2 0-2-2V6q0-2 2-2h14q2 0 2 2v5m-4 2v9m-4.5-4.5h9',
  change:'M7 2v5m10-5v5M3 10h18M9 21H5q-2 0-2-2V6q0-2 2-2h14q2 0 2 2v5m-9 10 1-4 6-6 3 3-6 6z',
  pin:'M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0M15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
  clock:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 6v6l4 2',
  check:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M7.5 12l3 3 6-6',
  mail:'M4 5h16q2 0 2 2v10q0 2-2 2H4q-2 0-2-2V7q0-2 2-2M3 7l9 6 9-6',
  doc:'M5 4q0-2 2-2h7l5 5v13q0 2-2 2H7q-2 0-2-2zM14 2v6h5M9 12h6m-6 4h5',
  track:'M9 4H6q-2 0-2 2v13q0 2 2 2h7m6-11V6q0-2-2-2h-2M9 2h6v4H9zM8 10h5m-5 4h1m11 2a4 4 0 1 1-8 0 4 4 0 1 1 8 0m-1 3 3 3',
  support:'M2 14l5-1 5 3h4c2 0 2 3 0 3h-5m6-2 4-3q2-1 2 1l-6 6H9l-7-3M13 12 7 6a3.5 3.5 0 0 1 6-3 3.5 3.5 0 0 1 6 3z',
  access:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 6.4v.2M7 9l5 1 5-1m-5 1v3l-3 5m3-5 3 5',
  pen:'M12 4H5q-2 0-2 2v13q0 2 2 2h13q2 0 2-2v-6M10 15l1-4 9-9 3 3-9 9zM17 5l3 3',
  menu:'M3 6h18M3 12h18M3 18h18', close:'M5 5l14 14M19 5 5 19',
  bell:'M4 17h16l-2-4V9a6 6 0 0 0-12 0v4zM10 20q2 3 4 0'
};
function icon(name){
  return `<svg class="icon ${name}" viewBox="0 0 24 24" aria-hidden="true"><path d="${icons[name]}"/></svg>`;
}
const sun = `<svg viewBox="0 0 48 48" class="sun" aria-hidden="true" fill="none" stroke="#EC991B" stroke-width="3" stroke-linecap="round">
<path d="M11 30a13 13 0 0 1 26 0" fill="#FFCC5C"/><path d="M3 30h42M10 37h28m-21 6h14M24 4v6M7 11l4 5m30-5-4 5M2 21l4 2m40-2-4 2"/></svg>`;
const terms={
  Referral:'A request for another healthcare team to see you.',
  Outpatient:'Someone who goes to an appointment without staying overnight.',
  'Follow-up':'Another appointment to discuss something you have talked about before.',
  Consultant:'A senior doctor who specialises in one area of healthcare.',
  Correspondence:'Letters and messages about your care.',
  'Reasonable adjustments':'Changes that can help you use a service.',
  'Waiting list':'A list of people waiting for an appointment.',
  Consultation:'An appointment to talk with a healthcare professional.',
  Interpreter:'Someone who helps people communicate in different languages, including sign languages.'
};
function glossary(...names){
  return `<details class="gloss"><summary>Explain the words on this page</summary>${(names.length?names:Object.keys(terms)).map(n=>`<details><summary>${n}</summary><p>${terms[n]}</p></details>`).join('')}</details>`;
}
const link=(route,label,cls='')=>`<a href="#/${route}" class="${cls}">${label}</a>`;
const btn=(action,label,cls='secondary')=>`<button type="button" data-do="${action}" class="${cls}">${label}</button>`;
const back=(route='',label='Home')=>link(route,icon('back')+label,'backlink');
const panel=body=>`<section class="panel">${body}</section>`;
const actions=(...items)=>`<div class="actions">${items.join('')}</div>`;
const choice=(name,value,label,selected,kind='radio',hint='')=>`<label class="option"><input name="${name}" type="${kind}" value="${esc(value)}" ${selected?'checked':''}><span>${label}${hint?`<small>${hint}</small>`:''}</span></label>`;
function select(name,title,items,current){
  return `<label class="select">${title}<select name="${name}">${Object.entries(items).map(([value,text])=>`<option value="${esc(value)}" ${String(current)===value?'selected':''}>${esc(text)}</option>`).join('')}</select></label>`;
}
const contacts=['ClearCare letters','Text message','Email'];
function contactChoices(current){
  return group('contact','How would you like us to contact you?',contacts.map(c=>choice('contact',c,c,c===current)).join(''));
}
function row(route,symbol,label,extra=''){
  return link(route,`<span class="tile t-${symbol}">${icon(symbol)}</span><span>${label}</span>${extra}${icon('right')}`,'row');
}
function updates(all=false){
  return panel(`<div class="between"><h2>${all?'All updates':'Latest updates'}</h2>${all?'':link('updates','View all updates '+icon('arrow'),'inline')}</div>
  <div class="rows updates">${state.updates.slice(0,all?undefined:3).map(([symbol,msg,to,when])=>row(to,symbol,msg,`<small>${when}</small>`)).join('')}</div>`);
}
function home(){
  const next=upcoming()[0];
  const quick=[['book','book','Book an appointment'],['appointments/change','change','Change an appointment'],['referrals','track','Track a referral'],['letters','mail','Read a letter'],['support','support','Request additional support']];
  return `<div class="between welcome"><div><h1>Good morning, Alex ${sun}</h1>
  <p>Manage your appointments, referrals and letters in one place.</p></div>
  ${state.testing?'':link('comparison',icon('pen')+'View design decisions','secondary design')}</div>
  <div class="dashboard">
  <section class="hero panel">
  <h2>${icon('calendar')}Your next appointment</h2>
  ${next?`<div class="date">${dateOf(next.slot)}</div>
  <div class="fact">${icon('clock')}${timeOf(next.slot)}</div>
  <div class="fact">${icon('pin')}<div>${places[next.place].name}<span>${places[next.place].dept}</span></div></div>
  ${link('appointments/'+next.id,'View appointment '+icon('arrow'),'primary')}`:
  `<p>You have no upcoming appointments.</p>${link('book','Book an appointment','primary')}`}
  </section>
  <section class="panel quick"><h2>Quick actions</h2><div class="rows">${quick.map(a=>row(...a)).join('')}</div></section>
  </div>${updates()}`;
}
