'use strict'
function available(t,i,day,changing=false) {
  const q=t.query
  return flights(i?q.to:q.from,i?q.from:q.to,day).filter(f=>
    !(t.removedFlight && t.removedFlight===f.dep && f.no==='AT104') &&
    eligible(f,s.now,i?t.legs[0].flight:null,changing&&!i?t.legs[1]?.flight:null) &&
    (!changing||t.legs[i].flight.dep!==f.dep))
}
function results(t,i,changing=false) {
  const q=t.query,n=t.people.length,day=changing?s.edit.day:(i?q.back:q.out)
  const list=available(t,i,day,changing)
  if(s.sort==='Price') list.sort((a,b)=>a.base-b.base)
  const start=Math.max(12,Math.min(19,day-3))
  const dates=range(7).map(k=>{
    const d=start+k,opts=available(t,i,d,changing)
    const rate=opts.length?'From '+money(Math.min(...opts.map(f=>f.base))*n):d===16?'Sold out':'Unavailable'
    return btn('date '+i+' '+d,`<span>${dayText(d)}</span><b>${rate}</b>`,day===d?'picked':'',`aria-pressed="${day===d}" aria-label="${dayText(d,true)}, ${rate}"`)
  }).join('')
  const early=i&&flights(q.to,q.from,day).some(f=>Date.parse(f.dep)<Date.parse(t.legs[0].flight.arr))
  const reason=day===16?'This date is sold out.':i?'No departures after your outbound arrival on this date.':'No suitable flights on this date.'
  const alternative=days.find(d=>d>day&&available(t,i,d,changing).length)||days.slice().reverse().find(d=>available(t,i,d,changing).length)
  return `<div class="row"><h2>${dayText(day,true)}</h2>
    <label>Sort by <select data-change="sort">${options(['Departure','Price'],s.sort)}</select></label></div>
    <p>Local times · Base fares for ${party(q)}</p><div class="ribbon">${dates}</div>
    ${early&&list.length?note('Earlier departures are excluded because your outbound flight arrives at '+timeOf(t.legs[0].flight.arr)+'.'):''}
    ${list.length?'':note(reason+' '+(alternative?btn('date '+i+' '+alternative,'Try '+dayText(alternative),'text'):link(changing?'trip':'outbound','Choose another outbound flight')),'warn')}
    ${list.map(f=>panel(`<div class="row"><b>${f.no}</b>${tag('Direct')}</div>${routeLine(f)}
      <div class="row"><strong class="amount">${money(f.base*n)}</strong>
      ${btn('flight '+i+' '+f.no,(t.legs[i].flight?.dep===f.dep?'Selected':'Select flight')+icon('arrow'),'primary',`aria-label="Select ${f.no} at ${timeOf(f.dep)} for ${money(f.base*n)}"`)}</div>`)).join('')}`
}
function flightPage(i) {
  const d=s.draft,q=d.query
  const previous=i?panel(row('Outbound · '+dayText(q.out)+' · '+d.legs[0].flight.no,link('outbound','Change'))+routeLine(d.legs[0].flight)):''
  const page=i?'return':'outbound'
  return layout(page,heading('Choose your '+page+' flight',city(i?q.to:q.from)+' → '+city(i?q.from:q.to))+previous+results(d,i),'',i?'outbound':'home')
}
function continueBtn(next,label='') {
  const review=s.editReview && steps.indexOf(firstMissing(s.draft))>=steps.indexOf('review')
  return btn('next '+next,(review?'Return to review':label||'Continue')+icon('arrow'))
}
function farePage() {
  const d=s.draft
  return layout('fares',heading('Choose your fares','Select a fare for each flight. All fares include a small cabin bag.')+
    d.legs.map((l,i)=>`<h2>${legName(i)} · ${l.flight.from} → ${l.flight.to}</h2><div class="grid fares" tabindex="-1" id="fare-${i}">${Object.entries(fares).map(([key,v])=>{
      const next=copy(d)
      next.legs[i].fare=key
      const total=price(next).total
      return btn('fare '+i+' '+key,`<strong>${key}${l.fare===key?icon('check'):''}</strong><b>${v.upgrade?'+'+money(v.upgrade)+' per person':'Base fare'}</b>
        <span>${v.allow?'1 × 20kg checked bag':'Cabin bag only'}</span><span>Standard seat ${v.standard?money(v.standard):'included'}</span>
        <span>Extra legroom ${v.extra?money(v.extra):'included'}</span><span>${v.fee?money(v.fee)+' change fee':'No change fee'}</span>
        <span>${['No refund','50% fare refund','Full fare refund'][['Light','Plus','Flex'].indexOf(key)]}</span>
        <b>Trip ${money(total)} (${difference(total-price(d).total)})</b>`,'panel option',`aria-pressed="${l.fare===key}"`)
    }).join('')}</div>`).join('')+'<p>Change fees apply per person plus any fare difference. Paid extras are non-refundable on voluntary cancellation.</p><div id="errors"></div>',
    continueBtn('passengers'),d.legs[1]?'return':'outbound')
}
function passengerPage() {
  const d=s.draft
  return layout('passengers',heading('Passenger details','Choose a different fictional profile for each traveller. No personal details are needed.')+
    '<div id="errors"></div>'+d.people.map((p,k)=>panel(`<h2>${p.child?'Child':'Adult'} · Passenger ${k+1}</h2>
      <label>Passenger profile<select id="person-${k}" data-change="profile ${k}"><option value="">Choose a name</option>${options(profiles[+p.child].filter(n=>p.name===n||!d.people.some(x=>x.name===n)),p.name)}</select></label>
      ${d.legs.map((l,i)=>`<label>${legName(i)} assistance<select data-change="assist ${i} ${k}">${options(assistance,l.assist[k])}</select></label>`).join('')}`)).join(''),
    continueBtn('seats'),'fares')
}
function legTabs() {
  return `<div class="tabs">${s.draft.legs.map((l,i)=>btn('leg '+i,legName(i)+' · '+l.flight.from+' → '+l.flight.to,'secondary',`aria-pressed="${i===s.leg}"`)).join('')}</div>`
}
function seatLabel(l,seat) {
  const k=l.seats.indexOf(seat)
  return [seat,position(seat),seatType(seat)==='extra'?'extra legroom':'standard',money(seatCost(l.fare,seat)),
    k>=0?'selected by '+s.draft.people[k].name:occupied(l,seat)?'occupied':'available'].join(', ')
}
function cabin(l) {
  const v=fares[l.fare]
  const legend=`<div class="legend"><span>□ Standard ${money(v.standard)}</span><span>+ Extra legroom ${money(v.extra)}</span><span>× Occupied</span><span>✓ Selected</span></div>`
  function tile(seat) {
    const k=l.seats.indexOf(seat),taken=occupied(l,seat),title=seatLabel(l,seat)
    const focus=s.focusSeat||'1A'
    return btn('seat '+seat,k>=0?'✓ '+(k+1):taken?'×':(seatType(seat)==='extra'?'+':'')+seat.slice(-1),
      'seat '+seatType(seat),`tabindex="${seat===focus?0:-1}" title="${title}" aria-label="${title}" aria-pressed="${k>=0}" ${taken?'aria-disabled="true"':''}`)
  }
  if(s.list) {
    const filter=s.filter||'All'
    const seats=allSeats.filter(seat=>!occupied(l,seat)&&(
      filter==='All'||position(seat)===filter.toLowerCase()||filter==='Lowest price'&&seatCost(l.fare,seat)===v.standard||
      filter==='Adjacent pairs'&&allSeats.some(other=>adjacent(seat,other)&&!occupied(l,other)&&!l.seats.includes(other))))
    return legend+`<label>Filter seats <select data-change="filter">${options(['All','Window','Aisle','Lowest price','Adjacent pairs'],filter)}</select></label>
      <div class="cabin list">${seats.map(seat=>btn('seat '+seat,seatLabel(l,seat),'plain',`aria-pressed="${l.seats.includes(seat)}"`)).join('')||'No matches. Try another filter.'}</div>`
  }
  return legend+`<small class="key-hint">Use the arrow keys to move between seats.</small><div class="cabin" role="group" aria-label="Seat map"><div class="aircraft">
    <strong>Front</strong><small>ABC · Aisle · DEF</small>
    ${range(24).map(r=>`<div class="seatrow" id="row${r+1}">${[...'ABC'].map(c=>tile((r+1)+c)).join('')}<b>${r+1}</b>${[...'DEF'].map(c=>tile((r+1)+c)).join('')}</div>`).join('')}</div></div>`
}
function seatsPage() {
  const d=s.draft,l=d.legs[s.leg]
  return layout('seats',heading('Choose your seats','Select a passenger, then a seat. Automatic assignment is free.')+
    legTabs()+`<div id="errors"></div>`+(s.issue?note(s.issue,'warn'):'')+
    panel(`<div class="actions">${d.people.map((p,k)=>btn('person '+k,(k+1)+'. '+p.name+' · '+(l.seats[k]||'Choose'),'secondary',`aria-pressed="${k===s.person}"`)).join('')}</div>
    <div class="actions">${btn('auto','Automatic for everyone · £0','text')}${d.people.length>1?btn('autoOne','Automatic for '+d.people[s.person].name+' · £0','text'):''}${btn('together','Find seats together','text')}</div>
    ${d.query.children?note('Each child needs an adult beside them on the same side of the aisle.') :''}
    <div class="row">${btn('list',s.list?'Use seat map':'Use seat list','text')}${btn('centre','Centre selected row','text',!l.seats[s.person]||l.seats[s.person]==='auto'||s.list?'disabled':'')}</div>
    ${cabin(l)}<p>For assistance, make a request in Passengers.</p>`),
    continueBtn('bags',!s.leg&&d.legs[1]?'Return seats':'Continue'),'passengers')
}
function bothBags(d,p,count) {
  const proposed=copy(d)
  proposed.legs.forEach(l=>l.bags[p]=count)
  return proposed
}
function bagsPage() {
  const d=s.draft,l=d.legs[s.leg],allow=fares[l.fare].allow
  return layout('bags',heading('What can I bring?','One small cabin bag per person. Each extra 20kg checked bag costs £40 per flight.')+
    legTabs()+note(l.fare+' includes '+allow+' checked bag'+(allow?'':'s')+' per traveller. Maximum two in total per person on each flight.')+
    d.people.map((p,k)=>{
      const count=bagCount(l,k),proposed=bothBags(d,k,count)
      return panel(`<h2>${p.name}</h2>${row('20kg checked bags',money(price(d).legs[s.leg].lines[k].bags))}
        <div class="actions">${btn('bag '+k+' -1','−','secondary',`aria-label="Remove bag for ${p.name}" ${count<=allow?'disabled':''}`)}<b>${count}</b>
        ${btn('bag '+k+' 1','+','secondary',`aria-label="Add bag for ${p.name}" ${count>=2?'disabled':''}`)}</div>
        ${d.legs[1]?btn('both '+k,'Apply to both flights · '+money(sum(price(proposed).legs.map(v=>v.lines[k].bags)))+' for bags · '+money(price(proposed).total)+' trip total','text'):''}`)
    }).join(''),continueBtn('review','Review booking'),'seats')
}
function travellers(b,i) {
  const l=b.legs[i],p=price(b).legs[i]
  return b.people.map((person,k)=>{
    const v=p.lines[k]
    return `<div class="traveller">${row(person.name,money(v.total))}
      <small>${l.fare} ${money(v.ticket)} · Seat ${l.seats[k]==='auto'?'automatic':l.seats[k]||'needed'} ${money(v.seat)} · ${bagCount(l,k)} × 20kg checked ${money(v.bags)}</small>
      <small>Small cabin bag included · ${l.assist[k]}</small></div>`
  }).join('')
}
function itinerary(b,i,edit=false) {
  const l=b.legs[i],f=l.flight
  return `<div class="row"><h2>${legName(i)} · ${f.no}</h2>${tag(l.cancelled?'Cancelled':!i&&b.disrupted?'Cancelled':l.fare,l.cancelled||!i&&b.disrupted?'warning':'')}</div>
    <p>${dayText(f.day,true)}</p>${routeLine(f)}${travellers(b,i)}
    ${edit?`<div class="actions">${[i?'return':'outbound','fares','passengers','seats','bags'].map((page,j)=>btn('edit '+page+' '+i,'Change '+['flight','fare','passengers','seats','bags'][j],'text')).join('')}</div>`:''}`
}
function reviewPage() {
  const d=s.draft,p=price(d)
  return layout('review',heading('Review your booking','Check each flight before confirming your simulated payment.')+
    (s.issue?note(s.issue+' '+btn('edit seats 0','Choose another seat','text'),'warn'):'')+
    d.legs.map((l,i)=>panel(itinerary(d,i,true))).join('')+
    panel(`<h2>Price breakdown</h2>${breakdown(p)}
      ${d.promo?btn('removeCode','Remove SKY10','text'):`<form id="promo"><label>Promo code<input id="code" placeholder="Enter code" autocomplete="off"></label>${btn('promo','Apply','secondary')}</form><div id="errors"></div>`}`)+
    panel(`<h2>Demo payment</h2>${row('Demo token','ALT •••• 4242')}<p>This simulation takes no money. No card details are required.</p>
      ${s.failed?note('Your payment didn’t go through. No money was taken. Your flight choices are saved.','error'):''}`),
    s.issue?btn('edit seats 0','Choose another seat'):btn('pay','Confirm demo booking · '+money(p.total)),'bags')
}
function needsUpdate(d) {
  return d.legs.some((l,i)=>l.flight && !available(d,i,l.flight.day).some(f=>f.no===l.flight.no && f.base===l.flight.base))
}
function resumePage() {
  const d=s.draft,updated=copy(d)
  let unavailable=false
  updated.legs.forEach((l,i)=>{
    if(!l.flight) return
    const actual=available(d,i,l.flight.day).find(f=>f.no===l.flight.no)
    if(!actual) {unavailable=true;l.flight=null;l.seats.fill(null)}
    else l.flight=actual
  })
  const diff=price(d).total!==price(updated).total
  return heading('Resume your trip','This is a saved draft. No payment has been made.')+panel(`<h2>${airport(d.query.from)} → ${airport(d.query.to)}</h2>
    <p>${party(d.query)} · ${dayText(d.query.out,true)}</p>
    ${diff?note(unavailable?'A flight is unavailable. Select a replacement to continue.':'The fare has changed. Review the updated price before continuing.','warn'):''}
    ${d.legs.map((l,i)=>row(legName(i),money(price(d).legs[i].ticket)+(diff?' → '+(updated.legs[i].flight?money(price(updated).legs[i].ticket):'Choose flight'):''))).join('')}
    ${row('Saved total',money(price(d).total))}${diff?row('Current selections',money(price(updated).total)):''}
    <div class="actions">${btn('resume',diff?(unavailable?'Choose again':'Accept new price'):'Continue booking')}${btn('start','Start again','text')}</div>`)
}
function updateDraft(change) {
  const old=price(s.draft).total
  change()
  redraw()
  const total=price(s.draft).total
  if(old!==total) announce('Trip total '+money(total)+', change '+difference(total-old))
}
function setSeats(seats) {
  const d=s.draft,l=d.legs[s.leg]
  if(!allocate(l,d.people,seats)) return popup('Choose different seats','<p>Each child must sit next to an adult in your party on the same side of the aisle. Try Find seats together or choose another flight.</p>'+btn('close','Back to seats'))
  updateDraft(()=>{
    l.seats=seats
    if(!d.legs[0].seats.includes(null)) s.issue=''
  })
}
function chooseFlight(i,f) {
  const d=s.draft,l=d.legs[i]
  if(f.dep!==l.flight?.dep) {
    if(l.flight) l.seats.fill(null)
    l.flight=f
    l.lost=db.key==='seat-lost'&&f.day===14&&f.no==='AT104'?'8A':''
    l.limited=db.key==='family'&&f.no==='AT104'&&d.people.length===2?'family':''
    if(!i && d.legs[1]?.flight && !eligible(d.legs[1].flight,s.now,f)) {
      d.legs[1].flight=null;d.legs[1].seats.fill(null)
    }
  }
  d.query[i?'back':'out']=f.day
  s.query=copy(d.query)
  if(s.editReview) return go(firstMissing(d))
  go(!i&&d.legs[1]?'return':'fares')
}
Object.assign(changes,{
  sort(el) {s.sort=el.value;redraw()},
  filter(el) {s.filter=el.value;redraw()},
  profile(el,k) {s.draft.people[k].name=el.value;redraw()},
  assist(el,i,k) {s.draft.legs[i].assist[k]=el.value;save()}
})
Object.assign(actions,{
  date(i,day) {
    if(s.page==='change') s.edit.day=+day
    else {
      const d=s.draft,l=d.legs[i]
      if(l.flight&&l.flight.day!==+day) {
        if(!confirm('Change '+legName(+i).toLowerCase()+' to '+dayText(+day)+'? Choose a new flight and seats at current prices. Your passengers and bag requests stay saved.')) return
        l.flight=null;l.seats.fill(null)
      }
      d.query[+i?'back':'out']=+day
      s.query=copy(d.query)
    }
    redraw()
  },
  flight(i,no) {
    i=+i
    const changing=s.page==='change'
    const t=changing?booking():s.draft,day=changing?s.edit.day:(i?t.query.back:t.query.out)
    const f=available(t,i,day,changing).find(f=>f.no===no)
    if(!f) return
    if(changing) return replacement(i,f)
    if(t.legs[i].flight && t.legs[i].flight.dep!==f.dep && !confirm('Switch to '+no+' at '+timeOf(f.dep)+'? Choose new seats. Passengers, baggage and assistance stay saved.')) return
    chooseFlight(i,f)
  },
  fare(i,key) {s.leg=+i;updateDraft(()=>s.draft.legs[i].fare=key)},
  next(page) {
    const d=s.draft
    if(s.page==='fares' && d.legs.some(l=>!l.fare)) {
      const idx=d.legs.findIndex(l=>!l.fare)
      return errors([['fare-'+idx,'Choose a fare for the '+legName(idx).toLowerCase()+' flight.']])
    }
    if(s.page==='passengers'&&d.people.some(p=>!p.name)) return errors(d.people.flatMap((p,i)=>p.name?[]:[['person-'+i,'Choose a profile for passenger '+(i+1)+'.']]))
    if(s.page==='seats') {
      if(d.legs[s.leg].seats.includes(null)) return popup('Choose seats','<p>Select a seat for each passenger or request automatic assignment.</p>'+btn('close','Back to seats'))
      if(!allocate(d.legs[s.leg],d.people)) return popup('Seats need attention','<p>Choose different seats to keep children beside an adult.</p>'+btn('close','Back to seats'))
      const missing=d.legs.findIndex(l=>l.seats.includes(null)||!allocate(l,d.people))
      if(missing>=0 || (!s.editReview && s.leg===0 && d.legs[1])) return actions.leg(missing>=0?missing:1)
    }
    if(s.page==='bags') {
      if(!s.leg&&d.legs[1]&&!s.editReview) return actions.leg(1)
      d.bagsDone=true
    }
    s.leg=0;s.person=0
    go(s.editReview?firstMissing(d):page)
  },
  edit(page,i) {s.leg=+i;s.person=0;s.editReview=true;go(page)},
  step(page) {s.editReview=s.page==='review';s.leg=0;s.person=0;go(page)},
  leg(i) {s.leg=+i;s.person=0;s.focusSeat='1A';redraw();announce(legName(+i)+' flight')},
  person(k) {s.person=+k;redraw()},
  list() {s.list=!s.list;redraw()},
  centre() {$('#row'+parseInt(s.draft.legs[s.leg].seats[s.person])).scrollIntoView({block:'center'})},
  seat(seat) {
    s.focusSeat=seat
    const d=s.draft,l=d.legs[s.leg],k=l.seats.indexOf(seat)
    if(occupied(l,seat)) return popup('Seat occupied','<p>Choose an available seat or request automatic assignment.</p>'+btn('close','Back to seats'))
    if(k>=0 && k!==s.person) return popup('Already selected','<p>Change '+d.people[k].name+'’s seat to release it first.</p>'+btn('close','Back to seats'))
    const seats=l.seats.slice()
    seats[s.person]=k>=0?null:seat
    setSeats(seats)
  },
  autoOne() {
    const d=s.draft,l=d.legs[s.leg],seats=l.seats.slice()
    seats[s.person]='auto'
    if(!allocate(l,d.people,seats,true) && !confirm('Your party may sit separately. Accept separate seats? Children will stay beside an adult.')) return
    setSeats(seats)
  },
  auto() {
    const d=s.draft,l=d.legs[s.leg],auto=d.people.map(()=>'auto')
    if(!allocate(l,d.people,auto)) return popup('No suitable seats','<p>Choose a different flight to keep every child beside an adult.</p>'+link(s.leg?'return':'outbound','Choose a flight'))
    if(!allocate(l,d.people,auto,true) && !confirm('Your party will sit separately. Each child will still sit beside an adult in your party. Accept separated seats?')) return
    setSeats(auto)
  },
  together() {
    const d=s.draft,l=d.legs[s.leg],seats=allocate(l,d.people,d.people.map(()=>null),true)
    if(!seats) return popup('No adjacent group','<p>Try separate automatic seats, or choose another flight. Children must stay beside an adult.</p>'+btn('close','Back to seats'))
    popup('Seats together','<p>'+seats.join(', ')+' · '+money(sum(seats.map(v=>seatCost(l.fare,v))))+' for this flight</p>'+btn('useGroup '+seats.join(' '),'Select these seats'))
  },
  useGroup(...seats) {modal.close();setSeats(seats)},
  bag(k,n) {updateDraft(()=>{const l=s.draft.legs[s.leg];l.bags[k]=bagCount(l,k)+Number(n)})},
  both(k) {updateDraft(()=>s.draft=bothBags(s.draft,k,bagCount(s.draft.legs[s.leg],k)))},
  promo() {
    if($('#code').value.trim().toUpperCase()!=='SKY10') return errors([['code','That code isn’t valid. Try SKY10.']])
    updateDraft(()=>s.draft.promo=true)
  },
  removeCode() {updateDraft(()=>s.draft.promo=false)},
  pay() {
    const d=s.draft
    if(!d||s.page!=='review'||s.payments[d.id]||firstMissing(d)!=='review') return
    if(s.decline) {
      s.decline=false;s.failed=true;redraw();announce('Payment failed. No money was taken. Try again.');return
    }
    if(needsUpdate(d)) return go('resume')
    let ref
    do {ref='ALT'+Math.random().toString(36).slice(2,7).toUpperCase()} while(s.bookings[ref])
    confirmTrip(d,ref)
    s.failed=false;s.editReview=false;s.query=defaultQuery()
    save()
    go('confirmation',true)
  },
  resume() {
    const d=s.draft
    d.legs.forEach((l,i)=>{
      if(!l.flight) return
      l.flight=available(d,i,l.flight.day).find(f=>f.no===l.flight.no)||null
      if(!l.flight) l.seats.fill(null)
    })
    s.query=copy(d.query)
    const first=firstMissing(d)
    go(steps.indexOf(s.step)>=0&&steps.indexOf(s.step)<steps.indexOf(first)?s.step:first)
  }
})
