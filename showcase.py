from pathlib import Path
from playwright.sync_api import sync_playwright
import subprocess,base64,sys
root=Path(__file__).resolve().parent
shots=[(2,2,32,174,91,2330),(0,0,141,144,50,0),(1,1,4,96,75,1165),(2,3,11,132,45,2563),(1,0,141,144,50,932)]
with sync_playwright() as w:
 b=w.chromium.launch(channel="chrome")
 p=b.new_page(viewport=dict(width=1440,height=900))
 p.on('pageerror',lambda e: print(str(e),flush=True))
 p.goto((root/'dist/index.html').as_uri()+'#generate')
 p.evaluate((root/'showcase.js').read_text(encoding='utf-8-sig'))
 if '--stills' in sys.argv:
  for i,shot in enumerate(shots):
   p.evaluate('a=>window.stage(...a)',shot)
   for ext,btn in [('png','saveRaster'),('svg','saveVector')]:
    with p.expect_download() as item:p.locator('#'+btn).click()
    item.value.save_as(root.parent/('BloodMesh-'+['Iris','Ember','Tide','Lime','Silk'][i]+'.'+ext))
  sys.exit()
 proc=subprocess.Popen(['ffmpeg','-loglevel','error','-y','-f','image2pipe','-framerate','24','-vcodec','mjpeg','-i','-','-vf','scale=in_range=full:out_range=tv,format=yuv420p','-c:v','libx264','-threads','4','-preset','veryfast','-crf','15','-movflags','+faststart',str(root.parent/'BloodMesh-Generate-X.mp4')],stdin=subprocess.PIPE)
 for i,shot in enumerate(shots):
  p.evaluate('a=>window.stage(...a)',shot)
  for j in range(60):
   encoded=p.evaluate('a=>window.capture(...a)',[i,j,shot[-1]])
   proc.stdin.write(base64.b64decode(encoded))
  print(i,flush=True)
 proc.stdin.close()
 assert proc.wait()==0
