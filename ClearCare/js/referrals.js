'use strict';
const statuses=[
 ['Referral received','We’ve received your referral.','You don’t need to do anything yet.','The team will review your referral and write to you.'],
 ['Under review','The team is looking at your referral.','You don’t need to do anything now.','The team will write to you if they need more information or when you can book.'],
 ['More information needed','We need to know how to contact you before we can continue.','Choose how you want us to contact you.','Once you reply, the team can continue its review.'],
 ['Ready to book','You can now choose an appointment.','Book a time that works for you.','Your booking will appear in Appointments.'],
 ['Appointment booked','Your appointment has been confirmed.','Check the date and location. You can request support before your visit.','The team will see you at your appointment.'],
 ['Completed','This referral has been completed.','You don’t need to do anything.','There are no more appointments planned for this referral.']
];
function referrals(id){
  const active=linked();
  const original=findBooking('1');
  const refs=[['Willow Park team',0],['Meadow Centre',active?4:3,active],['Brookmere team',state.replied?1:2],['Riverside team',original.cancelled?5:4,original],['Hazel Lane team',1],['Orchard House',5]];
  if(!refs[id])return back()+'<h1>Referrals</h1><p>A referral is a request for another healthcare team to see you. Select a team to see what happens next.</p>'+
    panel(refs.map(([team,s],i)=>row('referrals/'+i,'track',team+'<small>'+statuses[s][0]+'</small>')).join(''));
  const [team,s,a]=refs[id], [title,meaning,task,next]=statuses[s];
  const path=[0,1,...(s===2?[2]:[]),3,4,5];
  return back('referrals','Referrals')+`<h1>${team} referral</h1>`+
  panel(`<h2>${title}</h2><p>${meaning}</p>
  <ol class="timeline">${path.map((n,i)=>`<li ${n===s?'aria-current="step"':''}>${n<s?icon('check')+'<span class="sr">Done </span>':i+1+'. '}${statuses[n][0]}${n===s?' (current)':''}</li>`).join('')}</ol>
  <h3>What you need to do</h3><p>${task}</p>
  ${s===2?link('letters/3','Reply to the letter','primary'):s===3?link('book/referral','Book an appointment','primary'):s===4?link('appointments/'+a.id,'View appointment','primary'):''}
  <h3>What happens next</h3><p>${next}</p><h3>Who can help</h3><p>${link('support','Contact the patient support team')} about your referral.</p>`)+glossary('Referral','Consultant');
}
// The same date, sender and actions surround each version of a letter.
const letters=[
 ['Appointment confirmation','2 March 2027','Riverside Community Hospital',
 'We are writing to inform you that an outpatient consultation has been arranged on your behalf for Tuesday 16 March 2027 at 10:30am in the Outpatients Department, Ground Floor, Riverside Community Hospital. Should you be unable to attend the aforementioned appointment, please use ClearCare to select an alternative date or cancel your appointment.',
 ['Your appointment has been booked','Tuesday 16 March 2027 at 10:30am.','Riverside Community Hospital, Outpatients Department, Ground Floor.','Can’t attend?','You can choose another date or cancel your appointment in ClearCare.'],
 [['check','Your appointment is booked.'],['calendar','It is on Tuesday 16 March 2027.'],['clock','It starts at 10:30am.'],['pin','Go to Riverside Community Hospital.'],['pin','Go to the Outpatients Department on the ground floor.'],['change','You can choose another date in ClearCare.'],['calendar','You can also cancel in ClearCare.']]],
 ['Referral acknowledgement','26 February 2027','Willow Park team',
 'We acknowledge receipt of your referral to the Willow Park team. No action is required on your part at this stage. We will issue further correspondence following our review.',
 ['We’ve received your referral','The Willow Park team has your referral.','You don’t need to do anything yet.','What happens next','We’ll write to you after we’ve looked at it.'],
 [['doc','The Willow Park team has your referral.'],['check','You do not need to do anything now.'],['track','We will look at your referral.'],['mail','We will then write to you.']]],
 ['Appointment rescheduling','24 February 2027','Riverside Community Hospital',
 'Please be advised that your outpatient appointment at Riverside Community Hospital on Monday 15 March 2027 at 2pm has been rearranged for Tuesday 16 March 2027 at 10:30am. Should the revised arrangements be unsuitable, you may use ClearCare to select an alternative date.',
 ['Your appointment has changed','Your new time is Tuesday 16 March 2027 at 10:30am at Riverside Community Hospital.','This replaces Monday 15 March 2027 at 2pm.','Can’t make the new time?','Choose another date in ClearCare.'],
 [['change','Your visit to Riverside Community Hospital has changed.'],['calendar','It is no longer on Monday 15 March 2027 at 2pm.'],['calendar','It is on Tuesday 16 March 2027.'],['clock','It starts at 10:30am.'],['change','You can choose another date in ClearCare.']]],
 ['Request for additional information','22 February 2027','Brookmere team',
 'In order to facilitate further consideration of your referral by the Brookmere team, please indicate your preferred method of correspondence by selecting ClearCare letters, text message or email below. Your referral will remain on hold pending receipt of your response.',
 ['Choose how we contact you','The Brookmere team needs your reply to continue looking at your referral.','Your referral is on hold until you reply.','What you need to do','Choose ClearCare letters, text message or email below.'],
 [['doc','The Brookmere team has paused your referral.'],['mail','Tell us how to contact you.'],['mail','Choose ClearCare letters, text message or email below.'],['track','We can continue when you reply.']]],
 ['Appointment cancellation','18 February 2027','Orchard House',
 'We confirm that your appointment at Orchard House on Friday 19 February 2027 at 9am has been cancelled. You are no longer required to attend. Should you require a further appointment, you can make a new booking via ClearCare.',
 ['Your appointment was cancelled','Friday 19 February 2027 at 9am at Orchard House.','You don’t need to attend.','Need another appointment?','Book a new appointment in ClearCare.'],
 [['calendar','Your visit to Orchard House was cancelled.'],['clock','It was on Friday 19 February 2027 at 9am.'],['check','You do not need to go.'],['book','You can book a new appointment in ClearCare.']]],
 ['Accessibility support confirmation','10 February 2027','Orchard House',
 'Further to your request for reasonable adjustments, we confirm that a British Sign Language interpreter has been arranged for your appointment at Orchard House on Friday 19 February 2027 at 9am. No further action is required.',
 ['Your interpreter is booked','A British Sign Language interpreter will be at Orchard House.','This is for Friday 19 February 2027 at 9am.','What you need to do','You don’t need to do anything else.'],
 [['support','We have booked a British Sign Language interpreter.'],['pin','This is for your visit to Orchard House.'],['calendar','It is on Friday 19 February 2027 at 9am.'],['check','You do not need to do anything else.']]],
 ['Waiting list update','4 February 2027','Hazel Lane team',
 'Please be advised that you remain on the waiting list for an appointment with the Hazel Lane team. We are unable to provide a date at present. We will issue correspondence as soon as an appointment becomes available. There is no requirement for you to contact us.',
 ['You’re still on the waiting list','This is for the Hazel Lane team.','We don’t have a date yet.','What happens next','We’ll write when a time is available. You don’t need to contact us.'],
 [['doc','You are on the waiting list for the Hazel Lane team.'],['calendar','We do not have a date yet.'],['mail','We will write when a time is available.'],['check','You do not need to contact us.']]]
];
const formats={standard:'Standard letter',plain:'Plain English',easy:'Easy Read'};
let letterFormat,highlight=false;
function letterBody(i,format){
  const [,,,formal,[heading,first,second,sub,last],easy]=letters[i];
  if(format==='standard')return `<p>Dear Alex Morgan,</p><p>${formal}</p><p>Yours sincerely,<br>${letters[i][2]}</p>`;
  if(format==='easy')return easy.map(([symbol,line])=>`<div class="easy">${icon(symbol)}<p>${line}</p></div>`).join('');
  return `<h2>${heading}</h2><ul><li>${first}</li><li>${second}</li></ul><h3>${sub}</h3><p>${last}</p>`;
}
function inbox(id){
  if(!letters[id])return back()+'<h1>Letters</h1><p>Choose a letter to read, listen to or print.</p>'+panel(letters.map(([title,date,from],i)=>row('letters/'+i,'mail',title+(state.read.includes(i)?'':' · Unread')+`<small>${from} · ${date}</small>`)).join(''));
  const i=Number(id),[title,date,from]=letters[i];
  if(!state.read.includes(i)){state.read.push(i);save()}
  const current=findBooking('1');
  const past=i===0||i===2;
  const format=letterFormat||prefs.format;
  const body=letterBody(i,format);
  const present=Object.keys(terms).filter(t=>body.toLowerCase().includes(t.toLowerCase()));
  const marked=highlight&&present.length?body.replace(new RegExp(present.join('|'),'gi'),match=>'<mark>'+match+'</mark>'):body;
  return back('letters','Letters')+`<h1>${title}</h1>
  <p>${from} · ${date}</p>
  ${past&&(current.changed||current.cancelled)?'<p class="notice">This letter is an earlier record. Your appointment has since been '+(current.cancelled?'cancelled.':'changed.')+' '+link('appointments/1','Check appointment details')+'</p>':''}
  ${i===5?'<p class="notice">This visit was later cancelled. '+link('letters/4','Read the cancellation letter')+'</p>':''}
  <div class="seg">${Object.entries(formats).map(([key,label])=>`<button data-do="format:${key}" aria-pressed="${format===key}">${label}</button>`).join('')}</div>
  ${actions(btn('larger',prefs.size===200?'Reset text to 100%':'Increase text size','plain'),btn('print','Print letter','plain'),btn('highlight',highlight?'Remove highlights':'Highlight unfamiliar words','plain'))}
  ${speechControls()}
  ${format==='easy'?'<p class="small">Easy Read prototype. We still need to test it with people who use Easy Read.</p>':''}
  ${panel(`<div class="copy" id="letter">${marked}</div>`)}
  ${highlight?present.length?panel('<h2>Highlighted words</h2>'+present.map(t=>`<p><strong>${t}</strong> — ${terms[t]}</p>`).join('')):'<p role="status">There are no glossary terms in this version.</p>':''}
  ${past?actions(link('appointments/1','View appointment','primary'),current.cancelled?'':link('appointments/1/change','Choose another date','inline'),current.cancelled||i===2?'':link('appointments/1/cancel','Cancel appointment','inline')):
  i===3?reply():i===4?link('book','Book an appointment','primary'):i===5?link('letters/4','Read cancellation letter','primary'):link('referrals/'+(i===1?0:4),'Track referral','primary')}
  ${glossary(...present)}`;
}
function reply(){
  return state.replied?'<p class="notice success">You replied. The Brookmere team can now contact you by '+esc(state.replied)+'.</p>'+link('referrals/2','Track referral','inline'):panel(form('reply',contactChoices(''),'Send reply'));
}
