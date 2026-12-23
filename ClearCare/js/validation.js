'use strict';
function group(name,title,body){
  return `<fieldset id="field-${name}"><legend>${title}</legend>${body}</fieldset>`;
}
function form(id,body,label,extra='',style='primary'){
  return `<form id="${id}" novalidate>${body}${actions(`<button class="${style}">${label}</button>`,extra)}</form>`;
}
function errors(form, issues, note='Your answers are still here. Check the following before you continue.'){
  form.querySelectorAll('.error,.summary').forEach(el=>el.remove());
  form.querySelectorAll('[aria-invalid]').forEach(el=>{
    el.removeAttribute('aria-invalid');
    el.removeAttribute('aria-describedby');
  });
  const items=Object.entries(issues);
  if(!items.length)return false;
  let links='';
  for(const [name,message] of items){
    const field=form.querySelector('#field-'+name);
    const controls=field.querySelectorAll('input,select,button');
    const first=controls[0]||field;
    if(!first.id) first.id='answer-'+name;
    first.tabIndex=first===field?-1:0;
    field.querySelector('legend').insertAdjacentHTML('afterend',`<p class="error" id="error-${name}">${message}</p>`);
    controls.forEach(el=>{
      el.setAttribute('aria-invalid','true');
      el.setAttribute('aria-describedby','error-'+name);
    });
    links+=`<li><a href="#${first.id}" data-focus="${first.id}">${message}</a></li>`;
  }
  form.insertAdjacentHTML('afterbegin',`<div class="summary" tabindex="-1" role="alert"><h2>There’s a problem</h2><p>${note}</p><ul>${links}</ul></div>`);
  form.querySelector('.summary').focus();
  return true;
}
function announce(message){
  $('#announcement').textContent='';
  requestAnimationFrame(()=>$('#announcement').textContent=message);
}
