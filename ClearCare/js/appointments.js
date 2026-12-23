'use strict';
const types=[
 ['General appointment','Meet a member of the team in person.'],
 ['Follow-up appointment','Talk about something you discussed at an earlier appointment.'],
 ['Telephone appointment','The team will call you at your appointment time.'],
 ['Video appointment','Join a video call from home. The team will send a link.'],
 ['Referral appointment','Book the appointment offered by the Meadow Centre team.']
];
const places=[
 {name:'Riverside Community Hospital',dept:'Outpatients Department, Ground Floor',address:'12 Willow Lane, Brookmere BM1 2CC',types:[0,1],access:true,info:'Step-free entrance, accessible toilets, hearing loop and quiet room. Blue Badge bays by the door. Bus 8 stops outside.'},
 {name:'Meadow Centre',dept:'Reception, First Floor',address:'4 Mill Walk, Brookmere BM2 4CC',types:[0,1,4],access:true,info:'Step-free access by lift, accessible toilets and hearing loop. Paid parking opposite. Bus 12 stops 100 metres away.'},
 {name:'Orchard House',dept:'Main reception, First Floor',address:'5 Grove Way, Brookmere BM3 5CC',types:[0],access:false,info:'Stairs only. No accessible toilet. Quiet waiting room available. Street parking only. Bus 4 stops outside.'},
 {name:'By telephone',dept:'The team will call you.',types:[2],access:true,info:'Riverside telephone service. You can ask for an interpreter or extra time.'},
 {name:'By video',dept:'The team will send a link.',types:[3],access:true,info:'Riverside video service. Captions available. You can ask for an interpreter.'}
];
const supports=['I need step-free access','I need a British Sign Language interpreter','I need a spoken language interpreter','I need information in a different format','I would like to bring a support person','I need additional time','I don’t need any additional support'];
const steps=['Appointment type','Location','Date and time','Additional support','Review','Confirmation'];
const times=['09:00','10:30','11:45','13:30','15:00','17:15','18:30'];
const days=[8,9,11,12,15,16,17,19,22,23,24,25,30,31];
const dateOf=slot=>new Date(2027,2,Number(slot.split('-')[0])).toLocaleDateString('en-GB',{weekday:'long',day:'numeric',month:'long',year:'numeric'}).replace(',','');
function timeOf(slot){
  const [hour,min]=slot.split('-').pop().split(':');
  return (hour%12||12)+':'+min+(hour<12?'am':'pm');
}
const when=a=>dateOf(a.slot)+' at '+timeOf(a.slot);
const upcoming=()=>state.bookings.filter(b=>!b.cancelled).sort((a,b)=>a.slot.padStart(8,'0').localeCompare(b.slot.padStart(8,'0')));
const findBooking=id=>state.bookings.find(b=>b.id===id);
const linked=()=>upcoming().find(b=>b.type===4);
function startBooking(id='',scenario=''){
  const old=findBooking(id);
  state.draft={
    id,type:old?.type,place:old?.place,contact:old?.contact||state.contact,
    support:old?[...old.support]:[],view:'calendar',period:'any',scenario,blocked:[],accessible:false
  };
  save();
  return state.draft;
}
function facility(i){
  const p=places[i];
  return `<strong>${p.name}</strong><small>${p.address?p.address+' · '+p.dept:'No travel needed'}</small>
    <small>${p.types.map(t=>types[t][0]).join(', ')}</small><small>${p.info}</small>`;
}
const requestNote='The team will check what they can arrange and send you a letter. Your request is not confirmed yet.';
function adjustments(d,remote=false){
  return group('support','Is there anything we can do to make your appointment easier to attend?',
    `<p>Choose all that apply. ${requestNote}</p>${supports.map((s,i)=>remote&&i===0?'':choice('support',i,s,d.support.includes(i),'checkbox')).join('')}`);
}
function available(d){
  return days.flatMap(day=>times.filter((t,i)=>(day+i+d.place)%3!==0 || (day===16&&i===1)).map(t=>day+'-'+t))
    .filter(slot=>!upcoming().some(b=>b.slot===slot)&&!d.blocked.includes(slot));
}
function visibleSlots(d){
  return available(d).filter(s=>{
    const h=Number(s.split('-')[1].slice(0,2));
    return d.period==='any'||d.period===(h<12?'am':h<17?'pm':'eve');
  });
}
function slotPicker(d){
  const slots=visibleSlots(d);
  const onDay=day=>slots.filter(s=>s.startsWith(day+'-'));
  const options=day=>`<div class="slots">${onDay(day).map(s=>choice('slot',s,`<span class="sr">${dateOf(s)} at </span>${timeOf(s)}`,s===d.slot)).join('')}</div>`;
  const calendar=`<div class="calendar">${['Mo','Tu','We','Th','Fr','Sa','Su'].map(t=>`<span aria-hidden="true">${t}</span>`).join('')}
  ${Array.from({length:31},(_,i)=>{
    const day=i+1;
    return onDay(day).length?`<button type="button" data-do="day:${day}" aria-pressed="${day===d.day}" aria-label="${dateOf(day+'-')}">${day}</button>`:`<span>${day}<span class="sr"> March unavailable</span></span>`;
  }).join('')}</div>
  ${d.day&&onDay(d.day).length?`<h3>${dateOf(d.day+'-')}</h3>${options(d.day)}`:'<p>Choose an available date to see times.</p>'}`;
  return `<p>${places[d.place].name} · UK time</p>
  <div class="filters">${select('period','Time of day',{any:'Any time',am:'Morning',pm:'Afternoon',eve:'Evening (from 5pm)'},d.period)}
  ${btn('earliest','Earliest available appointment','plain')}</div>
  ${d.type<2?choice('accessible','yes','Only show locations with step-free access',d.accessible,'checkbox'):''}
  ${d.type<2?link('book/2','Check other locations','inline'):''}
  ${group('slot','March 2027',`<div class="seg">${['calendar','list'].map(v=>`<button type="button" data-do="view:${v}" aria-pressed="${v===d.view}">${v==='list'?'List':'Calendar'}</button>`).join('')}</div>
  <p id="selected" role="status">${d.slot?'Selected '+when(d):'No time selected yet.'}</p>
  ${!slots.length?'<p>No times match. Try another time of day or location.</p>':d.view==='calendar'?calendar:days.filter(day=>onDay(day).length).map(day=>`<h3>${dateOf(day+'-')}</h3>${options(day)}`).join('')}`)}`;
}
function summary(a,edit=false){
  const p=places[a.place];
  const entries=[
    ['Appointment type',types[a.type][0]],
    ['Location',[p.name,p.dept,p.address].filter(Boolean).join('<br>')],
    ['Date and time',when(a)],
    ['Additional support',a.support.some(i=>i!==6)?a.support.map(i=>supports[i]).join('<br>')+'<p>Requested only. '+requestNote+'</p>':'None requested'],
    ['Contact preference',a.contact]
  ];
  return `<dl>${entries.map(([title,value],i)=>`<div><dt>${title} ${edit&&!(i===0&&(a.id||a.referral))?link('book/'+(i===4?6:i+1)+'/edit',`Edit<span class="sr"> ${title.toLowerCase()}</span>`):''}</dt><dd>${value}</dd></div>`).join('')}</dl>`;
}
function booking(step,edit){
  const d=state.draft;
  if(!d||!steps[step-1]||step>6)return expired();
  if(d.id&&step===1)return expired();
  if(d.id&&findBooking(d.id)?.cancelled)return expired();
  const titles=['Choose an appointment','Choose a location','Choose a date and time','Request additional support','Check your appointment details','Choose how we contact you'];
  if(step===5&&d.review){
    state.draft=d.review;
    save();
    return booking(5,false);
  }
  if(step===5&&!d.support.length)return expired();
  if(step>1&&d.type==null || step>2&&d.place==null || step>3&&!d.slot)return expired();
  const question=[
    ()=>group('type','What type of appointment do you need?',types.map(([t,desc],i)=>i===4&&linked()?'':choice('type',i,t,i===d.type,'radio',desc)).join(''))+glossary('Follow-up','Referral'),
    ()=>group('place','Where would you like your appointment?',places.map((p,i)=>p.types.includes(d.type)&&(!d.accessible||p.access)?choice('place',i,facility(i),i===d.place):'').join(''))+
      (d.type<2?choice('accessible','yes','Only show locations with step-free access',d.accessible,'checkbox'):''),
    ()=>slotPicker(d),
    ()=>adjustments(d,d.type===2||d.type===3)+glossary('Reasonable adjustments','Interpreter'),
    ()=>summary(d,true),
    ()=>contactChoices(d.contact)
  ];
  if(edit&&!d.review){
    d.review=JSON.parse(JSON.stringify(d));
    save();
  }
  const previous=step>1&&!(step===3&&d.id)&&!(step===2&&d.referral);
  const editing=edit&&step!==5;
  return `${editing?btn('discardEdit',icon('back')+'Back to review without saving','plain'):back(previous?'book/'+(step-1):d.id?'appointments/'+d.id:'appointments',previous?'Back':'Appointments')}
  <div class="progress">Step ${Math.min(step,5)} of 6 · ${step===6?'Contact preference':steps[step-1]}<progress max="6" value="${Math.min(step,5)}" aria-label="Booking progress"></progress></div>
  <h1>${titles[step-1]}</h1>
  ${d.id?'<div class="notice"><strong>Your current appointment is still booked</strong><p>We’ll keep your existing appointment until you confirm a new date and time.</p></div>':''}
  ${panel(form('booking',question[step-1](),step===5?(d.id?'Confirm replacement appointment':'Confirm appointment'):editing?'Return to review':'Continue'))}`;
}
function readBooking(step,f){
  const d=state.draft;
  if(step===1&&f.has('type')&&+f.get('type')!==d.type){
    d.type=+f.get('type');
    d.place=d.slot=d.day=null;
    d.accessible=false;
    if([2,3].includes(d.type))d.support=d.support.filter(i=>i!==0);
  }
  if(step===2&&f.has('place')&&+f.get('place')!==d.place){
    d.place=+f.get('place');
    d.slot=d.day=null;
  }
  if(step===3&&f.has('slot')){
    d.slot=f.get('slot');
    d.day=parseInt(d.slot);
    $('#selected').textContent='Selected '+when(d);
  }
  if(step===4)d.support=f.getAll('support').map(Number);
  if(step===6&&f.has('contact'))d.contact=f.get('contact');
  save();
}
function submitBooking(el,f,step,edit){
  const d=state.draft;
  readBooking(step,f);
  const issues={};
  if(step===1&&d.type==null)issues.type='Select an appointment type.';
  if(step===2&&d.place==null)issues.place='Select a location.';
  if(step===3&&!d.slot)issues.slot='Choose a date and an available time.';
  if(step===4&&!d.support.length)issues.support='Choose the support you need or select “I don’t need any additional support”.';
  if(step===4&&d.support.includes(0)&&!places[d.place].access)issues.support='This building has stairs only. Choose a step-free location below.';
  if(errors(el,issues)){
    if(step===4&&d.support.includes(0))el.querySelector('.summary').insertAdjacentHTML('beforeend',link('book/2','Change location','inline'));
    return;
  }
  if(step!==5){
    const ready=d.slot&&d.support.length&&(!d.support.includes(0)||places[d.place].access);
    delete d.review;
    save();
    go('book/'+(edit&&ready?5:step+1));
    return;
  }
  if(d.scenario==='unavailable'||!available(d).includes(d.slot)){
    d.blocked.push(d.slot);
    d.slot=null;
    d.scenario='';
    save();
    return bookingProblem(el,'Someone has just booked this appointment. Your other answers are safe. Choose another available time.',link('book/3','Choose another time','primary'));
  }
  if(d.scenario==='failed-submission'){
    d.scenario='';
    save();
    return bookingProblem(el,'We couldn’t save your changes. We’ve kept your answers. Try confirming again.');
  }
  if(!d.support.length||d.support.includes(0)&&!places[d.place].access)return go('book/4');
  const a={id:d.id||String(state.bookings.length+1),type:d.type,place:d.place,slot:d.slot,support:d.support,contact:d.contact,changed:!!d.id};
  if(d.id)Object.assign(findBooking(d.id),a);
  else state.bookings.push(a);
  delete state.draft;
  update('check',a.changed?'We’ve changed your appointment':'Your appointment has been confirmed','appointments/'+a.id);
  if(a.support.some(i=>i!==6))update('support','We’ve received your request for additional support','appointments/'+a.id);
  go('confirmed/'+a.id);
}
function bookingProblem(el,msg,action=''){
  el.insertAdjacentHTML('afterbegin',`<div role="alert" tabindex="-1" class="summary"><h2>We couldn’t book this time</h2><p>${msg}</p>${action}</div>`);
  if(action){el.querySelector('.actions').remove();el.querySelector('dl').remove()}
  el.querySelector('.summary').focus();
}
function slotAction(action,arg){
  const d=state.draft;
  if(action==='day'){d.day=+arg;if(parseInt(d.slot)!==d.day)d.slot=null}
  if(action==='view')d.view=arg;
  if(action==='earliest'){
    d.period='any';
    d.slot=available(d)[0];
    if(!d.slot){announce('There are no appointments left this month.');return}
    d.day=parseInt(d.slot);
  }
  save();
  refresh(action==='day'?'.slots input':action==='earliest'?'[name="slot"]:checked':'[data-do="view:'+arg+'"]');
  if(action==='earliest')announce('Selected '+when(d));
}

function appointments(id,mode){
  if(!id||id==='change'){
    return back()+'<h1>'+(id?'Choose an appointment to change':'Appointments')+'</h1>'+
      (upcoming().map(a=>panel(`<h2>${when(a)}</h2><p>${types[a.type][0]} · ${places[a.place].name}</p>${actions(link('appointments/'+a.id+(id?'/change':''),id?'Change appointment':'View appointment','primary'))}`)).join('')||'<p>You have no upcoming appointments.</p>')+link('book','Book an appointment','secondary')+
      (state.draft?link('book/'+(state.draft.slot?state.draft.support.length?5:4:state.draft.place!=null?3:state.draft.type!=null?2:1),'Continue your booking','inline'):'');
  }
  const a=findBooking(id);
  if(!a)return expired();
  if(a.cancelled)return back('appointments','Appointments')+`<h1>Your appointment has been cancelled</h1><p>${when(a)} at ${places[a.place].name}.</p>${link('book','Book an appointment','primary')}`;
  if(mode==='cancel')return back('appointments/'+id,'Appointment details')+'<h1>Are you sure you want to cancel your appointment?</h1>'+
    panel(`<p>Your appointment is on <strong>${when(a)}</strong> at ${places[a.place].name}.</p><p>Once you cancel, this appointment may become available to someone else.</p>${actions(link('appointments/'+id,'Keep my appointment','primary'),btn('cancel:'+id,'Cancel my appointment','danger'),link('appointments/'+id+'/change','Choose another date instead','inline'))}`);
  const confirmation=mode==='confirmed';
  return back('appointments','Appointments')+(confirmation?'<div class="progress">Step 6 of 6 · Confirmation<progress max="6" value="6" aria-label="Booking progress"></progress></div>':'')+`<h1>${confirmation?a.changed?'We’ve changed your appointment':'Your appointment is booked':'Appointment details'}</h1>
  <div class="notice success"><strong>${icon('check')} ${when(a)}</strong><p>${confirmation?'We’ve added your appointment to your ClearCare account.':'Your appointment is confirmed.'}</p></div>`+
  panel(summary(a)+actions(confirmation?link('appointments/'+id,'View appointment','primary'):link('support/'+id,'Request additional support','primary'),btn('ics:'+id,'Add to calendar'),btn('print','Print appointment details')))+
  actions(link('appointments/'+id+'/change','Change appointment','secondary'),link('appointments/'+id+'/cancel','Cancel appointment','inline'),link('','Return home','inline'))+glossary('Outpatient','Follow-up');
}
function calendarFile(a){
  const date='202703'+a.slot.split('-')[0].padStart(2,'0');
  const stamp=new Date().toISOString().replace(/[-:]/g,'').slice(0,15)+'Z';
  const [hour,minute]=a.slot.split('-')[1].split(':');
  // The final Sunday of March falls on 28 March in the simulated month.
  const utcHour=Number(hour)-(Number(date.slice(-2))>=28?1:0);
  const start=date+'T'+String(utcHour).padStart(2,'0')+minute+'00Z';
  const lines=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//ClearCare//Demo//EN','BEGIN:VEVENT',
    'UID:demo-'+a.id+'@clearcare.invalid','DTSTAMP:'+stamp,'DTSTART:'+start,
    'DURATION:PT30M','SUMMARY:ClearCare demo - '+types[a.type][0],'LOCATION:'+places[a.place].name,'END:VEVENT','END:VCALENDAR',''];
  download('clearcare-demo.ics',lines.join('\r\n'),'text/calendar');
}
function supportPage(id){
  const a=findBooking(id);
  if(a&&!a.cancelled)return back('support','Support')+'<h1>Request additional support</h1>'+panel(`<h2>${when(a)}</h2><p>${places[a.place].info}</p>${form('help',adjustments(a,a.place>=3),'Save support choices')}`);
  return back()+'<h1>Support</h1>'+panel(`<h2>Request additional support</h2><p>Choose an appointment. You can also ask for support when you book.</p>${upcoming().map(b=>row('support/'+b.id,'calendar',when(b))).join('')||link('book','Book an appointment','primary')}`)+
    panel(`<h2>Ask the patient support team for help</h2><p>Use this form for help with bookings, referrals or letters. This is a demonstration. No message will be sent.</p>${form('enquiry',group('topic','What do you need help with?',['Appointments','Referrals','Letters','Access to services'].map(t=>choice('topic',t,t,false)).join(''))+contactChoices(''),'Request help')}`)+glossary();
}

