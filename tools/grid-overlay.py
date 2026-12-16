"""Draw a labelled coordinate grid over a plate so differences can be authored in plate pixels (1200x800)."""
import sys
from PIL import Image, ImageDraw

src, dst = sys.argv[1], sys.argv[2]
img = Image.open(src).convert("RGB")
draw = ImageDraw.Draw(img)
w, h = img.size
for x in range(0, w, 50):
    major = x % 100 == 0
    draw.line([(x, 0), (x, h)], fill=(255, 0, 255) if major else (0, 255, 255), width=1)
    if major:
        for y in range(0, h, 200):
            draw.text((x + 2, y + 2), str(x), fill=(255, 255, 0))
for y in range(0, h, 50):
    major = y % 100 == 0
    draw.line([(0, y), (w, y)], fill=(255, 0, 255) if major else (0, 255, 255), width=1)
    if major:
        for x in range(0, w, 200):
            draw.text((x + 2, y + 12), str(y), fill=(0, 255, 0))
img.save(dst)
