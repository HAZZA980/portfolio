'use strict';
const app=document.querySelector('#app'), modal=document.querySelector('#modal');
const mode=new URLSearchParams(location.search).get('mode');
const testMode=mode==='test';
const presenter=mode==='presenter';
const customer=!testMode&&!presenter;
// A presentation gate for the fictional account. There is no remote identity service.
const sharedAccessCode='482916';
let signedIn=false, signedOut=false;
const escapeHTML=value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const format=(value,vars={})=>value.replace(/\{(\w+)\}/g,(_,name)=>vars[name]??'{'+name+'}');
const t=(key,vars)=>{const [group,field]=key.split(/\.(?=[^.]+$)/);return escapeHTML(format(copy[group][field],vars))};
const money=n=>(n/100).toLocaleString('en-GB',{style:'currency',currency:'GBP'});
const signed=n=>(n<0?'−':'+')+money(Math.abs(n));
const action=(id,label,cls='primary',more='')=>`<button class="${cls}" data-do="${id}" ${more}>${label}</button>`;
const link=(key,label,cls='text')=>`<a class="${cls}" href="#/${key}" data-route="${key}">${label}</a>`;
const route=(key,label,cls)=>link('demo/'+key,label,cls);
const badge=(name,color='mint')=>`<span class="badge ${color}">${icon(name)}</span>`;
const labelButton=(id,label,shape)=>action(id,icon(shape),'icon-btn',`aria-label="${label}" title="${label}"`);
const title=text=>`<h1 tabindex="-1">${text}</h1>`;
const paragraph=text=>`<p>${text}</p>`;
const note=(text,cls='')=>`<p class="note ${cls}">${text}</p>`;
const choice=(id,label)=>action(id,label,'secondary');
const flat=(id,label)=>action(id,label,'plain');
const row=(id,name,shape,extra='')=>action(id,`${icon(shape)}<span>${name}</span>${extra}${icon('next')}`,'row');
const summary=rows=>`<dl>${rows.map(([label,value,edit])=>`<div><dt>${label}</dt><dd>${value}${edit?action(edit,t('nav.change'),'text',`aria-label="${t('review.change',{field:label.toLowerCase()})}"`):''}</dd></div>`).join('')}</dl>`;
const status=(shape,heading,body,color)=>`${badge(shape,color)}${title(heading)}${paragraph(body)}`;
const errorBox=text=>`<div class="error" id="error" role="alert">${icon('warn')}<div>${text}</div></div>`;
const say=text=>{document.querySelector('#announce').replaceChildren(document.createTextNode(text))};
let s, screen, record, trail, epoch=Date.now(), timer, error='', opener, confirmAction;
const notes={};
function header() {
  const logo=`<img src="./assets/mark.svg" width="38" height="38" alt=""><span><strong>${t('brand.name')}</strong> ${t('brand.product')}</span>`;
  const customerHeader=customer&&!['guide','decisions'].includes(screen);
  const accountActions=customerHeader&&signedIn
    ?action('signout',icon('exit')+t('login.logout'),'signout',s.busy?'disabled':''):'';
  const presenterTools=presenter
    ?`<span class="demo">${t('brand.demo')}</span>${action('controls',icon('sliders')+t('brand.controls'),'controls')}`:'';
  return `<header><div class="wrap bar">${presenter?link('',logo,'brand'):`<div class="brand">${logo}</div>`}
    ${accountActions}${presenterTools}</div></header>`;
}
function login() {
  return `<main class="signin">
    <div class="signin-inner wrap">
      <div class="signin-intro" aria-hidden="true">${t('landing.heading')}<br><em>${t('landing.emphasis')}</em></div>
      <section class="login-panel">
        ${badge(signedOut?'check':'lock')}
        ${title(t(signedOut?'login.signedOut':'login.heading'))}
        ${paragraph(t(signedOut?'login.again':'login.body'))}
        <form data-form="signin" autocomplete="off" novalidate>
          <label for="access">${t('login.label')}</label>
          <div class="code-field">
            <input id="access" type="password" inputmode="numeric" autocomplete="off" spellcheck="false" maxlength="6" enterkeyhint="go" aria-describedby="code-error">
            <button type="button" class="icon-btn" data-do="reveal" aria-label="${t('login.show')}" title="${t('login.show')}">${icon('eye')}</button>
          </div>
          <div id="code-error" role="alert"></div>
          <button type="submit" class="primary">${t('login.action')}${icon('arrow')}</button>
        </form>
        ${action('loginHelp',t('login.help'),'text')}
      </section>
    </div></main>`;
}
function signIn() {
  const input=document.getElementById('access');
  if(input.value!==sharedAccessCode) {
    const message=/^\d{6}$/.test(input.value)?copy.login.invalid:copy.login.incomplete;
    document.getElementById('code-error').textContent=message;
    input.setAttribute('aria-invalid','true');
    input.select();input.focus();
    return;
  }
  input.value='';
  signedIn=true;
  signedOut=false;
  load(currentRoute());
}
function signOut() {
  signedIn=false;
  signedOut=true;
  load('');
}
function footer() {
  return `<footer class="wrap">${link('guide',icon('book')+t('brand.guide'))}${link('decisions',icon('layers')+t('brand.decisions'))}<span>${t('brand.by')}</span></footer>`;
}
function balance(preview=false) {
  return `<div class="balance"><div><span>${t(preview?'account.title':'account.available')}</span>
  ${preview?'<span class="digits">•• 2048</span>':''}
  ${labelButton('mask',t(s.hidden?'account.show':'account.hide'),s.hidden?'hidden':'eye')}</div>
  <strong>${showMoney(money(available(s)))}</strong>
  ${preview?'':action('account:2048',accountLabel('2048')+icon('next'),'balance-link')}</div>`;
}
const showMoney=value=>s.hidden?`<span aria-hidden="true">••••••</span><span class="sr">${t('account.hidden')}</span>`:value;
function activityAmount(item) {
  return item.person?(item.status==='returned'?'':signed(-item.amount)):signed(item.amount);
}
function activity(item,preview=false,mask=true) {
  const transfer=!!item.person;
  const type=transfer?item.status:s.reports.some(r=>r.purchase===item.id)?'reported':item.type;
  const name=transfer?people[item.person][0]:t('fixture.'+item.id);
  const date=t('fixture.'+(item.day||'date')+'Short');
  const source=transfer&&s.accounts.length>1?' · •• '+item.source:'';
  const amount=activityAmount(item);
  return action((transfer?'payment:':'purchase:')+item.id,`
   ${badge(item.icon||'up',({travel:'blue',shopping:'peach'})[item.id]||'mint')}
   <span class="item-name">${name}<small>${date}${preview?'':' · '+t('status.'+type)+source}</small></span>
   <strong class="${item.amount>0&&!transfer?'positive':''}">${mask?showMoney(amount):amount}</strong>${preview?'':icon('next')}`,'activity');
}
function landing() {
  const cards=[['mismatch','user','mint'],['pending','clock','lilac'],['report','card','peach']];
  return `<main><section class="hero"><div class="wrap hero-inner"><div class="intro">
  ${title(t('landing.heading')+'<br><em>'+t('landing.emphasis')+'</em>')}
  ${paragraph(t('landing.body'))}<div class="cta">${route('home',t('landing.action')+icon('arrow'),'primary')}${route('open',t('landing.open'),'outline')}</div></div>
  <section class="preview" aria-label="${t('landing.preview')}">${balance(true)}
  <h2>${t('account.activity')}</h2>${purchases.map(p=>activity(p,true)).join('')}</section>
  </div></section>
  <section class="wrap scenarios"><div class="section-top"><h2>${t('landing.scenarios')}</h2>${action('controls',t('landing.all')+icon('arrow'),'text')}</div>
  <div class="scenario-grid">${cards.map(([key,shape,color])=>route(key,`<div>${badge(shape,color)}${icon('up')}</div><h3>${t(key+'.heading')}</h3><p>${t(key+'.body')}</p>`,'scenario')).join('')}</div></section></main>${footer()}`;
}
const cardStatus=()=>t(s.frozen?'status.frozen':'status.active');
const payment=id=>s.payments.find(p=>p.id===id);
const purchase=()=>purchases.find(p=>p.id===s.purchase);
const report=()=>s.reports.find(r=>r.purchase===s.purchase);
const navPages=['home','accounts','payments','card','history','messages','help'];
function activeTab() {
  if(navPages.includes(screen)) return screen;
  if(['addAccount','setup','checkSetup','account','created','move','reviewMove'].includes(screen)) return 'accounts';
  if(['people','details','checkName','amount','review','failed','scam','stop','result','payment'].includes(screen)) return 'payments';
  if(['transaction','recognise','freeze','reportReview','recorded','reportDetail','picker'].includes(screen)) return 'card';
  if(screen==='message') return 'messages';
  if(screen==='moveDetails') return 'history';
  return 'help';
}
function navigation(preAccount) {
  const selected=activeTab();
  return `<nav aria-label="${t('nav.main')}">
    <div class="profile"><span aria-hidden="true">ST</span><div>${holder}<small>${t('nav.personal')}</small></div></div>
    ${navPages.map(key=>{
      const shape=key==='messages'?'mail':key;
      const count=key==='messages'&&s.messages.length?`<b class="pill">${s.messages.length}</b>`:'';
      const current=key===selected&&!preAccount?'aria-current="page"':'';
      return action('tab:'+key,icon(shape)+'<span>'+t('nav.'+key)+'</span>'+count,'tab tab-'+key,preAccount?'disabled':current);
    }).join('')}
    ${preAccount?'':action('addAccount',icon('plus')+accountText('open'),'tab add-shortcut')}
  </nav>`;
}
function shell(body) {
  const global=navPages.includes(screen);
  const preAccount=['open','profile','application','wrong','reviewing','applicationStatus'].includes(screen);
  const locked=['ready','reviewing','result','failed','recorded','created'].includes(screen);
  const tools=global||(testMode&&['open','reviewing'].includes(screen))?'':`<div class="tools">${!locked&&trail.length?action('back',icon('back')+t('nav.back'),'text'):'<span></span>'}
    ${action('close',t('nav.close')+icon('close'),'text')}</div>`;
  const wide=['home','accounts','history'].includes(screen);
  return `<div class="bank global ${wide?'wide':''}">${navigation(preAccount)}<main>${tools}<section class="panel ${screen==='home'?'dashboard':''}">${body}</section></main></div>`;
}
function navigateTab(key) {
  if(screen===key) return;
  const leave=()=>{
    cancelDraft();
    if(key==='history') s.filter={account:'',query:'',kind:''};
    root(key);
  };
  if(s.dirty) confirm('leave',leave);else leave();
}
function home() {
  return `<div class="section-top">${title(t('account.heading'))}${action('messages',icon('mail')+t('account.messages')+(s.messages.length?' ('+s.messages.length+')':''),'text')}</div>
    <div class="overview">
      <div class="overview-actions">
        <div class="account">${balance()}${action('pay',t('account.pay')+icon('arrow'))}</div>
        ${s.accounts.slice(1,4).map(a=>accountRow(a,true)).join('')}
        ${s.accounts.length>1?row('move',accountText('transfer'),'payments'):row('addAccount',accountText('open'),'plus')}
        ${s.accounts.length>4?row('tab:accounts',accountText('all'),'accounts'):''}
        ${row('tab:card',t('account.card')+' •• 6742','card','<b class="pill">'+cardStatus()+'</b>')}
        ${row('picker',t('account.problem'),'help')}
      </div>
      <div class="transactions"><div class="section-top"><h2>${t('account.activity')}</h2>${action('activity:',accountText('see')+icon('arrow'),'text')}</div>
        ${ledger('2048',true).slice(0,5).map(e=>e.html).join('')}
      </div>
    </div>`;
}
function payees() {
  const paid=s.payments.some(p=>p.person==='alex'&&p.status!=='returned');
  const payee=(id,person)=>action(id,recipient(person)+icon('next'),'row');
  const request=paid?'':`<h2>${t('people.request')}</h2>
    ${action('request',badge('down','lilac')+'<span>'+people.alex[0]+'<small>'+t('people.requested')+'</small></span>'+icon('next'),'row request')}`;
  return title(t(screen==='payments'?'nav.payments':'people.heading'))+
    (screen==='payments'&&s.accounts.length>1?row('move',accountText('transfer'),'payments'):'')+request+'<h2>'+t('people.saved')+'</h2>'+payee('jamie','jamie')+(paid?payee('alex','alex'):'')+
    action('new',icon('plus')+t('people.action'))+
    (screen==='payments'&&s.payments.length?'<h2>'+t('people.recent')+'</h2>'+s.payments.map(p=>activity(p,false,false)).join(''):'');
}
function progress(step) {
  return `<div class="progress">${t('open.step',{step})}<progress max="3" value="${step}"></progress></div>`;
}
function radios(id,legend,options,value) {
  return `<fieldset><legend>${legend}</legend>${error?errorBox(t(error)):''}
    ${options.map(([key,label,detail])=>`<label class="radio"><input type="radio" name="${id}" value="${key}" ${key===value?'checked':''} ${error?'aria-describedby="error" aria-invalid="true"':''}><span>${label}<small>${detail}</small></span></label>`).join('')}</fieldset>`;
}
function opening() {
  switch(screen) {
    case 'open':return progress(1)+title(t('open.heading'))+'<ol>'+['first','second','third'].map(k=>'<li>'+t('open.'+k)+'</li>').join('')+'</ol>'+note(t('open.body'))+action('profile',t('open.action'));
    case 'profile':return progress(2)+title(t('profile.heading'))+paragraph(t('profile.body'))+radios('address',t('profile.label',{name:holder}),['current','previous'].map(key=>[key,t('profile.'+key),t('fixture.'+key)]),s.address)+action('application',t('profile.action'));
    case 'application':return progress(3)+title(t('application.heading'))+summary([[t('application.name'),holder],[t('application.address'),t('profile.'+s.address)+'<br>'+t('fixture.'+s.address),'editAddress']])+paragraph(t('application.body'))+action('apply',t('application.action'));
    case 'wrong':return status('warn',t('wrong.heading'),t('wrong.body'),'peach')+action('editAddress',t('wrong.action'));
    case 'ready':return status('check',t('ready.heading'),t('ready.body'))+action('home',t('ready.action'));
    case 'reviewing':return status('clock',t('reviewing.heading'),t('reviewing.body'),'lilac')+action('applicationStatus',t('reviewing.action'))+(testMode?'':flat('menu',t(presenter?'brand.menu':'nav.return')));
    case 'applicationStatus':return title(t('reviewing.status'))+note(t('reviewing.heading'))+paragraph(t('reviewing.note'))+(testMode?'':action('menu',t(presenter?'brand.menu':'nav.return')));
  }
}
function recipient(key) {
  return `<div class="recipient">${badge('payments')}<span>${people[key][0]}<small>${t('nav.number',{digits:people[key][1]})}</small></span></div>`;
}
function amountField() {
  const d=s.draft;
  let message=error?t('money.'+error,{balance:money(available(s,d.source))}):'';
  if(error==='funds') message=t('money.requested',{amount:money(pence(d.value))})+' '+message+flat('focusAmount',t('money.change'));
  return `<form data-form="toReview" novalidate>
    ${s.accounts.filter(a=>a.type==='current').length>1?field('paySource',accountText('payFrom'),`<select id="paySource">${accountOptions(d.source,true)}</select>`):''}
    <label for="amount">${t('money.label')}</label><span class="hint" id="hint">${t('money.hint')}</span>
    ${message?errorBox(message):''}
    <div class="amount"><span>£</span><input type="text" inputmode="decimal" id="amount" autocomplete="off" value="${escapeHTML(d.value)}" aria-describedby="hint${error?' error':''}" aria-invalid="${!!error}"></div>
    <label for="reference">${t('money.reference')}</label>
    <select id="reference">${['none','dinner','rent','gift'].map(k=>`<option value="${k}" ${d.reference===k?'selected':''}>${t('fixture.'+k)}</option>`).join('')}</select>
    <button class="primary" type="submit">${t('money.action')}</button></form>`;
}
function payments() {
  const d=s.draft, cancel=flat('cancelPay',t('review.cancel'));
  switch(screen) {
    case 'payments':case 'people':return payees();
    case 'details':return title(t('details.heading'))+note('<b>'+t('details.request')+'</b><br>'+t('details.body',{recipient:people.alex[0],digits:people.alex[1]}))+radios('person',t('details.label'),['alex','other'].map(k=>[k,people[k][0],t('nav.number',{digits:people[k][1]})]),d.person)+action('checkName',t('details.action'));
    case 'checkName':return d.person==='other'?status('warn',t('warning.heading'),t('warning.body'),'peach')+recipient('other')+action('editName',t('warning.action'))+cancel:status('check',t('match.heading'),t('match.body'))+recipient('alex')+action('matched',t(s.editing?'money.action':'match.action'));
    case 'amount':return title(t('money.heading',{recipient:people[d.person][0]}))+
      '<div class="recipient-meta">'+t('nav.number',{digits:people[d.person][1]})+' · '+'<span id="sourceFunds">'+t('account.balance',{balance:money(available(s,d.source))})+'</span></div>'+amountField();
    case 'review':return title(t('review.heading'))+summary([
      [accountText('from'),accountLabel(d.source),s.accounts.filter(a=>a.type==='current').length>1?'editSource':''],
      [t('review.recipient'),people[d.person][0]+'<br>'+t('nav.number',{digits:people[d.person][1]}),'editPerson'],
      [t('review.amount'),money(pence(d.value)),'editAmount'],[t('review.ref'),t('fixture.'+d.reference),'editReference'],
      [t('review.balance'),money(available(s,d.source)-pence(d.value))]
    ])+(d.safe?note(t('review.check')):paragraph(t('review.body')))+action('send',s.key==='scam'&&!d.safe?t('review.safe'):t('review.action',{amount:money(pence(d.value))}))+cancel;
    case 'scam':return title(t('scam.heading'))+paragraph(t('scam.body'))+answers('stop','safe')+cancel;
    case 'stop':return status('warn',t('stop.heading'),t('stop.body'),'peach')+action('advice',t('stop.action'))+cancel;
    case 'advice':return title(t('stop.help'))+paragraph(t('stop.advice'))+(s.dirty?choice('cancelPay',t('review.cancel')):'');
    case 'failed':return status('close',t('payment.failed.heading'),t('payment.failed.body'),'rose')+paymentSummary({...d,amount:pence(d.value),status:'failed',id:'HB-F2048'})+action('retry',t('payment.failed.action'))+cancel;
    case 'result': case 'payment':return receipt(payment(record));
  }
}
function answers(no,yes) {
  return choice(yes,t('scam.yes'))+choice(no,t('scam.no'))+choice(no,t('scam.unsure'));
}
function paymentSummary(p) {
  return summary([[accountText('from'),accountLabel(p.source)],[t('review.recipient'),people[p.person][0]],[t('review.amount'),money(p.amount)],[t('nav.status'),t('status.'+p.status)],[t('nav.date'),t('fixture.date')],[t('review.ref'),t('fixture.'+p.reference)],[t('receipt.id'),p.id]]);
}
function receipt(p) {
  const prefix='payment.'+p.status+'.', pending=p.status==='pending';
  return status(pending?'clock':p.status==='sent'?'check':'back',t(prefix+'heading',{recipient:people[p.person][0],amount:money(p.amount)}),t(prefix+'body',{recipient:people[p.person][0]}),pending?'lilac':'mint')+paymentSummary(p)
    +(pending?action('refresh',t('receipt.again'))+'<div id="checked"></div>'+flat('home',t('receipt.home')):action('home',t('receipt.home')));
}
function purchaseSummary(reportId) {
  const p=purchase();
  return summary([
    ...(reportId?[[t('recorded.reference'),reportId]]:[]),
    [t('purchase.merchant'),t('fixture.'+p.id)],[t('review.amount'),money(-p.amount)],
    [t('nav.date'),t('fixture.'+p.day)],[t('account.card'),t('purchase.card',{digits:'6742'})],
    [t('card.status'),cardStatus()]
  ]);
}
function reportStep(step) {
  return `<div class="progress">${t('purchase.step',{step})}<progress max="3" value="${step}"></progress></div>`;
}
function purchaseBrief(p) {
  return `<div class="purchase-brief">${badge(p.icon,'blue')}<span>${t('fixture.'+p.id)}<small>${t('fixture.'+p.day)}</small></span><b>${money(-p.amount)}</b></div>`;
}
function cardScreens() {
  const p=purchase(), reported=report();
  switch(screen) {
    case 'card':return title(t('card.heading'))+`<div class="debit ${s.frozen?'frozen':''}"><img src="./assets/mark.svg" width="36" height="36" alt="">${t('brand.name')}<strong>••••  ••••  ••••  6742</strong>${holder}</div>`
      +note(t(s.frozen?'card.frozen':'card.active'))+action('toggleCard',t(s.frozen?'card.undo':'card.action'))+'<h2>'+t('card.reports')+'</h2>'
      +(s.reports.length?s.reports.map(r=>row('report:'+r.purchase,t('fixture.'+r.purchase)+' · '+r.id,'card')).join(''):paragraph(t('card.empty')))+row('picker',t('help.report'),'help');
    case 'transaction':return badge(p.icon,'blue')+title(t('fixture.'+p.id))+'<strong class="total">'+signed(p.amount)+'</strong>'+summary([[t('nav.date'),t('fixture.'+p.day)],[t('nav.status'),t(reported?'status.reported':'status.'+p.type)],...(p.type==='card'?[[t('account.card'),t('purchase.card',{digits:'6742'})],[t('card.status'),cardStatus()]]:[])])
      +(p.type==='card'?(reported?action('report:'+p.id,t('recorded.action')):action('recognise',t('purchase.action'))):action('home',t('receipt.home')));
    case 'recognise':return reportStep(1)+title(t('purchase.check'))+purchaseBrief(p)
      +paragraph(t('purchase.body',{merchant:t('fixture.'+p.id),alias:t('fixture.'+p.alias)}))
      +choice('recognised',t('purchase.yes'))+choice('freeze',t('purchase.no'))+flat('freeze',t('scam.unsure'));
    case 'freeze':return reportStep(2)+title(t(s.frozen?'card.frozen':'card.confirm'))+purchaseBrief(p)+paragraph(t(s.frozen?'card.already':'card.body'))+(s.frozen?action('skip',t('nav.next')):action('freezeNow',t('card.freezeNext'))+choice('skip',t('card.skip')));
    case 'reportReview':return reportStep(3)+title(t('reportReview.heading'))+note(t(s.frozen?'reportReview.frozen':'reportReview.body'))+purchaseSummary()+paragraph(t('reportReview.note'))+action('submitReport',t('reportReview.action'))+flat('leaveReport',t('reportReview.leave'));
    case 'recorded':return status('check',t('recorded.heading'),t('recorded.body'))+purchaseSummary(reported.id)+action('report:'+p.id,t('recorded.action'));
    case 'reportDetail':return title(t('recorded.title'))+note(t('status.reported'))+purchaseSummary(reported.id)+paragraph(t('recorded.note'))+action('home',t('receipt.home'));
    case 'help':return title(t('help.heading'))+row('picker',t('help.report'),'card')+row('states',t('help.states'),'clock')+row('advice',t('help.scam'),'help');
    case 'picker':return title(t('help.pick'))+paragraph(t('help.info'))+purchases.filter(p=>p.type==='card').map(p=>activity(p,false,false)).join('');
    case 'states':return title(t('help.states'))+['sent','pending','returned','failed'].map(k=>'<h2>'+t('status.'+k)+'</h2>'+paragraph(t('help.'+k))).join('');
    case 'messages':return title(t('messages.heading'))+(s.messages.length?s.messages.map(m=>row('message:'+m.id+':'+m.status,messageTitle(m)+'<small>'+t('fixture.date')+'</small>','mail')).join(''):badge('mail')+'<h2>'+t('messages.empty')+'</h2>'+paragraph(t('messages.body')));
    case 'message':return messageDetail(s.messages.find(m=>m.id+':'+m.status===record));
  }
}
function messageTitle(m) {
  return m.purchase?t('recorded.messageTitle',{merchant:t('fixture.'+m.purchase)}):t('payment.'+m.status+'.messageTitle',{recipient:people[m.person][0]});
}
function messageDetail(m) {
  const intro=title(messageTitle(m))+paragraph(t('fixture.date'));
  if(m.purchase) return intro+note(m.id)+paragraph(t('recorded.body'))+action('report:'+m.purchase,t('recorded.action'));
  const vars={amount:money(m.amount),recipient:people[m.person][0]};
  const current=payment(m.id).status===m.status;
  return intro+note(t('messages.preview',{...vars,status:t('status.'+m.status)}))
    +paragraph(current?t('payment.'+m.status+'.body',vars):t('messages.latest'))+action('payment:'+m.id,t('receipt.view'));
}
const examples=[
  ['headingLabel','warning','heading'],['button','account','pay'],['hint','money','hint'],
  ['errorLabel','money','invalid'],['status','payment.pending','body'],['notice','payment.sent','messageTitle']
];
function guide() {
  return paragraph(t('guide.rules'))+note(t('guide.edit'))+examples.map(([name,group,key],index)=>{
    const raw=copy[group][key];
    const value=escapeHTML(format(raw,{recipient:people.alex[0]}));
    const demo=[`<h2>${value}</h2>`,`<span class="primary">${value}</span>`,paragraph(value),`<div class="error">${icon('warn')}${value}</div>`,note(value),`<b>${icon('mail')} ${value}</b>`][index];
    return `<article><h2>${t('guide.'+name)}</h2><code>${group}.${key}</code><div class="example">${demo}</div>
    <details id="example-${index}"><summary>${t('nav.edit')}</summary><form data-form="wording:${index}"><label for="exampleText${index}">${t('guide.example')}</label>
    <textarea required id="exampleText${index}">${escapeHTML(raw)}</textarea><button class="primary">${t('guide.save')}</button></form></details></article>`;
  }).join('');
}
function decisions() {
  const wording=[t('money.funds',{balance:money(18432)}),t('payment.pending.heading',{amount:money(7500)})+' '+t('payment.pending.body').split('. ')[0]+'.',t('reportReview.frozen')];
  return ['funds','pending','frozen'].map((key,i)=>{
    const text=field=>t(key+'Decision.'+field);
    return `<article><small>${t('decisions.hypothesis')}</small><h2>${text('heading')}</h2>
      <div class="compare"><div><b>${t('decisions.original')}</b>${paragraph(text('original'))}</div>
      <div><b>${t('decisions.proposed')}</b>${paragraph(wording[i])}</div></div>
      ${['why','cost','test'].map(k=>'<h3>'+t('decisions.'+k)+'</h3>'+paragraph(text(k))).join('')}
      ${route(key,t('decisions.action')+icon('arrow'),'text')}
      <details><summary>${t('decisions.ai')}</summary>${['suggestion','reason'].map(field=>`<label>${t('decisions.'+field)}<textarea data-note="${key+field}">${escapeHTML(notes[key+field]||'')}</textarea></label>`).join('')}</details></article>`;
  }).join('');
}
function editorial() {
  return `<main class="editorial">${link('',icon('back')+t(presenter?'brand.menu':'brand.launch'))}${title(t(screen+'.heading'))}${paragraph(t(screen+'.body'))}
  ${screen==='guide'?guide():decisions()}<a class="primary" href="${escapeHTML(demoDestination)}">${t('brand.launch')}</a></main>${footer()}`;
}
function render(focus='h1') {
  let body=screen==='login'?login():screen==='landing'?landing():['guide','decisions'].includes(screen)?editorial():shell(homeScreen());
  app.classList.toggle('update',focus!=='h1');
  app.classList.toggle('signed-out',screen==='login');
  app.classList.toggle('banking',!['login','landing','guide','decisions'].includes(screen));
  app.innerHTML=header()+body;
  document.title=app.querySelector('h1').innerText.replace(/\n/g,' ')+' | '+copy.brand.name+' '+copy.brand.product+(presenter?' · '+copy.brand.demo:'');
  if(focus==='h1') window.scrollTo(0,0);
  app.querySelector(focus)?.focus({preventScroll:focus==='h1'});
}
function homeScreen(){
  return screen==='home'?home():accountScreens()??opening()??payments()??cardScreens();
}
// History entries describe views only. A new epoch invalidates earlier drafts at a commit.
function snapshot() {return {epoch,screen,record,trail,purchase:s.purchase,key:s.key}}
function save() {history.replaceState(snapshot(),'')}
function go(next,id='',replace=false) {
  if(!replace) trail.push({screen,record,purchase:s.purchase});
  screen=next;record=id;error='';
  history[replace?'replaceState':'pushState'](snapshot(),'');
  render();
}
function root(next,id='') {
  epoch++;trail=[];
  go(next,id,true);
}
function back() {
  if(!trail.length) return closeTask();
  const prev=trail.pop();
  s.purchase=prev.purchase;
  if([...navPages,'account','addAccount'].includes(prev.screen)) cancelDraft();
  if(!canResume(prev.screen)) return;
  if(prev.screen==='review') s.editing=false;
  go(prev.screen,prev.record,true);
}
// Forward history can still point at the old review after the payer has edited an earlier step.
function canResume(page) {
  if((['setup','checkSetup'].includes(page)&&!s.setup)||(['move','reviewMove'].includes(page)&&!s.move)) {
    root('accounts');return false;
  }
  if(page==='checkSetup'||page==='reviewMove') {
    const d=s.setup||s.move;
    const invalid=s.move?(!pence(d.value)||pence(d.value)>available(s,d.from)||d.from===d.to)
      :(d.deposit&&(!pence(d.deposit)||pence(d.deposit)>available(s)))||(d.goal&&!pence(d.goal));
    if(invalid) {go(s.move?'move':'setup','',true);validateBankForm();return false}
  }
  const d=s.draft;
  if(['amount','checkName','review','scam','failed'].includes(page)) {
    if(!d.person) {go('people','',true);return false}
    if(page!=='checkName'&&d.person==='other') {go('checkName','',true);return false}
    if(['review','scam','failed'].includes(page)&&amountError(s)) {
      go('amount','',true);error=amountError(s);render('#amount');return false;
    }
  }
  return true;
}
function parseRoute(path) {
  if(!testMode&&['guide','decisions'].includes(path)) return {page:path,key:'home'};
  if(presenter&&!path) return {page:'landing',key:'home'};
  const name=path.startsWith('demo/')?path.slice(5):'home';
  const key=Object.hasOwn(starts,name)?name:'home';
  return {page:starts[key],key};
}
function load(path,push=false) {
  clearTimeout(timer);say('');
  const {page,key}=parseRoute(path);
  const editorialPage=['guide','decisions'].includes(page);
  const locked=customer&&!signedIn&&!editorialPage;
  epoch++;s=fixture(key);trail=[];screen=locked?'login':page;
  record=key==='pending'?s.payments[0].id:'';
  error=key==='funds'?'funds':'';
  const canonical=editorialPage?page:(page==='landing'||(customer&&!path))?'':'demo/'+key;
  history[push?'pushState':'replaceState'](snapshot(),'',location.pathname+location.search+(canonical?'#/'+canonical:''));
  render();
}
const currentRoute=()=>location.hash.replace(/^#\/?/,'');
function requestLoad(path) {
  if(s.changed||s.dirty||s.busy) confirm('reset',()=>load(path,true));
  else load(path,true);
}
function cancelDraft() {s.setup=null;s.move=null;s.draft=newDraft();s.dirty=false;s.editing=false;s.address=''}
function closeTask() {
  if(s.application==='pending') return testMode?root('reviewing'):customer?signOut():load('',true);
  const openingTask=['open','profile','application','wrong'].includes(screen);
  const leave=()=>{
    cancelDraft();
    if(openingTask) return customer?signOut():load(testMode?'demo/open':'',true);
    root('home');
  };
  if(s.dirty) confirm('leave',leave);else leave();
}
window.addEventListener('popstate',e=>{
  if(modal.open) modal.close();
  const prev=e.state;
  if(customer&&!signedIn) return load(currentRoute());
  if(!prev&&currentRoute().startsWith('demo/')&&(s.dirty||s.busy||s.changed)){
    const requested=currentRoute();
    history.replaceState(snapshot(),'',location.pathname+location.search+'#/demo/'+s.key);
    requestLoad(requested);
    return;
  }
  if(!prev || prev.key!==s.key || ['landing','decisions','guide'].includes(prev.screen) || ['landing','guide','decisions'].includes(screen)) return load(currentRoute());
  if(prev.epoch!==epoch||s.busy) {save();return}
  ({screen,record,trail}=prev);
  s.purchase=prev.purchase;error='';
  if([...navPages,'account','addAccount'].includes(screen)) cancelDraft();
  if(!canResume(screen)) return;
  if(screen==='review') s.editing=false;
  render();
});
function showDialog(heading,body,drawer=false) {
  if(!modal.open) opener=document.activeElement;
  modal.scrollTop=0;
  modal.className=drawer?'drawer':'';
  modal.innerHTML=`<div class="section-top"><h2 id="dialog-title">${heading}</h2>${labelButton('dismiss',t('nav.closeDialog'),'close')}</div>${body}`;
  if(!modal.open) modal.showModal();
  modal.querySelector('button').focus();
}
modal.addEventListener('close',()=>{opener?.focus();confirmAction=null});
modal.addEventListener('click',e=>{
  const r=modal.getBoundingClientRect();
  if(e.target===modal&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)) modal.close();
});
function confirm(key,fn) {
  confirmAction=fn;
  const buttons=key==='leave'?action('dismiss',t('leave.action'))+flat('confirm',t('leave.discard')):action('confirm',t('reset.action'))+flat('dismiss',t('reset.cancel'));
  showDialog(t(key+'.heading'),paragraph(t(key+'.body'))+buttons);
}
function controls() {
  const pending=s.payments.filter(p=>p.status==='pending').map(p=>`<section class="settle"><h3>${t('controls.settle')}</h3>${paragraph(people[p.person][0]+' · '+money(p.amount))}${action('sent:'+p.id,t('controls.sent'))}${choice('returned:'+p.id,t('controls.returned'))}</section>`).join('');
  const url=new URL(location.href);
  url.hash='/demo/'+s.key;
  url.searchParams.delete('mode');
  const test=new URL(url);test.searchParams.set('mode','test');
  showDialog(t('controls.heading'),paragraph(t('controls.body'))+pending+row('reset',t('controls.reset'),'reset')+
    action('copyLink',icon('link')+t('controls.copy'),'text')+`<input readonly hidden id="share" aria-label="${t('controls.link')}" value="${escapeHTML(url.href)}">
    <h3>${t('controls.choose')}</h3>${Object.keys(starts).map(k=>route(k,t('presets.'+k)+(s.key===k&&currentRoute().startsWith('demo/')?icon('check'):icon('next')),'preset')).join('')}
    <a class="text" href="${escapeHTML(test.href)}" target="_blank" rel="noopener">${t('controls.test')}${icon('up')}</a><br>${link('',t('controls.menu'))}`,true);
}
function toggleMask() {
  s.hidden=!s.hidden;
  const button=app.querySelector('[data-do="mask"]');
  const label=s.hidden?copy.account.show:copy.account.hide;
  button.title=label;
  button.setAttribute('aria-label',label);
  button.innerHTML=icon(s.hidden?'hidden':'eye');
  const amounts=screen==='home'?home():landing();
  const updated=document.createElement('template');
  updated.innerHTML=amounts;
  const values=updated.content.querySelectorAll('.balance strong,.activity strong');
  app.querySelectorAll('.balance strong,.activity strong').forEach((el,index)=>{
    el.innerHTML=values[index].innerHTML;
    if(!matchMedia('(prefers-reduced-motion: reduce)').matches)
      el.animate([{opacity:.3,transform:'translateY(2px)'},{opacity:1,transform:'none'}],{duration:220,easing:'ease-out'});
  });
}
function review() {
  s.editing=false;
  if(!['alex','jamie'].includes(s.draft.person)) return go('people');
  const issue=amountError(s);
  if(issue) {
    if(screen!=='amount') go('amount');
    error=issue;render('#amount');return;
  }
  go('review');
}
function send() {
  if(screen!=='review'||s.busy) return;
  if(amountError(s)) return review();
  if(s.key==='scam'&&!s.draft.safe) return go('scam');
  s.busy=true;
  const button=app.querySelector('[data-do="send"]');
  app.querySelectorAll('main button,nav button,.signout').forEach(el=>el.disabled=true);
  button.innerHTML='<span class="spinner"></span>'+t('review.sending');
  say(copy.review.sending);
  timer=setTimeout(()=>{
    s.busy=false;s.changed=true;say('');
    if(s.fail) {s.fail=false;root('failed')}
    else {
      const p=transfer(s,s.key==='pending'?'pending':'sent');
      if(p) root('result',p.id);else review();
    }
  },1050);
}
function applyCopy(index) {
  const [,group,key]=examples[index];
  const field=document.querySelector('#exampleText'+index);
  const variables=value=>(value.match(/\{\w+\}/g)||[]).sort().join();
  if(!field.value.trim()||variables(field.value)!==variables(copy[group][key])) {
    field.setCustomValidity(copy.guide.error);field.reportValidity();return;
  }
  copy[group][key]=field.value.trim();
  render('#example-'+index+' summary');
  say(copy.guide.applied);
}
function handle(command,button) {
  const [id,...args]=command.split(':'), key=args.join(':');
  if(s.busy&&!['controls','reset','dismiss','confirm','copyLink'].includes(id)) return;
  switch(id) {
    case 'signin':return signIn();
    case 'reveal':{
      const field=document.getElementById('access');
      const reveal=field.type==='password';
      field.type=reveal?'text':'password';
      button.title=reveal?copy.login.hide:copy.login.show;
      button.setAttribute('aria-label',button.title);
      button.innerHTML=icon(reveal?'hidden':'eye');
      return;
    }
    case 'loginHelp':return showDialog(t('login.helpTitle'),paragraph(t('login.helpBody'))+action('dismiss',t('nav.done')));
    case 'signout':
      if(!s.dirty) return signOut();
      confirmAction=signOut;
      return showDialog(t('login.discard'),paragraph(t('leave.body'))+action('dismiss',t('login.stay'))+flat('confirm',t('login.logout')));
    case 'controls':return controls();
    case 'dismiss':return modal.close();
    case 'confirm':{const fn=confirmAction;modal.close();return fn?.()}
    case 'reset':return confirm('reset',()=>load(currentRoute()));
    case 'copyLink':{
      const input=modal.querySelector('#share');
      const fallback=()=>{input.hidden=false;input.select()};
      if(!navigator.clipboard) return fallback();
      return navigator.clipboard.writeText(input.value).then(()=>button.textContent=copy.controls.copied,fallback);
    }
    case 'sent':case 'returned':modal.close();settle(s,key,id);return render();
    case 'wording':return applyCopy(key);
    case 'mask':return toggleMask();
    case 'tab':return navigateTab(key);
    case 'addAccount':
      if(screen==='addAccount') return;
      if(s.dirty) return confirm('leave',()=>{cancelDraft();root('addAccount')});
      cancelDraft();return go('addAccount');
    case 'close':return closeTask();
    case 'back':return back();
    case 'menu':return customer?signOut():load('',true);
    case 'home':cancelDraft();return root('home');
    case 'application':
      if(!s.address) {error='profile.error';return render('[name="address"]')}
      return go('application');
    case 'editAddress':return trail.at(-1)?.screen==='profile'?back():go('profile','',true);
    case 'apply':
      if(screen!=='application') return;
      if(s.address==='previous') return go('wrong','',true);
      s.dirty=false;s.changed=true;
      s.application=s.key==='review'?'pending':'ready';
      return root(s.application==='pending'?'reviewing':'ready');
    case 'pay':cancelDraft();s.draft.source=key||'2048';return go('people');
    case 'cancelPay':return closeTask();
    case 'jamie':case 'alex':case 'request':
      if(!s.editing&&screen==='payments') cancelDraft();
      s.draft.person=id==='jamie'?'jamie':'alex';
      s.draft.safe=false;
      if(id==='request'&&!s.draft.value) {
        s.draft.value='75';
        s.draft.reference='dinner';
      }
      return s.editing?review():go('amount');
    case 'new':if(screen==='payments') cancelDraft();return go('details');
    case 'checkName':
      if(!['alex','other'].includes(s.draft.person)) {error='details.error';return render('[name="person"]')}
      return go('checkName');
    case 'editName':return trail.at(-1)?.screen==='details'?back():go('details','',true);
    case 'matched':return s.editing?review():go('amount');
    case 'editPerson':s.editing=true;return go('people');
    case 'editSource':go('amount');return document.querySelector('#paySource').focus();
    case 'editAmount':case 'editReference':go('amount');return document.querySelector(id==='editAmount'?'#amount':'#reference').focus();
    case 'focusAmount':return document.querySelector('#amount').select();
    case 'toReview':case 'retry':return review();
    case 'send':return send();
    case 'safe':s.draft.safe=true;return review();
    case 'payment':return go('payment',key);
    case 'refresh':{
      const checked=document.querySelector('#checked');
      checked.innerHTML=note(t('receipt.updated'));
      checked.scrollIntoView({block:'nearest'});
      return say(copy.receipt.updated);
    }
    case 'purchase':
      if(screen==='landing') {
        const hidden=s.hidden;
        load('demo/home',true);
        s.hidden=hidden;
      }
      s.purchase=key;return go('transaction');
    case 'recognised':case 'leaveReport':{
      const index=trail.findLastIndex(page=>page.screen==='transaction');
      if(index>=0) trail.length=index;
      return go('transaction','',true);
    }
    case 'toggleCard':
      confirmAction=()=>{s.frozen=!s.frozen;s.changed=true;render('[data-do="toggleCard"]');say(s.frozen?copy.card.frozen:copy.card.active)};
      return showDialog(t(s.frozen?'card.resume':'card.confirm'),paragraph(t(s.frozen?'card.restart':'card.explain'))+action('confirm',t(s.frozen?'card.undo':'card.action'))+flat('dismiss',t('nav.cancel')));
    case 'freezeNow':s.frozen=true;s.changed=true;return go('reportReview');
    case 'skip':return go('reportReview');
    case 'submitReport':
      if(screen==='reportReview'&&recordReport(s)) root('recorded');
      return;
    case 'report':s.purchase=key;return go('reportDetail');
    case 'message':return go('message',key);
    default:return accountCommand(id,key);
  }
}
document.addEventListener('click',e=>{
  const el=e.target.closest('[data-do],[data-route]');
  if(!el||!el.isConnected||el.disabled) return;
  if(el.hasAttribute('data-route')) {
    if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey) return;
    e.preventDefault();
    if(modal.open&&!(s.changed||s.dirty||s.busy)) modal.close();
    return requestLoad(el.dataset.route);
  }
  handle(el.dataset.do,el);
});
document.addEventListener('submit',e=>{e.preventDefault();handle(e.target.dataset.form)});
document.addEventListener('input',({target:el})=>{
  el.setCustomValidity?.('');
  if(el.id==='access') {
    el.removeAttribute('aria-invalid');
    document.getElementById('code-error').textContent='';
    return;
  }
  if(el.dataset.note) {notes[el.dataset.note]=el.value;return}
  if(el.dataset.bank||el.dataset.filter) return bankInput(el);
  if(el.id==='paySource') {
    s.draft.source=el.value;
    document.querySelector('#sourceFunds').textContent=format(copy.account.balance,{balance:money(available(s,el.value))});
  }
  else if(el.id==='amount') s.draft.value=el.value;
  else if(el.id==='reference') s.draft.reference=el.value;
  else if(el.name==='person') s.draft.person=el.value;
  else if(el.name==='address') s.address=el.value;
  else return;
  s.dirty=true;s.draft.safe=false;
  if(error&&el.id!=='reference') {
    error='';document.getElementById('error')?.remove();
    app.querySelectorAll('[aria-invalid]').forEach(field=>{
      field.removeAttribute('aria-invalid');
      field.setAttribute('aria-describedby',field.id==='amount'?'hint':'');
    });
  }
});
load(currentRoute());
