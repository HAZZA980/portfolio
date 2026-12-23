const fs=require('fs'),vm=require('vm'),assert=require('assert/strict')
const file=path=>fs.readFileSync(path,'utf8')
const e=()=>({
 addEventListener(k,f){this[k]=f}, contains(n){return n===this},
 setAttribute(k,v){this[k]=v}, getAttribute(k){return this[k]},
 focus(){doc.activeElement=this}, closest(){return null}
})
const menu=e(),pages=e(),narrow=e(),motion=e(),copy=e(),status=e()
narrow.matches=true
motion.matches=true
let out,selected
const doc={...e(),documentElement:{classList:{add(){}}},createRange(){return {selectNodeContents(n){selected=n.textContent}}},
 querySelector:s=>({'.menu':menu,'#pages':pages,'#copy-email':copy,'#copy-status':status,'#email':{textContent:'person@example.test'}}[s])}
const browser={document:doc,matchMedia:q=>q.includes('max-width')?narrow:motion,window:{getSelection:()=>({removeAllRanges(){},addRange(){}})},navigator:{clipboard:{writeText(v){out=v}}}}
vm.runInNewContext(file('portfolio-assets/js/site.js'),browser)
assert(pages.inert && pages.hidden && !menu.hidden)
menu.click()
assert(!pages.inert && !pages.hidden)
doc.keydown({key:'Escape'})
assert(pages.hidden && doc.activeElement===menu)
menu.click();doc.click({target:e()});assert(pages.hidden)
menu.click();doc.focusin({target:e()});assert(pages.hidden)
for(let i=0;i<20;i++)menu.click()
assert(pages.hidden)
narrow.matches=false;narrow.change();assert(menu.hidden && !pages.hidden)
vm.runInNewContext(file('Heartstone Banking/js/content.js')+'\n'+file('Heartstone Banking/js/scenarios.js')+`
 const state=fixture("pending")
 assert.equal(available(state),state.initial-7500)
 assert.equal(state.payments[0].id,"HB-P2049")
 settle(state,"HB-P2049","returned")
 assert.equal(available(state),state.initial)
`,{assert})
console.log('pending and returned balances, menu state OK')
;(async()=>{await copy.click();assert.equal(out,'person@example.test');assert.equal(status.textContent,'Email copied.')
 browser.navigator.clipboard=null;await copy.click();assert.equal(selected,out)
 console.log('clipboard and selection fallback OK')})()
const nodes = {}
const documentStub={addEventListener(){},body:{classList:{add(){},remove(){}}},
 querySelector(k){return nodes[k]??={addEventListener(){},setAttribute(){},showModal(){this.open=true},insertAdjacentHTML(){},focus(){},close(){this.open=false}}}}
const data={'netflix-demo-v1':'preserve'}
const storage={getItem(k){return data[k]},setItem(k,v){data[k]=v},removeItem(k){delete data[k]}}
vm.runInNewContext(file('Picturehouse/app.js')+`
 handle("show:0")
 handle("day:1")
 handle("screen:12:10")
 handle("adjust:fares:0:1")
 handle("continue")
 handle("seat:E1")
 handle("seat:E2")
 assert.match(seatPage(),/E1, E2/)
 handle("seat:E3")
 assert.match($('#dialogNotice').textContent,/Deselect/)
 handle("seat:E1")
 handle("seat:E3")
 assert.match(seatPage(),/E2, E3/)
 handle("reset")
 assert.equal(localStorage.getItem('netflix-demo-v1'),'preserve')
 handle('logout')
 assert.equal(localStorage.getItem('netflix-demo-v1'),'preserve')
`,{document:documentStub,localStorage:storage,sessionStorage:storage,assert,clearTimeout(){},setTimeout(){}})
console.log('seat selection, replacement, storage sentinel OK')
