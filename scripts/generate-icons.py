"""Draws the app icon (a table seen from above, with net and ball) and saves
the sizes the web app manifest and iOS home screen need.

Run from the repository root:  python3 scripts/generate-icons.py
"""
from PIL import Image, ImageDraw

TABLE = (28, 90, 166)
TABLE_DARK = (22, 74, 138)
LINE = (245, 248, 252)
BALL = (255, 122, 26)
SIZE = 1024


def draw_icon():
    image = Image.new('RGB', (SIZE, SIZE), TABLE)
    draw = ImageDraw.Draw(image)

    # Right half slightly darker, like the scoreboard.
    draw.rectangle([SIZE // 2, 0, SIZE, SIZE], fill=TABLE_DARK)

    # White border and centre line, kept inside the safe zone for masked icons.
    margin = 170
    draw.rectangle([margin, margin, SIZE - margin, SIZE - margin], outline=LINE, width=28)
    draw.line([margin, SIZE // 2, SIZE - margin, SIZE // 2], fill=LINE, width=14)

    # Net across the middle.
    draw.rectangle([SIZE // 2 - 18, margin - 40, SIZE // 2 + 18, SIZE - margin + 40], fill=LINE)

    # Ball.
    r = 78
    cx, cy = 650, 380
    draw.ellipse([cx - r, cy - r, cx + r, cy + r], fill=BALL)
    return image


icon = draw_icon()
for size, name in [(180, 'apple-touch-icon.png'), (192, 'icon-192.png'), (512, 'icon-512.png'), (32, 'favicon.png')]:
    icon.resize((size, size), Image.LANCZOS).save(f'public/{name}')
