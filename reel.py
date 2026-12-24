"""Record the X cut using live data from the packaged app. Run after pack.py."""
from pathlib import Path
import subprocess, sys
from playwright.sync_api import sync_playwright
base=Path(__file__).resolve().parent
out=base
preview='--preview' in sys.argv
with sync_playwright() as p:
 browser=p.chromium.launch(channel='chrome',args=['--disable-gpu'])
 tab=browser.new_page(viewport={'width':864,'height':1080})
 tab.on('pageerror',lambda err: print(str(err),flush=True))
 tab.goto((out/'dist/index.html').resolve().as_uri())
 tab.wait_for_function('photoData!==undefined')
 tab.add_style_tag(path=str(base/'reel.css'))
 tab.evaluate((base/'reel.js').read_text(encoding='utf-8-sig').strip().rstrip(';'))
 if preview:
  from PIL import Image
  from io import BytesIO
  sheet=Image.new('RGB',(1080,900))
  for i,t in enumerate([0,1.8,2.8,4.1,6.3,7.3,9.6,13.3,15,17,19.97,23]):
   tab.evaluate('t=>window.direct(t)',t)
   thumb=Image.open(BytesIO(tab.screenshot())).resize((216,270))
   sheet.paste(thumb,(i%4*216,i//4*270))
  sheet.crop((0,0,864,810)).save('preview.png')
 else:
  proc=subprocess.Popen(['ffmpeg','-loglevel','error','-y','-f','image2pipe','-framerate','24','-vcodec','mjpeg','-i','-','-vf','scale=in_range=full:out_range=tv,format=yuv420p','-color_range','tv','-c:v','libx264','-threads','4','-preset','fast','-crf','15','-movflags','+faststart',str(out/'BloodMesh-v3-X.mp4')],stdin=subprocess.PIPE)
  for i in range(576):
   tab.evaluate('t=>window.direct(t)',i/24)
   proc.stdin.write(tab.screenshot(type='jpeg',quality=96))
   if i%96==0: print(i//24,'seconds',flush=True)
  proc.stdin.close()
  assert proc.wait()==0
 browser.close()
