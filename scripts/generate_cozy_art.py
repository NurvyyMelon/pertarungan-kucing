"""
Generates cohesive Cozy Storybook 16-bit Pixel Art PNG assets (sprites, castles, backgrounds)
matching the warm hue-shifted colored outlines, chibi proportions, glossy eyes, rosy cheeks,
and violet/gold/cream fairytale palette of the user's Cozy Mage Cat & Armored Oyen Knight.
"""
import math
import os
import random
from PIL import Image, ImageDraw

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SPRITE_DIR = os.path.join(ROOT, "public", "sprites")
BG_DIR = os.path.join(ROOT, "public", "bg")
os.makedirs(SPRITE_DIR, exist_ok=True)
os.makedirs(BG_DIR, exist_ok=True)


def clamp(v, lo=0, hi=255):
    return max(lo, min(hi, int(v)))


def shift_dark(rgb, factor=0.48, shift=(0, -8, 12)):
    """Hue-shifted cozy dark outline (never harsh pure black!)."""
    r, g, b = rgb[:3]
    return (
        clamp(r * factor + shift[0], 24, 240),
        clamp(g * factor + shift[1], 16, 235),
        clamp(b * factor + shift[2], 32, 245),
        255,
    )


def apply_cozy_outline(im: Image.Image) -> Image.Image:
    """Adds a 1px hue-shifted colored pixel outline around opaque pixels."""
    w, h = im.size
    src = im.load()
    out = im.copy()
    dst = out.load()

    dirs = [(-1, 0), (1, 0), (0, -1), (0, 1)]
    for y in range(h):
        for x in range(w):
            if src[x, y][3] > 0:
                continue
            neighbors = []
            for dx, dy in dirs:
                nx, ny = x + dx, y + dy
                if 0 <= nx < w and 0 <= ny < h and src[nx, ny][3] > 200:
                    neighbors.append(src[nx, ny])
            if neighbors:
                ar = sum(c[0] for c in neighbors) // len(neighbors)
                ag = sum(c[1] for c in neighbors) // len(neighbors)
                ab = sum(c[2] for c in neighbors) // len(neighbors)
                # Warm colors shift toward rich chestnut/plum; cool colors shift toward deep indigo
                if ar > ab + 25:
                    dst[x, y] = shift_dark((ar, ag, ab), 0.46, (10, -12, -4))
                else:
                    dst[x, y] = shift_dark((ar, ag, ab), 0.44, (-4, -10, 14))
    return out


def crop_and_save(im: Image.Image, path: str, pad=2):
    bbox = im.getbbox()
    if bbox:
        x0 = max(0, bbox[0] - pad)
        y0 = max(0, bbox[1] - pad)
        x1 = min(im.width, bbox[2] + pad)
        y1 = min(im.height, bbox[3] + pad)
        im = im.crop((x0, y0, x1, y1))
    im.save(path, optimize=True)


def draw_kawaii_cat_face(d: ImageDraw.ImageDraw, cx: int, cy: int, eye_col=(26, 12, 46), blush=(242, 118, 92), eye_glow=None):
    # Big glossy round kawaii eyes
    for ex in (cx - 6, cx + 6):
        d.ellipse([ex - 3, cy - 3, ex + 3, cy + 3], fill=eye_col)
        # Soft purple lower eye sheen (just like the Mage Cat!)
        d.line([ex - 1, cy + 2, ex + 1, cy + 2], fill=eye_glow or (98, 62, 138))
        # Bright crisp white sparkle catchlights
        d.rectangle([ex - 2, cy - 2, ex - 1, cy - 1], fill=(255, 255, 255))
        d.point((ex + 1, cy), fill=(255, 255, 255))
    # Rosy peach cheeks
    d.ellipse([cx - 12, cy + 1, cx - 7, cy + 4], fill=blush)
    d.ellipse([cx + 7, cy + 1, cx + 12, cy + 4], fill=blush)
    # Tiny coral nose & cute mouth
    d.rectangle([cx - 1, cy + 1, cx + 1, cy + 2], fill=(238, 108, 86))
    d.point((cx, cy + 4), fill=(92, 46, 30))
    # Delicate cheek whiskers
    for wy in (cy, cy + 3):
        d.point((cx - 14, wy), fill=(92, 46, 30))
        d.point((cx + 14, wy), fill=(92, 46, 30))


def draw_chibi_cat(cfg: dict) -> Image.Image:
    """Draws a crisp 64x64 cozy chibi pixel cat facing LEFT (toward enemies)."""
    W, H = 64, 64
    im = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)

    fur = cfg["fur"]
    fur_hi = cfg["fur_hi"]
    fur_sh = cfg["fur_sh"]
    belly = cfg.get("belly", fur_hi)
    ear_in = cfg.get("ear_in", (245, 148, 134))
    cx = 32
    wide = cfg.get("wide", 0)
    tall = cfg.get("tall", 0)
    head_y = 24 - tall // 2
    body_y = 43 - tall // 4

    # Cute curled tail on the right side (since cat faces LEFT!)
    d.arc([cx + 8 + wide, body_y - 6, cx + 22 + wide, body_y + 10], 260, 120, fill=fur_sh, width=5)
    d.arc([cx + 9 + wide, body_y - 5, cx + 21 + wide, body_y + 9], 260, 110, fill=fur, width=3)

    # Optional Cape/Wings behind body
    if cfg.get("cape"):
        c_main, c_dark = cfg["cape"]
        d.polygon([(cx - 10 - wide, body_y - 8), (cx + 16 + wide, body_y - 6), (cx + 22 + wide, 56), (cx - 14 - wide, 56)], fill=c_dark)
        d.polygon([(cx - 8 - wide, body_y - 8), (cx + 14 + wide, body_y - 6), (cx + 19 + wide, 54), (cx - 10 - wide, 54)], fill=c_main)

    if cfg.get("dragon_spines"):
        sp_col = cfg["dragon_spines"]
        for sy in (22, 30, 38, 45):
            d.polygon([(cx + 12 + wide, sy), (cx + 22 + wide, sy - 3), (cx + 15 + wide, sy + 5)], fill=sp_col)

    # Legs (longer for Jangkung!)
    leg_top = body_y + 7
    leg_bot = 57
    if tall > 0:
        d.rectangle([cx - 9, leg_top - 4, cx - 4, leg_bot], fill=fur_sh)
        d.rectangle([cx - 8, leg_top - 4, cx - 5, leg_bot - 1], fill=fur)
        d.rectangle([cx + 4, leg_top - 4, cx + 9, leg_bot], fill=fur_sh)
        d.rectangle([cx + 5, leg_top - 4, cx + 8, leg_bot - 1], fill=fur)

    # Plump chibi body
    d.ellipse([cx - 14 - wide, body_y - 10, cx + 14 + wide, body_y + 13], fill=fur_sh)
    d.ellipse([cx - 13 - wide, body_y - 10, cx + 12 + wide, body_y + 11], fill=fur)
    d.ellipse([cx - 8 - wide // 2, body_y - 4, cx + 6 + wide // 2, body_y + 10], fill=belly)

    # Chubby little paws
    for px in (cx - 8 - wide // 2, cx + 6 + wide // 2):
        d.ellipse([px - 4, 52, px + 4, 58], fill=fur_sh)
        d.ellipse([px - 4, 52, px + 3, 57], fill=fur_hi)

    # Outfit / Tunic / Armor / Cart on body
    outfit = cfg.get("outfit")
    if outfit == "scarf":
        col = cfg.get("accent", (226, 68, 76))
        d.rounded_rectangle([cx - 14 - wide, body_y - 11, cx + 14 + wide, body_y - 5], radius=3, fill=col)
        d.polygon([(cx + 6, body_y - 6), (cx + 14, body_y - 6), (cx + 17, body_y + 5), (cx + 9, body_y + 5)], fill=col)
    elif outfit == "armor":
        ac, ahi, ash = cfg["armor_cols"]
        d.rounded_rectangle([cx - 14 - wide, body_y - 10, cx + 14 + wide, body_y + 7], radius=5, fill=ash)
        d.rounded_rectangle([cx - 13 - wide, body_y - 10, cx + 12 + wide, body_y + 5], radius=5, fill=ac)
        d.rectangle([cx - 10 - wide, body_y - 8, cx + 6 + wide, body_y - 5], fill=ahi)
        # Golden belt buckle
        d.rectangle([cx - 13 - wide, body_y + 1, cx + 13 + wide, body_y + 4], fill=(82, 46, 118))
        d.rectangle([cx - 3, body_y, cx + 3, body_y + 5], fill=(255, 214, 74))
    elif outfit == "ojek":
        d.rounded_rectangle([cx - 14, body_y - 10, cx + 14, body_y + 8], radius=5, fill=(36, 148, 78))
        d.rounded_rectangle([cx - 13, body_y - 10, cx + 11, body_y + 6], radius=5, fill=(64, 198, 108))
        d.rectangle([cx - 13, body_y - 2, cx + 12, body_y + 1], fill=(255, 224, 96))
    elif outfit == "sailor":
        d.rounded_rectangle([cx - 14, body_y - 10, cx + 14, body_y + 8], radius=5, fill=(46, 108, 194))
        d.rectangle([cx - 13, body_y - 4, cx + 12, body_y - 1], fill=(248, 244, 236))
        d.rectangle([cx - 13, body_y + 2, cx + 12, body_y + 5], fill=(248, 244, 236))
    elif outfit == "ninja":
        d.rounded_rectangle([cx - 14, body_y - 10, cx + 14, body_y + 8], radius=5, fill=(48, 42, 82))
        d.rounded_rectangle([cx - 13, body_y - 10, cx + 11, body_y + 6], radius=5, fill=(72, 64, 118))
        d.line([cx - 11, body_y - 9, cx + 10, body_y + 6], fill=(235, 76, 86), width=3)
    elif outfit == "bakso":
        cart_c, cart_hi = cfg.get("cart_cols", ((178, 116, 68), (222, 162, 108)))
        # Cozy soup cart in front of cat!
        d.rounded_rectangle([cx - 22, body_y - 4, cx + 16, body_y + 12], radius=3, fill=cart_c)
        d.rectangle([cx - 21, body_y - 4, cx + 15, body_y], fill=cart_hi)
        # Steaming bakso bowl on cart
        d.pieslice([cx - 18, body_y - 12, cx - 4, body_y + 1], 0, 180, fill=(248, 244, 238))
        d.ellipse([cx - 16, body_y - 9, cx - 10, body_y - 3], fill=(156, 112, 86))
        d.ellipse([cx - 11, body_y - 9, cx - 5, body_y - 3], fill=(176, 130, 100))
        # Cute wheels
        for wx in (cx - 15, cx + 8):
            d.ellipse([wx - 4, 52, wx + 4, 60], fill=(74, 52, 48))
            d.ellipse([wx - 2, 54, wx + 2, 58], fill=(255, 214, 74))

    # --- Chibi Head ---
    # Ears (pointed cozy rounded triangles)
    for side in (-1, 1):
        ex = cx + side * 10
        d.polygon([(ex - side * 5, head_y - 7), (ex + side * 4, head_y - 17), (ex + side * 6, head_y - 3)], fill=fur_sh)
        d.polygon([(ex - side * 4, head_y - 7), (ex + side * 3, head_y - 16), (ex + side * 5, head_y - 4)], fill=fur)
        d.polygon([(ex - side * 1, head_y - 7), (ex + side * 3, head_y - 13), (ex + side * 4, head_y - 6)], fill=ear_in)

    # Big adorable round chibi head
    d.ellipse([cx - 16, head_y - 12, cx + 16, head_y + 12], fill=fur_sh)
    d.ellipse([cx - 15, head_y - 12, cx + 14, head_y + 10], fill=fur)
    # Soft sunlit forehead highlight
    d.ellipse([cx - 11, head_y - 10, cx + 5, head_y - 2], fill=fur_hi)

    # Forehead tabby stripes
    if cfg.get("stripes"):
        sc = cfg["stripes"]
        for sx in (cx - 4, cx, cx + 4):
            d.line([sx, head_y - 11, sx, head_y - 7], fill=sc, width=2)

    # Kawaii face!
    draw_kawaii_cat_face(d, cx - 1, head_y + 1, eye_glow=cfg.get("eye_glow"))

    # --- Hats / Helmets / Crowns / Weapons ---
    hat = cfg.get("hat")
    if hat == "hood":
        hc, hhi, hsh = cfg["hat_cols"]
        d.chord([cx - 17, head_y - 15, cx + 17, head_y + 4], 180, 360, fill=hsh)
        d.chord([cx - 16, head_y - 15, cx + 15, head_y + 2], 180, 360, fill=hc)
        d.arc([cx - 14, head_y - 13, cx + 12, head_y], 190, 330, fill=hhi, width=2)
    elif hat == "ojek_helmet":
        hc = cfg.get("accent", (56, 198, 108))
        d.chord([cx - 17, head_y - 16, cx + 17, head_y + 2], 180, 360, fill=(28, 128, 68))
        d.chord([cx - 16, head_y - 16, cx + 15, head_y], 180, 360, fill=hc)
        d.rectangle([cx - 14, head_y - 6, cx + 14, head_y - 3], fill=(255, 224, 96))
        # Glossy visor
        d.rounded_rectangle([cx - 14, head_y - 5, cx + 2, head_y - 1], radius=2, fill=(138, 242, 255))
    elif hat == "straw":
        d.ellipse([cx - 20, head_y - 12, cx + 20, head_y - 4], fill=(230, 178, 64))
        d.chord([cx - 13, head_y - 19, cx + 13, head_y - 6], 180, 360, fill=(255, 214, 92))
        d.rectangle([cx - 13, head_y - 10, cx + 13, head_y - 8], fill=(224, 68, 78))
    elif hat == "pirate":
        d.polygon([(cx - 18, head_y - 8), (cx, head_y - 21), (cx + 18, head_y - 8)], fill=(62, 42, 92))
        d.rectangle([cx - 18, head_y - 10, cx + 18, head_y - 6], fill=(255, 214, 74))
        d.ellipse([cx - 3, head_y - 16, cx + 3, head_y - 11], fill=(255, 248, 236))
    elif hat == "ninja_band":
        d.rectangle([cx - 16, head_y - 10, cx + 16, head_y - 6], fill=(230, 62, 74))
        d.rectangle([cx - 5, head_y - 10, cx + 4, head_y - 6], fill=(214, 222, 236))
        # Trailing ribbon
        d.polygon([(cx + 15, head_y - 9), (cx + 25, head_y - 12), (cx + 23, head_y - 5)], fill=(230, 62, 74))
    elif hat == "chef":
        d.ellipse([cx - 12, head_y - 22, cx + 12, head_y - 10], fill=(252, 248, 242))
        d.ellipse([cx - 15, head_y - 18, cx - 3, head_y - 9], fill=(252, 248, 242))
        d.ellipse([cx + 3, head_y - 18, cx + 15, head_y - 9], fill=(252, 248, 242))
        d.rectangle([cx - 12, head_y - 12, cx + 12, head_y - 8], fill=(232, 224, 214))
    elif hat == "galon":
        d.rounded_rectangle([cx - 18, head_y - 16, cx + 18, body_y + 10], radius=8, outline=(74, 184, 245), width=3)
        d.rectangle([cx - 6, head_y - 20, cx + 6, head_y - 15], fill=(64, 148, 236))
    elif hat == "crown":
        d.polygon([
            (cx - 10, head_y - 11), (cx - 11, head_y - 20), (cx - 5, head_y - 15),
            (cx, head_y - 22), (cx + 5, head_y - 15), (cx + 11, head_y - 20), (cx + 10, head_y - 11)
        ], fill=(255, 214, 74))
        d.rectangle([cx - 2, head_y - 16, cx + 2, head_y - 13], fill=(238, 66, 94))

    # Evolved golden crown / star crest bonus
    if cfg.get("evolved_crown") and hat != "crown":
        d.polygon([
            (cx - 7, head_y - 13), (cx - 8, head_y - 20), (cx - 3, head_y - 16),
            (cx, head_y - 21), (cx + 3, head_y - 16), (cx + 8, head_y - 20), (cx + 7, head_y - 13)
        ], fill=(255, 224, 88))

    # Held Weapon on LEFT side (facing enemy)
    wpn = cfg.get("weapon")
    if wpn == "sword":
        d.line([cx - 16, body_y + 2, cx - 26, body_y - 12], fill=(224, 234, 248), width=4)
        d.line([cx - 16, body_y + 2, cx - 25, body_y - 11], fill=(255, 255, 255), width=2)
        d.line([cx - 19, body_y - 2, cx - 13, body_y + 4], fill=(255, 210, 74), width=3)
    elif wpn == "spear":
        d.line([cx - 14, body_y + 8, cx - 26, body_y - 16], fill=(156, 98, 52), width=3)
        d.polygon([(cx - 29, body_y - 21), (cx - 21, body_y - 17), (cx - 25, body_y - 11)], fill=(124, 242, 255))
    elif wpn == "shuriken":
        sx, sy = cx - 21, body_y - 2
        d.polygon([(sx, sy - 7), (sx + 3, sy), (sx, sy + 7), (sx - 3, sy)], fill=(230, 240, 255))
        d.polygon([(sx - 7, sy), (sx, sy - 3), (sx + 7, sy), (sx, sy + 3)], fill=(230, 240, 255))
        d.ellipse([sx - 2, sy - 2, sx + 2, sy + 2], fill=(255, 108, 66))
    elif wpn == "guitar":
        d.line([cx - 14, body_y + 4, cx - 26, body_y - 12], fill=(92, 56, 42), width=3)
        d.ellipse([cx - 21, body_y, cx - 9, body_y + 11], fill=(238, 66, 84))
        d.ellipse([cx - 17, body_y + 3, cx - 13, body_y + 7], fill=(255, 224, 96))
    elif wpn == "orb":
        ox, oy = cx - 21, body_y - 6
        d.ellipse([ox - 6, oy - 6, ox + 6, oy + 6], fill=(108, 242, 255))
        d.ellipse([ox - 3, oy - 3, ox + 3, oy + 3], fill=(255, 255, 255))

    return apply_cozy_outline(im)


def draw_cozy_enemy(cfg: dict) -> Image.Image:
    """Draws a crisp 64x64 (or 80x80 for bosses) cozy chibi pixel enemy facing RIGHT."""
    is_boss = cfg.get("is_boss", False)
    W, H = (80, 80) if is_boss else (64, 64)
    im = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)

    cx = W // 2
    cy = H // 2 + 4
    c_main = cfg["main"]
    c_hi = cfg["hi"]
    c_sh = cfg["sh"]
    belly = cfg.get("belly", c_hi)
    kind = cfg["kind"]
    sc = 1.22 if is_boss else 1.0

    def S(v):
        return int(round(v * sc))

    if kind == "tikus":
        # Cute round-eared mischievous grey-lavender rat
        d.arc([cx - S(24), cy + S(2), cx - S(8), cy + S(16)], 60, 260, fill=(242, 148, 164), width=3)
        d.ellipse([cx - S(15), cy - S(6), cx + S(15), cy + S(14)], fill=c_sh)
        d.ellipse([cx - 13, cy - 6, cx + 14, cy + 12], fill=c_main)
        d.ellipse([cx - S(14), cy - S(22), cx - S(2), cy - S(10)], fill=c_sh)
        d.ellipse([cx - S(12), cy - S(20), cx - S(4), cy - S(12)], fill=(245, 152, 168))
        d.ellipse([cx + S(2), cy - S(22), cx + S(14), cy - S(10)], fill=c_main)
        d.ellipse([cx + S(4), cy - S(20), cx + S(12), cy - S(12)], fill=(245, 152, 168))
        d.ellipse([cx - S(12), cy - S(16), cx + S(16), cy + S(4)], fill=c_main)
        d.ellipse([cx - S(8), cy - S(14), cx + S(10), cy - S(4)], fill=c_hi)
        # Pink snout pointing right
        d.ellipse([cx + S(13), cy - S(6), cx + S(19), cy], fill=(248, 138, 154))
    elif kind == "anjing":
        # Chibi caramel pup / Boss Doge Titan!
        # Cape for boss
        if is_boss:
            d.polygon([(cx - S(22), cy - S(10)), (cx + S(12), cy - S(10)), (cx - S(26), cy + S(24)), (cx + S(16), cy + S(24))], fill=(92, 36, 136))
        d.ellipse([cx - S(15), cy - S(4), cx + S(15), cy + S(18)], fill=c_sh)
        d.ellipse([cx - S(14), cy - S(4), cx + S(14), cy + S(16)], fill=c_main)
        d.ellipse([cx - S(6), cy + S(1), cx + S(10), cy + S(14)], fill=belly)
        # Floppy ears
        d.ellipse([cx - S(18), cy - S(18), cx - S(8), cy - S(4)], fill=c_sh)
        d.ellipse([cx + S(6), cy - S(18), cx + S(16), cy - S(4)], fill=c_sh)
        # Head
        d.ellipse([cx - S(15), cy - S(22), cx + S(16), cy + S(2)], fill=c_main)
        d.ellipse([cx - S(10), cy - S(20), cx + S(8), cy - S(10)], fill=c_hi)
        # Snout
        d.ellipse([cx + S(4), cy - S(10), cx + S(18), cy], fill=belly)
        d.ellipse([cx + S(14), cy - S(9), cx + S(19), cy - S(5)], fill=(48, 28, 42))
        if is_boss:
            # Armored pauldrons & royal golden crown!
            d.ellipse([cx - S(22), cy - S(4), cx - S(8), cy + S(10)], fill=(124, 134, 162))
            d.ellipse([cx + S(8), cy - S(4), cx + S(22), cy + S(10)], fill=(124, 134, 162))
            d.polygon([
                (cx - S(11), cy - S(20)), (cx - S(12), cy - S(30)), (cx - S(5), cy - S(24)),
                (cx, cy - S(32)), (cx + S(5), cy - S(24)), (cx + S(12), cy - S(30)), (cx + S(11), cy - S(20))
            ], fill=(255, 214, 74))
    elif kind == "kecoa" or kind == "gagak":
        # Cute winged flying creature (cockroach / midnight raven)
        wing_c = (186, 136, 98) if kind == "kecoa" else (112, 86, 168)
        d.ellipse([cx - S(24), cy - S(20), cx - S(2), cy - S(2)], fill=wing_c)
        d.ellipse([cx - S(18), cy - S(22), cx + S(4), cy - S(4)], fill=c_hi)
        d.ellipse([cx - S(15), cy - S(10), cx + S(15), cy + S(10)], fill=c_sh)
        d.ellipse([cx - S(14), cy - S(10), cx + S(14), cy + S(8)], fill=c_main)
        if kind == "kecoa":
            d.line([cx + S(10), cy - S(8), cx + S(22), cy - S(18)], fill=c_sh, width=2)
            d.line([cx + S(12), cy - S(5), cx + S(24), cy - S(10)], fill=c_sh, width=2)
        else:
            d.polygon([(cx + S(13), cy - S(5)), (cx + S(24), cy - S(1)), (cx + S(13), cy + S(4))], fill=(255, 206, 74))
    elif kind == "ayam":
        # Fiery cozy chibi rooster (normal & giant boss!)
        # Tail feathers on left
        for ang, col in [(-14, (255, 138, 48)), (-4, (238, 66, 78)), (6, (255, 214, 74))]:
            d.ellipse([cx - S(25), cy + S(ang - 6), cx - S(8), cy + S(ang + 6)], fill=col)
        # Plump round body & head
        d.ellipse([cx - S(15), cy - S(4), cx + S(15), cy + S(16)], fill=c_sh)
        d.ellipse([cx - S(14), cy - S(4), cx + S(14), cy + S(14)], fill=c_main)
        d.ellipse([cx - S(12), cy - S(20), cx + S(14), cy + S(2)], fill=c_main)
        d.ellipse([cx - S(8), cy - S(18), cx + S(8), cy - S(8)], fill=c_hi)
        # Fiery red comb on head
        for ox in (-4, 2, 8):
            d.ellipse([cx + S(ox - 4), cy - S(27), cx + S(ox + 4), cy - S(18)], fill=(238, 56, 68))
        # Yellow beak
        d.polygon([(cx + S(12), cy - S(11)), (cx + S(23), cy - S(7)), (cx + S(12), cy - S(3))], fill=(255, 214, 74))
    elif kind == "ular":
        # Coiled emerald cozy serpent
        d.ellipse([cx - S(18), cy + S(4), cx + S(14), cy + S(18)], fill=c_sh)
        d.ellipse([cx - S(16), cy - S(2), cx + S(12), cy + S(14)], fill=c_main)
        d.ellipse([cx - S(6), cy - S(18), cx + S(18), cy], fill=c_main)
        d.ellipse([cx - S(2), cy - S(16), cx + S(12), cy - S(8)], fill=c_hi)
        d.line([cx + S(17), cy - S(5), cx + S(25), cy - S(5)], fill=(242, 74, 88), width=2)
    elif kind == "babi":
        # Plump midnight-plum chibi boar
        d.ellipse([cx - S(18), cy - S(10), cx + S(18), cy + S(16)], fill=c_sh)
        d.ellipse([cx - S(17), cy - S(10), cx + S(16), cy + S(14)], fill=c_main)
        d.ellipse([cx - S(10), cy - S(8), cx + S(8), cy + S(2)], fill=c_hi)
        # Cute pink snout & little white tusks
        d.ellipse([cx + S(10), cy - S(4), cx + S(22), cy + S(6)], fill=(245, 146, 166))
        d.point((cx + S(15), cy), fill=(96, 36, 56))
        d.point((cx + S(18), cy), fill=(96, 36, 56))
        d.polygon([(cx + S(12), cy + S(6)), (cx + S(17), cy + S(1)), (cx + S(16), cy + S(7))], fill=(255, 252, 245))
    elif kind == "kera":
        # Cozy monkey warrior with golden headband
        d.ellipse([cx - S(18), cy - S(18), cx - S(8), cy - S(8)], fill=c_main)
        d.ellipse([cx + S(8), cy - S(18), cx + S(18), cy - S(8)], fill=c_main)
        d.ellipse([cx - S(14), cy - S(4), cx + S(14), cy + S(16)], fill=c_sh)
        d.ellipse([cx - S(13), cy - S(4), cx + S(13), cy + S(14)], fill=c_main)
        d.ellipse([cx - S(14), cy - S(22), cx + S(14), cy + S(2)], fill=c_main)
        d.ellipse([cx - S(10), cy - S(14), cx + S(12), cy + S(1)], fill=belly)
        d.arc([cx - S(12), cy - S(23), cx + S(12), cy - S(14)], 180, 360, fill=(255, 214, 74), width=3)
    elif kind == "banteng":
        # Stout crimson bull with ivory horns
        d.ellipse([cx - S(20), cy - S(10), cx + S(18), cy + S(16)], fill=c_sh)
        d.ellipse([cx - S(18), cy - S(10), cx + S(16), cy + S(14)], fill=c_main)
        d.ellipse([cx - S(6), cy - S(18), cx + S(20), cy + S(6)], fill=c_main)
        d.ellipse([cx - S(2), cy - S(16), cx + S(14), cy - S(6)], fill=c_hi)
        # Curved white horns
        d.polygon([(cx + S(2), cy - S(16)), (cx - S(4), cy - S(28)), (cx + S(8), cy - S(18))], fill=(255, 248, 232))
        d.polygon([(cx + S(12), cy - S(16)), (cx + S(22), cy - S(28)), (cx + S(18), cy - S(14))], fill=(255, 248, 232))
        # Gold nose ring
        d.arc([cx + S(14), cy - S(2), cx + S(22), cy + S(6)], 0, 360, fill=(255, 214, 74), width=2)
    elif kind == "buaya":
        # Chibi crimson croc
        d.ellipse([cx - S(24), cy, cx + S(14), cy + S(16)], fill=c_sh)
        d.ellipse([cx - S(22), cy - S(2), cx + S(14), cy + S(14)], fill=c_main)
        d.rounded_rectangle([cx - S(4), cy - S(12), cx + S(24), cy + S(4)], radius=5, fill=c_main)
        d.rounded_rectangle([cx - S(2), cy - S(11), cx + S(22), cy - S(4)], radius=4, fill=c_hi)
        for tx in (8, 13, 18):
            d.polygon([(cx + S(tx), cy + S(3)), (cx + S(tx + 2), cy + S(8)), (cx + S(tx + 4), cy + S(3))], fill=(255, 252, 244))

    # Boss Mandor construction helmet
    if cfg.get("hard_hat"):
        d.chord([cx - S(16), cy - S(29), cx + S(18), cy - S(8)], 180, 360, fill=(255, 214, 68))
        d.rectangle([cx - S(18), cy - S(18), cx + S(20), cy - S(14)], fill=(232, 166, 36))

    # Cute legs/feet at bottom (for non-fliers/snakes)
    if kind not in ("kecoa", "gagak", "ular"):
        for lx in (cx - S(9), cx + S(7)):
            d.ellipse([lx - S(4), cy + S(13), lx + S(4), cy + S(20)], fill=c_sh)

    # Mischievous glossy chibi eyes (facing RIGHT)
    ey = cy - S(9) if kind not in ("kecoa", "gagak", "babi", "buaya") else cy - S(4)
    ex1, ex2 = cx + S(2), cx + S(10)
    eye_col = (240, 48, 78) if is_boss else (32, 14, 48)
    for ex in (ex1, ex2):
        d.ellipse([ex - S(3), ey - S(3), ex + S(3), ey + S(3)], fill=eye_col)
        d.rectangle([ex - S(1), ey - S(2), ex, ey - S(1)], fill=(255, 255, 255))
    # Cute angry/mischievous brow
    d.line([ex1 - S(3), ey - S(5), ex1 + S(3), ey - S(3)], fill=(64, 24, 48), width=2)
    d.line([ex2 + S(3), ey - S(5), ex2 - S(3), ey - S(3)], fill=(64, 24, 48), width=2)

    return apply_cozy_outline(im)


def generate_cozy_castles():
    """Creates 120x136 Storybook Cozy Cat Wizard Citadel & Enemy Dark Fairytale Castle."""
    # --- 1. COZY CAT CITADEL (Cream stone + Mage Violet shingled roof + internal hue-shifted linework!) ---
    W, H = 124, 140
    im = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    plum = (64, 34, 104)
    warm_br = (118, 76, 56)

    # Side rounded storybook turret (right)
    d.rounded_rectangle([74, 46, 110, 128], radius=6, fill=(214, 198, 184), outline=warm_br, width=2)
    d.rectangle([76, 48, 88, 126], fill=(248, 238, 224))
    d.rectangle([98, 48, 108, 126], fill=(178, 160, 152))
    # Swooping Violet Mage-Hat Conical Roof with scalloped shingle lines!
    d.polygon([(92, 8), (68, 50), (116, 50)], fill=(118, 76, 182), outline=plum)
    d.polygon([(92, 10), (70, 49), (92, 49)], fill=(154, 108, 222))
    d.polygon([(92, 10), (102, 49), (114, 49)], fill=(86, 50, 142))
    # Shingle tile horizontal scallops
    for sy, hw in [(22, 7), (31, 12), (40, 17)]:
        d.line([92 - hw, sy, 92 + hw, sy], fill=plum, width=1)
        d.line([92 - hw + 2, sy + 1, 92 + hw - 2, sy + 1], fill=(182, 142, 242), width=1)
    # Golden spire finial
    d.ellipse([86, 3, 98, 15], fill=(255, 214, 74), outline=(148, 86, 18), width=2)
    d.ellipse([89, 5, 93, 9], fill=(255, 250, 224))
    # Cozy warm arched turret window
    d.rounded_rectangle([85, 60, 99, 78], radius=6, fill=(76, 44, 106), outline=plum, width=2)
    d.rounded_rectangle([88, 63, 96, 75], radius=4, fill=(255, 222, 104))
    d.line([92, 63, 92, 75], fill=plum, width=2)
    d.line([88, 69, 96, 69], fill=plum, width=1)

    # Main cozy cream-stone rounded keep (left-center)
    d.rounded_rectangle([16, 48, 88, 130], radius=10, fill=(224, 208, 194), outline=warm_br, width=2)
    d.rounded_rectangle([18, 50, 44, 128], radius=6, fill=(250, 242, 228))
    d.rounded_rectangle([70, 50, 86, 128], radius=6, fill=(186, 168, 160))
    # Stone foundation plinth with cozy bevel
    d.rounded_rectangle([10, 118, 114, 134], radius=5, fill=(154, 138, 148), outline=plum, width=2)
    d.rectangle([13, 120, 111, 124], fill=(196, 182, 190))

    # Cozy rounded storybook masonry stones
    for bx, by, bw in [(23, 64, 13), (46, 60, 14), (67, 68, 11), (22, 84, 11), (70, 88, 11), (21, 104, 12)]:
        d.rounded_rectangle([bx, by, bx + bw, by + 6], radius=2, fill=(202, 186, 174), outline=(168, 148, 138))

    # Cozy Witch-Cat Dome Roof on Main Keep with shingle ribs!
    d.chord([14, 18, 90, 68], 180, 360, fill=(134, 88, 198), outline=plum, width=2)
    d.chord([16, 20, 66, 66], 180, 360, fill=(168, 122, 234))
    for rx in (32, 52, 70):
        d.arc([rx - 12, 22, rx + 12, 62], 210, 330, fill=plum, width=1)
    # Cute Golden Cat Ears peeking out of the violet roof!
    for ex, sgn in [(28, -1), (76, 1)]:
        d.polygon([(ex - 9, 38), (ex + sgn * 6, 10), (ex + 10, 36)], fill=(255, 198, 78), outline=(146, 78, 18))
        d.polygon([(ex - 4, 34), (ex + sgn * 4, 18), (ex + 6, 33)], fill=(246, 142, 132))
    # Golden trim cornice with rivets
    d.rounded_rectangle([12, 44, 92, 54], radius=4, fill=(255, 208, 74), outline=(146, 82, 18), width=2)
    d.rectangle([15, 46, 89, 49], fill=(255, 240, 162))

    # Adorable Golden Cat Emblem Medallion on front arch!
    d.ellipse([39, 55, 65, 76], fill=(255, 204, 72), outline=(146, 82, 18), width=2)
    d.ellipse([45, 62, 50, 67], fill=(42, 20, 66))
    d.ellipse([54, 62, 59, 67], fill=(42, 20, 66))
    d.point((46, 63), fill=(255, 255, 255))
    d.point((55, 63), fill=(255, 255, 255))
    d.ellipse([50, 67, 54, 70], fill=(240, 112, 92))
    d.ellipse([42, 67, 46, 70], fill=(248, 138, 116))
    d.ellipse([58, 67, 62, 70], fill=(248, 138, 116))

    # Arched Cozy Wooden & Violet-Iron Doorway with arch keystone!
    d.rounded_rectangle([32, 80, 72, 130], radius=18, fill=(146, 88, 54), outline=(74, 38, 24), width=2)
    d.rounded_rectangle([37, 85, 67, 130], radius=14, fill=(44, 24, 66), outline=(28, 14, 46), width=2)
    # Subtle wooden door planks & gold arch studs
    for sx in (37, 45, 52, 59, 66):
        d.ellipse([sx - 1, 82, sx + 2, 85], fill=(255, 218, 86))

    # Hanging cozy violet-gold banners flanking doorway
    for bx in (20, 76):
        d.polygon([(bx, 58), (bx + 9, 58), (bx + 9, 78), (bx + 4, 83), (bx, 78)], fill=(138, 86, 204), outline=plum)
        d.rectangle([bx + 3, 64, bx + 6, 72], fill=(255, 214, 74))

    # Cozy flower bushes & mint vines at base
    for fx, fy, fc in [(18, 114, (86, 198, 112)), (26, 118, (64, 172, 96)), (79, 115, (86, 198, 112)), (88, 118, (64, 172, 96))]:
        d.ellipse([fx - 8, fy - 6, fx + 8, fy + 6], fill=fc, outline=(36, 108, 62), width=1)
    for bx, by in [(16, 113), (25, 117), (79, 114), (88, 117)]:
        d.ellipse([bx - 2, by - 2, bx + 2, by + 2], fill=(255, 134, 132))
        d.point((bx, by), fill=(255, 236, 128))

    im = apply_cozy_outline(im)
    crop_and_save(im, os.path.join(SPRITE_DIR, "base_cat_cozy.png"))

    # --- 2. COZY DARK-FAIRYTALE ENEMY CASTLE (Plum-indigo stone + crimson roofs + internal linework!) ---
    em = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    ed = ImageDraw.Draw(em)
    deep_p = (42, 18, 68)
    deep_r = (104, 22, 46)

    # Left tall dark fairy spire
    ed.rounded_rectangle([14, 44, 48, 128], radius=6, fill=(92, 68, 126), outline=deep_p, width=2)
    ed.rectangle([36, 46, 46, 126], fill=(128, 100, 166))
    ed.polygon([(31, 6), (8, 48), (54, 48)], fill=(196, 56, 86), outline=deep_r)
    ed.polygon([(31, 8), (30, 47), (52, 47)], fill=(236, 88, 112))
    for sy, hw in [(20, 6), (30, 12), (40, 17)]:
        ed.line([31 - hw, sy, 31 + hw, sy], fill=deep_r, width=1)
    ed.ellipse([25, 2, 37, 14], fill=(255, 198, 72), outline=(146, 78, 18), width=2)
    ed.rounded_rectangle([24, 58, 38, 76], radius=5, fill=(44, 22, 66), outline=deep_p, width=2)
    ed.rounded_rectangle([27, 61, 35, 73], radius=3, fill=(255, 126, 88))

    # Main dark-plum keep
    ed.rounded_rectangle([34, 48, 106, 130], radius=10, fill=(100, 74, 134), outline=deep_p, width=2)
    ed.rounded_rectangle([76, 50, 104, 128], radius=6, fill=(134, 106, 172))
    ed.rounded_rectangle([10, 118, 114, 134], radius=5, fill=(68, 48, 98), outline=deep_p, width=2)
    ed.rectangle([13, 120, 111, 124], fill=(92, 68, 126))
    for bx, by, bw in [(42, 64, 12), (82, 66, 13), (40, 88, 11), (86, 92, 12)]:
        ed.rounded_rectangle([bx, by, bx + bw, by + 6], radius=2, fill=(82, 58, 112), outline=deep_p)

    # Curved horned crimson fairytale roof
    ed.chord([32, 18, 108, 68], 180, 360, fill=(182, 48, 78), outline=deep_r, width=2)
    ed.chord([54, 20, 106, 66], 180, 360, fill=(228, 82, 108))
    ed.polygon([(46, 36), (34, 10), (56, 28)], fill=(252, 236, 206), outline=(132, 92, 68))
    ed.polygon([(94, 36), (106, 10), (84, 28)], fill=(252, 236, 206), outline=(132, 92, 68))
    ed.rounded_rectangle([30, 44, 110, 54], radius=4, fill=(248, 180, 68), outline=(146, 78, 18), width=2)

    # Mischievous skull/beast medallion
    ed.ellipse([57, 55, 84, 76], fill=(248, 238, 228), outline=deep_p, width=2)
    ed.ellipse([63, 62, 69, 68], fill=(238, 62, 88))
    ed.ellipse([72, 62, 78, 68], fill=(238, 62, 88))

    # Toothy monster arch gate
    ed.rounded_rectangle([50, 80, 90, 130], radius=18, fill=(176, 72, 90), outline=deep_r, width=2)
    ed.rounded_rectangle([55, 85, 85, 130], radius=14, fill=(32, 16, 48), outline=deep_p, width=2)
    for fx in (60, 70, 80):
        ed.polygon([(fx - 4, 86), (fx, 95), (fx + 4, 86)], fill=(254, 246, 236), outline=deep_p)

    em = apply_cozy_outline(em)
    crop_and_save(em, os.path.join(SPRITE_DIR, "base_enemy_cozy.png"))


def draw_fluffy_cloud(d, cx, cy, scale, lit, shadow):
    blobs = [(-18, 2, 14, 9), (-6, -5, 16, 11), (10, -3, 15, 10), (22, 3, 12, 8), (0, 4, 22, 8)]
    for ox, oy, rx, ry in blobs:
        d.ellipse([cx + ox * scale - rx * scale, cy + oy * scale - ry * scale + 2,
                   cx + ox * scale + rx * scale, cy + oy * scale + ry * scale + 2], fill=shadow)
    for ox, oy, rx, ry in blobs:
        d.ellipse([cx + ox * scale - rx * scale, cy + oy * scale - ry * scale,
                   cx + ox * scale + rx * scale, cy + oy * scale + ry * scale], fill=lit)


def draw_cozy_tree(d, x, ground_y, h, trunk_c, leaf_dark, leaf_mid, leaf_hi):
    d.rounded_rectangle([x - 4, ground_y - h // 2, x + 4, ground_y + 2], radius=2, fill=trunk_c)
    top = ground_y - h
    blobs = [(-10, 8, 12), (10, 9, 11), (0, 2, 15)]
    for ox, oy, r in blobs:
        d.ellipse([x + ox - r, top + oy - r + 2, x + ox + r, top + oy + r + 2], fill=leaf_dark)
    for ox, oy, r in blobs:
        d.ellipse([x + ox - r, top + oy - r, x + ox + r, top + oy + r], fill=leaf_mid)
    for ox, oy, r in [(-5, -1, 7), (4, -3, 6), (-11, 5, 5)]:
        d.ellipse([x + ox - r, top + oy - r, x + ox + r, top + oy + r], fill=leaf_hi)


def generate_cozy_backgrounds():
    """Creates 4 lush 320x180 cozy storybook pixel-art panoramic backdrops."""
    W, H = 320, 180
    ground_y = 142

    themes = {
        "bg_cozy_meadow": {
            "sky": [(118, 186, 250), (168, 220, 255), (242, 240, 224)],
            "cloud": ((255, 252, 246), (204, 214, 238)),
            "sun": (255, 236, 134),
            "far_hill": (146, 186, 168),
            "mid_hill": (106, 178, 122),
            "mid_hill_hi": (142, 212, 138),
            "tree": ((124, 78, 56), (56, 126, 86), (86, 176, 108), (154, 222, 128)),
            "cottage_roof": (152, 98, 214),
            "ground": ((122, 206, 112), (214, 178, 136), (178, 142, 108)),
            "flowers": [(255, 146, 142), (255, 226, 106), (206, 156, 255)],
        },
        "bg_cozy_sunset": {
            "sky": [(102, 66, 148), (222, 122, 124), (255, 214, 136)],
            "cloud": ((255, 234, 198), (218, 142, 148)),
            "sun": (255, 226, 118),
            "far_hill": (156, 98, 136),
            "mid_hill": (122, 78, 112),
            "mid_hill_hi": (176, 112, 124),
            "tree": ((92, 52, 58), (82, 52, 92), (124, 76, 112), (218, 142, 126)),
            "cottage_roof": (222, 92, 96),
            "ground": ((188, 126, 96), (138, 88, 76), (104, 64, 62)),
            "flowers": [(255, 216, 108), (255, 148, 112)],
        },
        "bg_cozy_coast": {
            "sky": [(74, 152, 236), (136, 212, 252), (224, 248, 255)],
            "cloud": ((255, 254, 250), (186, 214, 242)),
            "sun": (255, 242, 148),
            "far_hill": (118, 168, 208),
            "mid_hill": (64, 148, 212),
            "mid_hill_hi": (104, 192, 242),
            "tree": ((132, 86, 58), (52, 138, 114), (82, 184, 148), (146, 228, 174)),
            "cottage_roof": (232, 98, 102),
            "ground": ((236, 212, 164), (192, 162, 124), (156, 128, 96)),
            "water": True,
            "flowers": [(255, 162, 148), (142, 236, 255)],
        },
        "bg_cozy_mystic": {
            "sky": [(34, 20, 68), (74, 42, 128), (148, 82, 168)],
            "cloud": ((142, 102, 186), (86, 54, 132)),
            "sun": (255, 232, 148),
            "moon": True,
            "far_hill": (66, 40, 112),
            "mid_hill": (48, 32, 88),
            "mid_hill_hi": (84, 56, 134),
            "tree": ((56, 36, 78), (38, 48, 92), (62, 82, 134), (124, 158, 208)),
            "cottage_roof": (236, 108, 154),
            "ground": ((94, 72, 148), (62, 44, 102), (44, 30, 76)),
            "stars": True,
            "flowers": [(138, 242, 255), (255, 218, 108), (242, 136, 208)],
        },
    }

    rng = random.Random(42)
    for name, th in themes.items():
        im = Image.new("RGBA", (W, H), (0, 0, 0, 255))
        d = ImageDraw.Draw(im)

        # Smooth stepped cozy sky bands with subtle pixel dither
        c0, c1, c2 = th["sky"]
        bands = 16
        for i in range(bands):
            t = i / (bands - 1)
            if t < 0.5:
                u = t * 2
                col = tuple(clamp(c0[k] + (c1[k] - c0[k]) * u) for k in range(3))
            else:
                u = (t - 0.5) * 2
                col = tuple(clamp(c1[k] + (c2[k] - c1[k]) * u) for k in range(3))
            y0 = int(ground_y * i / bands)
            y1 = int(ground_y * (i + 1) / bands) + 1
            d.rectangle([0, y0, W, y1], fill=col)

        # Twinkling pixel stars
        if th.get("stars"):
            for _ in range(44):
                sx = rng.randint(4, W - 5)
                sy = rng.randint(4, 88)
                sc = (255, 242, 168) if rng.random() > 0.35 else (178, 242, 255)
                d.point((sx, sy), fill=sc)
                if rng.random() > 0.72:
                    d.point((sx - 1, sy), fill=sc)
                    d.point((sx + 1, sy), fill=sc)
                    d.point((sx, sy - 1), fill=sc)
                    d.point((sx, sy + 1), fill=sc)

        # Glowing Sun or Crescent Moon (blends cleanly with sky band!)
        sx, sy = 252, 36
        if th.get("moon"):
            # True crescent polygon using pixel distance check so sky shows behind cleanly!
            for py in range(sy - 19, sy + 20):
                for px in range(sx - 19, sx + 20):
                    d1 = (px - sx) ** 2 + (py - sy) ** 2
                    d2 = (px - (sx + 7)) ** 2 + (py - (sy - 4)) ** 2
                    if d1 <= 17 * 17 and d2 > 14 * 14:
                        d.point((px, py), fill=th["sun"])
        else:
            d.ellipse([sx - 18, sy - 18, sx + 18, sy + 18], fill=th["sun"])
            d.ellipse([sx - 12, sy - 12, sx + 6, sy + 6], fill=(255, 252, 224))

        # Puffy cozy watercolor-pixel clouds
        for cx, cy, sc in [(48, 30, 0.9), (146, 24, 1.15), (274, 52, 0.8), (196, 56, 0.75)]:
            draw_fluffy_cloud(d, cx, cy, sc, th["cloud"][0], th["cloud"][1])

        # Far softly rolling storybook hills
        for hx, rx, ry in [(40, 96, 52), (160, 110, 62), (288, 100, 56)]:
            d.ellipse([hx - rx, ground_y - ry, hx + rx, ground_y + ry], fill=th["far_hill"])

        # Distant dreamy fairy castle silhouette on center hill!
        fc = tuple(clamp(c * 0.86) for c in th["far_hill"])
        d.rectangle([146, 66, 174, 96], fill=fc)
        d.polygon([(152, 50), (144, 68), (160, 68)], fill=fc)
        d.polygon([(168, 54), (160, 68), (176, 68)], fill=fc)
        d.point((152, 74), fill=(255, 232, 134))
        d.point((166, 74), fill=(255, 232, 134))

        # Midground rolling hills or sparkling sea
        if th.get("water"):
            d.rectangle([0, ground_y - 34, W, ground_y], fill=th["mid_hill"])
            for wy in range(ground_y - 30, ground_y - 4, 6):
                for wx in range((wy * 7) % 24, W, 30):
                    d.line([wx, wy, wx + 12, wy], fill=th["mid_hill_hi"], width=2)
        else:
            for hx, rx, ry in [(10, 88, 34), (120, 94, 38), (242, 102, 42), (320, 76, 32)]:
                d.ellipse([hx - rx, ground_y - ry, hx + rx, ground_y + ry], fill=th["mid_hill"])
                d.arc([hx - rx + 4, ground_y - ry + 2, hx + rx - 4, ground_y + ry], 200, 340, fill=th["mid_hill_hi"], width=3)

        # Cozy midground storybook cottages with chimneys, wooden doors & warm glowing windows
        c_out = shift_dark(th["cottage_roof"], 0.5)[:3]
        for cx in (72, 224):
            d.rectangle([cx + 5, ground_y - 38, cx + 10, ground_y - 26], fill=(168, 126, 118), outline=c_out)
            d.rounded_rectangle([cx - 13, ground_y - 24, cx + 13, ground_y - 2], radius=2, fill=(246, 232, 214), outline=(146, 112, 98))
            d.polygon([(cx, ground_y - 39), (cx - 17, ground_y - 22), (cx + 17, ground_y - 22)], fill=th["cottage_roof"], outline=c_out)
            d.rounded_rectangle([cx - 9, ground_y - 16, cx - 2, ground_y - 9], radius=1, fill=(255, 226, 112), outline=c_out)
            d.rounded_rectangle([cx + 2, ground_y - 15, cx + 9, ground_y - 3], radius=2, fill=(138, 86, 58), outline=(78, 44, 30))

        # Lush rounded cozy trees
        for tx, th_h in [(24, 37), (112, 32), (184, 39), (288, 35)]:
            draw_cozy_tree(d, tx, ground_y - 2, th_h, *th["tree"])

        # Cozy meadow / stone path ground
        g_top, g_main, g_sh = th["ground"]
        d.rectangle([0, ground_y, W, H], fill=g_main)
        d.rectangle([0, ground_y - 4, W, ground_y + 5], fill=g_top)
        d.line([0, ground_y - 5, W, ground_y - 5], fill=shift_dark(g_top, 0.55)[:3], width=1)
        # Organic scattered stepping stones & flower clusters
        for px in range(8, W, 32):
            off = (px * 7) % 10
            d.rounded_rectangle([px + off, ground_y + 10, px + off + 16, ground_y + 16], radius=3, fill=g_sh)
            d.rounded_rectangle([px + 14, ground_y + 23 + (off % 4), px + 26, ground_y + 29 + (off % 4)], radius=3, fill=g_sh)
        for i in range(14):
            fx = (i * 23 + 11) % (W - 12) + 6
            fy = ground_y - 2 + (i % 3)
            fc = th["flowers"][i % len(th["flowers"])]
            d.ellipse([fx - 2, fy - 1, fx + 2, fy + 2], fill=fc)
            d.point((fx, fy), fill=(255, 252, 232))

        im.save(os.path.join(BG_DIR, f"{name}.png"), optimize=True)


def main():
    # --- Generate ALL Cozy Chibi Cat Sprites (except Oyen & Dukun which use user's own uploaded art!) ---
    cat_specs = {
        "cat_kampung": dict(fur=(252, 245, 234), fur_hi=(255, 253, 248), fur_sh=(218, 204, 194), outfit="scarf", accent=(232, 74, 86)),
        "cat_kampung_evo": dict(fur=(252, 245, 234), fur_hi=(255, 253, 248), fur_sh=(218, 204, 194), outfit="armor", armor_cols=((144, 152, 176), (196, 206, 228), (94, 100, 124)), cape=((232, 68, 84), (156, 36, 56)), weapon="sword", evolved_crown=True),
        "cat_gendut": dict(fur=(254, 244, 224), fur_hi=(255, 252, 242), fur_sh=(222, 204, 182), wide=5, outfit="scarf", accent=(114, 178, 242)),
        "cat_gendut_evo": dict(fur=(254, 244, 224), fur_hi=(255, 252, 242), fur_sh=(222, 204, 182), wide=6, hat="galon", outfit="armor", armor_cols=((102, 198, 252), (186, 242, 255), (56, 134, 204)), evolved_crown=True),
        "cat_jangkung": dict(fur=(252, 244, 232), fur_hi=(255, 252, 246), fur_sh=(216, 202, 196), tall=8, outfit="scarf", accent=(148, 96, 218)),
        "cat_jangkung_evo": dict(fur=(255, 246, 218), fur_hi=(255, 253, 238), fur_sh=(226, 202, 152), tall=8, outfit="scarf", accent=(76, 226, 252), eye_glow=(76, 226, 252), weapon="orb", evolved_crown=True),
        "cat_ojek": dict(fur=(255, 220, 146), fur_hi=(255, 240, 192), fur_sh=(224, 172, 92), hat="ojek_helmet", outfit="ojek"),
        "cat_ojek_evo": dict(fur=(255, 206, 118), fur_hi=(255, 232, 168), fur_sh=(220, 152, 68), hat="ojek_helmet", outfit="ojek", cape=((255, 118, 62), (192, 58, 34)), evolved_crown=True),
        "cat_garong": dict(fur=(136, 124, 158), fur_hi=(174, 162, 196), fur_sh=(92, 80, 116), belly=(238, 230, 242), stripes=(74, 62, 98), outfit="scarf", accent=(238, 86, 78), weapon="sword"),
        "cat_garong_evo": dict(fur=(116, 102, 142), fur_hi=(158, 144, 184), fur_sh=(76, 64, 102), belly=(242, 234, 246), cape=((255, 198, 68), (196, 132, 28)), weapon="guitar", evolved_crown=True),
        "cat_nelayan": dict(fur=(255, 212, 126), fur_hi=(255, 234, 178), fur_sh=(222, 162, 76), hat="straw", outfit="sailor", weapon="spear"),
        "cat_nelayan_evo": dict(fur=(255, 204, 112), fur_hi=(255, 230, 166), fur_sh=(218, 150, 64), hat="pirate", outfit="armor", armor_cols=((212, 64, 82), (248, 112, 122), (144, 34, 52)), cape=((82, 52, 124), (48, 28, 82)), weapon="spear", evolved_crown=True),
        "cat_ninja": dict(fur=(98, 92, 134), fur_hi=(136, 128, 172), fur_sh=(64, 58, 96), belly=(242, 236, 248), hat="ninja_band", outfit="ninja", weapon="shuriken"),
        "cat_ninja_evo": dict(fur=(255, 176, 72), fur_hi=(255, 216, 128), fur_sh=(214, 122, 34), stripes=(184, 82, 18), hat="ninja_band", outfit="ninja", cape=((255, 104, 56), (186, 48, 26)), weapon="shuriken", evolved_crown=True),
        "cat_bakso": dict(fur=(252, 244, 232), fur_hi=(255, 252, 246), fur_sh=(218, 204, 192), hat="chef", outfit="bakso"),
        "cat_bakso_evo": dict(fur=(244, 248, 255), fur_hi=(255, 255, 255), fur_sh=(194, 212, 236), hat="chef", outfit="bakso", cart_cols=((76, 168, 236), (146, 224, 255)), evolved_crown=True),
        "cat_titan": dict(fur=(252, 242, 228), fur_hi=(255, 250, 242), fur_sh=(218, 200, 184), wide=5, outfit="armor", armor_cols=((162, 172, 198), (218, 226, 246), (108, 116, 144)), cape=((236, 82, 88), (156, 42, 56))),
        "cat_titan_evo": dict(fur=(255, 232, 162), fur_hi=(255, 246, 206), fur_sh=(228, 182, 92), wide=6, hat="crown", outfit="armor", armor_cols=((255, 206, 72), (255, 238, 152), (196, 134, 26)), cape=((148, 86, 224), (92, 46, 158)), weapon="sword"),
        "cat_meongzilla": dict(fur=(76, 196, 142), fur_hi=(132, 234, 178), fur_sh=(44, 138, 102), belly=(224, 248, 212), wide=4, dragon_spines=(92, 242, 255), eye_glow=(92, 242, 255), weapon="orb"),
        "cat_meongzilla_evo": dict(fur=(84, 208, 156), fur_hi=(148, 244, 192), fur_sh=(46, 148, 112), belly=(255, 244, 196), wide=5, hat="crown", dragon_spines=(255, 218, 74), cape=((142, 82, 224), (84, 42, 154)), eye_glow=(255, 218, 74), weapon="orb"),
    }

    for key, cfg in cat_specs.items():
        im = draw_chibi_cat(cfg)
        crop_and_save(im, os.path.join(SPRITE_DIR, f"{key}.png"))

    # --- Generate ALL Cozy Chibi Enemy & Boss Sprites ---
    enemy_specs = {
        "enemy_tikus": dict(kind="tikus", main=(172, 164, 192), hi=(212, 206, 228), sh=(124, 114, 146)),
        "enemy_anjing": dict(kind="anjing", main=(232, 166, 98), hi=(252, 204, 144), sh=(182, 118, 62), belly=(254, 238, 204)),
        "enemy_kecoa": dict(kind="kecoa", main=(168, 106, 68), hi=(208, 148, 106), sh=(118, 68, 42)),
        "enemy_ayam": dict(kind="ayam", main=(242, 92, 76), hi=(255, 148, 112), sh=(184, 52, 52)),
        "enemy_ular": dict(kind="ular", main=(92, 204, 118), hi=(152, 238, 156), sh=(52, 146, 82)),
        "enemy_babi": dict(kind="babi", main=(106, 86, 138), hi=(146, 124, 178), sh=(68, 52, 98)),
        "enemy_kera": dict(kind="kera", main=(188, 126, 78), hi=(224, 166, 114), sh=(136, 82, 48), belly=(252, 224, 184)),
        "enemy_banteng": dict(kind="banteng", main=(224, 72, 74), hi=(252, 118, 108), sh=(158, 38, 48)),
        "enemy_gagak": dict(kind="gagak", main=(86, 68, 124), hi=(128, 106, 168), sh=(52, 38, 84)),
        "enemy_buaya": dict(kind="buaya", main=(218, 76, 86), hi=(248, 124, 122), sh=(152, 42, 56)),
        "boss_mandor": dict(kind="tikus", is_boss=True, hard_hat=True, main=(166, 156, 186), hi=(208, 200, 226), sh=(112, 102, 138)),
        "boss_jago": dict(kind="ayam", is_boss=True, main=(246, 82, 62), hi=(255, 162, 96), sh=(176, 36, 44)),
        "boss_doge_titan": dict(kind="anjing", is_boss=True, main=(102, 82, 142), hi=(148, 126, 188), sh=(64, 48, 98), belly=(218, 206, 238)),
    }

    for key, cfg in enemy_specs.items():
        im = draw_cozy_enemy(cfg)
        crop_and_save(im, os.path.join(SPRITE_DIR, f"{key}.png"))

    generate_cozy_castles()
    generate_cozy_backgrounds()
    print(f"GENERATED: {len(cat_specs)} cats, {len(enemy_specs)} enemies, 2 castles, 4 panoramic backgrounds!")


if __name__ == "__main__":
    main()
