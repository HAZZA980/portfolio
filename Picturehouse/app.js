'use strict';

const $ = selector => document.querySelector(selector);
const dialog = $('dialog');
const icons = {
  pin: '<path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.8"/>',
  user: '<circle cx="12" cy="7" r="4"/><path d="M4 21v-2a6 6 0 0 1 6-6h4a6 6 0 0 1 6 6v2"/>',
  down: '<path d="m6 9 6 6 6-6"/>',
  left: '<path d="m15 6-6 6 6 6"/>',
  right: '<path d="m9 6 6 6-6 6"/>',
  arrow: '<path d="M3 12h18m-7-7 7 7-7 7"/>',
  close: '<path d="m5 5 14 14M5 19 19 5"/>',
  search: '<circle cx="10.5" cy="10.5" r="7.5"/><path d="m16 16 5 5"/>',
  ticket: '<path d="M3 5h18a1 1 0 0 1 1 1v3a3 3 0 0 0 0 6v3a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1v-3a3 3 0 0 0 0-6V6a1 1 0 0 1 1-1ZM15 5v2m0 4v2m0 4v2"/>',
  info: '<circle cx="12" cy="12" r="9.5"/><path d="M12 11v5m0-9v.5"/>',
  calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4m10-4v4M3 10h18"/>',
  filter: '<path d="M3 7h4m6 0h8M3 17h9m6 0h3"/><circle cx="10" cy="7" r="3"/><circle cx="15" cy="17" r="3"/>',
  menu: '<path d="M3 6h18M3 12h18M3 18h18"/>',
  check: '<path d="m4 12 5 5 11-11"/>',
  minus: '<path d="M5 12h14"/>',
  plus: '<path d="M5 12h14M12 5v14"/>',
  access: '<circle cx="9" cy="3" r="1.5"/><path d="m9 6 1 7h6l3 6 2-1M10 9h5M6 11a6 6 0 1 0 9 6"/>',
  save: '<path d="M4 16v4h16v-4M12 3v12m-5-5 5 5 5-5"/>',
  card: '<rect x="2" y="5" width="20" height="14" rx="3"/><path d="M2 10h20M6 15h3"/>'
};
const icon = (key, size=20) => `<svg width="${size}" height="${size}" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.8" fill="none" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[key]}</svg>`;
const cinemas = ['Soho, London','Brixton, London','Brighton','Bristol','Edinburgh'];
const films = [
  {id:'summer', title:'The Last Summer', rating:'12A', genre:'Drama, Romance', length:'1h 54m', director:'Marco Bellini',
    story:'On the Italian Riviera, two old friends reunite for one last summer before their lives change forever.',
    more:'As Elena clears out her family’s seaside villa, an undeveloped roll of film brings a long-kept promise back into focus.', times:[720,910,1100,1280]},
  {id:'orbit', title:'Orbit', rating:'12A', genre:'Sci-Fi, Adventure', length:'2h 16m', director:'Sofia Ward',
    story:'Stranded on an ice moon, a lone astronaut picks up a radio signal that sounds impossibly like home.',
    more:'With one night of power left, she must cross a valley of shifting glaciers to find its source.', times:[670,860,1060,1250]},
  {id:'after', title:'After Hours', rating:'15', genre:'Thriller, Crime', length:'1h 46m', director:'Naomi Ito',
    story:'A Tokyo nightclub singer has until sunrise to clear her name after a stranger slips a key into her coat.',
    more:'The key leads to a locker in Shinjuku Station and the last person she expected to see again.', times:[810,990,1150,1320]},
  {id:'pip', title:'Pip & Moss', rating:'U', genre:'Animation, Family', length:'1h 32m', director:'Lily Green',
    story:'A curious fox and a bluebird with a terrible sense of direction set out to bring spring back to their valley.',
    more:'Their journey takes them beyond the meadow to a mountain where the snow never melts.', times:[600,740,890,1040]},
  {id:'still', title:'Stillwater', rating:'15', genre:'Mystery, Drama', length:'2h 03m', director:'Elias Croft',
    story:'A light in an abandoned lakeside cabin draws a detective back to the town he left twenty years ago.',
    more:'When the lake freezes over, the only witness to an old disappearance finally agrees to talk.', times:[780,960,1140,1310]},
  {id:'fast', title:'Fast Lane', rating:'PG', genre:'Sport, Drama', length:'2h 08m', director:'Jack Donovan',
    story:'A rookie driver takes on a racing legend in a season that will change the sport forever.',
    more:'Set in 1976, this high-speed drama follows the men behind the wheel and the team that holds them together.', times:[690,880,1070,1260]}
];
const featured = [0,1,2,4];
const fares = [['Adult',1450,'Age 18+'],['Student',1050,'With student ID'],['Senior',1000,'Age 60+'],['Child',800,'Under 16'],['Teen',950,'Age 16–17']];
const snacks = [['Salted popcorn',475,'Large'],['Sweet popcorn',475,'Large'],['Cola',350,'500 ml'],['Still water',225,'500 ml'],['Chocolate buttons',325,'Sharing bag']];
const money = pence => '£'+(pence/100).toFixed(2);
const sum = counts => counts.reduce((a,b)=>a+b,0);
const pad = n => String(n).padStart(2,'0');
const dateKey = d => [d.getFullYear(),pad(d.getMonth()+1),pad(d.getDate())].join('-');
const dateText = (day,long=false) => new Date(day+'T12:00').toLocaleDateString('en-GB',{weekday:long?'long':'short',day:'numeric',month:long?'long':'short'});
const days = Array.from({length:8},(_,i)=>{
  const d = new Date();
  d.setDate(d.getDate()+i);
  return dateKey(d);
});
const dayName = day => day === days[0]?'Today':day === days[1]?'Tomorrow':dateText(day).split(' ')[0];
const dayLabel = day => dayName(day)+', '+dateText(day).slice(4);
const future = (day,time) => new Date(day+'T'+time) > new Date();
function screenings(film,day,venue) {
  const offset = (venue*2+new Date(day+'T12:00').getDay())%6*5;
  return films[film].times.map((m,i)=>({
    time: pad(Math.floor((m+offset)/60))+':'+pad((m+offset)%60),
    captions: i===(venue+film)%4
  })).filter(s=>future(day,s.time));
}

const bookingsKey = 'picturehouse.bookings.v1';
const getBookings = () => JSON.parse(localStorage.getItem(bookingsKey)||'[]');
let signedIn = sessionStorage.getItem('picturehouse.session')==='yes';
let venue = Number(localStorage.getItem('picturehouse.cinema')||0);
// Only the two preview URLs start directly at a future screening.
const pricingPreview = new URLSearchParams(location.search).get('pricing');
const previewBooking = pricingPreview==='early'||pricingPreview==='control';
let day = !previewBooking && films.every((_,i)=>screenings(i,days[0],venue).length)?days[0]:days[1];
let slide = 0;
let filters = {genre:'',period:'',captions:false};
let draft, step, currentTicket;
const poster = film => `<img src="assets/${film.id}-poster.webp" alt="">`;
const meta = film => `<div class="meta"><span class="rating">${film.rating}</span><span>${film.length}</span><span>${film.genre}</span></div>`;
const button = (action,text,style='primary',extra='') => `<button class="${style}" data-action="${action}" ${extra}>${text}</button>`;
const round = (action,label,symbol) => button(action,icon(symbol),'round',`aria-label="${label}"`);
function renderBar(){
  $('.account').setAttribute('aria-label',signedIn?'Alex’s account':'Sign in');
  $('.location').innerHTML = icon('pin',19)+`<span>${cinemas[venue]}</span>`+icon('down',16);
  $('.account').innerHTML = icon('user',18)+`<span>${signedIn?'Alex':'Sign in'}</span>`;
  $('.menu').innerHTML = icon('menu',23);
  $('.search').innerHTML = icon('search',22);
}
function renderFeature(){
  const i=featured[slide], f=films[i];
  $('#art').innerHTML=`<img src="assets/${f.id}.webp" class="${f.id}" alt="">`;
  $('#feature').innerHTML=`<div class="eyebrow">In the spotlight</div>
    <h1>${f.title}</h1>${meta(f)}<p>${f.story}</p>
    <div class="pair">${button('show:'+i,icon('ticket',21)+'Book tickets')}${button('info:'+i,icon('info',21)+'More info','outline')}</div>`;
  $('#slides').innerHTML=round('prev','Previous featured film','left')+
    featured.map((film,j)=>button('slide:'+j,'','dot',`aria-label="Show ${films[film].title}" aria-pressed="${slide===j}"`)).join('')+
    round('next','Next featured film','right');
}
function visibleTimes(i,settings=filters){
  return screenings(i,day,venue).filter(s=>{
    if(settings.genre&&!films[i].genre.includes(settings.genre)) return false;
    if(settings.captions&&!s.captions) return false;
    if(settings.period==='Morning') return s.time<'12:00';
    if(settings.period==='Afternoon') return s.time>='12:00'&&s.time<'17:00';
    if(settings.period==='Evening') return s.time>='17:00';
    return true;
  });
}
function renderFilms(){
  const active = [filters.genre,filters.period,filters.captions&&'Subtitled'].filter(Boolean);
  $('#dates').innerHTML=icon('calendar',18)+dayLabel(day)+icon('down',16);
  $('#filters').innerHTML=icon('filter',18)+'Filters'+(active.length?' ('+active.length+')':'');
  $('#applied').innerHTML=active.length?active.join(' · ')+button('reset','Clear filters','link'):'';
  $('#films').innerHTML=films.map((f,i)=>{
    const times=visibleTimes(i);
    if(!times.length) return '';
    return `<article><button data-action="info:${i}" class="movie"><span class="poster">${poster(f)}</span>
      <span class="name">${f.title}<span class="rating">${f.rating}</span></span></button>
      <div class="muted">${f.length} · ${f.genre.split(',')[0]}</div>
      <div class="times">${times.map(s=>button('time:'+i+':'+s.time,s.time,'time',`aria-label="${f.title} at ${s.time}${s.captions?', subtitled':''}"`)).join('')}</div></article>`;
  }).join('')||`<div class="empty">No matching screenings on ${dayLabel(day)}. ${active.length?button('reset','Clear filters','link'):button('dates','Change date','link')}</div>`;
}
let timer;
function notify(text){
  clearTimeout(timer);
  const notice = dialog.open ? $('#dialogNotice') : $('#notice');
  notice.textContent=text;
  timer=setTimeout(()=>notice.textContent='',3200);
}
function closeModal(){
  dialog.close();
  document.body.classList.remove('locked');
}
function modal(title,content,variant='',back=''){
  $('#notice').textContent='';
  dialog.className=variant;
  dialog.innerHTML=`<div class="modal-head">${back?round(back,'Back','left'):''}<h2 id="heading" tabindex="-1">${title}</h2>${round('close','Close','close')}</div>${content}`;
  dialog.insertAdjacentHTML('beforeend','<div id="dialogNotice" role="status"></div>');
  document.body.classList.add('locked');
  if(!dialog.open) dialog.showModal();
  dialog.scrollTop=0;
  $('#heading').focus({preventScroll:true});
}
function listButton(action,title,detail='',active=false){
  return button(action,`<span>${title}${detail?`<small>${detail}</small>`:''}</span>`+icon(active?'check':'right'),'list'+(active?' chosen':''));
}
function chooseCinema(booking=false){
  modal('Choose a cinema',cinemas.map((name,i)=>listButton((booking?'venue:':'city:')+i,name,'',i===(booking?draft.venue:venue))).join('')+'<p class="small">'+icon('access',17)+' Step-free access at all cinemas</p>','',booking?'showtimes':'');
}
function filterDialog(){
  const select = (name,choices) => `<select name="${name}">${choices.map((v,i)=>`<option value="${i?v:''}" ${filters[name]===v?'selected':''}>${v}</option>`).join('')}</select>`;
  modal('Filter films',`<form id="filterform">
    <label>Genre${select('genre',['All genres',...new Set(films.flatMap(f=>f.genre.split(', ')).sort())])}</label>
    <label>Time of day${select('period',['Any time','Morning','Afternoon','Evening'])}</label>
    <label class="checkbox"><input type="checkbox" name="captions" ${filters.captions?'checked':''}>Subtitled screenings only</label>
    <div class="pair">${button('reset','Reset','outline','type="button"')}<button class="primary">Apply filters</button></div></form>`);
}
function search(){
  modal('Search films','<input id="query" type="search" aria-label="Film or genre" placeholder="Film or genre"><div id="results"></div>');
  const input=$('#query');
  input.oninput=()=>{
    $('#results').innerHTML=films.map((f,i)=>(f.title+' '+f.genre).toLowerCase().includes(input.value.trim().toLowerCase())?
      listButton('info:'+i,f.title,f.genre):'').join('')||'<p>No films found. Try another title or genre.</p>';
  };
  input.oninput();
  input.focus();
}
function login(after='home'){
  modal('Sign in',`<form id="login" data-after="${after}">
    <div class="tint">Demo account <strong>Alex Morgan</strong><br>Passcode <strong>1234</strong></div>
    <label>Email<input name="email" type="email" value="alex@example.com" autocomplete="username" required></label>
    <label>Passcode<input name="passcode" type="password" inputmode="numeric" placeholder="4 digits" autocomplete="current-password" required></label>
    <div class="error" role="alert"></div>
    <button class="primary wide">Sign in ${icon('arrow')}</button></form>`,'',after==='checkout'?'backReview':'');
  $('input[name=passcode]').focus();
}
function memberPage(){
  modal('Membership',`<div class="pass"><div class="brand"><img src="assets/mark.svg" alt="">Picturehouse</div><h3>Alex Morgan</h3>Member · PH 01842</div>
    <p>Save 20% on every ticket, including student and senior fares. Food and drinks are charged at full price.</p>
    ${signedIn?'<p class="small">Your member discount is applied automatically at checkout.</p>':button('login:membership','Sign in as a member','primary wide')}`);
}
document.addEventListener('submit',e=>{
  e.preventDefault();
  const form=e.target, data=new FormData(form);
  if(form.id==='filterform'){
    filters=Object.fromEntries(data);
    renderFilms();
    closeModal();
  }else if(form.id==='login'){
    if(data.get('email').toLowerCase()!=='alex@example.com'||data.get('passcode')!=='1234'){
      $('.error').textContent='Use alex@example.com and passcode 1234.';
      return;
    }
    signedIn=true;
    sessionStorage.setItem('picturehouse.session','yes');
    renderBar();
    switch(form.dataset.after){
      case 'checkout': bookingStep(4); break;
      case 'bookings': myBookings(); break;
      case 'membership': memberPage(); break;
      default: closeModal(); notify('Welcome, Alex. Your member discount is active.');
    }
  }
});

// The draft is independent of persisted bookings until payment is confirmed.
function startBooking(film,details=false,time=''){
  draft={film,venue,day,time,details,fares:fares.map(()=>0),seats:[],snacks:snacks.map(()=>0),member:true};
  draft.fares[0]=1;
  bookingStep(time?1:0);
}
const screen = b => b.film+1;
const count = () => sum(draft.fares);
const subtitled = b => screenings(b.film,b.day,b.venue).find(s=>s.time===b.time)?.captions;
const costs = b => {
  const tickets=sum(fares.map((item,i)=>item[1]*b.fares[i]));
  const discount=b.member?Math.round(tickets*.2):0;
  const extras=sum(snacks.map((item,i)=>item[1]*b.snacks[i]));
  return {tickets,discount,extras,total:tickets-discount+extras};
};
function showtimes(){
  const f=films[draft.film];
  const times=screenings(draft.film,draft.day,draft.venue);
  return `<div class="details">${poster(f)}<div>${meta(f)}<p>${f.story}</p>
    ${draft.details?`<p>${f.more}</p><small>Directed by ${f.director}</small>`:button('details','Film details','link')}</div></div>
    ${button('pickVenue',icon('pin',18)+cinemas[draft.venue]+icon('down',15),'venue')}
    <div class="daystrip">${days.map((d,i)=>button('day:'+i,`${dayName(d)}<strong>${dateText(d).slice(4)}</strong>`,'day',`aria-pressed="${draft.day===d}"`)).join('')}</div>
    <h3>Screening times</h3>
    <div class="times">${times.map(s=>button('screen:'+s.time,s.time+(s.captions?'<small>Subtitled</small>':''),'time',`aria-pressed="${draft.time===s.time}"`)).join('')||'<p>No more screenings today. Choose another date.</p>'}</div>
    <p class="small">${icon('access',17)} Wheelchair spaces available on the seat map</p>`;
}
function screeningSummary(b){
  return `<div class="summary">${poster(films[b.film])}<div><strong>${films[b.film].title}</strong>
    <small>${cinemas[b.venue]} · Screen ${screen(b)}</small>
    <small>${dateText(b.day)} · ${b.time}${subtitled(b)?' · Subtitled':''}</small></div></div>`;
}
function counters(group){
  const tickets=group==='fares';
  return (tickets?fares:snacks).map(([name,price,desc],i)=>{
    if(tickets&&name==='Child'&&films[draft.film].rating==='15') return '';
    const n=draft[group][i];
    const adjust = delta=>button('adjust:'+group+':'+i+':'+delta,icon(delta>0?'plus':'minus',16),'round',
      `aria-label="${delta>0?'Add':'Remove'} ${name}" ${(delta>0?(tickets?count()>=8:n>=10):!n)?'disabled':''}`);
    return `<div class="counter"><span>${name}<small>${desc}</small></span><span>${money(price)}</span>
      <div>${adjust(-1)}<b>${n}</b>${adjust(1)}</div></div>`;
  }).join('');
}
function priceBreakdown(){
  if(pricingPreview!=='early'||draft.id||signedIn) return '';
  const {tickets,discount,extras}=costs({...draft,member:true});
  return `<div class="price-breakdown">
    ${costLine('Standard tickets',money(tickets))}
    ${costLine('Member tickets after sign-in',money(tickets-discount))}
    <small>Seats included. Food and drink are optional${extras?' · '+money(extras)+' added':', from '+money(Math.min(...snacks.map(item=>item[1])))}. No booking fee.</small>
  </div>`;
}
function ticketsPage(){
  return `<p>Choose up to 8 tickets. ${films[draft.film].rating==='15'?'Age 15 and over only.':''}</p>
    ${priceBreakdown()}${counters('fares')}${membershipChoice()}`;
}
function membershipChoice(){
  return signedIn?`<label class="checkbox tint"><input type="checkbox" id="discount" ${draft.member?'checked':''}>Apply 20% member discount</label>`:
    '<p class="tint">Sign in at checkout to save 20% on tickets.</p>';
}
function takenSeats(b){
  const seed=Number(b.day.slice(-2))+b.venue+b.film+Number(b.time.slice(0,2));
  const reserved=['B4','B5','C7','D5','D6','F3','F4','F8','F9','G6','G7','C2'].map((s,i)=>
    s[0]+(1+(Number(s.slice(1))+seed+Math.floor(i/4))%10));
  for(const record of getBookings()){
    if(record.id!==b.id&&['day','venue','film','time'].every(k=>record[k]===b[k])) reserved.push(...record.seats);
  }
  return new Set(reserved);
}
const accessible = ['E1','E3','E8','E10'];
function seatPage(){
  const reserved=takenSeats(draft);
  const rows=[...'ABCDEFG'].map(row=>{
    const seats=Array.from({length:10},(_,j)=>{
      const code=row+(j+1), access=accessible.includes(code), selected=draft.seats.includes(code);
      const label=code+(access?', wheelchair space':'')+(reserved.has(code)?', taken':'');
      return button('seat:'+code,access?icon('access',16):j+1,'seat'+(access?' access':''),
       `aria-label="${label}" title="${label}" aria-pressed="${selected}" ${reserved.has(code)?'disabled':''}`);
    });
    return `<div class="row"><span>${row}</span>${seats.join('')}<span>${row}</span></div>`;
  }).join('');
  return `<div class="map"><div class="screen">Screen ${screen(draft)}</div>${rows}</div>
    <div class="legend"><span><i></i>Available</span><span><i></i>Selected</span><span><i></i>Taken</span><span>${icon('access',16)}Wheelchair</span></div>
    <div class="selections" aria-live="polite">Seats (${draft.seats.length}/${count()}) &nbsp; ${draft.seats.join(', ')||'None selected'}</div>
    <small>Row E has step-free access. Wheelchair symbols indicate spaces without fixed seats.</small>`;
}
function costLine(name,value,style=''){
  return `<div class="line ${style}"><span>${name}</span><span>${value}</span></div>`;
}
function items(b,group){
  return (group==='fares'?fares:snacks).map(([name,price],i)=>b[group][i]?costLine(b[group][i]+' × '+name,money(b[group][i]*price)):'').join('');
}
function review(){
  const price=costs({...draft,member:signedIn&&draft.member});
  const difference=price.total-(draft.paid||0);
  return `<div class="review">${costLine('Seats',draft.seats.join(', '))}${items(draft,'fares')}
    ${price.discount?costLine('Member saving (20%)','−'+money(price.discount),'gold'):''}${items(draft,'snacks')}
    ${membershipChoice()}${draft.id?costLine('Previously paid',money(draft.paid))+costLine(difference<0?'Refund':'Due today',money(Math.abs(difference))):''}</div>
    <div class="payment">${icon('card',24)}<span>Demo card •••• 4242<small>Simulated checkout. No money will be taken.</small></span></div>`;
}
function bookingStep(n,keepFocus=false){
  step=n;
  const oldScroll=dialog.scrollTop;
  const focus=document.activeElement?.dataset.action;
  const titles=[films[draft.film].title,'Choose tickets','Choose seats','Food & drink','Checkout'];
  const pages=[showtimes,ticketsPage,seatPage,()=>'<p>Optional extras to collect at the cinema.</p>'+counters('snacks'),review];
  const next=['','Choose seats','Food & drink',sum(draft.snacks)?'Checkout':'Skip extras',!signedIn?'Sign in to pay':draft.id?'Confirm changes':'Confirm & pay'];
  const disabled=(n===1&&!count())||(n===2&&draft.seats.length!==count());
  const bar=n?`<div class="progress" aria-label="Step ${n} of 4">${['Tickets','Seats','Extras','Checkout'].map((s,i)=>`<span class="${i<n?'done':''}">${s}</span>`).join('')}</div>
    ${screeningSummary(draft)}`:'';
  const footer=n?`<div class="checkout"><div><small>${draft.id?'New total':'Total'}</small><strong aria-live="polite">${money(costs({...draft,member:signedIn&&draft.member}).total)}</strong></div>
    ${button('continue',next[n]+icon('arrow',18),'primary',disabled?'disabled':'')}</div>`:'';
  modal((draft.id&&n===0?'Amend · ':'')+titles[n],bar+pages[n]()+footer,'booking',n?'back':draft.id?'ticket:'+draft.id:'');
  if(keepFocus){
    dialog.scrollTop=oldScroll;
    const el=focus?dialog.querySelector(`[data-action="${focus}"]`):$('#discount');
    if(el&&!el.disabled) el.focus({preventScroll:true});
  }
}
function commit(){
  if(!signedIn) return login('checkout');
  if(!future(draft.day,draft.time)){
    draft.time='';
    draft.seats=[];
    bookingStep(0);
    return notify('This screening has started. Choose a new time.');
  }
  const taken=takenSeats(draft);
  if(draft.seats.some(s=>taken.has(s))){
    draft.seats=draft.seats.filter(s=>!taken.has(s));
    bookingStep(2);
    return notify('A seat is no longer available. Please choose another.');
  }
  const records=getBookings(), edit=Boolean(draft.id);
  if(edit&&!records.some(b=>b.id===draft.id&&b.version===draft.version)){
    myBookings();
    return notify('Your booking changed. Please open it again.');
  }
  const record={...draft,id:draft.id||'PH'+crypto.getRandomValues(new Uint32Array(1))[0].toString(36).padStart(7,'0').toUpperCase(),
    paid:costs(draft).total,version:(draft.version||0)+1};
  localStorage.setItem(bookingsKey,JSON.stringify([record,...records.filter(b=>b.id!==record.id)]));
  showTicket(record.id,edit?'Booking updated':'Booking confirmed');
}
function myBookings(){
  if(!signedIn) return login('bookings');
  const bookings=getBookings();
  modal('My bookings',bookings.length?bookings.map(b=>button('ticket:'+b.id,screeningSummary(b)+icon('right'),'list')).join(''):
    '<p>Your digital tickets will appear here after checkout.</p>'+button('browse','Browse films','primary wide'));
}
function makeQR(b){
  const qr=qrcode(0,'M');
  qr.addData([b.id,b.version,b.day,b.time,b.venue,b.film,b.seats.join(',')].join('|'));
  qr.make();
  return qr;
}
function showTicket(id,title='Digital ticket'){
  const b=currentTicket=getBookings().find(r=>r.id===id);
  if(!b) return myBookings();
  const active=future(b.day,b.time);
  modal(title,`<div class="stub"><div>${screeningSummary(b)}
    <strong>Seats ${b.seats.join(', ')}</strong>
    <small>${b.seats.filter(s=>accessible.includes(s)).map(s=>s+' · Wheelchair space').join(' / ')}</small></div>
    <div class="qr">${makeQR(b).createSvgTag(4,16)}<strong>${b.id}</strong></div></div>
    ${items(b,'fares')}${b.member?costLine('Member saving','−'+money(costs(b).discount),'gold'):''}${items(b,'snacks')}
    ${costLine('Total paid',money(b.paid),'paid')}
    <div class="pair">${button('save',icon('save',18)+'Save ticket')}${active?button('amend','Amend booking','outline'):''}</div>
    ${active?button('cancel','Cancel booking','link cancel'):'<p>This screening has started.</p>'}`,'receipt','bookings');
}
function saveTicket(){
  const b=currentTicket, canvas=document.createElement('canvas');
  canvas.width=800; canvas.height=1080;
  const ctx=canvas.getContext('2d');
  ctx.fillStyle='#fff7e6';
  ctx.fillRect(0,0,800,1080);
  ctx.fillStyle='#141415';
  ctx.textAlign='center';
  function line(text,size,y){
    ctx.font='bold '+size+'px Arial';
    ctx.fillText(text,400,y,740);
  }
  line('PICTUREHOUSE',32,82);
  line(films[b.film].title,66,190);
  line(cinemas[b.venue]+'  ·  Screen '+screen(b),36,270);
  line(dateText(b.day,true)+' '+b.day.slice(0,4)+'  ·  '+b.time,32,330);
  line('Seats '+b.seats.join(', '),40,410);
  const qr=makeQR(b), count=qr.getModuleCount(), cell=Math.floor(420/count);
  for(let r=0;r<count;r++) for(let c=0;c<count;c++) if(qr.isDark(r,c)) ctx.fillRect(400+cell*(c-count/2),480+cell*r,cell,cell);
  line(b.id,36,960);
  line('DEMO TICKET   /   '+b.seats.length+' ADMISSION'+(b.seats.length>1?'S':''),22,1024);
  const a=document.createElement('a');
  a.href=canvas.toDataURL(); a.download=b.id+'.png'; a.click();
}

function handle(action){
  const [key,arg,a,b]=action.split(':'), index=Number(arg);
  switch(key){
    case 'close': return closeModal();
    case 'browse': closeModal(); return $('#showing').scrollIntoView();
    case 'menu': return modal('Menu',[['browse','What’s on'],['cinemas','Cinemas'],['membership','Membership'],['bookings','My bookings'],['search','Search films']].map(([k,title])=>listButton(k,title)).join(''));
    case 'prev': case 'next': case 'slide':
      slide=key==='slide'?index:(slide+(key==='next'?1:-1)+featured.length)%featured.length;
      renderFeature();
      return $('#slides').querySelector('[data-action="'+action+'"]').focus({preventScroll:true});
    case 'cinemas': return chooseCinema();
    case 'city':
      venue=index;
      localStorage.setItem('picturehouse.cinema',venue);
      renderBar();renderFilms();
      return closeModal();
    case 'dates': return modal('Choose a date',days.map((d,i)=>listButton('date:'+i,dayLabel(d),'',d===day)).join(''));
    case 'date': day=days[index]; renderFilms();return closeModal();
    case 'filters': return filterDialog();
    case 'reset': filters={}; renderFilms(); return closeModal();
    case 'search': return search();
    case 'membership': return memberPage();
    case 'account': return signedIn?modal('Alex Morgan','<p>alex@example.com</p>'+listButton('bookings','My bookings')+listButton('membership','Membership')+listButton('logout','Sign out')):login();
    case 'login': return login(arg);
    case 'logout':
      signedIn=false;
      sessionStorage.removeItem('picturehouse.session');
      closeModal();renderBar();return notify('Signed out');
    case 'bookings': return myBookings();
    case 'ticket': return showTicket(arg);
    case 'amend': draft=structuredClone(currentTicket);return bookingStep(0);
    case 'cancel': return modal('Cancel booking?',screeningSummary(currentTicket)+'<p>This will release your seats and simulate a refund of '+money(currentTicket.paid)+'.</p><div class="pair">'+button('ticket:'+currentTicket.id,'Keep booking','outline')+button('confirmCancel','Cancel booking')+'</div>','','ticket:'+currentTicket.id);
    case 'confirmCancel':
      localStorage.setItem(bookingsKey,JSON.stringify(getBookings().filter(r=>r.id!==currentTicket.id)));
      myBookings();return notify('Booking cancelled. Demo refund completed.');
    case 'save': return saveTicket();
    case 'show': case 'info': return startBooking(index,key==='info');
    case 'time': return startBooking(index,false,a+':'+b);
    case 'details': draft.details=true;return bookingStep(0);
    case 'showtimes':return bookingStep(0);
    case 'pickVenue':return chooseCinema(true);
    case 'venue': case 'day': case 'screen': {
      const prop={venue:'venue',day:'day',screen:'time'}[key];
      const value=key==='venue'?index:key==='day'?days[index]:arg+':'+a;
      if(draft[prop]!==value){
        draft.seats=[];
        draft.time='';
        draft[prop]=value;
      }
      return bookingStep(key==='screen'?1:0);
    }
    case 'adjust':
      draft[arg][a]+=Number(b);
      draft.seats=draft.seats.slice(0,count());
      return bookingStep(step,true);
    case 'seat':
      if(draft.seats.includes(arg)) draft.seats=draft.seats.filter(s=>s!==arg);
      else if(draft.seats.length<count()) draft.seats.push(arg);
      else return notify('Deselect a seat first to change your selection.');
      return bookingStep(step,true);
    case 'back':return bookingStep(step-1);
    case 'backReview':return bookingStep(4);
    case 'continue':return step===4?commit():bookingStep(step+1);
  }
}
document.addEventListener('click',event=>{
  const button=event.target.closest('[data-action]');
  if(button) handle(button.dataset.action);
  if(event.target===dialog){
    const box=dialog.getBoundingClientRect();
    if(event.clientX<box.left||event.clientX>box.right||event.clientY<box.top||event.clientY>box.bottom) closeModal();
  }
});
dialog.addEventListener('cancel',closeModal);
dialog.addEventListener('change',e=>{
  if(e.target.id==='discount'){
    draft.member=e.target.checked;
    bookingStep(step,true);
  }
});
renderBar();
renderFeature();
renderFilms();

// Start each comparison at the same point, with a future screening of Orbit.
if(previewBooking){
  const orbit = films.findIndex(film => film.id==='orbit');
  startBooking(orbit,false,screenings(orbit,day,venue)[1].time);
}
