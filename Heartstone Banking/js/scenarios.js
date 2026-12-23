'use strict';
const starts = {
  home:'home', open:'open', review:'application', mismatch:'checkName', funds:'amount',
  scam:'scam', failed:'review', pending:'result', report:'transaction', frozen:'freeze'
};
const people = {jamie:['Jamie Reed','1180'],alex:['Alex Morgan','4431'],other:['Alex Moore','4431']};
const holder = 'Sam Taylor';
const purchases = [
  {id:'travel', amount:-8640, day:'date', type:'card',alias:'alias',icon:'plane'},
  {id:'shopping', amount:-2410, day:'yesterday', type:'card',alias:'shopAlias',icon:'bag'},
  {id:'salary', amount:190000, day:'payday', type:'credit',icon:'down'}
];
const newDraft = () => ({source:'2048',person:'', value:'', reference:'none', safe:false});
function fixture(key) {
  const s = {
    key, initial:key==='funds'?18432:128432, frozen:key==='frozen', hidden:false,
    draft:newDraft(), address:key==='review'?'current':'', application:'',
    accounts:[{id:'2048',type:'current',name:copy.account.title,goal:0}],
    moves:[], sequence:0, setup:null, move:null, filter:{account:'',kind:'',query:''},
    payments:[], reports:[], messages:[], dirty:false, changed:false,
    fail:key==='failed', busy:false, purchase:'travel', editing:false
  };
  if (['scam','failed','pending','funds','mismatch'].includes(key)) {
    s.draft = {source:'2048',person:key==='mismatch'?'other':'alex',value:key==='funds'?'250':key==='mismatch'?'':'75',reference:'dinner',safe:false};

  }
  if(key==='pending') {
    transfer(s,'pending');
    s.changed=false;
  }
  return s;
}
// Derive each balance from a single internal transfer record and the external debits.
function available(s,id='2048') {
  let total=id==='2048'?s.initial:0;
  for(const move of s.moves) {
    if(move.from===id) total-=move.amount;
    if(move.to===id) total+=move.amount;
  }
  for(const p of s.payments) {
    if(p.source===id && ['pending','sent'].includes(p.status)) total-=p.amount;
  }
  return total;
}
function accountById(s,id) {
  return s.accounts.find(a=>a.id===id);
}
function moveMoney(s,from,to,amount) {
  if(!accountById(s,from)||!accountById(s,to)||from===to||
     !Number.isSafeInteger(amount)||amount<=0||amount>available(s,from)) return;
  const move={id:'HB-T'+(3100+s.moves.length),from,to,amount,order:++s.sequence};
  s.moves.unshift(move);
  s.changed=true;
  s.move=null;
  s.dirty=false;
  return move;
}
function openAdditionalAccount(s) {
  const form=s.setup;
  if(!form||!['current','savings'].includes(form.type)) return;
  const amount=form.deposit?pence(form.deposit):0;
  const goal=form.goal?pence(form.goal):0;
  if(amount===null||goal===null||amount>available(s)) return;
  const account={
    id:String(2048+s.accounts.length),type:form.type,
    name:form.name.trim()||copy.accounts[form.type],goal
  };
  s.accounts.push(account);
  if(amount) moveMoney(s,'2048',account.id,amount);
  s.setup=null;
  s.changed=true;
  s.dirty=false;
  return account;
}
function pence(value) {
  if(!/^\d+(?:\.\d{1,2})?$/.test(value)) return null;
  const [pounds,fraction=''] = value.split('.');
  const amount=Number(pounds+fraction.padEnd(2,'0'));
  return Number.isSafeInteger(amount) && amount>0 && amount<=99999999999999 ? amount : null;
}
function amountError(s) {
  const amount=pence(s.draft.value);
  if(!s.draft.value.trim()) return 'blank';
  if(!amount) return 'invalid';
  return amount>available(s,s.draft.source)?'funds':'';
}
function transfer(s,status) {
  const d=s.draft;
  if(accountById(s,d.source)?.type!=='current' || amountError(s) || !['alex','jamie'].includes(d.person) || (s.key==='scam'&&!d.safe)) return;
  const p={order:++s.sequence,source:d.source,id:'HB-P'+(2049+s.payments.length), amount:pence(d.value),person:d.person,reference:d.reference,status};
  s.payments.unshift(p);
  s.messages.unshift({...p});
  s.draft=newDraft();
  s.changed=true;
  s.dirty=false;
  return p;
}
function settle(s,id,status) {
  const p=s.payments.find(item=>item.id===id);
  if(p?.status!=='pending' || !['sent','returned'].includes(status)) return;
  p.status=status;
  s.messages.unshift({...p});
  s.changed=true;
}
function recordReport(s) {
  if(s.reports.some(r=>r.purchase===s.purchase)) return;
  const report={id:'HB-'+(1042+s.reports.length), purchase:s.purchase,status:'reported'};
  s.reports.unshift(report);
  s.messages.unshift({...report});
  s.changed=true;
  return report;
}
