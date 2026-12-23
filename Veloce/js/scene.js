import * as T from 'three'
import {OrbitControls} from '../vendor/examples/jsm/controls/OrbitControls.js'
import {tween,reduced} from './motion.js'
const pi=Math.PI
const views={
 front:[.84,.163,1,0,.64,0],rear:[2.35,.23,1,0,.64,0],side:[pi/2,.12,1,0,.64,0],
 wheels:[1.32,.095,.31,.89,.415,1.408],roof:[.6,1.05,1.36,0,.64,0],detail:[1.08,.26,.36,.91,.83,.505],
 cabin:[pi+.115,.405,.045,-.398,.739,.085],seat:[-1.552,.115,.358,-.435,.665,-.255],
 seam:[-1.28,.15,.143,-.481,.62,-.292],driver:[-1.32,.21,.82,-.32,.663,-.038]
}
function background(name){
 const c=document.createElement('canvas');c.width=1920;c.height=1080
 const ctx=c.getContext('2d'),g=ctx.createLinearGradient(0,0,0,1080)
 const colors={
 Studio:['#111215','#27282a','#5e5c59','#89867f','#726e69','#4f4c49','#232325','#101114'],
 Daylight:['#67717e','#98a8b2','#bfcad1','#eae7de','#ded8cc','#b4aea3','#77797c','#40454c'],
 Night:['#05060b','#0b1121','#162236','#28364e','#293749','#1d2537','#0c101c','#05070e']
 }[name]
 ;[0,.25,.465,.544,.553,.625,.799,1].forEach((n,i)=>g.addColorStop(n,colors[i]))
 ctx.fillStyle=g;ctx.fillRect(0,0,1920,1080)
 ctx.save();ctx.scale(1,.57)
 const glow=ctx.createRadialGradient(1250,1020,30,1250,1020,1250)
 glow.addColorStop(0,'#fff4df21');glow.addColorStop(.55,'#11111644');glow.addColorStop(1,'#050609d9')
 ctx.fillStyle=glow;ctx.fillRect(0,0,1920,2000);ctx.restore()
 const pixels=ctx.getImageData(0,0,1920,1080)
 for(let i=0;i<pixels.data.length;i+=4){
  const k=(Math.random()-.5)*(i>1920*600*4?7:3)
  for(let j=0;j<3;j++)pixels.data[i+j]+=k
 }
 ctx.putImageData(pixels,0,0)
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t
}
function studio(renderer){
 const room=new T.Scene()
 room.background=new T.Color(.095,.095,.098)
 function panel(x,y,z,w,h,intensity){
  const m=new T.MeshBasicMaterial({color:new T.Color(intensity,intensity,intensity),side:T.DoubleSide})
  const o=new T.Mesh(new T.PlaneGeometry(w,h),m)
  o.position.set(x,y,z);o.lookAt(0,0,0);room.add(o)
 }
 panel(0,7,1,12,2.35,1.66)
 panel(5,3,0,13,.42,5.4)
 panel(6,1.24,0,10,.18,3.4)
 panel(-5,2,-1,10,2.6,4)
 panel(-2,2,-6,9,.58,5)
 panel(.5,1.5,6,7,1.3,2.2)
 panel(0,-4,0,18,18,.045)
 const pmrem=new T.PMREMGenerator(renderer)
 const env=pmrem.fromScene(room,.012,.1,50)
 pmrem.dispose();room.children.forEach(o=>{o.geometry.dispose();o.material.dispose()})
 return env.texture
}
function shadows(scene){
 const c=document.createElement('canvas');c.width=c.height=512
 const ctx=c.getContext('2d')
 function shade(x,z,w,h,blur,a){
  ctx.filter='blur('+blur+'px)'
  ctx.fillStyle='rgba(0,0,0,'+a+')'
  ctx.fillRect(x-w/2,z-h/2,w,h)
 }
 shade(256,256,288,320,29,.65);shade(256,256,235,300,11,.93)
 for(const x of [148,364])for(const z of [154,358])shade(x,z,39,34,4,1)
 const plane=new T.Mesh(new T.PlaneGeometry(4.2,7.2),new T.MeshBasicMaterial({transparent:true,map:new T.CanvasTexture(c),depthWrite:false}))
 plane.rotation.x=-pi/2;scene.add(plane)
 return plane
}
export function createScene(canvas){
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(29,1,.015,100)
 const renderer=new T.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'})
 renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping
 const controls=new OrbitControls(camera,canvas)
 controls.enablePan=false;controls.maxPolarAngle=pi/2-.026;controls.minPolarAngle=.085
 controls.zoomSpeed=.62;controls.rotateSpeed=.61
 let manual=false,story=false
 let pending=false,dirty=true,flight,view='front',mode='home',light='Studio',afterDraw,ready=false
 const fill=new T.HemisphereLight(0xfff8ef,0x817976,.85)
 const key=new T.DirectionalLight(0xffeee2,1.5)
 const rim=new T.DirectionalLight(0xfffaff,2.3)
 const cabinLight=new T.PointLight(0xffedd8,.27,1.75)
 cabinLight.position.set(-.18,1.092,-.19)
 scene.add(cabinLight)
 const glint=new T.PointLight(0xfff8f0,0,5)
 key.position.set(4,6,3);rim.position.set(-4,2,-3);scene.add(fill,key,rim,glint)
 scene.environment=studio(renderer)
 const floor=shadows(scene)
 let lastFrame=0,slow=0,restoreTimer,fullRatio=1,motionRatio=1
 // Drop render resolution only after consecutive slow frames. Restore on idle.
 function renderFrame(){
  const now=performance.now(),elapsed=now-lastFrame
  if(elapsed>550)slow=0
  else if(elapsed>39)slow++
  else if(elapsed<24)slow=0
  if(slow>=2){
   motionRatio=Math.max(.5,Math.min(motionRatio,fullRatio*Math.sqrt(32/elapsed)))
   slow=0
  }
  lastFrame=now
  if(motionRatio!==renderer.getPixelRatio())renderer.setPixelRatio(motionRatio)
  renderer.render(scene,camera);afterDraw?.()
  clearTimeout(restoreTimer)
  if(motionRatio<fullRatio)restoreTimer=setTimeout(()=>{
   if(document.hidden||pending||renderer.getContext().isContextLost())return
   motionRatio=fullRatio;lastFrame=0;slow=0
   renderer.setPixelRatio(fullRatio)
   renderer.render(scene,camera);afterDraw?.()
  },360)
 }
 function invalidate(){
  dirty=true
  if(pending||document.hidden||!ready)return
  pending=true
  requestAnimationFrame(()=>{
   pending=false
   if(document.hidden||!dirty)return
   dirty=false;renderFrame()
  })
 }
 function lighting(name){
  light=name;scene.background?.dispose();scene.background=background(name)
  const day=name==='Daylight',night=name==='Night'
  scene.environmentIntensity=night?.48:day?1.22:.84
  floor.material.opacity=night?.82:.98
  fill.intensity=night?.32:day?1.5:.74
  key.intensity=night?.61:day?2.7:1.46
  key.color.set(night?0xb3ceff:0xfff5ec)
  rim.color.set(night?0x92baff:0xfff8ee)
  scene.environmentRotation.y=night?-.37:day?.62:0
  renderer.toneMappingExposure=night?.78:day?1.19:1
  invalidate()
 }
 lighting('Studio')
 let width=1,height=1
 function projection(cam,w,h,home){
  const a=w/h
  cam.aspect=a
  const span=Math.max(home?(a<1.22?5.45:6.44):5.9,a*(home?3.55:2.83))
  cam.fov=2*Math.atan(span/(20*a))*180/pi
  cam.clearViewOffset()
  if(home)cam.setViewOffset(w,h,-w*(a>1.22?.066:0),-h*(a>1.22?.026:.02),w,h)
  if(cam===camera&&view==='cabin')cam.fov=Math.min(85,Math.max(64,84/a))
  cam.updateProjectionMatrix()
 }
 function resize(){
  width=canvas.clientWidth;height=canvas.clientHeight
  if(!width||!height)return
  fullRatio=motionRatio=Math.min(devicePixelRatio,width<760?1.55:1.8)
  renderer.setPixelRatio(fullRatio)
  renderer.setSize(width,height,false)
  projection(camera,width,height,mode==='home')
  invalidate()
 }
 new ResizeObserver(resize).observe(canvas)
 function stop(){flight?.abort()}
 function move(id,instant=false,restore){
  stop();flight=new AbortController()
  const start=pose()
  view=id;manual=false
  projection(camera,width,height,mode==='home')
  const [yaw,pitch,scale,x,y,z]=views[id]
  const target=restore?.target||new T.Vector3(x,y,z),end=restore?.sphere||new T.Spherical(10*scale,pi/2-pitch,yaw)
  let delta=end.theta-start.sphere.theta
  delta=Math.atan2(Math.sin(delta),Math.cos(delta))
  const inside=id==='cabin'
  controls.enabled=!inside
  controls.minDistance=inside?.42:id==='seam'?1.38:['wheels','detail','seat'].includes(id)?2.2:5
  controls.maxDistance=15
  const step=t=>{
   const b=start.sphere.clone()
   b.theta+=delta*t;b.phi+=(end.phi-b.phi)*t;b.radius+=(end.radius-b.radius)*t
   if(Math.abs(delta)>1&&start.sphere.radius<6)b.radius+=Math.sin(pi*t)*2
   controls.target.lerpVectors(start.target,target,t)
   camera.position.setFromSpherical(b).add(controls.target)
   if(inside&&start.view==='driver'){
    const path=new T.CatmullRomCurve3([
     new T.Vector3().setFromSpherical(start.sphere).add(start.target),
     new T.Vector3(-2.75,1.12,-.4),new T.Vector3(-1.14,.96,-.31),
     new T.Vector3().setFromSpherical(end).add(target)
    ])
    camera.position.copy(path.getPoint(t))
   }
   camera.lookAt(controls.target)
   if(t===1)controls.update()
   invalidate()
  }
  if(instant||reduced.matches){step(1);return Promise.resolve(true)}
  return tween(720,step,flight.signal)
 }
 function pose(){return {target:controls.target.clone(),sphere:new T.Spherical().setFromVector3(camera.position.clone().sub(controls.target)),view}}
 function nudge(yaw,pitch,zoom=1){
  if(view==='cabin')return
  stop()
  const s=pose().sphere;s.theta+=yaw;s.phi+=pitch;s.radius*=zoom
  camera.position.setFromSpherical(s).add(controls.target);controls.update();invalidate()
 }
 controls.addEventListener('start',()=>{manual=true;stop()})
 canvas.addEventListener('wheel',e=>{if(story)e.stopImmediatePropagation()},{capture:true,passive:true})
 canvas.addEventListener('pointerdown',e=>{if(story&&e.pointerType==='touch')e.stopImmediatePropagation()},true)
 controls.addEventListener('change',invalidate)
 document.addEventListener('visibilitychange',invalidate)
 function sweep(){
  if(reduced.matches||camera.position.distanceTo(controls.target)<6)return
  tween(940,t=>{glint.position.set(1.6,2.08,3.5-t*7);glint.intensity=6*Math.sin(pi*t);invalidate()})
 }
 function inspectPoint(car,x,y){
  const ray=new T.Raycaster()
  ray.setFromCamera(new T.Vector2(2*x-1,1-2*y),camera)
  const hit=ray.intersectObject(car,true).find(h=>h.object.isMesh)
  if(!hit)return 'front'
  let node=hit.object
  while(node){
   const name=node.name
   if(name.includes('wheels')||name.startsWith('brake_'))return 'wheels'
   if(name.startsWith('fit_roof'))return 'roof'
   if(name.startsWith('fit_mirrors'))return 'detail'
   if(name.startsWith('fit_seats'))return 'seat'
   node=node.parent
  }
  return hit.point.z<-.55?'rear':hit.point.y>1.05?'roof':hit.point.z>.8?'front':'side'
 }
 function capture(w=1920,h=1080,hero=false,type='image/png'){
  const cam=camera.clone()
  const pos=pose()
  if((pos.sphere.radius<9.9||pos.target.distanceTo(new T.Vector3(0,.64,0))>.05)&&!hero){
   pos.sphere.radius=10
   cam.position.setFromSpherical(pos.sphere).add(new T.Vector3(0,.64,0));cam.lookAt(0,.64,0)
  }
  projection(cam,w,h,hero)
  const out=document.createElement('canvas');out.width=w;out.height=h
  const ctx=out.getContext('2d')
  const target=new T.WebGLRenderTarget(w,h,{samples:4,colorSpace:T.SRGBColorSpace})
  const prev=renderer.getRenderTarget()
  try{
   renderer.setRenderTarget(target);renderer.render(scene,cam)
   const pixels=new Uint8Array(w*h*4)
   renderer.readRenderTargetPixels(target,0,0,w,h,pixels)
   const image=ctx.createImageData(w,h)
   for(let j=0;j<h;j++)image.data.set(pixels.subarray(j*w*4,(j+1)*w*4),(h-j-1)*w*4)
   ctx.putImageData(image,0,0)
   return out.toDataURL(type,.88)
  }finally{renderer.setRenderTarget(prev);target.dispose();invalidate()}
 }
 resize();move('front',true)
 return {scene,camera,renderer,invalidate,move,pose,nudge,stop,lighting,sweep,capture,inspectPoint,
  get manual(){return manual},
  exploring(on){story=on;canvas.style.touchAction=on?'pan-y':'none'},
  layout(m){mode=m;resize()},ready(fn){afterDraw=fn;ready=true;invalidate()},get light(){return light}}
}
