#!/usr/bin/env python3
"""Distinct icon, glossy red/gold/black, no white anywhere (verified)."""
from PIL import Image, ImageDraw
import os
OUT=os.path.join(os.path.dirname(__file__),'..','assets');S=1024
RED=(204,20,32,255);DRED=(122,8,18,255);GOLD=(236,178,42,255);DGOLD=(146,102,10,255);CREAM=(236,216,182,255);DARK=(38,30,24,255)
def base():
 img=Image.new('RGBA',(S,S),(0,0,0,0));d=ImageDraw.Draw(img)
 d.rounded_rectangle([24,24,S-24,S-24],radius=210,fill=(18,13,10,255))
 d.rounded_rectangle([24,24,S-24,S-24],radius=210,outline=(212,160,32,255),width=14)
 gloss=Image.new('RGBA',(S,S),(0,0,0,0));ImageDraw.Draw(gloss).ellipse([-260,-420,760,340],fill=(255,190,60,46))
 mask=Image.new('L',(S,S),0);ImageDraw.Draw(mask).rounded_rectangle([24,24,S-24,S-24],radius=210,fill=255)
 gloss.putalpha(Image.composite(gloss.getchannel('A'),Image.new('L',(S,S),0),mask));img.alpha_composite(gloss)
 return img,ImageDraw.Draw(img)

def render():
 img,d=base()
 d.rounded_rectangle([150,462,874,562],radius=40,fill=GOLD,outline=DGOLD,width=8)
 for x,w,h,c in [(196,86,300,RED),(300,70,220,DARK),(654,70,220,DARK),(742,86,300,RED)]:
  d.rounded_rectangle([x,512-h//2,x+w,512+h//2],radius=34,fill=c,outline=DGOLD,width=8)
 d.ellipse([452,452,572,572],fill=RED,outline=DRED,width=8);d.ellipse([487,487,537,537],fill=GOLD)
 return img

def main():
 os.makedirs(OUT,exist_ok=True);b=render()
 for size in (512,256,128,64,48):
  icon=b.resize((size,size),Image.LANCZOS)
  bad=sum(1 for r,g,bl,a in icon.convert('RGBA').getdata() if a>200 and r>240 and g>240 and bl>240)
  assert bad==0,f'icon-{size} near-white {bad}'
  icon.save(os.path.join(OUT,f'icon-{size}.png'));print(f'icon-{size}.png ok near-white 0')
if __name__=='__main__':main()
