# Makes the 360 frames small. Run once: pip install pillow && python optimize.py
from pathlib import Path
from PIL import Image
for src in Path('frames').rglob('*'):
    if src.suffix.lower() not in ('.jpg', '.jpeg', '.png'):
        continue
    img = Image.open(src).convert('RGB')
    img.thumbnail((1600, 900))
    img.save(src.with_suffix('.webp'), 'WEBP', quality=72)
    print(src.with_suffix('.webp'))
