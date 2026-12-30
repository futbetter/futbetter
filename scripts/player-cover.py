"""Makes a 1280x720 article cover from one or two player photos, or from club crests alone.

  pip install "rembg[cpu]" pillow
  python scripts/player-cover.py out.jpg --colors "#0a3fa0" "#b3121d" --crests inter-milan ac-milan --players left.jpg right.jpg

Only photos with a free licence (Wikimedia Commons), of the right player, without changing the face, body or shirt.
Add the author and licence of every photo to src/content/players.json under /players/<out>.jpg, and look at the result:
crop the photo first if other people are in it.
"""
import argparse
import os

from PIL import Image, ImageDraw, ImageFilter

W, H, S = 1280, 720, 2
TEAMS = os.path.join(os.path.dirname(__file__), "..", "public", "teams")


def panel(points):
    mask = Image.new("L", (W * S, H * S), 0)
    ImageDraw.Draw(mask).polygon([(x * S, y * S) for x, y in points], fill=255)
    return mask.resize((W, H), Image.LANCZOS)


def background(left, right, top, bottom):
    img = Image.new("RGBA", (W, H), left)
    img.paste(Image.new("RGBA", (W, H), right), (0, 0), panel([(top, 0), (W, 0), (W, H), (bottom, H)]))
    for k in range(-H, W + H, 150):
        img.paste("white", (0, 0), panel([(k + 240, 0), (k + 300, 0), (k + 60, H), (k, H)]).point(lambda v: v * 10 // 255))
    img.paste("black", (0, 0), Image.linear_gradient("L").resize((W, H)).point(lambda v: int(v * 0.55)))
    return img


def crest(img, slug, x, y, r):
    shadow = Image.new("RGBA", img.size)
    ImageDraw.Draw(shadow).ellipse((x - r, y - r + 8, x + r, y + r + 8), fill=(0, 0, 0, 150))
    img.alpha_composite(shadow.filter(ImageFilter.GaussianBlur(14)))
    disc = Image.new("RGBA", (r * 8, r * 8))
    ImageDraw.Draw(disc).ellipse((0, 0, r * 8 - 1, r * 8 - 1), fill="white")
    disc = disc.resize((r * 2, r * 2), Image.LANCZOS)
    logo = Image.open(os.path.join(TEAMS, f"{slug}.webp")).convert("RGBA")
    k = r * 1.32 / max(logo.size)
    logo = logo.resize((int(logo.width * k), int(logo.height * k)), Image.LANCZOS)
    disc.alpha_composite(logo, (r - logo.width // 2, r - logo.height // 2))
    img.alpha_composite(disc, (x - r, y - r))


def player(img, path, center, session, height=690, fill=None):
    from rembg import remove

    cut = remove(Image.open(path).convert("RGB"), session=session)
    cut = cut.crop(cut.getbbox())
    k = min(height / cut.height, 640 / cut.width)
    if fill:
        k = 760 / cut.width
    cut = cut.resize((int(cut.width * k), int(cut.height * k)), Image.LANCZOS)
    alpha = cut.getchannel("A").filter(ImageFilter.MinFilter(3))
    cut.putalpha(alpha)
    x, y = (W - cut.width + 20, 30) if fill else (center - cut.width // 2, H - cut.height)
    shadow = Image.new("RGBA", img.size)
    shadow.paste(Image.new("RGBA", cut.size, (0, 0, 0, 170)), (x + 10, y + 10), alpha)
    shadow = shadow.filter(ImageFilter.GaussianBlur(22))
    layer = Image.new("RGBA", img.size)
    layer.paste(cut, (x, y), cut)
    for part in (shadow, layer):
        img.alpha_composite(Image.composite(part, Image.new("RGBA", img.size), fill) if fill else part)


def main():
    a = argparse.ArgumentParser()
    a.add_argument("out")
    a.add_argument("--colors", nargs=2, required=True)
    a.add_argument("--crests", nargs="*", default=[])
    a.add_argument("--players", nargs="*", default=[])
    a.add_argument("--fill", action="store_true", help="one player whose arms the photo cuts off: fills the right-hand panel")
    o = a.parse_args()
    one = len(o.players) == 1
    img = background(*o.colors, *((720, 560) if one else (740, 540)))
    if o.players:
        from rembg import new_session

        session = new_session("birefnet-general-lite")
        for path, center in zip(o.players, [930] if one else [330, 960]):
            fill = panel([(720, 0), (W, 0), (W, H), (560, H)]) if one and o.fill else None
            player(img, path, center, session, fill=fill)
    if not o.players:
        for slug, x in zip(o.crests, [640] if len(o.crests) == 1 else [400, 880]):
            crest(img, slug, x, 360, 160)
    elif one:
        for n, slug in enumerate(o.crests):
            crest(img, slug, 300, 360 if len(o.crests) == 1 else 230 + n * 260, 115)
    else:
        for n, slug in enumerate(o.crests):
            crest(img, slug, 640, 600 - n * 140, 60)
    img.convert("RGB").save(o.out, quality=86, optimize=True, progressive=True)


if __name__ == "__main__":
    main()
