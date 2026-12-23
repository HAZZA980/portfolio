'use strict'
// All money is in pence. The timetable covers June 2027 only.
const airports = {
  LGW:['London Gatwick','Gatwick',1], EDI:['Edinburgh','Edinburgh',1,59,85,100],
  AMS:['Amsterdam','Schiphol',2,65,75,200], BCN:['Barcelona','El Prat',2,89,130,300],
  BFS:['Belfast','International',1,49,80,400]
}
const city = code => airports[code][0]
const airport = code => city(code)+' ('+code+')'
const fares = {
  Light:{upgrade:0,standard:1000,extra:2400,fee:2500,refund:0,allow:0},
  Plus:{upgrade:3500,standard:0,extra:1400,fee:1000,refund:0.5,allow:1},
  Flex:{upgrade:6500,standard:0,extra:0,fee:0,refund:1,allow:1}
}
const profiles = [
  ['Alex Morgan','Sam Taylor','Charlie Patel','Jamie Kim','Jo Williams','Riley Ahmed'],
  ['Casey Lane','Elliot Reed','Avery Park','Morgan Lee','Robin Bell']
]
const assistance = ['No assistance','Step-free boarding assistance','Guidance through the airport','Help reaching the aircraft']
const legName = i => i ? 'Return' : 'Outbound'
const pad = n => String(n).padStart(2,'0')
const iso = day => '2027-06-'+pad(day)
const stamp = (day,minutes,offset=1) => iso(day)+'T'+pad(Math.floor(minutes/60))+':'+pad(minutes%60)+':00+0'+offset+':00'
const dayOf = time => Number(time.slice(8,10))
const timeOf = time => time.slice(11,16)
const dayText = (day,full=false) => new Date(iso(day)+'T12:00Z').toLocaleDateString('en-GB',{timeZone:'UTC',weekday:full?'long':'short',day:'numeric',month:full?'long':'short',year:full?'numeric':undefined})
const ukTime = ms => new Date(ms+3600000).toISOString()
const money = p => (p<0?'−':'')+'£'+(Math.abs(p)/100).toFixed(p%100?2:0)
const difference = p => (p>0?'+':'')+money(p)
const copy = v => JSON.parse(JSON.stringify(v))
const range = n => Array.from({length:n},(_,i)=>i)
const sum = a => a.reduce((x,y)=>x+y,0)
const days = range(14).map(i=>i+12)
const initialTime = stamp(12,600)
const defaultQuery = () => ({from:'LGW',to:'EDI',out:14,back:17,adults:2,children:0})
function flights(from,to,day) {
  if(day===16 || !days.includes(day)) return []
  const inbound=to==='LGW', [, , ,base,duration,series]=airports[inbound?from:to]
  const times=inbound?[[5,510,0],[11,1035,10]]:[[4,540,0],[8,750,12],[12,1080,8]]
  return times.map(([no,start,delta])=>{
    const mins=duration+(inbound?5:0)
    const rate=base+[8,3,0,-10,0,0,16,11,-5,4,15,4,9,12][day-12]+delta
    return {from,to,no:'AT'+(series+no),day,mins,base:rate*100,
      dep:stamp(day,start,airports[from][2]),
      arr:stamp(day,start+mins+60*(airports[to][2]-airports[from][2]),airports[to][2])}
  })
}
function eligible(f,now,earlier,later) {
  return Date.parse(f.dep)>Date.parse(now) && (!earlier || Date.parse(f.dep)>=Date.parse(earlier.arr))
    && (!later || Date.parse(f.arr)<=Date.parse(later.dep))
}
function checkStatus(leg,now) {
  if(leg.cancelled) return 'Cancelled'
  const until=Date.parse(leg.flight.dep)-Date.parse(now)
  if(until<=0) return 'Departed'
  if(until<=3600000) return 'Closed'
  if(until>86400000) return 'Early'
  return 'Open'
}
function newLeg(n,old,indices) {
  const values=(key,value)=>range(n).map(i=>old?.[key][indices?.[i]??i]??value)
  return {limited:old?.limited||'',lost:old?.lost||'',flight:old?.flight||null,fare:old?.fare||'',assist:values('assist',assistance[0]),
    seats:values('seats',null),bags:values('bags',0),assigned:[],cancelled:false}
}
function makeDraft(q=defaultQuery(),old=null) {
  const count=q.adults+q.children
  const indices=range(count).map(i=>i<q.adults?(i<old?.query.adults?i:-1):(old?.query.adults+i-q.adults))
  const people=indices.map((k,i)=>({child:i>=q.adults,name:old?.people[k]?.name||''}))
  const legs=range(q.back?2:1).map(i=>{
    const leg=newLeg(count,old?.legs[i],indices)
    if(leg.flight && (leg.flight.from!==(i?q.to:q.from) || leg.flight.to!==(i?q.from:q.to) || leg.flight.day!==(i?q.back:q.out))) {
      leg.flight=null
      leg.lost=leg.limited=''
      leg.seats.fill(null)
    }
    return leg
  })
  return {query:copy(q),people,legs,promo:old?.promo||false,id:old?.id||Math.random().toString(36).slice(2)}
}
const seatType = seat => [1,12,13].includes(parseInt(seat))?'extra':'standard'
const seatCost = (fare,seat) => !seat || seat==='auto'?0:fares[fare||'Light'][seatType(seat)]
const bagCount = (leg,i) => Math.max(leg.bags[i],fares[leg.fare||'Light'].allow)
function price(trip) {
  const legs=trip.legs.map(leg=>{
    const fare=fares[leg.fare||'Light']
    const lines=trip.people.map((_,i)=>{
      const base=leg.flight?.base||0
      const discount=trip.promo?Math.round(base/10):0
      const upgrade=leg.flight?fare.upgrade:0
      const seat=leg.flight?seatCost(leg.fare,leg.seats[i]):0
      const bags=leg.flight?(bagCount(leg,i)-fare.allow)*4000:0
      const ticket=base+upgrade-discount
      return {base,discount,upgrade,ticket,seat,bags,total:ticket+seat+bags}
    })
    return {...aggregate(lines),lines,refundable:sum(lines.map(line=>Math.round(line.ticket*fare.refund)))}
  })
  return {...aggregate(legs),legs}
}
function aggregate(lines) {
  return Object.fromEntries(['base','discount','upgrade','ticket','seat','bags','total'].map(key=>[key,sum(lines.map(line=>line[key]))]))
}
function impact(old,next,i,disruption) {
  const a=price(old).legs[i], b=price(next).legs[i]
  const fare=b.ticket-a.ticket,extras=b.seat+b.bags-a.seat-a.bags
  const fee=disruption?0:fares[old.legs[i].fare].fee*old.people.length
  return {fare,extras,fee,total:fare+extras+fee}
}
function refundFor(trip,indices,disruption) {
  const p=price(trip)
  return sum(indices.map(i=>disruption?p.legs[i].total:p.legs[i].refundable))
}
const letters='ABCDEF'
const allSeats=range(144).map(i=>(1+Math.floor(i/6))+letters[i%6])
const position = s => ['window','middle','aisle','aisle','middle','window'][letters.indexOf(s.slice(-1))]
const block = s => Math.floor(allSeats.indexOf(s)/3)
const adjacent = (a,b) => block(a)===block(b) && Math.abs(allSeats.indexOf(a)-allSeats.indexOf(b))===1
function occupied(leg,s) {
  if(leg.limited==='separate') return !['10A','15F','19C','20D','22A','23B'].includes(s)
  if(leg.limited==='family') return !['8A','8B','11F','13A','14C','16D','20E','21A','23D','24F'].includes(s)
  if(leg.limited==='move' && ['8A','8B'].includes(s)) return true
  if(leg.lost===s) return true
  const k=allSeats.indexOf(s)
  return k<0 || (!['8A','8B','10A','10B'].includes(s) && (k===1 || (k*7+leg.flight.day+Number(leg.flight.no.slice(2)))%13<3))
}
// Complete a partial allocation. Children can only use an immediate neighbour of an adult.
function allocate(leg,people,seats=leg.seats,together=false) {
  const fixed=seats.map(s=>s==='auto'?null:s)
  const chosen=fixed.filter(Boolean)
  if(new Set(chosen).size!==chosen.length || chosen.some(s=>occupied(leg,s))) return null
  const free=allSeats.filter(s=>!occupied(leg,s))
  if(free.length<people.length) return null
  function solve(pool) {
    const result=fixed.slice()
    const adults=people.filter(p=>!p.child).length
    // Put adults in middle seats first when two children may need the same adult.
    if(people.length-adults>adults) pool=pool.slice().sort((a,b)=>Number(position(b)==='middle')-Number(position(a)==='middle'))
    const assigned=i=> result.slice(0,adults).some(s=>s && adjacent(s,result[i]))
    function fill() {
      const isolated=result.findIndex((s,i)=>i>=adults && s && !assigned(i))
      const next=result.findIndex(s=>!s)
      if(next<0) return isolated<0?result.slice():null
      if(isolated>=0 && next>=adults) return null
      if(next<adults && people.length>adults) {
        const openAdults=result.slice(0,adults).filter(a=>!a).length
        const capacity=2*openAdults+result.slice(0,adults).reduce((n,a)=>n+(!a?0:position(a)==='middle'?2:1),0)
        if(capacity<people.length-adults) return null
      }
      for(const s of pool) {
        if(result.includes(s) || (isolated>=0 && !adjacent(s,result[isolated]))) continue
        if(next>=adults && !result.slice(0,adults).some(a=>adjacent(a,s))) continue
        result[next]=s
        const answer=fill()
        if(answer) return answer
        result[next]=null
      }
      return null
    }
    return fill()
  }
  if(together) {
    for(const s of free) {
      const start=allSeats.indexOf(s)
      if(start%6+people.length>6 || (people.length<=3 && start%3+people.length>3)) continue
      const pool=allSeats.slice(start,start+people.length)
      if(pool.some(v=>!free.includes(v)) || chosen.some(v=>!pool.includes(v))) continue
      const answer=solve(pool)
      if(answer) return answer
    }
    return null
  }
  return solve(free)
}
function firstMissing(d) {
  if(!d) return 'home'
  if(!d.legs[0].flight) return 'outbound'
  if(d.legs[1]&&!d.legs[1].flight) return 'return'
  if(d.legs.some(l=>!l.fare)) return 'fares'
  if(d.people.some(p=>!p.name)) return 'passengers'
  if(d.legs.some(l=>l.seats.includes(null)||!allocate(l,d.people))) return 'seats'
  if(!d.bagsDone) return 'bags'
  return 'review'
}
