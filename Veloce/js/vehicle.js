import * as T from 'three'
import {defaults,partPath,partSlots,option} from './catalogue.js'
import {asset} from './assets.js'
import {tween,range} from './motion.js'
const finishes=['paint','brakes','upholstery','stitching']
function weave(){
 const c=document.createElement('canvas');c.width=c.height=64
 const g=c.getContext('2d')
 for(let y=0;y<64;y++)for(let x=0;x<64;x++){
  const q=(x>>3)+(y>>3)&3
  const v=q<2?126+(x%8)*9:210+(y%8)*6
  g.fillStyle='rgb('+[v,v,v]+')';g.fillRect(x,y,1,1)
 }
 const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(28,10);t.anisotropy=4;return t
}
export async function vehicle(scene,invalidate,progress){
 const car=(await asset('./assets/sera.glb',progress)).clone()
 const sets={},materials={},doors={},weaveMap=weave()
 function bind(g){
  g.traverse(o=>{
   if(!o.isMesh)return
   const m=o.material,n=m.name
   if(!materials[n]){
    const mat=materials[n]=m.clone()
    if(n==='paint'){
     materials[n]=new T.MeshPhysicalMaterial({name:n,color:m.color,metalness:.56,roughness:.23,clearcoat:1,clearcoatRoughness:.115,side:T.DoubleSide})
    }
    if(n==='glass'){mat.transparent=true;mat.opacity=.79;mat.depthWrite=false}
    if(n==='carbon')mat.map=weaveMap
    if(n==='instrument')mat.emissive.set('#a0dfff')
   }
   o.material=materials[n]
  })
 }
 bind(car)
 for(const k of partSlots){
  const nodes=[]
  car.traverse(o=>{
   if(!o.isMesh&&(o.name==='fit_'+k||o.name.startsWith('fit_'+k+'_')))nodes.push(o)
  })
  if(!nodes.length)throw Error('Missing assembly '+k)
  sets[k]={[defaults[k]]:nodes}
 }
 const fitted={...defaults}
 async function prepare(k,id){
  if(!sets[k]||sets[k][id])return
  const src=await asset(partPath(k,id))
  if(sets[k][id])return
  const nodes=src.getObjectByName('assembly').children.map(o=>o.clone())
  if(nodes.length!==sets[k][defaults[k]].length)throw Error('Incomplete '+k)
  for(const node of nodes){
   if(!car.getObjectByName(node.name.replace('fit_','mount_')))throw Error('Missing mount')
   bind(node)
  }
  sets[k][id]=nodes
 }
 function mount(k,id){
  if(fitted[k]===id)return
  for(const o of sets[k][fitted[k]])o.removeFromParent()
  for(const o of sets[k][id])car.getObjectByName(o.name.replace('fit_','mount_')).add(o)
  fitted[k]=id
 }
 function pose(k,amount,blade=amount){
  for(const obj of sets[k][fitted[k]]){
   const sign=obj.name.endsWith('l')||obj.name.endsWith('left')?1:-1
   obj.position.set(0,0,0)
   if(k==='wheels'||k==='mirrors'||k==='sides')obj.position.x=sign*amount*(k==='wheels'?.25:.104)
   else if(k==='rear'&&fitted[k]==='wing-fixed'){
    for(const child of obj.children)child.position.y=child.name==='blade'?blade*.27:amount*.13
   }else if(k==='front'||k==='diffuser')obj.position.z=amount*(k==='front'?.18:-.18)
   else obj.position.y=amount*.115
  }
 }
 function apply(b){
  for(const k of partSlots){pose(k,0);mount(k,b[k]);pose(k,0)}
  for(const k of finishes)materials[k].color.set(option(k,b[k]).color)
  materials.paint.roughness=b.paint==='argento'?.43:.23
  materials.paint.clearcoat=b.paint==='argento'?.32:1
  invalidate()
 }
 async function fit(k,id,signal){
  if(finishes.includes(k)){
   const mat=materials[k],color=mat.color.clone(),to=new T.Color(option(k,id).color)
   const rough=mat.roughness,coat=mat.clearcoat
   return tween(385,t=>{
    mat.color.lerpColors(color,to,t)
    if(k==='paint'){
     mat.roughness=T.MathUtils.lerp(rough,id==='argento'?.43:.23,t)
     mat.clearcoat=T.MathUtils.lerp(coat,id==='argento'?.32:1,t)
    }
    invalidate()
   },signal)
  }
  const wing=id==='wing-fixed',ms=wing?680:k==='wheels'?650:490
  return tween(ms,(_,t)=>{
   if(wing){
    const now=t*ms
    if(now<160)pose(k,range(now,0,160))
    else{mount(k,id);pose(k,1-range(now,160,400),1-range(now,400,680))}
   }else{
    if(t>=.5)mount(k,id)
    pose(k,t<.5?range(t,0,.5):1-range(t,.5,1))
   }
   invalidate()
  },signal)
 }
 function door(side,open){
  const node=car.getObjectByName('hinge_door_'+side)
  doors[side]?.abort()
  const ctrl=doors[side]=new AbortController(),from=node.rotation.y
  return tween(650,t=>{
   node.rotation.y=T.MathUtils.lerp(from,open?(side==='right'?1.12:-1.12):0,t)
   invalidate()
  },ctrl.signal)
 }
 function lights(on){
  for(const k of ['led','tail']){
   const m=materials[k];m.emissive.set(k==='led'?0xc7e5ff:0xff0000)
   m.emissiveIntensity=on?3.8:0
   if(k==='led')m.color.set(on?0xffffff:0x889199)
  }
  invalidate()
 }
 function debug(on){
  for(const m of Object.values(materials))m.wireframe=on
  car.traverse(o=>{
   if(/^(mount_|hinge_)/.test(o.name)&&!o.isMesh){
    if(!o.axes){o.axes=new T.AxesHelper(.36);o.add(o.axes)}
    o.axes.visible=on
   }
  })
  invalidate()
 }
 scene.add(car);apply(defaults);lights(true)
 return {car,prepare,apply,fit,door,lights,debug,materials}
}
