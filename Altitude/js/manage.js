'use strict'
function lookup(check=false) {
  const list=Object.values(s.bookings)
  return heading(check?'Check in online':'Manage booking','Choose a saved trip on this device or try the sample booking.')+
    panel(`<form id="lookup"><label>Booking reference<input id="ref" maxlength="12" placeholder="ALT7Q2" autocomplete="off"></label><button class="primary">Find booking</button></form><div id="errors"></div>`)+
    list.map(b=>panel(row(b.ref,airport(b.query.from)+' → '+airport(b.query.to))+row(dayText(b.query.out,true),btn('open '+b.ref,check?'Check in':'View trip')))).join('')+
    (!s.bookings.ALT7Q2?panel(`<h2>Sample booking</h2><p>ALT7Q2 · London Gatwick to Edinburgh · Alex and Sam</p>${btn('open ALT7Q2','Use sample booking','secondary')}`):'')
}
function receipt(b) {
  const paid=s.payments[b.id].total,events=s.events[b.ref]
  return panel(`<h2>Simulated receipt</h2><p>${b.ref} · Demo token 4242</p>
    ${events.length?row('Original payment',money(paid))+events.map(e=>row(e.label,money(e.amount))).join('')+row('Net paid',money(paid+sum(events.map(e=>e.amount))),'total'):breakdown(price(b),'Amount paid')}
    <small>No real payments or refunds.</small>`)
}
function statusText(b,i) {
  const l=b.legs[i],status=checkStatus(l,s.now)
  if(!i&&b.disrupted) return 'Cancelled by Altitude'
  if(status==='Cancelled') return 'Cancelled · See receipt'
  const n=Object.keys(s.passes[b.ref][i]).length
  if(n===b.people.length) return 'Checked in'
  if(status==='Early') {
    const date=ukTime(Date.parse(l.flight.dep)-86400000)
    return 'Check-in opens '+dayText(dayOf(date))+' at '+timeOf(date)+' UK time'
  }
  if(status==='Open') return 'Check-in open · '+n+' of '+b.people.length+' checked in'
  return status==='Closed'?'Online check-in closed · Visit the airport desk':'Flight departed'
}
const unused=(b,i)=>!b.legs[i].cancelled && Date.parse(b.legs[i].flight.dep)>Date.parse(s.now)
const remaining=b=>b.legs.map((_,i)=>i).filter(i=>unused(b,i))
const passLinks=(b,i)=>Object.keys(s.passes[b.ref][i]).map(k=>link('pass/'+i+'/'+k,'Boarding pass · '+b.people[k].name,'secondary')).join('')
function tripPage(confirmed=false) {
  const b=booking()
  return heading(confirmed?'Booking confirmed':'Your itinerary',`Booking reference <strong>${b.ref}</strong>`)+
    (b.disrupted?note('Your flight to Edinburgh has been cancelled. '+link('disruption','Review your options'),'warn'):'')+
    (s.outcome?.ref===b.ref?note(s.outcome.message,'success'):'')+
    `<div class="columns"><div class="${confirmed?'confirmed':''}">${b.legs.map((l,i)=>panel(itinerary(b,i)+
      `<p><b>${statusText(b,i)}</b></p><div class="actions">${passLinks(b,i)}
      ${unused(b,i)&&!b.disrupted?btn('change '+i,'Change flight','secondary')+btn('cancel '+i,'Cancel flight','text'):''}</div>`)).join('')}
      ${!b.disrupted&&remaining(b).length===2?btn('cancel all','Cancel both flights','text'):''}</div>
    <div>${receipt(b)}<div class="stack">${confirmed?link('trip','Manage booking','primary'):''}
      ${link('check-in','Check-in status','secondary')}${btn('print','Print itinerary','secondary')}${link('manage','Find another booking')}</div></div></div>`
}
function disruption() {
  const b=booking()
  return `<div class="alert-title">${tag('Flight update · '+b.ref,'warning')}
    ${heading('Your flight to Edinburgh has been cancelled','AT104 on 14 June will no longer fly. Your return flight on 17 June is still booked. You can move both passengers to another flight at no extra cost or review your refund options.')}
    <div class="actions">${link('replace','Find another flight '+icon('arrow'),'primary')}${link('refund','Review refund options '+icon('arrow'),'primary')}</div></div>
    <div class="columns"><div>${b.legs.map((l,i)=>panel(itinerary(b,i))).join('')}</div><div>${receipt(b)}${link('manage','Manage booking')}</div></div>`
}
function replacements() {
  const b=booking()
  return heading('Find another flight','Monday 14 June 2027 · London Gatwick to Edinburgh · 2 adults')+
    note('Seats 8A and 8B are unavailable. Choose equivalent seats free of charge or get £20 back with automatic seating. Your return flight is unchanged.')+
    `<div class="columns"><div>${flights('LGW','EDI',14).slice(1).map((f,i)=>panel(
      row(f.no,tag('£0 extra','success'))+routeLine(f)+`<p><b>${i?'Separated seats only · 10A and 15F':'Adjacent seats · 10A and 10B'}</b></p>
      ${btn('replace '+f.no,'Choose '+f.no+' '+icon('arrow'))}`)).join('')}${link('disruption','Back to options')}</div>
      <div>${panel('<h2>Original flight</h2><p>AT104 · Cancelled</p>'+routeLine(b.legs[0].flight)+'<p>Alex Morgan and Sam Taylor · One 20kg checked bag</p>')}${receipt(b)}</div></div>`
}
function replacement(i,flight,free=false) {
  const b=booking(),next=copy(b),l=next.legs[i]
  l.flight=flight
  next.query[i?'back':'out']=flight.day
  l.assigned=[]
  if(free) {
    l.limited=flight.no==='AT108'?'move':'separate'
    l.flight.base=b.legs[i].flight.base
    next.disrupted=false
    next.removedFlight=b.legs[i].flight.dep
    l.seats=['10A',flight.no==='AT108'?'10B':'15F']
  } else {
    l.limited=''
    l.seats=l.seats.map(seat=>seat==='auto'||occupied(l,seat)?'auto':seat)
    if(!allocate(l,b.people)) l.seats.fill('auto')
  }
  l.assigned=allocate(l,b.people,l.seats,true)||allocate(l,b.people)
  if(!free && l.seats.includes('auto') && !allocate(l,b.people,l.seats,true) && !confirm('No adjacent group is available. Accept separate seats? Each child will still be next to an adult.')) return
  if(!l.assigned) return popup('No suitable seats','<p>Try a different flight to keep children next to an adult.</p>'+btn('close','Back to flights'))
  s.edit={ref:b.ref,i,day:flight.day,free,next}
  go(free?'replacement-seats':'compare')
}
function replacementSeats() {
  const l=s.edit.next.legs[0],together=l.limited==='move'
  return heading('Choose replacement seats',l.flight.no+' · '+dayText(14,true))+
    note('Your original seats 8A and 8B are unavailable. Alex’s checked bag and any assistance requests will transfer. Your return flight is unchanged.')+
    `<div class="two">${panel(`<h2>${together?'Sit together':'Sit separately'}</h2><p>Alex · 10A<br>Sam · ${together?'10B':'15F'}</p>${btn('resolve keep','Keep equivalent seats · £0 extra')}`)}
    ${panel(`<h2>Automatic seating</h2><p>Get both £10 seat fees back. ${together?'Seats may be separate.':'Only separated seats are available.'}</p>${btn('resolve auto','Automatic seats · £20 credit','secondary')}`)}</div>
    ${link('replace','Back to flights')}`
}
function compare() {
  const b=booking(),{next,i,free}=s.edit,v=impact(b,next,i,free)
  const seatChange=next.legs[i].seats.some((seat,k)=>seat==='auto'&&b.legs[i].seats[k]!=='auto')
  return heading('Review your change',b.ref+' · '+legName(i)+' flight')+
    (b.legs.length===2?note('Your '+legName(1-i).toLowerCase()+' flight is unchanged.'):'')+
    (seatChange?note('Original seats unavailable. Automatic seating will credit the affected seat fees.','warn'):'')+
    `<div class="two">${panel('<h3>Original flight</h3>'+itinerary(b,i))}${panel('<h3>New flight</h3>'+itinerary(next,i),'highlight')}</div>
    ${panel(`<h2>Cost of change</h2>${row('Original fare',money(price(b).legs[i].ticket))}${row('New fare',money(price(next).legs[i].ticket))}
      ${row('Fare difference',difference(v.fare))}${row('Change fees',money(v.fee))}${row('Seats and bags difference',difference(v.extras))}
      ${v.total<0?row('Simulated credit',money(-v.total)):''}${row('Total due',money(Math.max(0,v.total)),'total')}
      <p>Any passes for the changed flight will be withdrawn. Check in again when eligible.</p>
      <div class="actions">${btn('commitChange','Confirm change to '+next.legs[i].flight.no)}${link(free?'replacement-seats':'change','Back','secondary')}${btn('keep','Cancel change','text')}</div>`)}`
}
function refunds() {
  const b=booking()
  return heading('Review refund options','ALT7Q2 · Includes all paid extras. No refund has been issued.')+
    `<div class="two">${panel(`<h2>Outbound only · £178</h2><p>Refund AT104 including £118 in fares, £20 in seats and £40 in bags. AT111 on 17 June stays booked.</p>${btn('cancel 0','Review £178 refund')}`)}
    ${panel(`<h2>Whole trip · £316</h2><p>Refund both flights including all extras. Your return will also be cancelled.</p>${btn('cancel all','Review £316 refund')}`)}</div>
    ${link('disruption','Back to options','secondary')}${receipt(b)}`
}
function cancelPage() {
  const b=booking(),indices=s.cancel.indices,p=price(b),total=refundFor(b,indices,b.disrupted),both=indices.length>1
  const keep=b.legs.findIndex((l,i)=>unused(b,i)&&!indices.includes(i))
  return heading('Review cancellation',b.ref+' · All passengers on the selected flights')+
    (keep>=0?note(legName(keep)+' flight '+b.legs[keep].flight.no+' stays booked.') :note('No unused flights will remain booked.','warn'))+
    indices.map(i=>{
      const v=p.legs[i],amount=refundFor(b,[i],b.disrupted)
      return panel(`<h2>${legName(i)} · ${b.legs[i].flight.no} · ${dayText(b.legs[i].flight.day)}</h2>
        ${row('Discounted fare including upgrades',money(v.ticket))}${row('Seats',money(v.seat))}${row('Checked bags',money(v.bags))}
        ${row('Non-refundable fare',money(b.disrupted?0:v.ticket-amount))}${row('Non-refundable extras',money(b.disrupted?0:v.seat+v.bags))}
        ${row('Refundable',money(amount),'total')}`)
    }).join('')+panel(row('Simulated refund',money(total),'total')+
      `<div class="actions">${btn('keep','Keep my booking','secondary')}${b.disrupted?link('refund','Back to refund options'):''}
      ${btn('commitCancel',(both?'Cancel both flights':'Cancel '+legName(indices[0]).toLowerCase()+' flight')+' · '+money(total)+' refund','danger')}</div>`)
}
function checkin() {
  const b=booking()
  if(!b||s.lookup) return lookup(true)
  return heading('Check in online',b.ref+' · '+dayText(dayOf(s.now))+' · '+timeOf(s.now)+' UK time')+
    b.legs.map((l,i)=>{
      const status=checkStatus(l,s.now),cancelled=b.disrupted&&!i
      const eligible=b.people.map((p,k)=>s.passes[b.ref][i][k]?'':`<label class="checkbox"><input type="checkbox" name="traveller-${i}" value="${k}">${p.name}</label>`).join('')
      return panel(`<h2>${legName(i)} · ${l.flight.no} · ${dayText(l.flight.day)}</h2>${routeLine(l.flight)}
        <p><b>${statusText(b,i)}</b></p>${passLinks(b,i)}
        ${cancelled?link('disruption','Review options','primary'):status==='Open'&&eligible?`<fieldset><legend>Choose passengers to check in</legend>${eligible}</fieldset><div id="err${i}" role="alert"></div>${btn('verify '+i,'Review check-in')}`:
        status==='Early'&&!testMode?btn('clock '+i,'Set demo clock to check-in window','secondary'):status==='Closed'?link('help','Check-in help'):['Cancelled','Departed'].includes(status)?link('trip','View itinerary'):''}`)
    }).join('')+`<div class="actions">${link('trip','Manage booking')}${btn('lookup','Find another trip','text')}</div>`
}
function verify() {
  const {i,people}=s.check,b=booking(),l=b.legs[i]
  return heading('Review check-in',l.flight.no+' · '+dayText(l.flight.day,true))+
    panel(routeLine(l.flight)+people.map(k=>row(b.people[k].name,'Seat '+l.assigned[k]+' · '+bagCount(l,k)+' checked bags')+'<small>'+l.assist[k]+'</small>').join('')+
    `<label class="checkbox"><input id="accurate" type="checkbox">I confirm these fictional passenger details.</label>
    <div id="errors"></div><div class="actions">${btn('issue','Complete check-in')}${link('check-in','Back')}</div>`)
}
function passPage(i,k) {
  const b=booking(),l=b.legs[i],f=l.flight,pass=s.passes[b.ref][i][k]
  const boarding=new Date(Date.parse(f.dep)+(airports[f.from][2]*60-30)*60000).toISOString()
  return heading('Boarding pass')+panel(`<div class="watermark">DEMO · NOT VALID FOR TRAVEL</div>
    <div class="row"><h2>${b.people[k].name}</h2><b>${b.ref}</b></div><p>${dayText(f.day,true)}</p>
    ${routeLine(f)}${row('Flight',f.no)}${row('Boarding · local time',timeOf(boarding))}${row('Gate',pass.gate)}${row('Seat',pass.seat,'total')}
    <div class="actions">${btn('print','Print / Save as PDF')}${link('check-in','All passengers')}</div>`,'pass')
}
Object.assign(actions,{
  open(ref) {
    if(!s.bookings[ref] && ref==='ALT7Q2') {
      const draft=s.draft
      confirmTrip(reference(),ref)
      s.draft=draft
    }
    if(!s.bookings[ref]) return errors([['ref','No booking found. Check the reference or try ALT7Q2.']])
    s.ref=ref;s.lookup=false;s.edit=null;s.cancel=null;s.check=null
    go(s.page==='check-in'?'check-in':booking().disrupted?'disruption':'trip')
  },
  lookup() {s.lookup=true;redraw()},
  change(i) {s.edit={ref:s.ref,i:+i,day:booking().legs[i].flight.day};go('change')},
  keep() {s.edit=null;s.cancel=null;go(booking().disrupted?'disruption':'trip',true)},
  replace(no) {replacement(0,flights('LGW','EDI',14).find(f=>f.no===no),true)},
  resolve(kind) {
    const next=s.edit.next,l=next.legs[0]
    l.seats=kind==='auto'?['auto','auto']:['10A',l.limited==='move'?'10B':'15F']
    l.assigned=allocate(l,next.people,l.seats,true)||allocate(l,next.people)
    go('compare')
  },
  commitChange() {
    if(!s.edit?.next||s.page!=='compare') return
    const {next,i,free}=s.edit,v=impact(booking(),next,i,free),no=next.legs[i].flight.no
    if(!unused(booking(),i) || Date.parse(next.legs[i].flight.dep)<=Date.parse(s.now)) return actions.keep()
    const id=s.ref+'-change-'+s.events[s.ref].length
    s.events[s.ref].push({id,label:'Change to '+no,amount:v.total})
    s.bookings[s.ref]=next
    s.passes[s.ref][i]={}
    s.outcome={ref:s.ref,message:'Flight changed to '+no+'. '+(v.total<0?money(-v.total)+' simulated credit issued.':money(v.total)+' paid.')+(next.legs[1]?' Your '+legName(1-i).toLowerCase()+' flight is unchanged.':'')}
    s.edit=null;s.cancel=null;s.check=null
    go('trip',true)
  },
  cancel(which) {
    s.cancel={ref:s.ref,indices:which==='all'?remaining(booking()):[+which]}
    go('cancel')
  },
  commitCancel() {
    const b=booking()
    if(s.page!=='cancel'||!s.cancel?.indices.every(i=>unused(b,i))) return
    const {indices}=s.cancel,amount=refundFor(b,indices,b.disrupted)
    const id=s.ref+'-refund-'+indices.join('-')
    if(s.refunds[id]) return
    s.refunds[id]={amount,indices,status:'Simulated · complete'}
    s.events[s.ref].push({id,label:'Simulated refund · '+indices.map(i=>b.legs[i].flight.no).join(', '),amount:-amount})
    indices.forEach(i=>{b.legs[i].cancelled=true;s.passes[s.ref][i]={}})
    b.disrupted=false
    s.outcome={ref:s.ref,message:'Cancellation confirmed. Simulated refund of '+money(amount)+' complete.'+(remaining(b).length?' '+legName(remaining(b)[0])+' flight still booked.':'')}
    s.cancel=null;s.edit=null;s.check=null
    go('trip',true)
  },
  clock(i) {
    modal.close()
    s.now=ukTime(Date.parse(booking().legs[i].flight.dep)-18*3600000).slice(0,19)+'+01:00'
    s.lookup=false;s.check=null;s.edit=null;s.cancel=null
    go('check-in')
  },
  verify(i) {
    const people=[...document.querySelectorAll('input[name=traveller-'+i+']:checked')].map(el=>+el.value)
    if(!people.length) {$('#err'+i).textContent='Select at least one passenger.';return}
    s.check={ref:s.ref,i:+i,people}
    go('verify')
  },
  issue() {
    if(!s.check) return
    if(!$('#accurate').checked) return errors([['accurate','Confirm the fictional details to check in.']])
    const {i,people}=s.check,b=booking()
    if(checkStatus(b.legs[i],s.now)!=='Open') return go('check-in')
    people.forEach(k=>issuePass(b,i,k))
    s.check=null
    go('pass/'+i+'/'+people[0],true)
  }
})
