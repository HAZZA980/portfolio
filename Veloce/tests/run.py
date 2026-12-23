"""Run the browser tests under a nested base URL, with a temporary HTTP server."""
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
from threading import Thread
import os,sys,runpy
from pathlib import Path
class Handler(SimpleHTTPRequestHandler):
 def translate_path(self,path):
  if path.startswith('/portfolio/veloce/'):
   path=path[len('/portfolio/veloce'):]
  return super().translate_path(path)
 def log_message(self,*args):pass
class Server(ThreadingHTTPServer):
 request_queue_size=128
with Server(('127.0.0.1',0),Handler) as server:
 os.environ['VELOCE_URL']='http://127.0.0.1:%d/portfolio/veloce/'%server.server_port
 Thread(target=server.serve_forever,daemon=True).start()
 try:
  for file in sys.argv[1:] or ['browser.py']:
   engines=file.split(',')[1:]
   file=file.split(',')[0]
   sys.argv=[file]+(engines or (['chromium','firefox','webkit'] if file=='browser.py' else []))
   runpy.run_path(str(Path('tests')/file),run_name='__main__')
 finally:server.shutdown()
