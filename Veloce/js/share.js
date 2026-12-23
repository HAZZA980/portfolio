import {encode,validate} from './build.js'
export function link(b){
 const url=new URL(location.href);url.hash=encode(b);return url.href
}
const key='veloce.v1'
export function read(){
 try{
  const items=JSON.parse(localStorage.getItem(key)||'[]')
  if(!Array.isArray(items))return []
  return items.slice(0,5).map(({name,build,date,img})=>({
   name:String(name).slice(0,42),date:Number(date),build:validate(build).build,
   img:/^data:image\/jpeg;base64,[a-z0-9+/=]+$/i.test(img)?img:''
  }))
 }catch{return []}
}
export function write(items){
 if(items.length>5)throw Error('You can save up to five builds.')
 localStorage.setItem(key,JSON.stringify(items))
}
export function escape(s){
 const node=document.createElement('span');node.textContent=s
 return node.innerHTML.replaceAll('"','&quot;')
}
