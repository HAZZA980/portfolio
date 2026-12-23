'use strict'
const views={
  home,journeys:mapPage,help,manage:()=>lookup(),trip:()=>tripPage(),confirmation:()=>tripPage(true),
  outbound:()=>flightPage(0),return:()=>flightPage(1),fares:farePage,passengers:passengerPage,
  seats:seatsPage,bags:bagsPage,review:reviewPage,resume:resumePage,
  disruption,refund:refunds,replace:replacements,'replacement-seats':replacementSeats,
  compare,cancel:cancelPage,'check-in':checkin,verify,pass:passPage,
  change:()=>heading('Change your '+legName(s.edit.i).toLowerCase()+' flight','Compare alternatives before confirming. Your existing booking is safe.')+
    '<div class="columns"><div>'+results(booking(),s.edit.i,true)+btn('keep','Cancel change','secondary')+'</div><div>'+
    panel('<h2>Current booking</h2>'+itinerary(booking(),s.edit.i))+'</div></div>'
}
function guard(route) {
  const [page,i,k]=route.split('/'),b=booking(),d=s.draft
  if(!Object.hasOwn(views,page)) return 'home'
  if(steps.includes(page)) {
    if(!d) return b?'trip':'home'
    if(page==='return'&&!d.legs[1]) return 'outbound'
    const first=firstMissing(d)
    if(steps.indexOf(page)>steps.indexOf(first)&&!(page==='review'&&s.issue&&first==='seats')) return first
  }
  if(page==='resume'&&!d) return 'home'
  if(['trip','confirmation','disruption','refund','replace','replacement-seats','compare','cancel','change','verify','pass'].includes(page)&&!b) return 'manage'
  if(['disruption','refund','replace','replacement-seats'].includes(page)&&!b.disrupted) return 'trip'
  if(['change','compare','replacement-seats'].includes(page)&&
    (s.edit?.ref!==s.ref||!unused(b,s.edit.i)||(page!=='change'&&!s.edit.next)||(page==='change'&&b.disrupted))) return b.disrupted?'disruption':'trip'
  if(page==='cancel'&&(s.cancel?.ref!==s.ref||!s.cancel.indices.every(n=>unused(b,n)))) return 'trip'
  if(page==='verify'&&(s.check?.ref!==s.ref||checkStatus(b.legs[s.check.i],s.now)!=='Open')) return 'check-in'
  if(page==='pass'&&(!/^pass\/[01]\/[0-5]$/.test(route)||!s.passes[s.ref][i]?.[k])) return 'check-in'
  return page==='pass'?route:page
}
let transition
function go(route,replace=false,historyEvent=false) {
  const motion=!matchMedia('(prefers-reduced-motion: reduce)').matches
  const bookingStep=steps.includes(route)||route==='confirmation'
  if(transition) {
    transition.skipTransition()
    transition=null
  }
  if((!replace||route==='confirmation')&&!historyEvent&&document.startViewTransition&&motion&&bookingStep&&(s.page==='home'||steps.includes(s.page))) {
    const current=document.startViewTransition(()=>{
      if(transition===current) renderRoute(route,replace,historyEvent)
    })
    transition=current
    current.finished.finally(()=>{if(transition===current) transition=null})
    return
  }
  renderRoute(route,replace,historyEvent)
}
function renderRoute(route,replace,historyEvent) {
  modal.close()
  if(route.startsWith('demo/')) return attemptPreset(route.slice(5))
  route=guard(route)
  const [page,...args]=route.split('/')
  const old=s.page
  if(page==='seats'&&old!=='seats') s.focusSeat='1A'
  s.page=route
  if(steps.includes(page)) s.step=page
  if(page==='review') s.editReview=false
  if(page==='check-in' && old!=='check-in') s.lookup=false
  if(page==='return') s.leg=1
  if(page==='outbound') s.leg=0
  if(!s.leg||!s.draft?.legs[s.leg]) s.leg=0
  if(!s.person||!s.draft?.people[s.person]) s.person=0
  if(page==='seats' && s.draft.legs.some(l=>l.seats.includes(null)) && !s.editReview && old!=='seats') {
    s.leg=s.draft.legs.findIndex(l=>l.seats.includes(null))
  }
  s.expanded=false
  if(location.hash!=='#/'+route) history[replace?'replaceState':'pushState'](null,'','#/'+route)
  header(page)
  const main=$('main')
  const back=historyEvent||steps.indexOf(old)>steps.indexOf(page)
  main.className=page==='home'?'':'wrap page'
  main.innerHTML=views[page](...args.map(Number))
  const h=$('h1')
  document.title=h.textContent+' · Altitude'
  window.scrollTo(0,0)
  h.focus({preventScroll:true})
  if(!matchMedia('(prefers-reduced-motion: reduce)').matches && page!=='home') {
    main.animate?.([{opacity:0.4,transform:'translateY('+(back?-8:8)+'px)'},{opacity:1,transform:'none'}],{duration:220,easing:'ease-out'})
  }
  save()
}
function redraw() {
  const active=document.activeElement
  const ident=active?.dataset.action||active?.dataset.change
  const selector=ident?'[data-'+(active.dataset.action?'action':'change')+'="'+ident+'"]':active?.id?'#'+active.id:null
  const y=$('.cabin')?.scrollTop||0,x=$('.ribbon')?.scrollLeft||0
  const [page,...args]=s.page.split('/')
  $('#main').innerHTML=views[page](...args.map(Number))
  if($('.cabin')) $('.cabin').scrollTop=y
  if($('.ribbon')) $('.ribbon').scrollLeft=x
  if(selector) {
    const restored=[...document.querySelectorAll(selector)].find(el=>el.getClientRects().length)
    if(restored) restored.focus({preventScroll:true})
    else $('h1').focus({preventScroll:true})
  }
  save()
}
Object.assign(actions,{
  close:()=>modal.close(),scenarios:showScenarios,print:()=>window.print(),
  reset() {if(confirm('Discard this scenario’s progress and restart it?')) attemptPreset(db.key,true)},
  exit:dropDemo,
  erase() {
    if(!confirm('Delete all Altitude drafts, bookings and demo progress on this device?')) return
    db={version:1,personal:clean(),key:'',demo:null}
    s=db.personal
    go('home',true)
  },
  go:route=>go(route),
  focus:id=>$('#'+id)?.focus(),
  expand() {
    s.expanded=!s.expanded
    $('#details').hidden=!s.expanded
    $('[data-action=expand]').setAttribute('aria-expanded',String(s.expanded))
  }
})
document.addEventListener('click',e=>{
  const a=e.target.closest('a'),button=e.target.closest('button[data-action]')
  if(a && !e.metaKey&&!e.ctrlKey&&!e.shiftKey) {
    if(a.id==='skip') {e.preventDefault();$('#main').focus()}
    else if(a.hash.startsWith('#/')) {e.preventDefault();go(a.hash.slice(2))}
  }
  if(button && button.isConnected) {
    const [name,...args]=button.dataset.action.split(' ')
    actions[name](...args)
  }
})
document.addEventListener('keydown',e=>{
  if(!e.target.matches('.seat')) return
  const index=allSeats.indexOf(e.target.dataset.action.split(' ')[1])
  const offset={ArrowDown:6,ArrowUp:-6,ArrowLeft:-1,ArrowRight:1,Home:-(index%6),End:5-index%6}[e.key]
  if(offset===undefined) return
  e.preventDefault()
  const seat=allSeats[index+offset]
  if(!seat) return
  const next=$('[data-action="seat '+seat+'"]')
  e.target.tabIndex=-1
  next.tabIndex=0
  s.focusSeat=seat
  next.focus()
})
document.addEventListener('change',e=>{
  if(!e.target.dataset.change) return
  const [name,...args]=e.target.dataset.change.split(' ')
  changes[name](e.target,...args)
})
document.addEventListener('submit',e=>{
  e.preventDefault()
  if(e.target.id==='search') search()
  if(e.target.id==='promo') actions.promo()
  if(e.target.id==='lookup') actions.open($('#ref').value.trim().toUpperCase())
})
window.addEventListener('hashchange',()=>go(location.hash.slice(2)||'home',true,true))
go(location.hash.slice(2)||'home',true)
