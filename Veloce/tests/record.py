"""Capture the live configurator in motion. Requires Playwright and imageio-ffmpeg."""
from playwright.sync_api import sync_playwright
from pathlib import Path
import os,subprocess,tempfile,imageio_ffmpeg
with sync_playwright() as pw, tempfile.TemporaryDirectory() as tmp:
 b=pw.chromium.launch(args=['--enable-unsafe-swiftshader'])
 size={'width':1280,'height':800}
 p=b.new_page(viewport=size,record_video_dir=tmp,record_video_size=size)
 p.on('pageerror',lambda e:print('Page error',e))
 p.goto(os.environ['VELOCE_URL'])
 p.wait_for_selector('body[data-loaded]',state='attached')
 p.wait_for_timeout(1250)
 def click(selector,delay=900):
  p.locator(selector).first.click()
  p.wait_for_timeout(delay)
 def act(a,ms=900):click('[data-action="'+a+'"]:visible',ms)
 click('.intro [data-go=config]',700)
 click('label:has([value=verde])',1700)
 act('tab-Wheels')
 click('label:has([value=forgiata])',1350)
 act('tab-Body')
 click('label:has([value=wing-fixed])',1100)
 rect=p.locator('#car').bounding_box()
 x=rect['width']*.7;y=rect['height']*.52+rect['y']
 p.mouse.move(x,y);p.mouse.down()
 for j in range(35):
  p.mouse.move(x-j*9,y+j*.68)
  p.wait_for_timeout(30)
 p.mouse.up()
 p.wait_for_timeout(600)
 act('views',400)
 act('view-cabin',2700)
 act('exit',1800)
 video=p.video
 p.close();b.close()
 target='portfolio/sera-gt.mp4'
 subprocess.run([imageio_ffmpeg.get_ffmpeg_exe(),'-loglevel','error','-y','-i',str(video.path()),'-an','-vcodec','libx264','-pix_fmt','yuv420p','-crf','17','-movflags','+faststart',target],check=True)
 print('Video',Path(target).stat().st_size)
