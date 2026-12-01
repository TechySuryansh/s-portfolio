"""Build the static neural-field posters and social preview with Pillow."""

from math import acos, cos, pi, sin
from pathlib import Path
from random import Random

from PIL import Image, ImageDraw, ImageFilter, ImageFont

ROOT = Path(__file__).resolve().parents[1]
PUBLIC = ROOT / "public"
SIZE = 1080


def intelligence(u, v, side):
    ridge = 1 + .073 * sin(19 * u + 4 * sin(3 * v))
    ridge += .061 * sin(13 * v - 5 * cos(3 * u)) + .04 * cos(33 * u - 9 * v)
    return (
        side * (.64 + .62 * sin(v) * cos(u) * ridge + .034 * sin(v) ** 3),
        1.09 * cos(v) * ridge,
        .72 * sin(v) * sin(u) * ridge,
    )


def project(point):
    x, y, z = point
    x, z = x * cos(.36) + z * sin(.36), z * cos(.36) - x * sin(.36)
    y, z = y * cos(-.14) - z * sin(-.14), y * sin(-.14) + z * cos(-.14)
    x, y = x * .984 + y * .178, y * .984 - x * .178
    scale = 254 / (1 - z * .14)
    return 539 + x * scale, 530 - y * scale, z


def paint(phase):
    random = Random(56)
    field = Image.new("RGBA", (SIZE, SIZE))
    glow = Image.new("RGBA", field.size)
    ImageDraw.Draw(glow).ellipse((235, 210, 845, 870), fill=(88, 46, 221, 100))
    field = Image.alpha_composite(field, glow.filter(ImageFilter.GaussianBlur(153)))
    detail = Image.new("RGBA", field.size)
    draw = ImageDraw.Draw(detail)
    for _ in range(160):
        x, y = random.uniform(100, 980), random.uniform(90, 970)
        r = random.choices([.6, 1, 1.8], [.5, .4, .1])[0]
        draw.ellipse((x-r, y-r, x+r, y+r), fill=(165, 139, 250, random.randint(32, 135)))

    points = []
    for i in range(14500 if phase == 0 else 8700):
        u = i * 2.399963
        v = acos(1 - 2 * ((i * .754877666) % 1))
        side = 1 if i % 2 else -1
        radius = .93 + .41 * sin(v * 2 + side) ** 2
        if phase == 0:
            position = intelligence(u, v, side)
        elif phase == 1:
            position = (round(cos(u) * 8) / 8 * radius, round(cos(v) * 13) / 11, round(sin(u) * 8) / 8 * radius)
        else:
            spiral = v * 2.55 + (i % 5) * pi * .4
            position = (radius * cos(spiral) * sin(v), (v - pi / 2) * .82, radius * sin(spiral) * sin(v) + .22 * sin(u))
        points.append((*project(position), random.random(), sin(u * 8 + v * 14) * .5 + .5))

    if phase == 0:
        for side in (-1, 1):
            for i in range(68):
                u = random.uniform(0, 2 * pi)
                v = random.uniform(.28, 2.8)
                reach = random.uniform(.39, 1.65)
                curve = [project(intelligence(u + reach * j / 86, v + .15 * sin(j / 86 * 11 + i), side)) for j in range(87)]
                for j, (a, b) in enumerate(zip(curve, curve[1:])):
                    opacity = int(max(0, min(1, (a[2] + .15) / .9)) * 150 * sin(pi * j / 86) ** .55)
                    if opacity:
                        draw.line((a[:2], b[:2]), fill=(188, 144, 255, opacity), width=1)
        for i in range(9):
            v = .39 + i * .293
            a = project(intelligence(.88, v, -1))
            b = project(intelligence(2.26, v, 1))
            draw.line((a[:2], b[:2]), fill=(166, 112, 250, 60), width=1)
    elif phase == 1:
        for start in range(0, len(points) - 34, 83):
            a, b = points[start], points[start + 34]
            draw.line((a[:2], b[:2]), fill=(100, 177, 247, 86), width=1)

    for x, y, z, brightness, ridge in sorted(points, key=lambda point: point[2]):
        light = max(0, min(1, (z + .65) / 1.45)) * (.7 + .3 * ridge)
        lum = (34 + light * 168) * (.55 + .45 * brightness)
        channels = ((.78, .65, 1.55), (.48, .92, 1.56), (1.12, .6, 1.52))[phase]
        color = tuple(min(255, int(lum * channel)) for channel in channels) + (int(86 + light * 165),)
        size = .6 + 1.12 * light
        if brightness > .986:
            size += 1.2
            color = (218, 197, 255, 246)
        draw.ellipse((x-size, y-size, x+size, y+size), fill=color)

    field = Image.alpha_composite(field, detail.filter(ImageFilter.GaussianBlur(9)))
    field = Image.alpha_composite(field, detail.filter(ImageFilter.GaussianBlur(3)))
    return Image.alpha_composite(field, detail)


def poster(image, name, size, avif=False):
    resized = image.resize((size, size), Image.Resampling.LANCZOS)
    resized.save(PUBLIC / (name + ".webp"), quality=79, alpha_quality=74, method=4)
    if avif:
        resized.save(PUBLIC / (name + ".avif"), quality=45, speed=6)


def font(size, bold=False):
    candidates = (
        ("DejaVuSans-Bold.ttf", "/System/Library/Fonts/Supplemental/Arial Bold.ttf")
        if bold else ("DejaVuSans.ttf", "/System/Library/Fonts/Supplemental/Arial.ttf")
    )
    for candidate in candidates:
        try:
            return ImageFont.truetype(candidate, size)
        except OSError:
            pass
    return ImageFont.load_default(size=size)


def social_preview(field):
    image = Image.new("RGB", (1200, 630), "#08070e")
    art = field.resize((680, 680), Image.Resampling.LANCZOS)
    image.paste(art, (545, -25), art)
    draw = ImageDraw.Draw(image)
    draw.text((65, 122), "THE INTELLIGENCE LAB", fill="#b197ff", font=font(23, bold=True))
    large = font(82, bold=True)
    draw.text((62, 190), "SURYANSH", fill="#f5f5f7", font=large)
    draw.text((62, 285), "SINGH.", fill="#aa85fa", font=large)
    draw.text((66, 450), "Where curiosity becomes intelligence.", fill="#c5c8d0", font=font(24))
    image.save(PUBLIC / "og.png", optimize=True)


if __name__ == "__main__":
    brain = paint(0)
    poster(brain, "neural-field", 1080, avif=True)
    poster(brain, "neural-field-small", 600, avif=True)
    poster(paint(1), "neural-engineering", 600)
    poster(paint(2), "neural-creation", 600)
    social_preview(brain)
