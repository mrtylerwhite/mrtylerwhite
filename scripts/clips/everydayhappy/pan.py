import subprocess,os,shutil
from PIL import Image
from playwright.sync_api import sync_playwright as S
K=[(0,0),(.8,0),(1.55,520),(1.75,520),(2.35,60),(4.9,60),(5.5,0),(6.2,0),(6.8,60),(8.45,60),(8.95,600),(14.35,600),(14.5,300),(99,300)]
def X(t):
    for (a,x),(b,y) in zip(K,K[1:]):
        if a<=t<b: u=(t-a)/(b-a); u=u*u*u*(u*(6*u-15)+10); return x+(y-x)*u
d='fr_pan'; shutil.rmtree(d,ignore_errors=True); os.makedirs(d)
with S() as p:
    g=p.chromium.launch(args=['--allow-file-access-from-files']).new_page(viewport={'width':1200,'height':750},device_scale_factor=1.8); g.goto('file:///tmp/k/anim/src/store.html'); g.wait_for_timeout(600); n=0
    while True:
        done=g.evaluate('step(1/30)'); t=(n+1)/30; g.screenshot(path=f'{d}/{n:05d}.jpg',type='jpeg',quality=96,clip={'x':round(X(t)*1.8)/1.8,'y':0,'width':600,'height':750}); n+=1
        if done: break
print(n/30,Image.open(d+'/00000.jpg').size)
