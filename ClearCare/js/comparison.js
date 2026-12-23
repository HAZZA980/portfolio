'use strict';
// Each row contains a semantic role and its visible text. Notes refer to row indices.
const comparisons=[
 {name:'Appointment letter',route:'letters/0',
  before:[['p',letters[0][3]],['a','Manage booking']],
  after:[['h','Your appointment has been booked'],['li',letters[0][4][1]],['li',letters[0][4][2]],['h','Can’t attend?'],['p',letters[0][4][4]],['a','Choose another date'],['a','Cancel appointment']],
  notes:[
   [1,'Put the date and time first','A reader checking their diary can scan the first line of detail. The floor and department sit together on a separate line for someone planning the journey.'],
   [0,'Remove administrative jargon','“Outpatient consultation has been arranged” makes readers translate two unfamiliar ideas. “Your appointment has been booked” gives them a familiar noun and a clear outcome.'],
   [3,'Make the exception easy to find','“Can’t attend?” uses the question someone might ask. People who can attend can stop reading here.'],
   [5,'Separate changing from cancelling','“Manage booking” hides the choices. Separate labels let readers choose another date without wondering whether this will cancel the visit.']
  ]},
 {name:'Changing an appointment',route:'demo/change',
  before:[['h','Amendment procedure'],['p','Your extant reservation will remain in place pending confirmation of an alternative appointment date and time.'],['a','Submit']],
  after:[['h','Your current appointment is still booked'],['p','We’ll keep your existing appointment until you confirm a new date and time.'],['a','Confirm replacement appointment']],
  notes:[[0,'Answer the worry first','Someone comparing times may worry about losing their appointment. The heading confirms what is safe before asking them to choose.'],[1,'Name the point of change','“Until you confirm” tells readers exactly when the old booking will be replaced. It also puts the decision in their hands.'],[2,'Use an action-specific label','“Submit” could mean a request or a final change. “Confirm replacement appointment” names the commitment at the review step.']]},
 {name:'Referral tracking',route:'referrals/0',
  before:[['h','Acknowledgement of receipt'],['p','Your referral has been received. No further action on your part is required at present. Correspondence will be issued following assessment.'],['a','Enquiries']],
  after:[['h','Referral received'],['p','We’ve received your referral.'],['h','What you need to do'],['p','You don’t need to do anything yet.'],['h','What happens next'],['p','The team will review your referral and write to you.'],['a','Contact the patient support team']],
  notes:[[2,'Separate the two responsibilities','A reader can check their own task before reading about the team’s next step. This is useful even when the answer is “nothing”.'],[5,'Make the sender explicit','“The team will … write to you” identifies who will act and how, without promising a date the service does not know.'],[6,'Reveal detail when needed','The contact link names the people who can help. The full enquiry form is one step away, keeping the status easy to scan.']]},
 {name:'Cancelling an appointment',route:'demo/cancel',
  before:[['h','Cancellation'],['p','Please confirm cancellation of your appointment at Riverside Community Hospital on Tuesday 16 March 2027 at 10:30am. Subsequent reinstatement of this booking may not be possible.'],['a','Yes'],['a','No'],['a','Reschedule']],
  after:[['h','Are you sure you want to cancel your appointment?'],['p','Your appointment is on Tuesday 16 March 2027 at 10:30am at Riverside Community Hospital.'],['p','Once you cancel, this appointment may become available to someone else.'],['a','Keep my appointment'],['a','Cancel my appointment'],['a','Choose another date instead']],
  notes:[[1,'Identify the booking','Repeating the time and place lets people check they have the right visit before an irreversible decision.'],[2,'Explain consequences without blame','“May become available” describes what could happen without implying that someone is taking time away from other patients.'],[3,'Avoid yes and no','“Keep my appointment” makes sense even if a screen reader user jumps straight to the controls.'],[5,'Offer a way to change plans','Someone who cannot make this time may still need the appointment. A third option avoids a cancel-and-rebook journey.']]},
 {name:'Booking error',route:'demo/unavailable',
  before:[['h','Booking unsuccessful'],['p','The requested appointment slot is no longer available. Previously entered information has been retained. Please reselect an alternative slot.'],['a','Retry']],
  after:[['h','We couldn’t book this time'],['p','Someone has just booked this appointment. Your other answers are safe. Choose another available time.'],['a','Choose another time']],
  notes:[[0,'Limit the scope of the error','“This time” indicates that one choice failed. It leaves the rest of the booking intact.'],[1,'Explain recovery in order','First explain what happened, then what is safe, then the next action. None of these sentences suggests the person made a mistake.'],[2,'Point to a viable action','Retrying an unavailable time cannot work. This label takes the reader back to the remaining choices.']]}
];
function syllables(word){
  const cleaned=word.toLowerCase().replace(/[^a-z]/g,'').replace(/(?:[^laeiouy]es|ed|[^laeiouy]e)$/,'');
  return Math.max(1,(cleaned.match(/[aeiouy]+/g)||[]).length);
}
function metrics(rows){
  const text=rows.map(r=>r[1]).join(' ');
  const words=text.match(/[a-z0-9]+(?:[’':-][a-z0-9]+)*/gi)||[];
  const sentences=rows.reduce((n,[role,line])=>n+(role==='a'?0:line.split(/[.!?]+/).filter(x=>x.trim()).length),0);
  const jargon=text.match(/\b(?:aforementioned|facilitate|consultation|correspondence|outpatient|extant|pending|reinstatement|subsequent|retained|reselect|slot|amendment|assessment|receipt|acknowledgement)\b/gi)||[];
  const average=words.length/Math.max(1,sentences);
  return {'Words':words.length,'Sentences':sentences,'Words per sentence':average.toFixed(1),'Reading time':Math.ceil(words.length*.3)+' sec','Jargon terms':jargon.length,'Paragraphs':rows.filter(r=>r[0]==='p').length,'Actionable headings':rows.filter(([r,t])=>r==='h'&&/attend|cancel|choose|need to do|confirm|book an/i.test(t)).length,'Flesch reading ease':(206.835-1.015*average-84.6*words.reduce((sum,w)=>sum+syllables(w),0)/words.length).toFixed(1)};
}
let example=0,view='both',note=0;
function specimen(c,side){
  const redesigned=side==='after';
  return `<section class="sample ${side}"><h2>${redesigned?'Redesigned content':'Original content'}</h2><div class="copy">
  ${c[side].map(([role,line],i)=>{
    const ix=redesigned?c.notes.findIndex(n=>n[0]===i):-1;
    const tag={h:'h3',p:'p',li:'p',a:'span'}[role];
    return `<${tag} class="role-${role} ${ix>=0&&ix===note?'highlight':''}">${line}${ix<0?'':` <button class="number" data-do="note:${ix}" aria-label="Decision ${ix+1}, ${c.notes[ix][1]}" aria-pressed="${note===ix}">0${ix+1}</button>`}</${tag}>`;
  }).join('')}</div></section>`;
}
function comparison(){
  const c=comparisons[example],original=metrics(c.before),after=metrics(c.after);
  const delta=Math.round((after.Words/original.Words-1)*100);
  return back()+'<h1>Content design decisions</h1><p>Explore how the wording changes at key moments in Alex’s care. Choose an example, then select a number to see the thinking behind a change.</p>'+
  `<div class="between">${select('example','Compare a screen',comparisons.map(c=>c.name),example)}${link(c.route,'Try this journey '+icon('arrow'),'inline')}</div>
  <div class="seg">${Object.entries({before:'Original content',after:'Redesigned content',both:'Side-by-side comparison'}).map(([key,label])=>`<button data-do="compare:${key}" aria-pressed="${key===view}">${label}</button>`).join('')}</div>
  <div class="samples ${view}">${view!=='after'?specimen(c,'before'):''}${view!=='before'?specimen(c,'after'):''}</div>
  ${view==='before'?'<p>Choose Redesigned content to explore the editorial decisions.</p>':`<section class="annotation">
    <div class="actions">${c.notes.map((n,i)=>`<button class="number" data-do="note:${i}" aria-label="Decision ${i+1}, ${n[1]}" aria-pressed="${note===i}">0${i+1}</button>`).join('')}</div>
    <div aria-live="polite" id="reason" tabindex="-1"><h2>0${note+1} — ${c.notes[note][1]}</h2><p>${c.notes[note][2]}</p></div></section>`}
  ${panel(`<div class="between"><h2>Content metrics</h2><strong>${Math.abs(delta)}% ${delta>0?'more':delta<0?'fewer':'change in'} words</strong></div>
  <table><caption>Comparison of the two extracts</caption><thead><tr><th>Measure</th><th>Original</th><th>Redesign</th></tr></thead><tbody>
  ${Object.keys(original).map(k=>`<tr><th scope="row">${k}</th><td>${original[k]}</td><td>${after[k]}</td></tr>`).join('')}</tbody></table>
  <p>These measures are editorial indicators. They cannot establish accessibility or comprehension. A longer version may give people more useful choices.</p>
  <details><summary>How we calculate the figures</summary>
  <p>We count words in the extracts including button labels, treating joined times and contractions as single words. Each heading, bullet or sentence ending in a full stop, question mark or exclamation mark counts as a sentence. Labels are excluded from sentence counts. Only prose blocks count as paragraphs.</p>
  <p>Reading time assumes 200 words per minute, rounded up. Word change is the difference divided by the original count, as a percentage. Jargon counts matches from a short administrative word list. Actionable headings use cues such as “attend”, “cancel” and “need to do”.</p>
  <p>Flesch reading ease = 206.835 − 1.015 × words per sentence − 84.6 × syllables per word. Higher scores suggest easier reading. We estimate syllables from vowel groups with common silent endings removed. Names, numbers and short samples can distort scores.</p></details>`)}
  ${actions(link('style-guide','Explore the style guide','secondary'),btn('demo','Try a scenario'),link('research','Usability research','inline'))}`;
}
const guideSections=[
 ['Brand voice','We’ve received your referral.','Use “we” to identify the service and “your” to speak directly to the reader. Keep the voice calm, empathetic and respectful.'],
 ['Tone of voice','Your current appointment is still booked.','When someone is uncertain, answer the worry first. Save celebratory language for other contexts.'],
 ['Writing principles','Tuesday 16 March 2027 at 10:30am.','Put the information needed for a decision ahead of administrative detail.'],
 ['Button labels','Confirm replacement appointment','Name the consequence. “Submit” leaves the reader to guess whether they can still review.'],
 ['Form instructions','Choose all that apply.','Place the instruction before the choices. Say when more than one answer is allowed.'],
 ['Error messages','We couldn’t save your changes. We’ve kept your answers. Try confirming again.','Describe the problem, explain what is safe and give a recovery action without blame.'],
 ['Confirmation messages','Your appointment is booked.','State what changed. Follow with a date, a place and a way to make changes.'],
 ['Notifications','You have a new letter.','Name what is new and link to it. Avoid unexplained red counters and artificial urgency.'],
 ['Inclusive language','I would like to bring a support person.','Let people describe the support they need without assuming family relationships.'],
 ['Dates and times','Tuesday 16 March 2027 at 10:30am','Write out the month and include the weekday. Use the 12-hour clock with am or pm.'],
 ['Terminology','A referral is a request for another healthcare team to see you.','Keep the term readers will see elsewhere and explain it in familiar language.'],
 ['Accessibility principles','Choose another date','Use a label that works out of context. Pair visual signals with text and offer a chronological alternative to calendars.'],
 ['Sensitive circumstances','Once you cancel, this appointment may become available to someone else.','Describe what may happen. Avoid implying that the person is wasting an appointment or promising that it can be restored.']
];
function styleGuide(){
  return back('comparison','Design decisions')+'<h1>Content style guide</h1><p>Write for someone who may be short of time, worried or reading in a second language. Be direct, reassuring, inclusive and non-judgemental.</p>'+
  panel(guideSections.map(([title,sample,why])=>`<details><summary>${title}</summary><p><strong>“${sample}”</strong></p><p>${why}</p></details>`).join(''))+glossary();
}
const tasks=['Find the date and location of your next appointment.','Change your appointment without accidentally cancelling it.','Find out whether you need to do anything about your Willow Park referral.','Request an interpreter for an appointment.','Read the appointment confirmation letter and explain what you need to do.'];
const researchFields=['Anonymous participant identifier','Task and completion','Completion time','Errors encountered','Assistance required','Comprehension','Confidence rating (1 to 5)','Participant feedback','Recommended improvements','Case study – context and method','Case study – findings and evidence','Case study – changes and next steps'];
function research(){
  const data=store('research',undefined,true)||[];
  return back('comparison','Design decisions')+'<h1>Usability research</h1>'+panel('<h2>Proposed tasks</h2><ol>'+tasks.map(t=>'<li>'+t+'</li>').join('')+'</ol>'+btn('testing','Start testing mode'))+
  panel(`<h2>Research record</h2><p>Use one record per task. Keep notes anonymous. Leave out personal and medical information. Saving replaces the draft on this device. Download a copy before starting another record.</p>
  ${btn('template','Download blank template')}
  ${form('research',researchFields.map((label,i)=>(i===9?'<h2>Case study</h2>':'')+`<label class="select">${label}<textarea name="field${i}" rows="${i>6?4:2}">${esc(data[i]||'')}</textarea></label>`).join(''),'Save draft',btn('export','Download record')+btn('clearResearch','Clear draft','plain'))}<p role="status" id="saved"></p>`);
}
function exportNotes(blank){
  const data=new FormData($('#research'));
  download(blank?'research-template.txt':'research-record.txt',researchFields.map((label,i)=>label+'\n'+(blank?'':data.get('field'+i))).join('\n\n'));
}
