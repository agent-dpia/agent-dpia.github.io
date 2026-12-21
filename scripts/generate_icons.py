"""Regenerate the two packaged PWA icons with Pillow."""
from pathlib import Path
from PIL import Image, ImageDraw

root = Path(__file__).resolve().parents[1]
# Draw at large scale to antialias the maskable shield and check mark.
icon = Image.new("RGB", (2048, 2048), "#07554e")
draw = ImageDraw.Draw(icon)
def points(vertices):
    return [(round(x*38 + 340), round(y*38 + 240)) for x,y in vertices]

curve = [(34, 19)]
for i in range(1, 41):
    t = i / 40
    u = 1 - t
    curve.append((34*u**3 + 102*u*u*t + 72*u*t*t + 18*t**3,
                  19*u**3 + 87*u*u*t + 108*u*t*t + 39*t**3))
draw.polygon(points([(18,1),(34,6)] + curve), fill="#ffffff")
draw.polygon(points([(18,1),(2,6)] + [(36-x,y) for x,y in curve]), fill="#caf0e4")
mark = points([(10.5,19),(15.7,24.2),(26.1,12.8)])
draw.line(mark, fill="#07695d", width=132)
for x,y in mark:
    draw.ellipse((x-66,y-66,x+66,y+66), fill="#07695d")
for size in (192,512):
    icon.resize((size,size), Image.Resampling.LANCZOS).save(root/f"icons/icon-{size}.png")
