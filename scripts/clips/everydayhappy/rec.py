import sys,os,subprocess,shutil
from playwright.sync_api import sync_playwright as S
page,name,w,h=sys.argv[1],sys.argv[2],int(sys.argv[3]),int(sys.argv[4]); ff=float(sys.argv[5]) if len(sys.argv)>5 else 1; prev=len(sys.argv)>6
d=f'fr_{name}'; shutil.rmtree(d,ignore_errors=True); os.makedirs(d)
with S() as p:
    b=p.chromium.launch(args=['--allow-file-access-from-files']); g=b.new_page(viewport={'width':w,'height':h},device_scale_factor=1 if prev else (2.5 if w<500 else 2)); g.on('pageerror',lambda e:print('ERR',e))
    g.goto(f'file:///tmp/k/anim/src/{page}'); g.evaluate('document.fonts.ready'); g.wait_for_timeout(500); n=0
    k=10 if prev else 1
    while True:
        done=False
        for _ in range(k): done=g.evaluate('step(1/30)')
        g.screenshot(path=f'{d}/{n:05d}.jpg',type='jpeg',quality=80 if prev else 97); n+=1
        if done or n>1200: break
    print(name,n*k/30,'s')
if prev:
    from PIL import Image; import math
    fs=sorted(os.listdir(d)); c=5; W=520; H=int(h*W/w); A=Image.new('RGB',(c*W,math.ceil(len(fs)/c)*H))
    for i,f in enumerate(fs): A.paste(Image.open(f'{d}/{f}').resize((W,H)),(i%c*W,i//c*H))
    A.save(f'p_{name}.png')
else:
    O='/home/claude/mrtylerwhite/assets/images/case-studies/everydayhappy/'+name
    subprocess.run(['ffmpeg','-v','error','-y','-framerate','30','-i',f'{d}/%05d.jpg','-c:v','libx264','-preset','slow','-crf','21','-pix_fmt','yuv420p','-movflags','+faststart',O+'.mp4'],check=True)
    from PIL import Image; Image.open(f'{d}/{min(n-1,round(ff*30)):05d}.jpg').save(O+'.webp',quality=84,method=6); print(os.path.getsize(O+'.mp4')//1024,'KB'); shutil.rmtree(d)
