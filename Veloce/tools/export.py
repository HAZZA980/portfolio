from playwright.sync_api import sync_playwright
from pathlib import Path
with sync_playwright() as pw:
 browser=pw.chromium.launch(args=['--enable-unsafe-swiftshader'])
 page=browser.new_page()
 page.on("pageerror",lambda e: print(e,e.stack))
 page.on("console",lambda m:print(m.text[:300]))
 import base64
 def save(name,data):
  path=Path('assets' if name=='sera.glb' else 'assets/parts')/Path(name).name
  path.write_bytes(base64.b64decode(data))
  print(path,path.stat().st_size)
 page.expose_function('writeAsset',save)
 page.goto('http://127.0.0.1:8341/tools/export.html')
 page.click('button')
 page.wait_for_selector('body[data-ready]',state='attached',timeout=60000)
 page.wait_for_timeout(600)
 browser.close()
