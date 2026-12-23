'use strict';
const $ = selector => document.querySelector(selector);
const $$ = selector => [...document.querySelectorAll(selector)];
const esc = value => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'}[c]));
function store(key, value, local = false) {
  try {
    const area = local ? localStorage : sessionStorage;
    const id = 'clearcare.v1.' + key;
    if (value === undefined) return JSON.parse(area.getItem(id));
    area.setItem(id, JSON.stringify(value));
    return true;
  } catch {
    $('#storage-warning').textContent = 'Browser storage is unavailable. You can continue here, but changes may be lost when you reload. Allow site storage to keep changes.';
    return null;
  }
}
const defaults = {size:100, rate:1, format:'plain', width:65, voice:''};
let prefs = {...defaults, ...store('preferences', undefined, true)};
function initial() {
  return {
    name:'Alex Morgan', contact:'ClearCare letters', testing:false, read:[], replied:false,
    bookings:[{id:'1', type:0, place:0, slot:'16-10:30', support:[], contact:'ClearCare letters'}],
    updates:[
      ['check','Your appointment has been confirmed','appointments/1','2 March 2027'],
      ['mail','You have a new letter','letters/0','2 March 2027'],
      ['doc','We’ve received your referral','referrals/0','26 February 2027']
    ]
  };
}
let state = store('patient') || initial();
function save(){ store('patient',state) }
function update(icon, message, route) {
  state.updates.unshift([icon,message,route,'Today']);
  save();
}
function download(name, text, mime='text/plain'){
  const url=URL.createObjectURL(new Blob([text],{type:mime+';charset=utf-8'}));
  const a=document.createElement('a');
  a.href=url;
  a.download=name;
  a.click();
  setTimeout(()=>URL.revokeObjectURL(url),3000);
}
