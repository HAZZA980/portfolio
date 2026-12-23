import {defaults,option,keys,changes} from './catalogue.js'
export function validate(input={}){
 const b={...defaults},invalid=[]
 for(const [k,id] of Object.entries(input??{})){
  if(keys.includes(k)&&option(k,id)) b[k]=id
  else invalid.push(k)
 }
 return {build:Object.freeze(b),invalid}
}
export function parse(hash){
 if(!hash.startsWith('#build?'))return validate()
 const params=new URLSearchParams(hash.slice(7))
 if(params.get('v')!=='1')return {...validate(),invalid:['version']}
 params.delete('v')
 return validate(Object.fromEntries(params))
}
export function encode(build){
 const p=new URLSearchParams({v:'1'})
 for(const k of changes(build,defaults))p.set(k,build[k])
 return '#build?'+p
}
export class History{
 current=defaults
 past=[]
 future=[]
 commit(build,action){
  if(!changes(build,this.current).length)return
  if(action==='undo'){this.past.pop();this.future.push(this.current)}
  else{
   this.past.push(this.current)
   if(action==='redo')this.future.pop()
   else this.future=[]
  }
  this.current=Object.freeze({...build})
 }
}
