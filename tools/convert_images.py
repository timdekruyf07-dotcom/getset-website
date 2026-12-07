"""Zet bronfoto's (png/jpg, bestandsnaam = framenaam uit Figma) om naar geoptimaliseerde WebP.

Gebruik: python3 convert_images.py <bronmap> <repo-root> [--standin]
Per foto: <naam>.webp (groot) en <naam>-sm.webp (klein) in de juiste assets-map.
--standin schaalt kleine voorbeeldjes op tot doelmaat (alleen om layout te testen).
"""
import sys, os
from pathlib import Path
from PIL import Image

# naam: (map, breedte groot, breedte klein, kwaliteit)
SPEC = {
    'hero-getset': ('hero', 1536, 900, 88),
    'brand-statement': ('lifestyle', 1536, 900, 84),
    'category-padel': ('categories', 1024, 600, 86),
    'category-running': ('categories', 1024, 600, 86),
    'padel-banner': ('categories', 1792, 900, 84),
    'running-banner': ('categories', 1792, 900, 84),
    'getset-concept': ('lifestyle', 1024, 600, 84),
    'about-getset': ('lifestyle', 1280, 700, 84),
    'lifestyle-getset': ('lifestyle', 1024, 600, 84),
    'padel-starter-pack': ('products', 1024, 512, 88),
    'padel-pro-pack': ('products', 1024, 512, 88),
    'running-starter-pack': ('products', 1024, 512, 88),
    'running-performance-pack': ('products', 1024, 512, 88),
    'padel-starter-pack-flatlay': ('products', 1024, 512, 88),
    'padel-pro-pack-flatlay': ('products', 1024, 512, 88),
    'running-starter-pack-flatlay': ('products', 1024, 512, 88),
    'running-performance-pack-flatlay': ('products', 1024, 512, 88),
}

src_dir, root = Path(sys.argv[1]), Path(sys.argv[2])
standin = '--standin' in sys.argv
found = {p.stem: p for p in src_dir.iterdir() if p.suffix.lower() in ('.png', '.jpg', '.jpeg', '.webp')}
missing = [n for n in SPEC if n not in found]
rows = []
for name, (folder, big, small, q) in SPEC.items():
    if name not in found:
        continue
    im = Image.open(found[name]).convert('RGB')
    out_dir = root / 'assets' / 'images' / folder
    out_dir.mkdir(parents=True, exist_ok=True)
    for suffix, width in (('', big), ('-sm', small)):
        if im.width < width and not standin:
            width = im.width  # nooit opschalen bij echte foto's
        h = round(im.height * width / im.width)
        resized = im.resize((width, h), Image.LANCZOS)
        out = out_dir / f'{name}{suffix}.webp'
        resized.save(out, 'WEBP', quality=q, method=6)
        rows.append((str(out.relative_to(root)), f'{width}x{h}', f'{out.stat().st_size / 1024:.0f} KB'))
for r in rows:
    print(*r, sep='\t')
if missing:
    print('ONTBREEKT:', ', '.join(missing))
