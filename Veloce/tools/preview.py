from playwright.sync_api import sync_playwright
from pathlib import Path
import sys
with sync_playwright() as pw:
 browser=pw.chromium.launch(args=['--enable-unsafe-swiftshader'])
 page=browser.new_page(viewport={'width':1440,'height':900})
 page.on("pageerror",lambda e: print(e,e.stack))
 page.on("console",lambda m:print(m.text[:300]))
 page.goto('http://127.0.0.1:8341/'+(sys.argv[1] if len(sys.argv)>1 else 'tools/preview.html'))
 page.wait_for_selector('body[data-loaded]',state='attached',timeout=16000)
 page.wait_for_timeout(350)
 page.screenshot(path='/private/tmp/veloce-preview.jpg',quality=92)
 if len(sys.argv)==1:
  page.set_viewport_size({'width':1600,'height':950})
  page.wait_for_timeout(300)
  page.screenshot(path='assets/poster.jpg',quality=86)
  page.evaluate("stage.move('rear',true)")
  page.wait_for_timeout(350)
  page.screenshot(path='/private/tmp/veloce-rear.jpg',quality=85)
 browser.close()
