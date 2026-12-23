'use strict'
const journeys={
  book:['Search','Book a return trip','Compare flights for two adults and see the full price before paying.'],
  family:['Search','Travel with a child','Few seats are together. Find a pair that keeps an adult next to the child.'],
  assistance:['Search','Arrange assistance','Choose help for each flight independently of seat selection.'],
  'sold-out':['Search','Find another date','The selected day is sold out. Compare nearby dates without rebuilding the trip.'],
  'seat-lost':['Checkout','Replace a seat','One seat has gone. Replace it while keeping the other traveller’s choices.'],
  declined:['Checkout','Retry a payment','The first attempt will fail. Check the outcome before trying again.'],
  resume:['Checkout','Resume a draft','A fare has risen. Compare both prices before accepting it.'],
  change:['Manage','Change a flight','Move to another date. Review fees and credits before committing.'],
  disruption:['Manage','Respond to a cancellation','Reach Edinburgh before 16:00. Compare flights and protect the return.'],
  refund:['Manage','Review a refund','Choose how much of the trip to keep and see what comes back.'],
  'check-in':['Travel','Check in online','Only one person is ready. Leave the other traveller eligible.'],
  pass:['Travel','Retrieve a pass','Reopen a checked-in passenger’s pass and print a copy.']
}
const storageKey='altitude.v1'
const testMode=new URLSearchParams(location.search).get('mode')==='test'
const clean=()=>({now:initialTime,draft:null,bookings:{},payments:{},refunds:{},passes:{},events:{},ref:'',query:defaultQuery(),step:'outbound'})
let memoryOnly=false
let db={version:1,personal:clean(),demo:null,key:''}
try {
  const saved=JSON.parse(localStorage.getItem(storageKey))
  if(saved?.version===1) db=saved
} catch { memoryOnly=true }
let s=db.demo||db.personal
function save() {
  try { localStorage.setItem(storageKey,JSON.stringify(db)) }
  catch { memoryOnly=true }
  document.querySelector('#storage').hidden=!memoryOnly
}
const booking=()=>s.bookings[s.ref]
function reference() {
  const t=makeDraft()
  t.people.forEach((p,i)=>p.name=profiles[0][i])
  t.legs.forEach((l,i)=>{
    l.flight=i?flights('EDI','LGW',17)[1]:flights('LGW','EDI',14)[0]
    l.fare='Light'
    l.seats=i?['auto','auto']:['8A','8B']
    if(!i) l.bags[0]=1
  })
  t.bagsDone=true
  return t
}
function confirmTrip(d,ref) {
  if(s.payments[d.id]) return
  const b=copy(d)
  b.ref=ref
  b.legs.forEach(l=>l.assigned=allocate(l,b.people,l.seats,true)||allocate(l,b.people))
  const total=price(b).total
  s.ref=ref
  s.bookings[ref]=b
  s.payments[b.id]={ref,total,paid:s.now}
  s.events[ref]=[]
  s.passes[ref]=b.legs.map(()=>({}))
  s.draft=null
}
function issuePass(b,i,p) {
  const f=b.legs[i].flight
  s.passes[b.ref][i][p]??={id:[b.ref,f.dep,f.no,p].join('-'),seat:b.legs[i].assigned[p],time:s.now,gate:14+i*5}
}
function seed(key) {
  db.key=key
  s=db.demo=clean()
  s.page='home'
  if(key==='book') return
  if(key==='family') {
    s.query.adults=1
    s.query.children=1
    s.draft=makeDraft(s.query)
    s.page='outbound'
    return
  }
  if(key==='sold-out') {
    s.query.out=16
    s.draft=makeDraft(s.query)
    s.page='outbound'
    return
  }
  if(['declined','resume','assistance','seat-lost'].includes(key)) {
    s.draft=reference()
    s.page='review'
    if(key==='declined') s.decline=true
    if(key==='seat-lost') {
      s.draft.legs[0].lost='8A'
      s.draft.legs[0].seats[0]=null
      s.issue='Seat 8A is no longer available. Sam’s seat and your bags are still saved. Choose another seat for Alex.'
    }
    if(key==='resume') {
      s.draft.legs[0].flight.base=4900
      s.page='resume'
    }
    if(key==='assistance') {
      s.draft.legs.forEach(l=>l.seats.fill(null))
      s.page='passengers'
    }
    s.step=s.page
    return
  }
  confirmTrip(reference(),'ALT7Q2')
  s.page='trip'
  if(['disruption','refund'].includes(key)) {
    booking().disrupted=true
    s.page=key==='refund'?'refund':'disruption'
  }
  if(key==='change') {
    s.edit={ref:s.ref,i:0,day:15}
    s.page='change'
  }
  if(['check-in','pass'].includes(key)) {
    s.now=stamp(13,900)
    s.page='check-in'
    if(key==='pass') {
      issuePass(booking(),0,0)
      s.page='pass/0/0'
    }
  }
}
function attemptPreset(key,force=false) {
  if(!Object.hasOwn(journeys,key)) return go('journeys',true)
  if(db.demo && !force && !confirm('Replace your current demo journey? Your personal bookings and draft stay saved.')) return go(s.page||'journeys',true)
  seed(key)
  go(s.page,true)
}
function dropDemo() {
  if(!confirm('Leave this demo and discard its progress? Your personal trips will be restored.')) return
  db.demo=null
  db.key=''
  s=db.personal
  go('home',true)
}
