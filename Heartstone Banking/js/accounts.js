'use strict';

// Accounts share the signed-in session. Only masked identifiers leave the model.
const accountText=(key,vars)=>t('accounts.'+key,vars);
const accountLabel=id=>escapeHTML(accountById(s,id).name)+' •• '+id;
const sortedEntries=()=>[...s.moves,...s.payments].sort((a,b)=>b.order-a.order).concat(purchases);
const field=(name,label,control)=>`<label for="${name}">${label}</label>${control}`;
const option=(id,label,selected)=>`<option value="${id}" ${id===selected?'selected':''}>${label}</option>`;
const formButton=label=>`<button type="submit" class="primary">${label}</button>`;
function accountOptions(selected,currentOnly=false) {
  return s.accounts.filter(a=>!currentOnly||a.type==='current').map(a=>
    option(a.id,accountLabel(a.id)+' · '+money(available(s,a.id)),selected)).join('');
}
function accountRow(a,mask=false) {
  const label=a.name===copy.accounts[a.type]?'•• '+a.id:accountText(a.type)+' · •• '+a.id;
  return action('account:'+a.id,`${badge(a.type==='current'?'accounts':'savings',a.type==='current'?'blue':'mint')}
    <span class="item-name">${escapeHTML(a.name)}<small>${label}</small></span>
    <strong>${mask?showMoney(money(available(s,a.id))):money(available(s,a.id))}</strong>${icon('next')}`,'activity account-row');
}
function accountList() {
  const total=s.accounts.reduce((sum,a)=>sum+available(s,a.id),0);
  return `<div class="section-top">${title(accountText('heading'))}${action('addAccount',icon('plus')+accountText('open'),'text')}</div>
    <div class="total-strip"><div>${accountText('total')}<strong>${money(total)}</strong></div>
    ${s.accounts.length>1?action('move',icon('payments')+accountText('move')):''}</div>
    ${s.accounts.map(a=>accountRow(a)).join('')}
    ${s.accounts.length===1?row('addAccount',accountText('savings')+'<small>'+accountText('savingsInfo')+'</small>','savings'):''}`;
}
function chooseProduct() {
  return title(accountText('choose'))+['current','savings'].map(type=>
    action('product:'+type,badge(type==='current'?'accounts':'savings',type==='current'?'blue':'mint')+
    `<span>${accountText(type)}<small>${accountText(type+'Info')}</small></span>${icon('next')}`,'row product')).join('');
}
function cashField(id,label,value,hint='') {
  return field(id,label,`${hint?`<span class="hint" id="${id}Hint">${hint}</span>`:''}
    <div class="amount"><span>£</span><input type="text" data-bank="${id}" id="${id}" value="${escapeHTML(value)}"
    ${hint?`aria-describedby="${id}Hint"`:''} inputmode="decimal" autocomplete="off"></div>`);
}
function setupForm() {
  const d=s.setup;
  const source=accountText('source',{name:s.accounts[0].name,amount:money(available(s))});
  return title(accountText(d.id?'edit':'setup'))+note(accountText(d.type)+(d.id?' •• '+d.id:''))+
    `<form data-form="checkSetup" novalidate>
    ${field('nickname',accountText('name'),`<input id="nickname" data-bank="name" maxlength="28" autocomplete="off" value="${escapeHTML(d.name)}" placeholder="${accountText('example')}">`)}
    ${d.id?paragraph(accountText('editHint')):cashField('deposit',accountText('deposit'),d.deposit,source)}
    ${d.type==='savings'?cashField('goal',accountText('goal'),d.goal,accountText('goalHint')):''}
    ${formButton(accountText(d.id?'save':'check'))}</form>`;
}
function reviewSetup() {
  const d=s.setup, amount=pence(d.deposit)||0;
  return title(accountText('review'))+summary([
    [accountText('type'),accountText(d.type)],
    [accountText('nickname'),escapeHTML(d.name.trim()||copy.accounts[d.type])],
    ...(d.goal?[[accountText('target'),money(pence(d.goal))]]:[]),
    [accountText('opening'),money(amount)],
    ...(amount?[[accountText('after'),money(available(s)-amount)]]:[])
  ])+action('createAccount',accountText('open'))+flat('back',t('nav.edit'));
}
function accountView(a) {
  const funds=available(s,a.id);
  const progress=a.goal?`<div class="goal"><b>${accountText('progress',{amount:money(funds),goal:money(a.goal)})}</b>
    <progress aria-label="${accountText('progress',{amount:money(funds),goal:money(a.goal)})}" value="${Math.min(a.goal,funds)}" max="${a.goal}"></progress>
    ${funds>=a.goal?paragraph(accountText('saved')):''}</div>`:'';
  const entries=ledger(a.id);
  return `<div class="section-top">${title(escapeHTML(a.name))}${action('editAccount:'+a.id,t('nav.edit'),'text')}</div>
    <div class="account account-info">${accountText(a.type)} · •• ${a.id}
      <strong class="total">${money(funds)}</strong>${t('account.available')}
      ${a.type==='current'?action('pay:'+a.id,t('account.pay')+icon('arrow')):action('move:'+a.id,accountText('move')+icon('payments'))}</div>
    ${progress}
    ${a.type==='current'&&s.accounts.length>1?row('move:'+a.id,accountText('transfer'),'payments'):''}
    <details class="bank-details"><summary>${t('account.details')}</summary>${summary([[accountText('owner'),holder],[accountText('type'),accountText(a.type)],[accountText('number'),a.id]])}</details>
    <div class="section-top"><h2>${t('account.activity')}</h2>${action('activity:'+a.id,accountText('see'),'text')}</div>
    ${entries.length?entries.slice(0,5).map(e=>e.html).join(''):paragraph(accountText('empty'))}`;
}
function transferForm() {
  const d=s.move;
  return title(accountText('move'))+paragraph(accountText('between'))+
    `<form data-form="reviewMove" novalidate>
      ${field('from',accountText('from'),`<select data-bank="from" id="from">${accountOptions(d.from)}</select>`)}
      ${action('swap',icon('payments')+accountText('swap'),'text','type="button"')}
      ${field('to',accountText('to'),`<select data-bank="to" id="to">${accountOptions(d.to)}</select>`)}
      ${cashField('value',t('money.label'),d.value,t('money.hint'))}
      ${formButton(accountText('reviewMove'))}</form>`;
}
function transferRows(move) {
  return [[accountText('from'),accountLabel(move.from)],[accountText('to'),accountLabel(move.to)],[t('review.amount'),money(move.amount)]];
}
function reviewMove() {
  const d=s.move, amount=pence(d.value);
  const after=(key,id,delta)=>[accountText(key,{name:accountById(s,id).name,id}),money(available(s,id)+delta)];
  return title(accountText('checkMove'))+summary([...transferRows({...d,amount}),
    after('afterMove',d.from,-amount),after('destination',d.to,amount)])+
    action('confirmMove',accountText('send',{amount:money(amount)}))+flat('back',t('nav.edit'));
}
function moveReceipt(move) {
  return status('check',accountText('transferred',{amount:money(move.amount)}),
    accountText('complete',{name:accountById(s,move.to).name,id:move.to}))+
    summary([...transferRows(move),[t('nav.date'),t('fixture.date')],[accountText('moveId'),move.id]])+
    action('account:'+move.to,accountText('view'))+flat('tab:accounts',accountText('all'));
}

// Build one statement row for each side of an internal transfer.
function ledger(account='',mask=false) {
  const entries=[];
  for(const item of sortedEntries()) {
    if(item.from) {
      for(const source of [item.from,item.to]) {
        if(account&&account!==source) continue;
        const incoming=source===item.to;
        const other=accountById(s,incoming?item.from:item.to);
        const name=format(copy.accounts[incoming?'in':'out'],{name:other.name+' •• '+other.id});
        const amount=incoming?item.amount:-item.amount;
        const html=action('moveDetails:'+item.id,`${badge('payments','lilac')}<span class="item-name">${escapeHTML(name)}
          <small>${t('fixture.dateShort')} · ${accountText('internal')}${account?'':' · •• '+source}</small></span>
          <strong class="${incoming?'positive':''}">${mask?showMoney(signed(amount)):signed(amount)}</strong>${icon('next')}`,'activity');
        entries.push({source,amount,name,kind:'own',ref:item.id,status:copy.status.sent,day:'date',html});
      }
    } else {
      const source=item.source||'2048';
      if(account&&account!==source) continue;
      const name=item.person?people[item.person][0]:copy.fixture[item.id];
      const reported=s.reports.some(r=>r.purchase===item.id);
      entries.push({source,name,kind:item.person?'payment':item.type,day:item.day||'date',
        amount:item.person?(item.status==='returned'?0:-item.amount):item.amount,
        status:copy.status[reported?'reported':item.status||item.type],
        ref:item.person?item.id+' '+copy.fixture[item.reference]:'',
        html:activity(item,false,mask)});
    }
  }
  return entries;
}
function filteredEntries() {
  const {account,kind,query}=s.filter;
  return ledger(account).filter(e=>
    (!kind||(kind==='income'?e.amount>0:e.kind===kind))&&
    [e.name,e.ref,e.status,money(Math.abs(e.amount)),(Math.abs(e.amount)/100).toFixed(2)].join(' ')
      .toLowerCase().includes(query.trim().toLowerCase()));
}
function resultsHTML() {
  const entries=filteredEntries();
  return `<div class="section-top"><span role="status">${entries.length?accountText('results',{count:entries.length}):accountText('missing')}</span>
    ${entries.length?action('export',icon('download')+accountText('export'),'text'):''}</div>${entries.map(e=>e.html).join('')}`;
}
function activityPage() {
  const f=s.filter;
  return `<div class="section-top">${title(t('nav.history'))}${action('clearFilter',accountText('clear'),'text')}</div>
    <div class="filters">
      <div>${field('filterAccount',accountText('account'),`<select id="filterAccount" data-filter="account">
        ${option('',accountText('all'),f.account)}${s.accounts.map(a=>option(a.id,accountLabel(a.id),f.account)).join('')}</select>`)}</div>
      <div>${field('kind',accountText('category'),`<select id="kind" data-filter="kind">${['','card','payment','income','own'].map(k=>option(k,accountText(k||'allTypes'),f.kind)).join('')}</select>`)}</div>
    </div>
    ${field('query',accountText('search'),`<input type="search" id="query" data-filter="query" autocomplete="off" placeholder="${accountText('searchHint')}" value="${escapeHTML(f.query)}">`)}
    <div id="results">${resultsHTML()}</div>`;
}
function exportActivity() {
  const quote=value=>'"'+String(value).replaceAll('"','""')+'"';
  const rows=filteredEntries().map(e=>[copy.fixture[e.day],e.source,e.name,e.ref,e.status].map(quote).join(',')+','+(e.amount/100).toFixed(2));
  const blob=new Blob(['\ufeff'+[copy.accounts.csv,...rows].join('\r\n')],{type:'text/csv;charset=utf-8'});
  const anchor=document.createElement('a');
  anchor.href=URL.createObjectURL(blob);
  anchor.download='Heartstone-activity-2026-10-14.csv';
  anchor.click();
  setTimeout(()=>URL.revokeObjectURL(anchor.href),1000);
}
function accountScreens() {
  switch(screen) {
    case 'accounts':return accountList();
    case 'addAccount':return chooseProduct();
    case 'setup':return setupForm();
    case 'checkSetup':return reviewSetup();
    case 'account':return accountView(accountById(s,record));
    case 'created':{
      const a=accountById(s,record);
      return status('check',accountText('opened'),accountText('ready',{name:a.name,id:a.id,amount:money(available(s,a.id))}))+
        action('account:'+a.id,accountText('view'))+flat('tab:accounts',accountText('all'));
    }
    case 'move':return transferForm();
    case 'reviewMove':return reviewMove();
    case 'moveDetails':return moveReceipt(s.moves.find(m=>m.id===record));
    case 'history':return activityPage();
  }
}
function bankError(id,text) {
  const el=document.getElementById(id);
  el.closest('form').querySelector('#error')?.remove();
  el.closest('.amount,select').insertAdjacentHTML('beforebegin',errorBox(text));
  el.setAttribute('aria-invalid','true');
  el.setAttribute('aria-describedby','error');
  el.focus();
}
function validateBankForm() {
  const form=screen==='move'?s.move:s.setup;
  if(s.move&&form.from===form.to) return bankError('to',accountText('same'));
  for(const id of s.move?['value']:['deposit','goal']) {
    if(!form[id]&&id!=='value') continue;
    const value=pence(form[id]);
    if(!value) return bankError(id,t(form[id]?'money.invalid':'money.blank'));
    const balance=available(s,form.from);
    if(id!=='goal'&&value>balance) return bankError(id,t('money.funds',{balance:money(balance)}));
  }
  return true;
}
function accountCommand(cmd,key) {
  switch(cmd) {
    case 'product':case 'editAccount':{
      const a=cmd==='editAccount'?accountById(s,key):null;
      s.setup={id:a?.id,type:a?.type||key,name:a?.name||'',goal:a?.goal?(a.goal/100).toFixed(2):'',deposit:''};
      return go('setup');
    }
    case 'checkSetup':{
      if(!validateBankForm()) return;
      const d=s.setup;
      if(!d.id) return go('checkSetup');
      const a=accountById(s,d.id);
      a.name=d.name.trim()||copy.accounts[d.type];
      a.goal=pence(d.goal)||0;
      s.setup=null;s.changed=true;s.dirty=false;
      return root('account',a.id);
    }
    case 'createAccount':{
      if(screen!=='checkSetup') return;
      const a=openAdditionalAccount(s);
      if(a) root('created',a.id);
      return;
    }
    case 'account':return go('account',key);
    case 'move':{
      const from=key||'2048';
      s.move={from,to:s.accounts.find(a=>a.id!==from).id,value:''};
      return go('move');
    }
    case 'swap':{
      const d=s.move;
      [d.from,d.to]=[d.to,d.from];
      s.dirty=true;
      return render('[data-do="swap"]');
    }
    case 'reviewMove':if(validateBankForm()) go('reviewMove');return;
    case 'confirmMove':{
      if(screen!=='reviewMove'||!s.move) return;
      const d=s.move;
      const move=moveMoney(s,d.from,d.to,pence(d.value));
      if(move) root('moveDetails',move.id);
      return;
    }
    case 'moveDetails':return go('moveDetails',key);
    case 'activity':s.filter={account:key,query:'',kind:''};return go('history');
    case 'clearFilter':s.filter={account:'',query:'',kind:''};return render('#query');
    case 'export':return exportActivity();
    default:return go(cmd);
  }
}
function bankInput(el) {
  if(el.hasAttribute('data-filter')) {
    s.filter[el.dataset.filter]=el.value;
    document.querySelector('#results').innerHTML=resultsHTML();
    return;
  }
  const form=screen==='move'?s.move:s.setup;
  form[el.dataset.bank]=el.value;
  s.dirty=true;
  const invalid=document.querySelector('form [aria-invalid]');
  if(invalid) {
    invalid.removeAttribute('aria-invalid');
    invalid.setAttribute('aria-describedby',document.getElementById(invalid.id+'Hint')?invalid.id+'Hint':'');
    document.getElementById('error')?.remove();
  }
}
