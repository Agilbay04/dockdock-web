from pathlib import Path
from PIL import Image

public = Path(__file__).resolve().parents[1] / 'public'
with Image.open(public / 'images' / 'whale.png') as source:
    # Preserve opaque black artwork; use the alpha channel alone to trim margins.
    whale = source.convert('RGBA')
    whale = whale.crop(whale.getchannel('A').getbbox())

def icon(size):
    tile = Image.new('RGBA', (size, size), '#d7ecf8')
    width = round(size * .875)
    height = round(width * whale.height / whale.width)
    mark = whale.resize((width, height), Image.Resampling.NEAREST)
    tile.alpha_composite(mark, ((size - width) // 2, (size - height) // 2))
    return tile

sizes = (16, 32, 48, 64)
icon(64).save(public / 'favicon.ico', sizes=[(s, s) for s in sizes], append_images=[icon(s) for s in sizes[:-1]])
icon(180).convert('RGB').save(public / 'apple-touch-icon.png', optimize=True)
