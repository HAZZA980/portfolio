'use strict'
const $=sel=>document.querySelector(sel)
const icons={
 arrow:'M4 12h16m-7-7 7 7-7 7',back:'M20 12H4m7-7-7 7 7 7', down:'m6 9 6 6 6-6',
 swap:'M3 7h17l-4-4M21 17H4l4 4',check:'m4 12 5 5L20 6',close:'M6 6l12 12M6 18 18 6',
 info:'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0M12 11v5m0-9v.4',
 users:'M14 20v-2c0-5-12-5-12 0v2M11.5 7.5a3.5 3.5 0 1 1-7 0 3.5 3.5 0 0 1 7 0ZM16 4.3a3.5 3.5 0 0 1 0 6.4M17 14.2q5 .6 5 4V20',
 calendar:'M5 5h14q2 0 2 2v12q0 2-2 2H5q-2 0-2-2V7q0-2 2-2ZM3 10h18M8 3v4m8-4v4',
 takeoff:'M2 21h20M2 11l3 5 15-4q3-1 2-3t-4-1l-4 1-6-5-2 .6 3.5 6-5 1.5-1-1.5Z',
 land:'M2 21h20M3 5l-1 6 17 5q3 1 3-1.5 0-1.5-3-2.5l-4-1-3-8-2-.5V10L5 8 4.5 5Z',
 grid:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
 clock:'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0M12 6v6l4 2',
 plane:'M2 10l2 2-2 2h3l2-1h3l-2 8h2l5-8h5q4-1 0-2h-5l-5-8H8l2 8H7l-2-1Z',
 bag:'M5 7h14v13H5zM9 7V3h6v4M8 20v2m8-2v2M9 11v5m6-5v5',
 pin:'M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 0 1 16 0ZM15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0Z'
}
const icon=(name,n=20)=>`<svg aria-hidden="true" width="${n}" height="${n}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${icons[name]}"/></svg>`
const actions={},changes={}
function btn(action,label,style='primary',attrs='') {
  return `<button type="button" class="${style}" data-action="${action}" ${attrs}>${label}</button>`
}
const link=(route,label,style='text')=>`<a href="#/${route}" class="${style}">${label}</a>`
const row=(a,b,c='')=>`<div class="row ${c}"><span>${a}</span><strong>${b}</strong></div>`
const note=(msg,c='')=>`<div class="notice ${c}">${icon('info')}<div>${msg}</div></div>`
const tag=(txt,style='')=>`<span class="tag ${style}">${txt}</span>`
const heading=(title,sub='')=>`<h1 tabindex="-1">${title}</h1>${sub?`<p class="intro">${sub}</p>`:''}`
const panel=(content,c='')=>`<section class="panel ${c}">${content}</section>`
const options=(values,v)=>values.map(t=>`<option ${v===t?'selected':''}>${t}</option>`).join('')
const demoLabel=`<span class="demo-label">${icon('info',16)}Demo airline · No real bookings</span>`
const modal=$('dialog')
function popup(title,html) {
  modal.innerHTML=`<div class="row"><h2 id="dialog-title">${title}</h2>${btn('close',icon('close'),'plain','aria-label="Close"')}</div>${html}`
  modal.showModal()
}
function announce(msg) {
  $('#live').textContent=''
  requestAnimationFrame(()=>$('#live').textContent=msg)
}
function errors(list,container='#errors') {
  const box=$(container)
  box.innerHTML=note(list.map(([id,msg])=>btn('focus '+id,msg,'text')).join('<br>'),'error')
  box.tabIndex=-1
  box.focus()
}
function header(page) {
  const section=['home',...steps].includes(page)?'home':['check-in','verify','pass'].includes(page)?'check-in':['help','journeys'].includes(page)?page:'manage'
  const navigation=[['home','Book'],['manage','Manage booking'],['check-in','Check in'],['help','Help']]
  $('header').innerHTML=`<div class="wrap nav">
    ${link('home','<img src="./assets/mark.svg" width="47" height="40" alt="">Altitude','brand')}
    <nav aria-label="Airline">${navigation.map(([key,title])=>`<a href="#/${key}" ${section===key?'aria-current="page"':''}>${title}</a>`).join('')}</nav>
    ${!testMode?btn('scenarios',icon('grid',17)+'Demo scenarios','scenario'):'<span></span>'}
  </div>${page!=='home'||db.demo?`<div class="strip"><div class="wrap row">${demoLabel}${db.demo&&!testMode?`<div class="actions">${link('journeys','Journey map')}${btn('reset', 'Reset scenario','text')}${btn('exit','Exit demo','text')}</div>`:''}</div></div>`:''}`
  $('footer').innerHTML=`<div class="wrap row"><strong>Altitude</strong>${demoLabel}${link('help','Help & fare rules')}${testMode?'':link('journeys','Journey map')}</div>`
}
function showScenarios() {
  popup('Demo scenarios',`<p>Demo date · ${dayText(dayOf(s.now),true)} · ${timeOf(s.now)} UK</p>
    ${link('journeys','Explore the journey map '+icon('arrow'),'secondary wide')}
    <div class="scenarios">${Object.entries(journeys).map(([key,[,title]])=>link('demo/'+key,title)).join('')}</div>
    ${booking()?`<h3>Demo clock</h3>${booking().legs.map((l,i)=>btn('clock '+i,'Open '+legName(i).toLowerCase()+' check-in','text')).join('')}`:''}
    <hr><div class="actions">${db.demo?btn('reset','Reset scenario','secondary')+btn('exit','Exit demo','text'):''}${btn('erase','Reset all Altitude data','text')}</div>`)
}
function mapPage() {
  return heading('Explore the journeys','Each scenario uses a separate demo booking. Your own trips stay saved.')+
    `<div class="branches">${['Search','Checkout','Manage','Travel'].map((group,i)=>`<section><h2>${i+1}. ${group}</h2><div class="grid">${Object.entries(journeys).filter(([,v])=>v[0]===group).map(([key,[,title,desc]])=>panel(`<h3>${title}</h3><p>${desc}</p>${link('demo/'+key,'Try this journey '+icon('arrow'),'secondary')}`)).join('')}</div></section>`).join('')}</div>`
}
function help() {
  return heading('How can we help?')+panel([
    ['Where can I fly?', 'Fly between London Gatwick and Edinburgh, Belfast, Amsterdam or Barcelona from 12 to 25 June 2027. Times are local. The demo clock starts on 12 June at 10:00 UK time.'],
    ['What can I bring?', 'Each fare includes a small cabin bag. Plus and Flex also include a 20kg checked bag. Extra checked bags cost £40 each per flight, up to two checked bags per passenger.'],
    ['How do fare changes and cancellations work?', 'Pay the fare and extras difference plus £25 on Light, £10 on Plus or £0 on Flex per passenger per changed flight. Cancel before departure for 0%, 50% or 100% of the discounted fare respectively. Paid extras are non-refundable. If we cancel, you can move for free or receive a full refund including extras.'],
    ['Can I request assistance?', 'Choose assistance for each flight in Passengers. A seat choice alone does not arrange assistance.'],
    ['When can I check in?', 'Online check-in opens 24 hours before departure and closes 60 minutes before. Open a trip and use Demo scenarios to move the clock.'],
    ['Where is my booking?', 'Use Manage booking on the same browser and device. Everything is simulated and stored locally. Use fictional profiles only. No email or payment will be sent.']
  ].map(([q,a])=>`<details><summary>${q}</summary><p>${a}</p></details>`).join(''))+link('home','Book a flight','primary')
}
function routeLine(f) {
  return `<div class="times"><div><b>${timeOf(f.dep)}</b><small>${airport(f.from)}</small></div>
    <div class="track"><small>${Math.floor(f.mins/60)}h ${pad(f.mins%60)}m</small><span>${icon('plane',24)}</span><small>Direct</small></div>
    <div><b>${timeOf(f.arr)}</b><small>${airport(f.to)}</small></div></div>`
}
function breakdown(p,title='Trip total') {
  return row('Base fares',money(p.base))+(p.upgrade?row('Fare upgrades',money(p.upgrade)):'')+
    row('Seat selection',money(p.seat))+row('Extra bags',money(p.bags))+
    (p.discount?row('SKY10',money(-p.discount)):'')+row(title,money(p.total),'total')
}
const steps=['outbound','return','fares','passengers','seats','bags','review']
function summary(d,page) {
  const p=price(d)
  return `<h2>Your trip</h2><p>${party(d.query)}</p>`+d.legs.map((l,i)=>{
    const f=l.flight, q=d.query
    return `<div class="mini ${(page==='return'?1:s.leg||0)===i && ['outbound','return','seats','bags','fares'].includes(page)?'editing':''}">
      <small>${legName(i)} · ${dayText(i?q.back:q.out)}</small>
      <b>${i?q.to:q.from} → ${i?q.from:q.to}</b>
      ${f?`<small>${f.no} · ${timeOf(f.dep)} – ${timeOf(f.arr)} · ${l.fare||'Light'}</small>`:'<small>Choose a flight</small>'}</div>`
  }).join('')+breakdown(p,d.legs.some(l=>!l.flight)?'Selected so far':'Trip total')+link('home','Edit search')
}
function layout(page,content,primary,back,backAction='go') {
  const d=s.draft, idx=steps.indexOf(page)
  const progress=['Flights','Passengers','Seats','Bags','Review'].map((name,i)=>{
    const pos=[0,3,4,5,6][i],active=idx===pos||(!i&&idx<3)
    const label=`<span>${idx>pos&&!active?icon('check',16):i+1}</span>${name}`
    return btn('step '+steps[pos],label,active?'active':'',active?'aria-current="step"':pos>steps.indexOf(firstMissing(d))?'disabled':'')
  }).join('')
  return `<div class="progress">${progress}</div><div class="columns">
    <div>${content}<div class="end">${back?btn(backAction+' '+back,icon('back')+'Back','text'):''}<div class="desktop-action">${primary}</div></div></div>
    <aside class="panel summary">${summary(d,page)}</aside>
    <div class="mobilebar"><div id="details" ${s.expanded?'':'hidden'}>${summary(d,page)}</div><div class="row">
      ${btn('expand','Total '+money(price(d).total)+icon('down',16),'plain',`aria-controls="details" aria-expanded="${!!s.expanded}"`)}${primary}</div></div></div>`
}
