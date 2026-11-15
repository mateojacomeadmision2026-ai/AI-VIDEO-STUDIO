# Une varias imágenes en una hoja de contacto: python3 tools/sheet.py salida.jpg img1 img2 ...
import sys
from PIL import Image
out, files = sys.argv[1], sys.argv[2:]
cols = 2
w, h = 960, 540
rows = (len(files) + cols - 1) // cols
sheet = Image.new("RGB", (w * cols, h * rows))
for i, f in enumerate(files):
    im = Image.open(f).convert("RGB").resize((w, h))
    sheet.paste(im, ((i % cols) * w, (i // cols) * h))
sheet.save(out, quality=85)
