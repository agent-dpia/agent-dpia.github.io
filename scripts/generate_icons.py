#!/usr/bin/env python3
"""Optional icon regeneration (Pillow + local Liberation Serif). PNGs are bundled."""
from pathlib import Path
from PIL import Image,ImageDraw,ImageFont
R=Path(__file__).resolve().parents[1]
fontpath='/usr/share/fonts/liberation-serif-fonts/LiberationSerif-Regular.ttf'
for size in (192,512):
 im=Image.new('RGB',(size,size),'#14324A');d=ImageDraw.Draw(im);s=size/512
 d.rounded_rectangle((int(133*s),int(95*s),int(379*s),int(417*s)),radius=int(15*s),fill='#FCFDFE')
 d.rectangle((int(154*s),int(120*s),int(168*s),int(390*s)),fill='#246BB4')
 font=ImageFont.truetype(fontpath,int(203*s));bbox=d.textbbox((0,0),'D',font=font);x=(size-(bbox[2]-bbox[0]))/2+12*s;y=(size-(bbox[3]-bbox[1]))/2-bbox[1]-7*s
 d.text((int(x),int(y)),'D',font=font,fill='#14324A');im.save(R/f'icons/icon-{size}.png')
