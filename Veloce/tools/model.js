function fascia(p){
 // Conform the apertures and their trim to the curved bumper.
 const patch=(z,m,coords,d=.008)=>{
  const path=(u,v)=>{
   const a=mix(coords[0][0],coords[1][0],u),b=mix(coords[2][0],coords[3][0],u)
   const q=face(z,mix(a,b,v),mix(mix(coords[0][1],coords[1][1],u),mix(coords[2][1],coords[3][1],u),v))
   q[2]+=Math.sign(z)*d;return q
  }
  grid(p,m,24,6,path);return path
 }
 const strip=(fn,v,m,r)=>line(p,m,Array.from({length:17},(_,i)=>fn(i/16,v)),r)
 const mouth=patch(2.33,'gap',[[-.515,.442],[.515,.442],[-.615,.927],[.615,.927]])
 for(let i=1;i<8;i++)strip(mouth,i/8,'gun',.004)
 for(let j=-15;j<=15;j++){
  const u=.5+j/32;line(p,'black',[mouth(u,.04),mouth(u,.5),mouth(u,.99)],.004,5)
 }
 strip(mouth,0,'black',.009)
 for(const s of sides){
  const vent=patch(2.33,'gap',[[s*.615,.459],[s*.94,.354],[s*.69,.91],[s*.892,.91]])
  for(const v of [.18,.46,.74])strip(vent,v,'black',.011)
  const led=patch(2.33,'black',[[s*.421,.148],[s*.965,.04],[s*.536,.311],[s*.944,.228]],.012)
  for(const v of [.085,.78])strip(led,v,'led',v>.5?.004:.008)
  for(let j=0;j<5;j++)line(p,'chrome',[led(.33+j*.125,.21),led(.38+j*.125,.59)],.007,3)
  line(p,'black',[top(2.327,.97,s),top(2.29,.965,s),top(2.2,.949,s),top(2.06,.93,s)],.017)
  line(p,'led',[top(2.32,.963,s),top(2.25,.961,s),top(2.1,.938,s)],.006)
  line(p,'chrome',[[0,.514,2.348],[.025*s,.533,2.342],[.045*s,.542,2.342]],.005)
  for(const x of [.53,.69]){
   ring(p,'chrome',.06,.01,s*x,.257,-2.278,0)
   bulb(p,'gap',[s*x,.257,-2.27],[.056,.056,.021])
  }
 }
 const rear=patch(-2.27,'black',[[-.992,.098],[.992,.098],[-.925,.268],[.925,.268]],.015)
 strip(rear,.36,'tail',.011)
 for(const s of sides)line(p,'tail',[rear(.5+s*.27,.7),rear(.5+s*.39,.7),rear(.5+s*.47,.7)],.006)
 patch(-2.27,'gap',[[-.38,.42],[.38,.42],[-.4,.706],[.4,.706]])
 box(p,'gun',[0,.452,-2.318],[.448,.104,.01])
 for(const s of sides)line(p,'alloy',[[0,.574,-2.319],[s*.048,.61,-2.324]],.005)
}
const roofPoint=(u,t)=>[.634*u,1.274+.045*(1-u*u)+.03*sin(PI*t),mix(-.878,-.064,t)]
function cabin(p){
 for(const s of sides){
  const wind=(u,t)=>{
   const [x,y,z]=roofPoint(u,s>0?1:0)
   return [mix(x,.818*u,t),mix(y,s>0?.813+.048*u*u:.875+.054*u*u,t)+.036*sin(PI*t),
    mix(z,s>0?.858-.093*u*u:-1.768+.24*u*u,t)+s*.035*sin(PI*t)]
  }
  grid(p,'glass',32,14,(u,t)=>wind(u*2-1,t))
  for(const k of sides){
   line(p,'paint',Array.from({length:10},(_,i)=>wind(k,i/9)),s>0?.024:.045)
   line(p,'black',Array.from({length:10},(_,i)=>wind(k*.962,i/9)),.009)
   if(s<0){
    grid(p,'paint',12,16,(u,t)=>{
     const [x,y,z]=wind(k,t)
     return [x+k*.065*u*sin(PI*t),y-.009*u+u*.011*sin(t*PI),mix(z,mix(-.873,-.986,t),u)]
    })
   }
  }
  line(p,'paint',Array.from({length:16},(_,i)=>roofPoint(s,i/15)),.027)
  line(p,'black',Array.from({length:16},(_,i)=>wind(i/7.5-1,1)),.01)
 }
 box(p,'leather',[0,.508,-1.004],[1.64,.71,.074])
 box(p,'leather',[0,.489,.82],[1.615,.659,.08])
 box(p,'upholstery',[0,.586,.504],[1.57,.215,.365])
 bulb(p,'leather',[0,.718,.552],[.84,.088,.291])
 box(p,'black',[0,.684,.305],[1.541,.111,.054])
 box(p,'chrome',[0,.632,.276],[1.55,.009,.005])
 for(let i=0;i<7;i++)box(p,'instrument',[-.148+i*.048,.684,.272],[.032,.014,.009])
 for(const x of [-.531,-.367]){
  ring(p,'alloy',.071,.007,x,.724,.268,0)
  ring(p,'instrument',.061,.002,x,.724,.266,0)
  box(p,'tail',[x,.726,.262],[.005,.091,.005],0,0,-.59)
 }
 box(p,'leather',[0,.325,-.024],[.236,.305,1.51])
 box(p,'gun',[0,.486,-.066],[.206,.022,.709])
 bulb(p,'chrome',[0,.536,.113],[.04,.055,.034])
 for(const s of sides)box(p,'black',[s*.847,.175,-.082],[.183,.099,1.845])
 group(p,'mount_steering',-.45,.706,.083)
 group(p,'mount_seats')
 group(p,'mount_roof')
}
function wheel(p,s,id){
 const sport=id==='forgiata',r=sport?.268:.254,metal=sport?'bronze':id==='turbine'?'gun':'alloy'
 grid(p,'rubber',68,16,(f,v)=>{
  const a=f*tau,b=v*tau,rad=(.354+r)/2+(.354-r)/2*Math.sign(cos(b))*pow(abs(cos(b)),.57)
  return [.137*Math.sign(sin(b))*pow(abs(sin(b)),.54),rad*cos(a),rad*sin(a)]
 })
 for(const b of [-.074,0,.074])ring(p,'gap',.352,.0035,b)
 for(const rad of [r+.012,.32,.328])ring(p,'rubber',rad,.002,s*.135)
 for(const sign of sides)ring(p,metal,r-.005,.01,sign*.131)
 grid(p,'gun',56,1,(u,t)=>[mix(-.13,.13,t),(r-.012)*cos(u*tau),(r-.012)*sin(u*tau)])
 const count=sport?7:id==='turbine'?15:5
 for(let i=0;i<count;i++){
  const a=i*tau/count
  for(const d of (id==='turbine'?[1]:sides)){
   const skew=id==='turbine'?.36:d*(sport?.153:.21)
   const x=s*.123,y=.054*cos(a),z=.054*sin(a)
   const y2=(r-.008)*cos(a+skew),z2=(r-.008)*sin(a+skew)
   const len=Math.hypot(y2-y,z2-z)
   box(p,metal,[x,(y+y2)/2,(z+z2)/2],[.031,len+.014,sport?.016:.023],Math.atan2(z2-z,y2-y),0,-s*.09)
   box(p,'chrome',[s*.139,(y+y2)/2,(z+z2)/2],[.003,len,.004],Math.atan2(z2-z,y2-y),0,-s*.09)
  }
 }
 cyl(p,metal,.071,.049,s*.11)
 cyl(p,'gap',.036,.012,s*.141)
 ring(p,metal,.035,.003,s*.147)
 for(let j=0;j<5;j++)cyl(p,'black',.008,.008,s*.135,.052*cos(j*tau/5),.052*sin(j*tau/5),10)
 for(const k of sides)line(p,'alloy',[[s*.148,-.016,0],[s*.148,.014,k*.019]],.003,3)
}
function seats(p,sport){
 for(const s of sides){
  const x=.445*s
  bulb(p,sport?'carbon':'leather',[x,.661,-.522],[.293,.419,.102],-.192)
  bulb(p,'upholstery',[x,.657,-.447],[.25,.348,.088],-.192)
  bulb(p,'upholstery',[x,.337,-.192],[.266,.104,.371])
  for(const d of sides){
   bulb(p,'leather',[x+.224*d,.638,-.379],[sport?.096:.064,.326,.127],-.192)
   bulb(p,'leather',[x+.228*d,.389,-.19],[.056,.081,.331])
   for(let j=0;j<21;j++)box(p,'stitching',[x+d*.167,.484+j*.022,-.28-j*.0044],[.004,.013,.004],-.192)
   line(p,'stitching',[[x+d*.178,.396,-.36],[x+d*.178,.43,-.19],[x+d*.178,.4,.053]],.003)
  }
  bulb(p,'leather',[x,1.015,-.565],[sport?.205:.153,.141,.085],-.15)
  bulb(p,'upholstery',[x,1.019,-.519],[.135,.114,.06],-.15)
  if(sport)for(const d of sides)bulb(p,'gap',[x+.106*d,.888,-.426],[.06,.031,.031])
 }
}
function assembly(k,id){
 const root=group(null,'assembly')
 const mount=(tag='')=>group(root,'fit_'+k+tag)
 if(k==='wheels')for(const [name,s] of hubs)wheel(mount('_'+name),s,id)
 if(k==='mirrors')for(const s of sides)bulb(mount('_'+doorName(s)),id==='carbon'?id:'paint',[0,0,.022],[.124,.059,.074])
 if(k==='rear'){
  const wing=id==='wing-fixed',h=wing?.237:id==='lip'?.019:.096
  const base=mount(),blade=group(base,'blade'),m=id==='lip'?'paint':'carbon'
  if(wing)for(const s of sides){
   const leg=group(base,'support_'+doorName(s))
   box(leg,'carbon',[s*.406,.099,.007],[.027,.248,.088],-.306)
   box(leg,'black',[s*.406,.003,.044],[.098,.024,.144])
   box(blade,'carbon',[s*.879,h,.046],[.022,.113,.283],.13)
  }

  grid(blade,m,32,20,(u,t)=>{
   const x=(2*u-1)*(wing?.884:.824),a=tau*t
   return [x,h+.018*cos(a)+.019*x*x-.024*sin(a),.134*sin(a)+x*x*.126-(wing?.044:.025)]
  })
  for(const k of sides)grid(blade,m,1,20,(u,t)=>{
   const x=k*(wing?.884:.824),a=tau*t
   return [x,h+u*(.018*cos(a)-.024*sin(a))+.019*x*x,.134*sin(a)*u+x*x*.126-(wing?.044:.025)]
  })
  if(!wing)grid(blade,m,32,5,(u,t)=>{const x=(u*2-1)*.814;return [x,mix(-.06,h,t)+.015*x*x,.113*(1-t)+.126*x*x]})
 }
 if(k==='roof'){
  const q=mount()
  grid(q,id==='painted'?'paint':id,24,12,(f,t)=>roofPoint(2*f-1,t))
  if(id!=='glass')grid(q,'leather',16,10,(f,t)=>{const [x,y,z]=roofPoint(2*f-1,t);return [x,y-.028,z]})
 }
 if(k==='front'){
  const extra=id!=='standard',q=mount()
  grid(q,extra?'carbon':'black',44,12,(u,v)=>{
   const x=(u*2-1)*(extra?.94:.807),a=v*tau
   return [x,.137+.021*cos(a),2.182-.286*x*x+sin(a)*(extra?.261:.174)]
  })
  if(extra)for(const s of sides)box(q,'carbon',[s*.923,.182,1.975],[.024,.119,.29],.08)
 }
 if(k==='sides')for(const s of sides){
  const extra=id!=='standard'
  box(mount('_'+doorName(s)),extra?'carbon':'black',[s*(extra?.963:.902),.14,-.014],[extra?.171:.135,.053,2.08])
 }
 if(k==='diffuser'){
  const q=mount(),m=id==='standard'?'black':'carbon'
  box(q,m,[0,.143,-2.076],[1.648,.064,.374])
  for(let i=-3;i<=3;i++)box(q,m,[.123*i,.163,-2.165],[.018,id==='standard'?.078:.143,id==='standard'?.291:.481],.18)
 }
 if(k==='seats')seats(mount(),id==='sports')
 if(k==='steering'){
  const q=mount(),m=id==='leather'?'leather':'suede'
  ring(q,m,.17,.021,0,0,0,0)
  ring(q,'stitching',.158,.003,0,0,-.016,0)
  for(const a of [0,PI,1.5*PI])box(q,m==='suede'?'carbon':'alloy',[.098*cos(a),.098*sin(a),0],[.149,.034,.022],0,0,a)
  bulb(q,'leather',[0,0,0],[.071,.061,.042])
  box(q,'tail',[0,.17,0],[.012,.038,.044])
 }
 return root
}
function optimize(p){
 const batches=new Map()
 for(const o of [...p.children]){
  if(!o.isMesh){optimize(o);continue}
  o.updateMatrix()
  const g=o.geometry.applyMatrix4(o.matrix)
  if(!batches.has(o.material))batches.set(o.material,[])
  batches.get(o.material).push(g)
  p.remove(o)
 }
 for(const [mat,list] of batches){
  const g=mergeGeometries(list)
  const m=new T.Mesh(g,mat);m.name=p.name+'_'+mat.name;p.add(m)
 }
}
export function make(k,id){
 if(k){const q=assembly(k,id);optimize(q);return q}
 const p=group(null,'Sera_GT')
 shell(p);fascia(p);cabin(p)
 for(const [name,s,z] of hubs){
  const x=s*(z>0?.86:.885)
  group(p,'mount_wheels_'+name,x,.355,z)
  const brake=group(p,'brake_'+name,x,.355,z)
  cyl(brake,'disc',.211,.025,s*.065)
  for(const r of [.122,.154,.19,.205])ring(brake,'gun',r,.001,s*.078)
  for(let i=0;i<28;i++)cyl(brake,'gap',.005,.004,s*.079,.177*cos(tau*i/28),.177*sin(tau*i/28),6)
  box(brake,'brakes',[s*.072,.042,-.155],[.062,.191,.074],-.25)
 }
 for(const s of sides)group(p,'mount_sides_'+doorName(s))
 group(p,'mount_rear',0,.852,-2.107)
 group(p,'mount_front');group(p,'mount_diffuser')
 for(const k of partSlots){
  const a=assembly(k,defaults[k])
  for(const o of [...a.children])p.getObjectByName(o.name.replace('fit_','mount_')).add(o)
 }
 optimize(p);return p
}

import * as T from 'three'
import {mergeGeometries} from '../vendor/examples/jsm/utils/BufferGeometryUtils.js'
import {defaults,partSlots} from '../js/catalogue.js'
const {sin,cos,PI,abs,sqrt,max,min,pow}=Math,tau=2*PI
const mix=(a,b,f)=>a+(b-a)*f,sides=[-1,1]
const palette={
 paint:[0xaa0a15,.24,.54],black:[0x101013,.34,.3],gap:[0x040407,.73,0],glass:[0x12212b,.15,.36],
 leather:[0x242325,.72,0],upholstery:[0x242325,.69,0],stitching:[0x626060,.6,0],
 chrome:[0xdfe1e2,.19,.95],alloy:[0xc3c6c9,.26,.82],gun:[0x414147,.27,.74],bronze:[0xb9875f,.28,.84],
 rubber:[0x18181b,.74,0],carbon:[0x27272a,.33,.58],disc:[0x787575,.41,.8],brakes:[0x38383c,.38,.45],
 led:[0xeeffff,.16,.2],tail:[0xd5080c,.19,.35],instrument:[0xc6eeff,.2,.25],suede:[0x101014,.95,0]
}
const mats={}
for(const [name,[color,roughness,metalness]] of Object.entries(palette))
 mats[name]=new T.MeshStandardMaterial({color,roughness,metalness,side:T.DoubleSide,name})
function group(p,name,...pos){
 const g=new T.Group();g.name=name;if(pos.length)g.position.set(...pos);p?.add(g);return g
}
function mesh(p,geo,m,x=0,y=0,z=0,rx=0,ry=0,rz=0){
 const a=new T.Mesh(geo,mats[m]);a.position.set(x,y,z);a.rotation.set(rx,ry,rz);p.add(a);return a
}
function box(p,m,pos,size,...r){return mesh(p,new T.BoxGeometry(...size),m,...pos,...r)}
function bulb(p,m,pos,size,rx=0){
 const g=new T.SphereGeometry(1,24,14);g.scale(...size);return mesh(p,g,m,...pos,rx)
}
function ring(p,m,r,t,x=0,y=0,z=0,axis=PI/2,n=64){
 return mesh(p,new T.TorusGeometry(r,t,8,n),m,x,y,z,0,axis)
}
function cyl(p,m,r,w,x=0,y=0,z=0,n=56){
 return mesh(p,new T.CylinderGeometry(r,r,w,n),m,x,y,z,0,0,PI/2)
}
function line(p,m,pts,r=.004,n=20){
 const path=new T.CatmullRomCurve3(pts.map(a=>new T.Vector3(...a)))
 return mesh(p,new T.TubeGeometry(path,n,r,6),m)
}
function grid(p,m,n,l,fn){
 const a=[],idx=[],uv=[]
 for(let j=0;j<=l;j++)for(let i=0;i<=n;i++){
  const k=j*(n+1)+i
  a.push(...fn(i/n,j/l));uv.push(i/n,j/l)
  if(i<n&&j<l)idx.push(k,k+n+1,k+1,k+1,k+n+1,k+n+2)
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(a,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 g.setIndex(idx);g.computeVertexNormals();return mesh(p,g,m)
}
const stations=[
 [-2.27,.907,.807,.796],[-2.1,.986,.85,.87],[-1.76,1.021,.865,.926],
 [-1.42,1.036,.867,.951],[-1.04,1.002,.859,.912],[-.52,.962,.846,.858],
 [.26,.951,.824,.838],[.85,.973,.804,.848],[1.38,1.005,.755,.873],
 [1.66,1,.713,.851],[2.04,.964,.637,.735],[2.33,.858,.557,.591]]
function curve(z,i){
 let j=0
 while(j<stations.length-2&&stations[j+1][0]<z)j++
 const a=stations[j],b=stations[j+1],h=b[0]-a[0],t=max(0,min(1,(z-a[0])/h))
 const slope=k=>{
  const l=stations[max(k-1,0)],r=stations[min(k+1,stations.length-1)]
  return (r[i]-l[i])/(r[0]-l[0])
 }
 return mix(a[i],b[i],t*t*(3-2*t))+h*t*(1-t)*((1-t)*slope(j)-t*slope(j+1))
}
const w=z=>curve(z,1),belt=z=>curve(z,3)
const bend=(x,z)=>z-.248*x*x*pow(max(0,(z-1.82)/.51),2)+.139*x*x*pow(max(0,(-z-1.84)/.43),2)
function top(z,u,s){
 const b=belt(z),h=curve(z,2),x=s*w(z)*.96*u
 const y=h+(b-h)*u*u*(3-2*u)+.024*sin(PI*u)+.035*Math.exp(-pow((u-.835)/.114,2))-.02*pow(u,14)
 return [x,y,bend(x,z)]
}
function side(z,t,s,arched=false){
 const bottom=arched?.355+sqrt(max(0,.393**2-(abs(z)-1.425)**2)):.155
 const y=mix(top(z,1,s)[1],bottom,t)
 const q=(belt(z)-y)/.7
 const flare=Math.exp(-pow((abs(z)-1.425)/.47,4))
 const x=s*w(z)*(.96+(.047*sin(min(1,q*3)*PI/2)-.006*q-.054*pow(q,2)-.045*(1-flare)*pow(sin(PI*q),2)+.022*flare*q)*min(t*18,1))
 return [x,y,bend(x,z)]
}
function face(z,u,t){
 const [x,h,Z]=top(z,abs(u),Math.sign(u))
 const X=x+u*(side(z,t,1)[0]-.96*w(z))
 return [X,mix(h,.155,t),bend(X,z)+Math.sign(z)*(.033*sin(t*PI)*(1-u**8))]
}
const hubs=[['fl',1,1.425],['fr',-1,1.425],['rl',1,-1.425],['rr',-1,-1.425]]
const doorName=s=>s<0?'right':'left'
const limits=[-2.27,-1.818,-1.032,-.975,.818,1.032,1.818,2.33]
function shell(p){
 for(const s of sides){
  const door=group(p,'hinge_door_'+doorName(s),s*.931,.505,.818)
  const local=group(door,'door_'+doorName(s),-s*.931,-.505,-.818)
  for(let i=0;i<limits.length-1;i++){
   const a=limits[i],b=limits[i+1],d=i===3,root=d?local:p,arch=i===1||i===5
   const steer=u=>arch?mix(a,b,(1-cos(u*PI))/2):mix(a,b,u)
   grid(root,'paint',28,14,(f,t)=>side(steer(f),t,s,arch))
   grid(root,'paint',28,22,(f,t)=>top(steer(f),d?.847+.153*t:t,s))
  }
  for(const z of [-.975,.818])line(p,'gap',[...[1,.85,.62,.38,.18,.07,0].map(t=>side(z,t,s)),top(z,.928,s),top(z,.83,s)],.0035)
  for(const z0 of [-1.425,1.425]){
   const lip=u=>side(z0-.393*cos(u*PI),1,s,true)
   grid(p,'gap',64,3,(f,t)=>{const [x,y,z]=lip(f);return [mix(x,.64*s,t),y,z]})
   line(p,'paint',Array.from({length:33},(_,i)=>lip(i/32)),.009,64)
   cyl(p,'gap',.392,.042,s*.66,.355,z0)
   for(const k of sides)box(p,'gap',[s*.808,.253,z0+k*.398],[.308,.2,.015])
  }
  line(p,'gap',[[.82,.63],[1.1,.62],[1.6,.6],[2.06,.55],[2.27,.46]].map(([z,u])=>top(z,u,s)),.003)
  line(p,'paint',[[.83,.69],[1.1,.685],[1.58,.675],[2.02,.66],[2.22,.624]].map(([z,u])=>top(z,u,s)),.006)
  line(local,'gun',[-.81,-.76,-.67,-.61].map(z=>side(z,.18,s)),.012)
  grid(local,'black',16,6,(u,v)=>{
   const [x,y,z]=side(.39+u*.409,.32+.08*u+v*(.017+.077*u),s)
   return [x+s*.004,y,z]
  })
  line(local,'chrome',[.44,.55,.66,.78].map(z=>side(z,.323+(z-.39)*.19,s)),.003)
  box(local,'leather',[s*.84,.507,-.08],[.09,.588,1.763])
  box(local,'upholstery',[s*.786,.56,-.08],[.04,.244,1.61])
  box(local,'black',[s*.742,.494,-.04],[.096,.065,.65])
  box(local,'alloy',[s*.75,.633,.27],[.035,.03,.17])
  line(local,'stitching',[[s*.763,.656,-.85],[s*.763,.656,.21],[s*.763,.58,.68]],.003)
  for(const z of [-.967,.809])box(local,'black',[s*.869,.51,z],[.106,.65,.016])
  line(local,'black',[[.87*s,.82,.575],[1.018*s,.906,.542],[1.067*s,.93,.51]],.022)
  bulb(local,'chrome',[1.106*s,.94,.474],[.108,.048,.021])
  group(local,'mount_mirrors_'+doorName(s),1.106*s,.94,.51)
  const win=(f,t)=>{
   const a=mix(-.974,-.86,t),b=mix(.769,-.071,t),z=mix(a,b,f)
   return [s*(.803-.171*t+.024*sin(PI*t)),mix(belt(z)+.004,1.256+.024*sin(f*PI),t),z]
  }
  grid(local,'glass',20,8,win)
  for(const v of [0,1]){
   line(local,'black',Array.from({length:11},(_,i)=>win(i/10,v)),.012)
   line(local,'black',Array.from({length:11},(_,i)=>win(v,i/10)),.012)
  }
  line(local,'chrome',Array.from({length:10},(_,i)=>win(i/9,0)),.004)
 }
 box(p,'gap',[0,.139,0],[1.52,.086,3.96])
 for(const z of [-2.27,2.33])grid(p,'paint',64,14,(f,t)=>face(z,2*f-1,t))
}
