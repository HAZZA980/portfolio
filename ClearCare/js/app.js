'use strict';
const routes={appointments:'Appointments',referrals:'Referrals',letters:'Letters',support:'Support',accessibility:'Accessibility',details:'My details'};
const scenarios={
 first:['Booking a first appointment','Information architecture','book'],
 change:['Changing an existing appointment','User reassurance','appointments/1/change'],
 cancel:['Cancelling an appointment','Sensitive UX writing','appointments/1/cancel'],
 unavailable:['Appointment becomes unavailable','Error recovery','book/5'],
 letter:['Reading a complicated letter','Content simplification','letters/0'],
 interpreter:['Requesting an interpreter','Inclusive design','support/1'],
 referral:['Tracking a referral','Information hierarchy','referrals/0'],
 keyboard:['Using keyboard-only navigation','Accessibility',''],
 zoom:['Increasing text size to 200%','Responsive accessibility',''],
 errors:['Correcting multiple form errors','Accessible validation','support'],
 formats:['Comparing letter formats','Content strategy','letters/0'],
 'failed-submission':['Failed appointment submission','Contextual UX writing','book/5']
};
const dialog=$('#dialog'),main=$('main');
let path=[],flash='',keyboard=false;
const navItems=()=>Object.entries({'':'Home',...routes}).map(([r,t])=>link(r,t)).join('');
function chromeUI(){
  $('#header').innerHTML=`<div class="bar">
  ${link('','<img src="assets/icons/mark.svg" alt=""><span>ClearCare</span>','brand')}
  <nav aria-label="Main">${Object.entries({'':'Home',...routes}).slice(0,5).map(([k,v])=>link(k,v)).join('')}</nav>
  <div class="tools">${link('accessibility',icon('access')+'Accessibility')}${link('details','<span class="avatar" aria-hidden="true">AM</span>My details')}</div>
  ${btn('menu',icon('menu')+'Menu','menu-toggle')}</div>`;
  const active=['book','confirmed'].includes(path[0])?'appointments':path[0];
  document.querySelector(`.bar :is(nav,.tools) a[href="#/${active}"]`)?.setAttribute('aria-current','page');
  $('#footer').innerHTML=`<div class="foot">
  <nav aria-label="More options">${link('accessibility','Accessibility centre')}
  ${state.testing?btn('testing','Exit testing mode','plain'):link('comparison','View design decisions')+link('style-guide','Style guide')+link('research','Research')+btn('demo','Try a scenario','plain')+btn('testing','Testing mode','plain')}
  ${btn('reset','Reset demo data','plain')}</nav>
  <span>ClearCare is a fictional service for demonstration only. All patient details are made up.</span></div>`;
}
function modal(title,body){
  dialog.innerHTML=`<div class="between"><h2 id="dialog-title">${title}</h2>${btn('close','Close '+icon('close'),'plain')}</div>${body}`;
  dialog.showModal();
}
function runScenario(id){
  if(!Object.hasOwn(scenarios,id))return go('',true);
  const route=scenarios[id][2];
  keyboard=id==='keyboard';
  if(id==='zoom'){prefs.size=200;applyPreferences();flash='Text size is now 200%. You can change it in the accessibility centre.'}
  if(id==='letter'||id==='formats')letterFormat='standard';
  if(['change','cancel','unavailable','failed-submission','interpreter'].includes(id)){
    const original=findBooking('1');
    let a=upcoming()[0];
    if(!a){
      a={...initial().bookings[0],id:String(state.bookings.length+1)};
      state.bookings.push(a);
    }
    if(route==='book/5'){
      const d=startBooking(a.id,id);
      d.slot=available(d)[0];
      d.day=parseInt(d.slot);
      if(!d.support.length)d.support=[6];
      flash='Select Confirm replacement appointment to try recovering from '+(id==='unavailable'?'an unavailable time.':'a failed submission.');
      save();
    }else{
      save();
      return go(route.replace('/1','/'+(original.cancelled?a.id:'1')),true);
    }
  }
  go(route,true);
  if(id==='errors')$('#enquiry').requestSubmit();
}
function expired(){
  return back()+'<h1>This step is no longer available</h1><p>Your saved appointments are unchanged. Check your appointments to continue or start a new booking.</p>'+link('appointments','Check appointments','primary');
}
function go(route,replace=false){
  const hash='#/'+route;
  if(replace)history.replaceState(null,'',hash);
  if(location.hash===hash)render();
  else location.hash=hash;
}
function screen(){
  const [r,id,mode]=path;
  switch(r){
    case '':return home();
    case 'appointments':return appointments(id,mode);
    case 'confirmed':return appointments(id,'confirmed');
    case 'book':return booking(+id,mode==='edit');
    case 'support':return supportPage(id);
    case 'details':return detailsPage();
    case 'referrals':return referrals(id);
    case 'letters':return inbox(id);
    case 'accessibility':return accessibility();
    case 'comparison':return comparison();
    case 'style-guide':return styleGuide();
    case 'research':return research();
    case 'updates':return back()+'<h1>Updates</h1>'+updates(true);
    default:return expired();
  }
}
function paint(){
  const wide=['','comparison'].includes(path[0]);
  const content=(flash?`<p class="notice" role="status">${flash}</p>`:'')+
    (keyboard&&!path[0]?'<p class="notice">Use Tab to move forward, Shift and Tab to move back and Enter to open a link. Try finding your next appointment.</p>':'')+screen();
  flash='';
  main.innerHTML=wide?content:'<article>'+content+'</article>';
  document.title=($('h1')?.textContent.trim()||'Home')+' – ClearCare';
}
function render(initialLoad=false){
  stopSpeech();
  dialog.close();
  path=location.hash.slice(2).split('/');
  const [route,id,mode]=path;
  if(path.some(part=>!/^[a-z0-9-]*$/.test(part)||['constructor','prototype'].includes(part)))return go('',true);
  if(state.testing&&['demo','comparison','style-guide','research'].includes(route))return go('',true);
  if(route==='demo')return runScenario(id);
  if(route==='book'&&mode!=='edit'&&state.draft?.review){
    state.draft=state.draft.review;
    save();
  }
  if(route!=='letters'||!letters[id]){letterFormat=null;highlight=false}
  if(route==='book'&&(!id||id==='referral')){
    const d=startBooking();
    if(id==='referral'&&!linked()){d.type=4;d.referral=true;save();return go('book/2',true)}
    return go('book/1',true);
  }
  if(route==='appointments'&&mode==='change'&&findBooking(id)&&!findBooking(id).cancelled){
    startBooking(id);
    return go('book/3',true);
  }
  chromeUI();
  paint();
  main.firstElementChild?.classList.add('page-enter');
  window.scrollTo(0,0);
  if(keyboard&&!route){$('.skip').focus();keyboard=false}
  else if(!initialLoad)main.focus({preventScroll:true});
}
function refresh(selector){
  stopSpeech();
  paint();
  const target=$(selector);
  target?.focus({preventScroll:true});
  target?.scrollIntoView({block:'nearest'});
}
function handle(action,arg){
  const [,id]=path;
  const a=findBooking(arg);
  switch(action){
    case 'menu':return modal('Menu','<nav>'+navItems()+'</nav>');
    case 'close':return dialog.close();
    case 'demo':return modal('Try a scenario','<p>Explore a task using fictional data. The text size scenario changes your saved preference.</p><nav>'+Object.entries(scenarios).map(([k,[s,t]])=>link('demo/'+k,s+'<small>'+t+'</small>')).join('')+'</nav>');
    case 'reset':return modal('Reset demo data?','<p>This restores Alex’s appointments, referrals and letters and clears any booking in progress. Your preferences and research draft will stay on this device.</p>'+actions(btn('restore','Reset demo data','primary'),btn('close','Keep my changes')));
    case 'restore':state={...initial(),testing:state.testing};save();flash='Demo data restored.';return go('');
    case 'testing':state.testing=!state.testing;save();flash=state.testing?'Testing mode is on. You can exit at the bottom of any page.':'Testing mode is off.';return go('');
    case 'print':return window.print();
    case 'ics':return calendarFile(a);
    case 'cancel':
      a.cancelled=true;
      if(state.draft?.id===a.id)delete state.draft;
      update('calendar','Your appointment has been cancelled','appointments/'+a.id);
      return go('appointments/'+a.id);
    case 'discardEdit':return go('book/5');
    case 'day':case 'view':case 'earliest':return slotAction(action,arg);
    case 'resetPrefs':prefs={...defaults};applyPreferences();flash='Accessibility preferences reset.';return render();
    case 'larger':prefs.size=prefs.size===200?100:Math.min(200,prefs.size+20);applyPreferences();announce('Text size '+prefs.size+'%');return refresh('[data-do="larger"]');
    case 'format':letterFormat=arg;announce(formats[arg]);return refresh('[data-do="format:'+arg+'"]');
    case 'highlight':highlight=!highlight;announce(highlight?'Word explanations follow the letter.':'Highlights removed.');return refresh('[data-do="highlight"]');
    case 'speech':return speak(arg);
    case 'compare':view=arg;announce('Comparison updated.');return refresh('[data-do="compare:'+arg+'"]');
    case 'note':note=+arg;return refresh('#reason');
    case 'template':return exportNotes(true);
    case 'export':return exportNotes(false);
    case 'clearResearch':return modal('Clear the research draft?',actions(btn('clear','Clear draft','danger'),btn('close','Keep draft')));
    case 'clear':store('research',[],true);flash='Research draft cleared.';return render();
  }
}
document.addEventListener('click',e=>{
  const target=e.target.closest('a,button');
  if(!target)return;
  if(target.dataset.focus||target.matches('.skip')){
    e.preventDefault();
    document.getElementById(target.dataset.focus||'main')?.focus();
  }else if(target.dataset.do)handle(...target.dataset.do.split(':'));
  else if(target.hash===location.hash&&!e.ctrlKey&&!e.metaKey){e.preventDefault();render()}
});
document.addEventListener('input',e=>{
  if(e.target.name==='size') preferenceChange(e.target);
});
document.addEventListener('change',e=>{
  const input=e.target;
  const d=state.draft;
  if(input.closest('#preferences,.speech-settings'))return preferenceChange(input);
  if(input.name==='example'){
    example=+input.value;note=0;announce('Example updated.');return refresh('[name="example"]');
  }
  if(input.name==='support'&&input.checked){
    $$('[name="support"]').forEach(o=>{if((o.value==='6')!==(input.value==='6'))o.checked=false});
  }
  if(input.form?.id!=='booking')return;
  if(input.name==='period'){
    d.period=input.value;
    if(!visibleSlots(d).includes(d.slot))d.slot=null;
    save();
    return refresh('[name="period"]');
  }
  if(input.name==='accessible'){
    d.accessible=input.checked;
    if(d.accessible&&d.place!=null&&!places[d.place].access){
      d.slot=d.place=d.day=null;
      save();
      if(path[1]==='3'){flash='Choose a step-free location to see available times.';return go('book/2')}
    }
    save();
    return refresh('[name="accessible"]');
  }
  readBooking(+path[1],new FormData(input.form));
});
document.addEventListener('submit',e=>{
  e.preventDefault();
  const el=e.target,f=new FormData(el);
  const issues={};
  const a=findBooking(path[1]);
  if(el.id==='booking')return submitBooking(el,f,+path[1],path[2]==='edit');
  if(el.id==='research'){
    if(store('research',[...f.values()],true))$('#saved').textContent='Draft saved on this device.';
    return;
  }
  if(el.id==='enquiry'&&!f.has('topic'))issues.topic='Select what you need help with.';
  if(el.id!=='help'&&!f.has('contact'))issues.contact='Select how you’d like us to contact you.';
  if(el.id==='help'){
    const requested=f.getAll('support').map(Number);
    if(!requested.length)issues.support='Choose the support you need or select no additional support.';
    if(requested.includes(0)&&!places[a.place].access)issues.support='This location has stairs only. Change your appointment to a step-free location first.';
  }
  if(errors(el,issues)){
    if(el.id==='help'&&f.getAll('support').includes('0'))el.querySelector('.summary').insertAdjacentHTML('beforeend',link('appointments/'+a.id+'/change','Change appointment','inline'));
    return;
  }
  switch(el.id){
    case 'reply':state.replied=f.get('contact');update('mail','We’ve received your reply','referrals/2');return render();
    case 'details':state.contact=f.get('contact');save();flash='Your contact preference has been saved.';return render();
    case 'enquiry':flash='We’ve received your request for help with '+f.get('topic').toLowerCase()+'. The team would reply by '+esc(f.get('contact'))+' in a live service.';update('support','We’ve received your request for help','support');return render();
    case 'help':
      a.support=f.getAll('support').map(Number);
      flash=a.support.includes(6)?'Your support choices have been updated.':'We’ve received your request for additional support. '+requestNote;
      update('support',flash.split('.')[0],'appointments/'+a.id);
      return go('appointments/'+a.id);
  }
});
window.addEventListener('hashchange',()=>render());
applyPreferences();
save();
render(true);
