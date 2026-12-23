'use strict'
const party=q=>q.adults+' adult'+(q.adults===1?'':'s')+(q.children?', '+q.children+' child'+(q.children===1?'':'ren'):'')
const airportCode=v=>v.trim().toLowerCase()==='london'?'LGW':Object.keys(airports).find(k=>[k,airport(k),city(k),airports[k][1]].some(name=>name.toLowerCase()===v.trim().toLowerCase()))
function home() {
  const q=s.query
  const airportField=(key,title,type)=>`<div class="field airport">
    ${icon(type,24)}<label for="${key}">${title}</label>
    <input id="${key}" autocomplete="off" value="${airport(q[key])}" role="combobox" aria-controls="suggest-${key}" aria-expanded="false" aria-autocomplete="list">
    <div class="suggest" id="suggest-${key}" role="listbox" hidden></div><small id="err-${key}"></small></div>`
  const dateField=(key,label)=>`<div class="field date">${btn('calendar '+key,icon('calendar',23),'plain','aria-label="Open '+label.toLowerCase()+' calendar"')}
    <label for="${key}">${label}</label><input type="text" id="${key}" aria-describedby="format" value="${dayText(q[key])}" autocomplete="off">
    <small id="err-${key}"></small></div>`
  const destinations=['EDI','AMS','BCN','BFS'].map(k=>{
    const low=Math.min(...days.flatMap(day=>flights('LGW',k,day).map(f=>f.base)))
    return btn('destination '+k,`<img src="./assets/${k}.webp" width="764" height="508" alt="" loading="lazy"><span><strong>${city(k)}</strong>From ${money(low)}</span><i>${icon('arrow')}</i>`,'destination')
  }).join('')
  return `<div class="hero"><div class="wrap">${heading('Where to next?','Fly direct from London Gatwick to the UK and Europe.')}</div></div>
  <div class="wrap home"><form id="search" class="search panel" novalidate>
    <div class="toolbar">
      <fieldset class="modes"><legend class="sr">Trip type</legend>
      ${['Return','One way'].map((t,i)=>`<label><input type="radio" name="mode" data-change="mode" value="${i}" ${Boolean(q.back)===!i?'checked':''}>${t}</label>`).join('')}</fieldset>
      ${btn('party',icon('users')+party(q)+icon('down',16),'plain')}
      ${!db.demo?demoLabel:''}
    </div>
    <div id="errors"></div><span class="sr" id="format">Choose a date or type 14/06/2027. Available 12 to 25 June 2027.</span>
    <div class="fields">
      <div class="airports">${airportField('from','From','takeoff')}${btn('swap',icon('swap',19),'swap','aria-label="Swap airports"')}${airportField('to','To','land')}</div>
      <div class="dates">${dateField('out','Depart')}${q.back?dateField('back','Return'):''}</div>
      <button class="primary find" type="submit">Search flights ${icon('arrow',22)}</button>
    </div></form>
    ${s.draft?panel(`<div class="row"><div><h3>Saved draft · ${s.draft.query.from} → ${s.draft.query.to}</h3>Booking incomplete</div><div class="actions">${link('resume','Resume','primary')}${btn('start','Start again','text')}</div></div>`):''}
    ${Object.keys(s.bookings).length?panel(`<div class="row"><strong>Booked trips · ${Object.keys(s.bookings).join(', ')}</strong>${link('manage','View bookings '+icon('arrow'))}</div>`):''}
    <div class="dest-head"><h2>Explore our destinations</h2><span>One-way fares from London Gatwick</span></div>
    <div class="destinations">${destinations}</div></div>`
}
function suggest(input,all=false) {
  const term=input.value.toLowerCase()
  const items=Object.keys(airports).filter(k=>all || (airport(k)+' '+airports[k][1]).toLowerCase().includes(term))
  const box=$('#suggest-'+input.id)
  box.innerHTML=items.map(k=>btn('choose '+input.id+' '+k,city(k)+' · '+k,'plain','role="option" tabindex="-1" id="opt-'+k+'"')).join('')||'No matching airports'
  box.hidden=false
  input.setAttribute('aria-expanded','true')
  input.removeAttribute('aria-activedescendant')
}
function hideList(input) {
  $('#suggest-'+input.id).hidden=true
  input.setAttribute('aria-expanded','false')
  input.removeAttribute('aria-activedescendant')
}
document.addEventListener('focusin',e=>{
  if(e.target.matches('.airport input')) {e.target.select();suggest(e.target,true)}
  if(e.target.matches('.date input')) e.target.select()
})
document.addEventListener('focusout',e=>{
  if(e.target.matches('.airport input') && e.target.isConnected) hideList(e.target)
})
document.addEventListener('input',e=>{if(e.target.matches('.airport input')) suggest(e.target)})
document.addEventListener('mousedown',e=>{if(e.target.closest('.suggest')) e.preventDefault()})
document.addEventListener('keydown',e=>{
  const el=e.target
  if(!el.matches('.airport input')) return
  const box=$('#suggest-'+el.id)
  if(e.key==='Escape') return hideList(el)
  if(e.key==='Enter' && !box.hidden && box.querySelector('.current')) {
    e.preventDefault()
    return box.querySelector('.current').click()
  }
  if(!['ArrowUp','ArrowDown'].includes(e.key)) return
  e.preventDefault()
  if(box.hidden) suggest(el,true)
  const choices=[...box.children], ix=choices.findIndex(x=>x.classList.contains('current'))
  const next=choices[(ix+(e.key==='ArrowDown'?1:ix<0?0:-1)+choices.length)%choices.length]
  if(next) {
    choices.forEach(o=>o.classList.toggle('current',o===next))
    el.setAttribute('aria-activedescendant',next.id)
  }
})
function typedDate(value) {
  const raw=value.trim().replace(/^(Mon|Tue|Wed|Thu|Fri|Sat|Sun),? /i,'')
  const m=raw.match(/^(?:2027-06-)?(1[2-9]|2[0-5])(?:(?:[/.\- ](?:0?6|Jun(?:e)?))(?:[/.\- ](?:2027|27))?)?$/i)
  return m?Number(m[1]):null
}
function readSearch() {
  return {...s.query,from:airportCode($('#from').value),to:airportCode($('#to').value),out:typedDate($('#out').value),back:$('#back')?typedDate($('#back').value):0}
}
function keepSearch() {
  const q=readSearch()
  for(const k of ['from','to','out','back']) if(q[k]) s.query[k]=q[k]
}
function search() {
  const q=readSearch(), problems=[]
  document.querySelectorAll('.field small').forEach(el=>el.textContent='')
  if(!q.from) problems.push(['from','Choose a departure airport.'])
  if(!q.to || q.from===q.to) problems.push(['to','Choose a different destination.'])
  else if(q.from && ![q.from,q.to].includes('LGW')) problems.push(['to','One airport must be London Gatwick (LGW).'])
  if(!q.out) problems.push(['out','Enter 12–25 June 2027, e.g. 14/06/2027.'])
  if(q.back===null) problems.push(['back','Enter 12–25 June 2027.'])
  if(q.back && q.back<q.out) problems.push(['back','Return after arrival. Try '+dayText(Math.min(q.out+1,25))+'.'])
  if(problems.length) {
    problems.forEach(([id,msg])=>$('#err-'+id).textContent=msg)
    return errors(problems)
  }
  const d=s.draft
  if(d && JSON.stringify(q)!==JSON.stringify(d.query)) {
    const route=q.from!==d.query.from||q.to!==d.query.to
    const affected=['out','back'].filter(k=>route || d.query[k]!==q[k]).map(k=>k==='out'?'outbound':'return')
    const preview=makeDraft(q,d)
    const msg=affected.filter(k=>q.back||k!=='return').length?'Choose new '+affected.filter(k=>q.back||k!=='return').join(' and ')+' flights and seats at current prices. ':''
    popup('Review your search',`<p>${!q.back && d.query.back?'All return choices and charges will be removed. ':''}${msg}Existing traveller details and valid extras will be kept. Removed passengers lose their extras.</p>
      ${row('Previous total',money(price(d).total))}${row('Retained selections',money(price(preview).total))}
      <div class="actions">${btn('applySearch','Update search')}${btn('close','Keep my trip','text')}</div>`)
    return
  }
  actions.applySearch()
}
Object.assign(actions,{
  applySearch() {
    const q=readSearch(),d=s.draft
    s.query=q
    s.draft=makeDraft(q,d)
    if(d?.bagsDone) s.draft.bagsDone=true
    s.editReview=false
    s.leg=0
    s.person=0
    s.issue=''
    s.sort='Departure'
    s.failed=false
    if(d && needsUpdate(s.draft)) return go('resume')
    go(d?firstMissing(s.draft):'outbound')
  },
  choose(key,code) {
    const el=$('#'+key)
    el.value=airport(code)
    s.query[key]=code
    hideList(el)
  },
  swap() {
    const a=$('#from'), b=$('#to')
    ;[a.value,b.value]=[b.value,a.value]
    keepSearch()
    announce('Airports swapped')
  },
  destination(code) {
    keepSearch()
    s.query.from='LGW'
    s.query.to=code
    s.query.back=0
    redraw()
    $('#out').focus()
    $('#search').scrollIntoView({block:'center'})
    announce(city(code)+' selected. Choose a departure date.')
  },
  calendar(key) {
    const value=typedDate($('#'+key).value)
    popup('June 2027',`<p>${key==='out'?'Departure':'Return'} date · 12–25 June</p><div class="calendar">${['Mo','Tu','We','Th','Fr','Sa','Su',''].map(v=>'<b>'+v+'</b>').join('')}${range(30).map(i=>btn('day '+key+' '+(i+1),i+1,value===i+1?'primary':'plain',days.includes(i+1)?'':'disabled')).join('')}</div><p>16 June is sold out. Select it to see nearby fares.</p>`)
  },
  day(key,day) {s.query[key]=+day; $('#'+key).value=dayText(+day);modal.close()},
  party() {
    popup('Passengers',`<p>Up to six travellers, including at least one adult. Each adult can sit beside up to two children.</p>`+
      ['adults','children'].map(k=>row(k==='adults'?'Adults':'Children',`<label class="sr" for="${k}">${k}</label><select id="${k}">${options(range(k==='adults'?6:5).map(i=>i+(k==='adults'?1:0)),s.query[k])}</select>`)).join('')+
      '<div id="party-error" role="alert"></div>'+btn('partyDone','Done'))
  },
  partyDone() {
    const a=+$('#adults').value,c=+$('#children').value
    if(a+c>6||c>a*2) {$('#party-error').textContent='Choose up to six travellers and no more than two children per adult.';return}
    s.query.adults=a;s.query.children=c
    $('[data-action="party"]').innerHTML=icon('users')+party(s.query)+icon('down',16)
    modal.close()
  },
  start() {
    if(confirm('Discard the saved draft and begin a new search?')) {
      s.draft=null;s.query=defaultQuery();s.issue='';s.failed=false;s.decline=false;s.editReview=false;go('home')
    }
  }
})
changes.mode=el=>{
  keepSearch()
  s.query.back=+el.value?0:Math.min(s.query.out+3,25)
  redraw()
  $('input[name=mode]:checked').focus()
}
