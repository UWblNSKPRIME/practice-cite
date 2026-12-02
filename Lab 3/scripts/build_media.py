"""Generate the original silent review, favicon and WebP posters.

Requires Pillow and FFmpeg. Run: python scripts/build_media.py
No network requests or copyrighted film footage are used.
"""
from pathlib import Path
import shutil
import subprocess
import tempfile

from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parents[1]
MEDIA = ROOT / "media"
IMAGES = ROOT / "images"
SLIDES = [
    ("Мавка. Лісова пісня", ["Українська анімація · 2023", "Тривалість фільму — 99 хвилин"]),
    ("Зустріч двох світів", ["Мавка береже ліс.", "Музикант Лукаш відкриває їй світ людей."]),
    ("Кохання та відповідальність", ["Чи можна зберегти гармонію", "двох світів?"]),
]


def font(size):
    candidates = ["arial.ttf", "DejaVuSans.ttf", "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"]
    for candidate in candidates:
        try:
            return ImageFont.truetype(candidate, size)
        except OSError:
            continue
    raise RuntimeError("Install Arial or DejaVu Sans to render Ukrainian text.")


def make_slide(title, lines, index):
    image = Image.new("RGB", (640, 360), "#102d2a")
    draw = ImageDraw.Draw(image)
    draw.ellipse((515, 22, 565, 72), fill="#e6dcad")
    for x, y in [(15, 115), (77, 140), (500, 135), (565, 105)]:
        draw.polygon([(x, 330), (x + 35, y), (x + 70, 330)], fill="#245749")
    draw.rectangle((0, 120, 640, 275), fill="#102d2a")
    draw.text((320, 46), "УКРАЇНСЬКЕ КІНО · НАВЧАЛЬНИЙ ОГЛЯД", font=font(16), fill="white", anchor="mm")
    draw.text((320, 155), title, font=font(30), fill="#fff3cb", anchor="mm")
    for row, line in enumerate(lines):
        draw.text((320, 211 + row * 30), line, font=font(23), fill="white", anchor="mm")
    draw.text((320, 338), f"Без звуку · {index + 1}/3 · Не офіційний трейлер", font=font(15), fill="white", anchor="mm")
    return image


def main():
    ffmpeg = shutil.which("ffmpeg")
    if not ffmpeg:
        raise RuntimeError("FFmpeg is required to generate MP4 and WebM.")
    MEDIA.mkdir(exist_ok=True)
    for width in (361, 723):
        with Image.open(IMAGES / f"mavka-{width}.jpg") as image:
            image.save(IMAGES / f"mavka-{width}.webp", quality=88, method=6)

    icon = Image.new("RGB", (64, 64), "#102d2a")
    draw = ImageDraw.Draw(icon)
    draw.rounded_rectangle((9, 9, 55, 55), radius=5, fill="#f2d38b")
    draw.rectangle((20, 18, 44, 46), fill="#102d2a")
    for x in (12, 47):
        for y in (15, 27, 39):
            draw.rectangle((x, y, x + 5, y + 6), fill="#102d2a")
    icon.save(ROOT / "favicon.ico", sizes=[(16, 16), (32, 32), (64, 64)])

    with tempfile.TemporaryDirectory(prefix="review-", dir=MEDIA) as temporary:
        frames = Path(temporary)
        for index, (title, lines) in enumerate(SLIDES):
            image = make_slide(title, lines, index)
            if index == 0:
                image.save(MEDIA / "overview.jpg", quality=90)
            for second in range(index * 6, (index + 1) * 6):
                image.save(frames / f"frame-{second:02d}.png")
        base = [ffmpeg, "-hide_banner", "-loglevel", "error", "-y", "-framerate", "1", "-i", str(frames / "frame-%02d.png"), "-an"]
        subprocess.run(base + ["-c:v", "libx264", "-pix_fmt", "yuv420p", "-r", "24", "-movflags", "+faststart", str(MEDIA / "overview.mp4")], check=True)
        subprocess.run(base + ["-c:v", "libvpx-vp9", "-b:v", "0", "-crf", "36", "-pix_fmt", "yuv420p", "-r", "24", str(MEDIA / "overview.webm")], check=True)
    print("Generated: 2 WebP posters, favicon.ico, 18-second MP4/WebM and video poster.")


if __name__ == "__main__":
    main()
