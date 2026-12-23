import {slots,categories,keys,defaults,base,total,money,changes,option} from './catalogue.js'
import {History,parse} from './build.js'
import {link,read,write,escape} from './share.js'
import {icons} from './icons.js'
import {createScene} from './scene.js'
import {vehicle} from './vehicle.js'

const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)],body=document.body
const historyStack=new History(),current=()=>historyStack.current
const dialog=$('#dialog'),menu=$('#menu'),canvas=$('#car'),choices=$('#choices')
const button=(action,label,cls='')=>'<button class="'+cls+'" data-action="'+action+'">'+label+'</button>'
const shared=parse(location.hash)
let mode='home',category='Paint',pending,failed,stage,model,loading=true,offline=false,ready,toastTimer
let swept=false,guided=true,lights=true,debug=false,comparison=null,showA=false,cabin=null
let doors={right:false,left:false},lastTap=0
const shown=()=>showA?comparison:current()
const full=()=>body.classList.contains('inspecting')
function toast(text){
 clearTimeout(toastTimer);$('#toast').textContent=text;$('#toast').hidden=false
 toastTimer=setTimeout(()=>$('#toast').hidden=true,3200)
}
function modal(title,content){
 dialog.innerHTML='<div class="between"><h2 id="dialogTitle">'+title+'</h2><button data-action="close" title="Close"><i data-icon="close"></i></button></div>'+content
 icons()
 if(!dialog.open)dialog.showModal()
}
function confirmAction(title,label,callback){
 modal(title,'<div class="between">'+button('close','Cancel','secondary')+button('yes',label,'primary')+'</div>')
 $('[data-action=yes]').onclick=()=>{dialog.close();callback()}
}
function setMode(next){
 if(full())inspect()
 mode=body.dataset.mode=next
 chapter=null
 body.classList.remove('expanded')
 if(mode!=='config'){endComparison();leaveCabin(false);stage?.move('front')}
 menu.hidden=true
 window.scrollTo(0,0)
 stage?.layout(next)
 if(stage){stage.exploring(next==='explore');if(next==='explore')requestAnimationFrame(scrollStory)}
 for(const b of all('nav button')){if(b.dataset.go===mode)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current')}
 $('#library').innerHTML=next==='explore'?'Configure <i data-icon="arrow"></i>':'<i data-icon="bookmark"></i> My builds <span id="count"></span>'
 $('#library').dataset.action=next==='explore'?'configure':'library'
 render()
}
function setDoor(side,open){
 doors[side]=open;return model?.door(side,open)
}
function leaveCabin(restore=true){
 if(!cabin)return
 const old=cabin;cabin=null;$('#exitCabin').hidden=true
 setDoor('right',old.door)
 if(restore)stage.move(old.pose.view,false,old.pose)
}
async function view(id,instant=false){
 if(!model||offline)return
 if(id==='cabin'){
  if(cabin)return
  const trip=cabin={pose:stage.pose(),door:doors.right}
  $('#exitCabin').hidden=false
  const ok=await Promise.all([setDoor('right',true),stage.move('driver',instant)])
  if(trip!==cabin)return
  if(!ok.every(Boolean)){leaveCabin(false);return}
 }else{
  leaveCabin(false)
  if(id==='seat'||id==='seam')setDoor('right',true)
 }
 return stage.move(id,instant)
}
function guide(id){
 if(guided&&id&&(stage?.pose().view!==id||stage?.manual))return view(id)
}
function tab(name,move=true){
 category=name;choices.scrollTop=0
 if(move)guide(({Paint:null,Wheels:'wheels',Brakes:'wheels',Body:'rear',Roof:'roof',Interior:'seat',Review:'front'})[name])
 render()
 const active=$('#tabs [aria-pressed=true]')
 if(active)$('#tabs').scrollLeft=active.offsetLeft-$('#tabs').offsetLeft-20
}
function rows(b,print=false){
 return '<div class="between"><span>Sera GT</span><strong>'+money(base)+'</strong></div>'+keys.map(k=>{
  const o=option(k,b[k])
  return '<div class="between">'+(print?slots[k].label+' · '+o.label:button('edit-'+k,'<small>'+slots[k].label+' ↗</small>'+o.label,'edit'))+'<span>'+(o.price?money(o.price):'Included')+'</span></div>'
 }).join('')+'<div class="between"><span>Extras</span><strong>'+money(total(b)-base)+'</strong></div>'
}
function image(w,h,type){
 if(!model||offline||pending||debug)return ''
 try{return stage.capture(w,h,false,type)}catch(e){console.error(e);return ''}
}
function summary(b){
 const img=image(496,279,'image/jpeg')
 return '<div class="summary">'+(img?'<img alt="Current Sera GT" src="'+img+'">':'')+rows(b)+
 '<p class="note">All prices are fictional. Exports frame the full car.</p>'+
 button('save','Save on this device','secondary')+button('link','Copy build link','secondary')+
 button('download','Download image','secondary')+button('print','Print specification','secondary')+
 (!img?'<p class="note">Image export needs the live car, a completed build and wireframe off.</p>':'')+'</div>'
}
function render(){
 const b=shown(),active=document.activeElement
 const focus=active?.closest('#choices,#tabs')?[active.name,active.value,active.dataset.action]:null
 if($('#count'))$('#count').textContent=read().length||''
 $('#starting').innerHTML=(total(b)===base?'From ':'Your build ')+'<strong>'+money(total(b))+'</strong>'
 $('#wing').hidden=b.rear==='wing-fixed'||!!cabin
 $('#total').textContent=money(total(b))
 $('[data-action=undo]').disabled=!historyStack.past.length&&!pending
 $('[data-action=redo]').disabled=!historyStack.future.length||!!pending
 $('[data-action=compare]').disabled=!!pending
 $('#tabs').innerHTML=categories.map(c=>'<button data-action="tab-'+c+'" aria-pressed="'+(c===category)+'">'+c+'</button>').join('')
 const review=category==='Review'
 $('#review').innerHTML=(review?'Edit build':'Review build')+' <i data-icon="arrow"></i>'
 if(mode==='config'){
  choices.innerHTML=review?summary(b):keys.filter(k=>slots[k].category===category).map(k=>{
   const slot=slots[k],selected=option(k,b[k])
   return '<fieldset><legend>'+slot.label+'</legend>'+slot.options.map(o=>{
    const checked=selected.id===o.id,diff=o.price-selected.price
    const mark=o.color?'<span class="swatch" style="--color:'+o.color+'"></span>':k==='wheels'?'<img alt="" src="./assets/'+o.id+'.jpg">':''
    return '<label class="choice '+(checked?'selected':'')+'"><input type="radio" name="'+k+'" value="'+o.id+'" '+(checked?'checked':'')+'>'+mark+'<span>'+o.label+(diff<0?'<span class="delta">Save '+money(-diff)+'</span>':'')+'</span><span class="cost">'+(o.price?'+'+money(o.price):'Included')+'</span><span class="mark"></span></label>'
   }).join('')+'</fieldset>'
  }).join('')
  if(review){
   for(const a of ['save','link','download','print'])$('[data-action='+a+']').disabled=!!pending||showA||a==='download'&&(!model||offline||debug)
  }
  for(const input of all('input[type=radio]'))input.disabled=showA
 }
 $('#pending').hidden=!pending&&!failed
 if(pending)$('#pending').innerHTML='<span>Fitting '+pending.label+'…</span>'+button('cancel','Cancel')
 if(failed)$('#pending').innerHTML='<span>Couldn’t load '+failed.label+'</span>'+button('retry','Retry')+button('cancel','Cancel')
 $('#compare').hidden=!comparison
 if(comparison){
  const diff=total(current())-total(comparison)
  const details=changes(comparison,current()).map(k=>slots[k].label).join(', ')
  $('#compare').innerHTML='<div>'+button('A','A · Snapshot')+button('B','B · Edit')+button('end','Done')+'</div>'+(details?'B '+(diff>=0?'+':'−')+money(Math.abs(diff))+' · '+details:'Change an option to compare with A')
  for(const a of ['A','B'])$('#compare [data-action='+a+']').setAttribute('aria-pressed',String(showA===(a==='A')))
 }
 icons()
 if(focus){
  const [k,id,action]=focus
  const target=action?$('[data-action="'+action+'"]'):$('input[name="'+k+'"][value="'+id+'"]')
  target?.focus({preventScroll:true})
 }
}
function endComparison(){
 if(showA)model?.apply(current())
 comparison=null;showA=false
}
function cancel(){
 pending?.controller.abort();pending=null;failed=null
 model?.apply(shown())
}
async function change(b,action='select',k){
 cancel()
 if(showA){showA=false;model?.apply(current())}
 const list=changes(current(),b)
 if(action==='reset'){
  leaveCabin(false)
  setDoor('left',false);setDoor('right',false);resetView()
 }
 if(!list.length){render();return}
 const label=k?option(k,b[k]).label:'build'
 const job=pending={b,k,action,label,controller:new AbortController()}
 const signal=job.controller.signal
 render()
 try{
  if(loading)await ready
  if(signal.aborted)return
  if(model){
   const move=k&&k!=='paint'?guide(slots[k].camera):null
   await Promise.all(list.map(s=>model.prepare(s,b[s])))
   if(k==='rear'&&move)await move
   if(signal.aborted)return
   await Promise.all(list.map(s=>model.fit(s,b[s],signal)))
   if(signal.aborted)return
   model.apply(b)
   if(list.includes('paint')&&!swept){swept=true;stage.sweep()}
   if(debug)model.debug(true)
  }
  historyStack.commit(b,action)
  pending=null
  if(location.hash.startsWith('#build?'))history.replaceState(null,'',link(b))
  render()
  toast((k?label+' fitted':action==='undo'?'Change undone':'Build updated')+'. Total '+money(total(b)))
 }catch(e){
  if(signal.aborted)return
  console.error(e);cancel();failed=job;render()
 }
}
function choose(k,id){
 const b={...(pending?.action==='select'?pending.b:current()),[k]:id}
 return change(b,'select',k)
}
choices.addEventListener('change',e=>{if(e.target.type==='radio')choose(e.target.name,e.target.value)})
choices.addEventListener('click',e=>{
 const o=e.target
 if(o.type==='radio'&&pending&&o.value===current()[o.name])choose(o.name,o.value)
})
function library(){
 const saved=read()
 modal('My builds',saved.map(({name,date,build,img},i)=>'<div class="saved"><div class="between">'+(img?'<img src="'+img+'" alt="">':'')+'<div><strong>'+escape(name)+'</strong><p class="note">'+new Date(date).toLocaleDateString('en-GB')+' · '+money(total(build))+'</p></div></div><div class="between">'+['Load','Rename','Duplicate','Delete'].map(a=>button(a+'-'+i,a)).join('')+'</div></div>').join('')+
 '<p class="note">'+(saved.length?saved.length+' of 5 saved on this device.':'No builds saved on this device yet.')+'</p>'+button('save','Save current build','primary'))
 dialog.querySelector('[data-action=save]').disabled=!!pending||showA
}
function store(items){
 try{write(items);render();library()}
 catch{modal('Unable to save','<p class="note">Storage is full or blocked. Keep this configuration with a build link.</p>'+button('link','Copy build link','secondary'))}
}
function editSaved(action,index){
 const items=read(),item=items[index]
 if(action==='Load'){dialog.close();endComparison();setMode('config');tab('Review',false);change(item.build,'restore');return}
 if(action==='Delete')return confirmAction('Delete this build?','Delete',()=>{items.splice(index,1);store(items)})
 if(action!=='Rename'&&items.length>=5){modal('Five builds saved','<p class="note">Delete a saved build to make room.</p>'+button('library','My builds','secondary'));return}
 const original=item?.name||'Sera GT '+(items.length+1)
 modal(action==='Rename'?'Rename build':'Save build','<form><label>Build name<input required maxlength="42" name="name" autofocus></label><button class="primary">Save</button></form>')
 const input=dialog.querySelector('input')
 input.value=action==='Duplicate'?original.slice(0,36)+' copy':original
 input.select()
 dialog.querySelector('form').onsubmit=e=>{
  e.preventDefault()
  const name=input.value.trim()
  if(!name)return
  const record={name,date:Date.now(),build:item?.build||current(),img:item?.img||image(256,144,'image/jpeg')}
  if(action==='Rename')items[index]=record
  else items.push(record)
  store(items)
 }
}
async function share(){
 const url=link(current())
 try{await navigator.clipboard.writeText(url);dialog.close();toast('Build link copied')}
 catch{modal('Copy build link','<input aria-label="Build link" readonly>');const input=dialog.querySelector('input');input.value=url;input.select()}
}
function output(print){
 const b=current(),src=image(1920,1080,'image/png')||image(1280,720,'image/png')
 if(print){
  $('#print').innerHTML='<h2>VÉLOCE / Sera GT</h2>'+(src?'<img alt="Configured vehicle" src="'+src+'">':'')+rows(b,true)+'<p>Total '+money(total(b))+' · Fictional pricing</p>'
  const img=$('#print img')
  if(img)img.decode().then(()=>window.print(),()=>window.print())
  else window.print()
 }else if(src){
  const a=document.createElement('a');a.download='veloce-sera-gt.png';a.href=src;a.click()
 }else toast('Image unavailable. Try a smaller viewport or restore 3D.')
}
function popup(name){
 if(menu.dataset.name===name&&!menu.hidden){menu.hidden=true;return}
 const item=(action,label,on)=>'<button data-action="'+action+'" aria-pressed="'+!!on+'">'+label+(on?' ✓':'')+'</button>'
 menu.dataset.name=name
 if(name==='lighting')menu.innerHTML=['Studio','Daylight','Night'].map(v=>item('light-'+v,v,stage.light===v)).join('')+item('lights','Headlights',lights)
 if(name==='views')menu.innerHTML=['Front','Rear','Side','Wheels','Roof','Cabin','Detail','Seat','Seam'].map(v=>button('view-'+v.toLowerCase(),v)).join('')+
  '<div>'+button('left','←')+button('up','↑')+button('down','↓')+button('right','→')+'</div>'+item('guide','Keep my view',!guided)+item('wire','Wireframe',debug)
 if(name==='doors')menu.innerHTML=item('door-right','Driver’s door',doors.right)+item('door-left','Passenger door',doors.left)+item('lights','Headlights',lights)
 menu.hidden=false;menu.querySelector('button').focus({preventScroll:true})
 for(const [key,label] of Object.entries({left:'Orbit left',right:'Orbit right',up:'Orbit up',down:'Orbit down'}))menu.querySelector('[data-action='+key+']')?.setAttribute('aria-label',label)
}
function inspect(){
 body.classList.toggle('inspecting')
 stage?.layout(full()?'inspect':mode)
 if(full())$('#closeInspect').focus()
}
function resetView(){
 leaveCabin(false);stage?.move('front')
}
const moves={left:[-.18,0],right:[.18,0],up:[0,-.11],down:[0,.11],in:[0,0,.86],out:[0,0,1.16]}
const actions={
 configure:()=>setMode('config'),
 wing:()=>{setMode('config');tab('Body',false);choose('rear','wing-fixed')},
 undo:()=>{if(pending){cancel();render()}else if(historyStack.past.length)change(historyStack.past.at(-1),'undo')},
 redo:()=>{if(historyStack.future.length)change(historyStack.future.at(-1),'redo')},
 reset:()=>confirmAction('Reset to factory options?','Reset car',()=>{endComparison();change(defaults,'reset')}),
 review:()=>tab(category==='Review'?'Paint':'Review'),
 library,save:()=>editSaved('save'),close:()=>dialog.close(),link:share,download:()=>output(false),print:()=>output(true),
 compare:()=>{if(comparison)endComparison();else comparison=current();render()},
 A:()=>{if(pending)return;showA=true;model?.apply(shown());render()},
 B:()=>{showA=false;model?.apply(current());render()},
 end:()=>{endComparison();render()},
 sheet:()=>body.classList.toggle('expanded'),
 frame:resetView,inspect,guide:()=>{guided=!guided;toast(guided?'Guided views on':'Your camera view is locked')},
 exit:()=>leaveCabin(),lights:()=>{lights=!lights;model?.lights(lights);toast(lights?'Lights on':'Lights off')},
 wire:()=>{debug=!debug;model?.debug(debug);$('#debug').hidden=!debug;render()},
 cancel:()=>{cancel();render()},retry:()=>change(failed.b,failed.action,failed.k)
}
document.addEventListener('click',e=>{
 const b=e.target.closest('button')
 const a=b?.dataset.action
 if(['lighting','views','doors'].includes(a)&&model&&!offline){popup(a);return}
 menu.hidden=true
 if(!b)return
 if(b.dataset.go){setMode(b.dataset.go);return}
 if(!a)return
 const [type,arg]=a.split('-')
 if(type==='tab')tab(arg)
 else if(type==='edit'){tab(slots[arg].category);guide(slots[arg].camera);choices.scrollTop=choices.querySelector('input[name='+arg+']').closest('fieldset').offsetTop-choices.offsetTop-12}
 else if(type==='view')view(arg)
 else if(type==='door')setDoor(arg,!doors[arg])
 else if(type==='light'){stage.lighting(arg);$('#lighting').textContent=arg;body.dataset.light=arg}
 else if(['Rename','Load','Duplicate','Delete'].includes(type))editSaved(type,+arg)
 else if(moves[a])stage?.nudge(...moves[a])
 else actions[a]?.()
})
document.addEventListener('keydown',e=>{
 if(dialog.open)return
 if(e.key==='Escape'){
  if(!menu.hidden)menu.hidden=true
  else if(full())inspect()
  else if(cabin)leaveCabin()
  else if(pending)actions.cancel()
  return
 }
 if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='z'){
  e.preventDefault();actions[e.shiftKey?'redo':'undo']();return
 }
 const a=({ArrowLeft:'left',ArrowRight:'right',ArrowUp:'up',ArrowDown:'down','+':'in','=':'in','-':'out'})[e.key]
 if(a&&e.target===canvas){e.preventDefault();stage?.nudge(...moves[a])}
})
let sheetStart
$('#sheet').addEventListener('touchstart',e=>sheetStart=e.touches[0].clientY)
$('#sheet').addEventListener('touchend',e=>{
 const d=e.changedTouches[0].clientY-sheetStart
 if(Math.abs(d)>20){e.preventDefault();body.classList.toggle('expanded',d<0)}
})
canvas.addEventListener('pointerup',e=>{
 const now=performance.now()
 if(now-lastTap<315&&model){
  const r=canvas.getBoundingClientRect(),x=(e.clientX-r.left)/r.width,y=(e.clientY-r.top)/r.height
  view(stage.inspectPoint(model.car,x,y))
 }
 lastTap=now
})
const chapters=[
 ['Body line','Light in motion','A low bonnet flows into the shoulders above the rear wheels. Follow the line from the twin front blades to the single ribbon of light at the tail.','front','lights','Switch the lights'],
 ['Wheels & brakes','Behind the spokes','The calipers stay fixed to the hubs as the wheels change. Look through the spokes to see the drilled discs.','wheels','view-wheels','Inspect the wheel'],
 ['Cockpit','A seat for two','Open the driver’s door and step into the right-hand-drive cockpit. The door trim follows your choice of leather.','driver','door-right','Open or close the door']
]
$('#story').innerHTML=chapters.map(([name,title,copy,id,a,label],i)=>'<article data-view="'+id+'"><div class="eyebrow">0'+(i+1)+' / '+name+'</div><h2>'+title+'</h2><p>'+copy+'</p>'+button(a,label,'secondary')+button('configure','Configure your Sera →','plain')+'</article>').join('')
let chapter
function scrollStory(){
 if(mode!=='explore'||full()||!model)return
 const centre=innerHeight*(innerWidth<=800?.76:.5)
 const el=all('article').find(el=>{const r=el.getBoundingClientRect();return r.top<=centre&&r.bottom>=centre})
 if(el&&chapter!==el){chapter=el;view(el.dataset.view)}
}
window.addEventListener('scroll',scrollStory,{passive:true})
window.addEventListener('hashchange',()=>{
 const {build,invalid}=parse(location.hash)
 endComparison();setMode('config');change(build,'restore').then(()=>{if(invalid.length)toast('Unknown options ignored. Factory defaults used.')})
})
function controlsEnabled(enabled){
 for(const b of all('#tools button,[data-action=doors],article .secondary'))b.disabled=!enabled
 canvas.tabIndex=enabled?0:-1
 $('#fallback').hidden=enabled||loading
}
function draw(){
 body.dataset.loaded='true'
 if(offline){delete body.dataset.loaded;return}
 const pos=stage.pose()
 const home=pos.view==='front'&&Math.abs(pos.sphere.theta-.84)<.18&&Math.abs(pos.sphere.radius-10)<.75&&Math.abs(pos.sphere.phi-1.408)<.15
 $('#wing').classList.toggle('unanchored',!home)
 if(!debug)return
 const lines=[]
 model.car.traverse(o=>{
  if(o.isMesh||o.name.startsWith('mount_')||o.name.startsWith('hinge_')){
   if(o.isMesh&&!o.geometry.boundingBox)o.geometry.computeBoundingBox()
   const box=o.geometry?.boundingBox
   lines.push(o.name+(box?' '+box.max.clone().sub(box.min).toArray().map(n=>n.toFixed(2)).join(' × ')+' m':''))
  }
 })
 $('#debug').textContent=lines.join('\n')
}
async function init(){
 controlsEnabled(false)
 try{
  stage=createScene(canvas)
  stage.layout(mode);stage.exploring(mode==='explore')
  model=await vehicle(stage.scene,stage.invalidate,p=>$('#progress').textContent='Loading 3D · '+Math.round(p*100)+'%')
  stage.ready(draw)
  canvas.addEventListener('webglcontextlost',e=>{
   e.preventDefault();offline=true;cancel();delete body.dataset.loaded;controlsEnabled(false);render()
  })
  canvas.addEventListener('webglcontextrestored',()=>{
   offline=false;model.apply(shown());stage.invalidate();controlsEnabled(true);render()
  })
  setTimeout(()=>model.prepare('rear','wing-fixed').catch(()=>{}),1300)
 }catch(e){
  console.warn('Still preview',e);offline=true
 }finally{
  loading=false;$('#progress').hidden=true;controlsEnabled(!!model)
 }
}
setMode(location.hash.startsWith('#build?')?'config':'home')
if(mode==='config')tab('Review',false)
ready=init()
ready.then(async()=>{
 if(!pending&&location.hash.startsWith('#build?'))await change(shared.build,'restore')
 if(shared.invalid.length)toast('Unknown options ignored. Factory defaults used.')
 render()
})
