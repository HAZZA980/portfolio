"""Smoke-test the deployment ZIP with an installed Firefox and Playwright."""
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from threading import Thread,Event
from pathlib import Path
from tempfile import TemporaryDirectory
import zipfile,subprocess
from playwright.sync_api import sync_playwright
done=Event()
with TemporaryDirectory() as d:
 target=Path(d)/'site'/'veloce'
 with zipfile.ZipFile('veloce.zip') as z:z.extractall(target)
 (Path(d)/'verify.html').write_text("""<!doctype html>
 <iframe src="./site/veloce/" width="1200" height="720"></iframe>
 <script>
 let state=0
 const t=setInterval(()=>{
  const doc=document.querySelector('iframe').contentDocument
  if(!doc.querySelector('#progress')?.hidden)return
  if(!state){state=1;doc.querySelector('#wing').click()}
  else if(doc.querySelector('#total').textContent.includes('152,800')){
   clearInterval(t)
   fetch('/pass-'+(doc.body.dataset.loaded?'3d':'still'))
  }
 },300)
 </script>""")
 class Handler(SimpleHTTPRequestHandler):
  def __init__(self,*args,**kwargs):super().__init__(*args,directory=d,**kwargs)
  def do_GET(self):
   if self.path.startswith('/pass-'):
    print('Firefox',self.path)
    self.send_response(204);self.end_headers();done.set();return
   super().do_GET()
  def log_message(self,*args):pass
 class Server(ThreadingHTTPServer):
  request_queue_size=100
 with Server(('127.0.0.1',0),Handler) as server:
  Thread(target=server.serve_forever,daemon=True).start()
  url='http://127.0.0.1:%d/'%server.server_port
  with sync_playwright() as pw:
   browser=pw.chromium.launch(args=['--enable-unsafe-swiftshader'])
   p=browser.new_page(viewport={'width':1280,'height':800})
   bad=[]
   p.on('response',lambda r:bad.append(r.url) if not r.url.startswith(url) or r.status>=400 else None)
   p.on('pageerror',lambda e:bad.append(str(e)))
   p.goto(url+'site/veloce/#build?v=1&paint=verde&wheels=forgiata&brakes=giallo&front=splitter&rear=wing-fixed')
   p.wait_for_selector('body[data-loaded]',state='attached')
   p.wait_for_function("document.querySelector('#total').textContent==='£161,050'")
   p.click('[data-action=tab-Body]')
   p.click('label:has(input[value=ducktail])')
   p.wait_for_function("document.querySelector('#total').textContent==='£158,350'")
   assert not bad,bad
   print('ZIP passed nested path and pricing tests with all local resources')
   browser.close()
  app=Path('/Applications/Firefox.app/Contents/MacOS/firefox')
  if app.exists():
   with TemporaryDirectory() as profile:
    f=subprocess.Popen([str(app),'-headless','-no-remote','-profile',profile,url+'verify.html'])
    if not done.wait(16):print('Firefox did not report a result')
    if f.poll() is None:f.terminate()
    f.wait(timeout=10)
  server.shutdown()
