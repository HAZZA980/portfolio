from playwright.sync_api import sync_playwright
from pathlib import Path
import os,json
with sync_playwright() as pw:
 b=pw.chromium.launch(args=['--enable-unsafe-swiftshader'])
 results={}
 for w,h,dpr in [(1440,900,1),(390,844,3)]:
  p=b.new_page(viewport={'width':w,'height':h},device_scale_factor=dpr)
  p.goto(os.environ['VELOCE_URL']+'tools/preview.html')
  p.wait_for_selector('body[data-loaded]',state='attached')
  data=p.evaluate("""async()=>{
   const cat=await import('../js/catalogue.js')
   const gl=stage.renderer.getContext()
   const info=gl.getExtension('WEBGL_debug_renderer_info')
   const stats={gpu:info?gl.getParameter(info.UNMASKED_RENDERER_WEBGL):'unavailable'}
   const tick=()=>new Promise(r=>requestAnimationFrame(r))
   await model.prepare('rear','wing-fixed')
   for(const action of ['orbit','fit','light']){
    await tick()
    const frames=[],start=performance.now()
    let prev=start
    if(action==='fit')model.fit('rear','wing-fixed')
    if(action==='light')stage.sweep()
    do{
     if(action==='orbit')stage.nudge(.05,0)
     await tick()
     const now=performance.now()
     frames.push(now-prev);prev=now
    }while(prev-start<(action==='orbit'?1800:action==='fit'?650:900))
    stats[action]={frames:frames.length,elapsed:Math.round(prev-start),fps:+(frames.length*1000/(prev-start)).toFixed(1),meanMs:+((prev-start)/frames.length).toFixed(1)}
   }
   return stats
  }""")
  results[str(w)+'x'+str(h)]=data
  print(w,data)
  p.close()
 b.close()
 Path('portfolio/performance.json').write_text(json.dumps(results,indent=2))
