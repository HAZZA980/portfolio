"""Render each catalogue option from the editable product scene."""
from pathlib import Path
from PIL import Image,ImageDraw,ImageFont
from playwright.sync_api import sync_playwright
import math,io,os
root=Path('portfolio')
with sync_playwright() as pw:
 b=pw.chromium.launch(args=['--enable-unsafe-swiftshader'])
 p=b.new_page(viewport={'width':960,'height':600},reduced_motion='reduce')
 p.on('pageerror',lambda e:print(e,e.stack))
 p.goto(os.environ.get('VELOCE_URL','http://127.0.0.1:8341/')+'tools/preview.html')
 p.wait_for_selector('body[data-loaded]',state='attached')
 options=p.evaluate("""async()=>{
 const cat=await import('../js/catalogue.js')
 window.show=async([k,id,cam])=>{
  await model.prepare(k,id)
  model.apply({...cat.defaults,[k]:id})
  await model.door('right',['seat','seam','cabin'].includes(cam))
  stage.layout('config')
  await stage.move(cam,true)
  await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))
 }
 return cat.keys.flatMap(k=>cat.slots[k].options.map(o=>[k,o.id,cat.slots[k].camera,o.label]))
}""")
 sheet=Image.new('RGB',(1280,230*math.ceil(len(options)/4)),'#101113')
 draw=ImageDraw.Draw(sheet)
 try:font=ImageFont.truetype('/System/Library/Fonts/Supplemental/Arial.ttf',15)
 except:font=ImageFont.load_default()
 for n,(key,id,cam,label) in enumerate(options):
  p.evaluate("args=>show(args)",[key,id,cam])
  im=Image.open(io.BytesIO(p.screenshot(type='jpeg',quality=91)))
  if key=='wheels':
   im.crop((240,60,720,540)).resize((160,160)).save('assets/'+id+'.jpg',quality=91)
  x=n%4*320;y=n//4*230
  sheet.paste(im.resize((316,197)),(x,y));draw.text((x+10,y+202),key+' / '+label,font=font,fill='#dfbd99')
  print(n,key,id)
 sheet.save(root/'variants.jpg',quality=93)
 b.close()
