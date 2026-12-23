export const reduced=matchMedia('(prefers-reduced-motion: reduce)')
const ease=t=>t*t*(3-2*t)
export function tween(ms,draw,signal){
 return new Promise(resolve=>{
  const start=performance.now()
  function frame(now){
   if(signal?.aborted)return resolve(false)
   const t=reduced.matches?1:Math.min(1,Math.max(0,(now-start)/ms))
   draw(ease(t),t)
   if(t<1)requestAnimationFrame(frame)
   else resolve(true)
  }
  frame(start)
 })
}
export const range=(v,start,end)=>1-(1-Math.min(1,Math.max(0,(v-start)/(end-start))))**3
