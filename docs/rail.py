"""Render docs/rail.png: a schematic of the skills list, drawn to match client.js CSS.

This is an illustration, not a screenshot. The real control inherits the Harness theme
through --dsw-alias-* tokens; the values below are a plausible dark-theme stand-in
documented in the README so nobody mistakes it for captured UI.

The layout mirrors the shipped markup: one trigger in the composer row, and above it the
popover with one block per bundle, a switch per block, and one row per skill. A skill whose
bundle is on carries the pulsing aura ring; a skill the model actually loaded carries its
count on the right.
"""

from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

S = 3  # supersample; the result is downscaled for crisp edges

BG = (26, 26, 28, 255)
ROW = (32, 32, 36, 255)
ROW_EDGE = (46, 46, 51, 255)
POP = (30, 30, 33, 255)
POP_EDGE = (58, 58, 63, 255)
TEXT_PRIMARY = (232, 232, 234, 255)
TEXT_SECONDARY = (154, 154, 162, 255)
BORDER = (58, 58, 63, 255)
BRAND = (77, 107, 254, 255)
IDLE = (107, 107, 116, 255)
AURA = (77, 107, 254, 90)

FONT = r"C:\Windows\Fonts\segoeui.ttf"
FONT_BOLD = r"C:\Windows\Fonts\segoeuib.ttf"

size = 11 * S
font = ImageFont.truetype(FONT, size)
font_bold = ImageFont.truetype(FONT_BOLD, size)
font_small = ImageFont.truetype(FONT, int(10 * S))

# The popover is 340 CSS px wide in client.js; drawn a little airier so it reads at README size.
POP_W = 340 * S
BLOCK_PAD = 6 * S
SKILL_H = 20 * S
SKILL_GAP = 3 * S
HEAD_H = 22 * S
POP_PAD = 8 * S

BUNDLES = [
    {
        "label": "3Dviz",
        "behind": "",
        "on": True,
        "open": True,
        "skills": [("3dviz-pro-max", 3), ("maquette", 0)],
    },
    {
        "label": "Interface",
        "behind": "2",
        "on": True,
        "open": False,
        "skills": [("better-interface", 1), ("better-layout", 0), ("better-typography", 0)],
    },
    {
        "label": "Anti-Slop",
        "behind": "",
        "on": False,
        "open": False,
        "skills": [("antislop", 0), ("antislop-code", 0)],
    },
]

TRIGGER = "Skills"
TRIGGER_COUNT = "2"
MODEL = "DeepSeek V4"

probe = ImageDraw.Draw(Image.new("RGB", (1, 1)))


def text_w(text, f):
    box = probe.textbbox((0, 0), text, font=f)
    return box[2] - box[0]


def block_h(bundle):
    if not bundle["open"]:
        return HEAD_H + BLOCK_PAD * 2
    return HEAD_H + len(bundle["skills"]) * SKILL_H + (len(bundle["skills"]) - 1) * SKILL_GAP + BLOCK_PAD * 2


pop_h = POP_PAD * 2 + HEAD_H + sum(block_h(b) for b in BUNDLES) + 4 * S * (len(BUNDLES) - 1)

CHIP_H = int(24 * S * 1.45)
PAD = 9 * S
GAP_IN = 5 * S

trigger_w = PAD * 2 + text_w(TRIGGER, font) + GAP_IN + text_w(TRIGGER_COUNT, font_bold) + GAP_IN + 8 * S
model_w = PAD * 2 + text_w(MODEL, font) + GAP_IN + 8 * S

row_w = trigger_w + 18 * S + model_w + 32 * S
row_h = CHIP_H + 32 * S

canvas_w = max(POP_W, row_w) + 56 * S
canvas_h = pop_h + row_h + 56 * S + 18 * S
img = Image.new("RGBA", (canvas_w, canvas_h), BG)
draw = ImageDraw.Draw(img)

# ------------------------------------------------------------------ popover
pop_x = 28 * S
pop_y = 28 * S
draw.rounded_rectangle(
    [pop_x, pop_y, pop_x + POP_W, pop_y + pop_h],
    radius=10 * S,
    fill=POP,
    outline=POP_EDGE,
    width=max(1, S // 2),
)

head_y = pop_y + POP_PAD
draw.text((pop_x + POP_PAD + 6 * S, head_y + HEAD_H // 2), "Skills", font=font_bold, fill=TEXT_PRIMARY, anchor="lm")
on_count = sum(1 for b in BUNDLES if b["on"])
summary = f"{on_count} of {len(BUNDLES)} bundles on"
draw.text(
    (pop_x + POP_W - POP_PAD - 6 * S, head_y + HEAD_H // 2),
    summary,
    font=font_small,
    fill=TEXT_SECONDARY,
    anchor="rm",
)

y = head_y + HEAD_H
for index, bundle in enumerate(BUNDLES):
    if index > 0:
        y += 4 * S
    top = y
    height = block_h(bundle)
    draw.rounded_rectangle(
        [pop_x + POP_PAD, top, pop_x + POP_W - POP_PAD, top + height],
        radius=8 * S,
        fill=(38, 38, 42, 255) if bundle["on"] else None,
    )

    # block head: chevron, name, behind arrow, skill count, switch
    cy = top + BLOCK_PAD + HEAD_H // 2
    tx = pop_x + POP_PAD + BLOCK_PAD
    # The chevron is drawn, not typed: it points right when collapsed and down when open.
    ch = 4 * S
    cw = 5 * S
    if bundle["open"]:
        draw.polygon(
            [(tx, cy - ch // 2), (tx + cw, cy - ch // 2), (tx + cw // 2, cy + ch // 2)],
            fill=TEXT_SECONDARY,
        )
    else:
        draw.polygon(
            [(tx, cy - cw // 2), (tx + ch, cy), (tx, cy + cw // 2)],
            fill=TEXT_SECONDARY,
        )
    tx += cw + 6 * S
    draw.text((tx, cy), bundle["label"], font=font_bold, fill=TEXT_PRIMARY, anchor="lm")
    tx += text_w(bundle["label"], font_bold) + 6 * S
    if bundle["behind"]:
        # The arrow is drawn, not typed: Segoe UI has no U+2191 at this size and it renders as "1".
        arrow_h = 7 * S
        arrow_w = 6 * S
        draw.polygon(
            [
                (tx, cy + arrow_h // 2),
                (tx + arrow_w // 2, cy - arrow_h // 2),
                (tx + arrow_w, cy + arrow_h // 2),
            ],
            fill=(201, 129, 0, 255),
        )
        tx += arrow_w + 3 * S
        draw.text((tx, cy), bundle["behind"], font=font_small, fill=(201, 129, 0, 255), anchor="lm")
        tx += text_w(bundle["behind"], font_small) + 6 * S
    count_text = f"{len(bundle['skills'])} skills"
    draw.text((tx, cy), count_text, font=font_small, fill=TEXT_SECONDARY, anchor="lm")

    sw_w, sw_h = 28 * S, 16 * S
    sw_x = pop_x + POP_W - POP_PAD - BLOCK_PAD - sw_w
    sw_y = cy - sw_h // 2
    draw.rounded_rectangle(
        [sw_x, sw_y, sw_x + sw_w, sw_y + sw_h],
        radius=sw_h // 2,
        fill=BRAND if bundle["on"] else None,
        outline=BRAND if bundle["on"] else BORDER,
        width=max(1, S // 2),
    )
    knob_r = 5 * S
    knob_cx = sw_x + (sw_w - knob_r * 2 - 2 * S if bundle["on"] else 2 * S) + knob_r
    draw.ellipse(
        [knob_cx - knob_r, cy - knob_r, knob_cx + knob_r, cy + knob_r],
        fill=(255, 255, 255, 255) if bundle["on"] else IDLE,
    )

    # skills, only while the block is open
    sy = top + BLOCK_PAD + HEAD_H
    for name, loads in (bundle["skills"] if bundle["open"] else []):
        row_top = sy
        row_bottom = sy + SKILL_H
        if bundle["on"]:
            # The aura: a brand ring plus a soft outer glow, the still frame of the pulse.
            draw.rounded_rectangle(
                [pop_x + POP_PAD + BLOCK_PAD, row_top, pop_x + POP_W - POP_PAD - BLOCK_PAD, row_bottom],
                radius=6 * S,
                outline=BRAND,
                width=max(1, round(1.2 * S)),
            )
            draw.rounded_rectangle(
                [
                    pop_x + POP_PAD + BLOCK_PAD - 2 * S,
                    row_top - 2 * S,
                    pop_x + POP_W - POP_PAD - BLOCK_PAD + 2 * S,
                    row_bottom + 2 * S,
                ],
                radius=8 * S,
                outline=AURA,
                width=max(1, S),
            )
        draw.text(
            (pop_x + POP_PAD + BLOCK_PAD + 7 * S, row_top + SKILL_H // 2),
            name,
            font=font,
            fill=TEXT_PRIMARY if bundle["on"] else TEXT_SECONDARY,
            anchor="lm",
        )
        if loads > 0:
            badge = str(loads)
            bw = text_w(badge, font_small) + 10 * S
            bh = 14 * S
            bx = pop_x + POP_W - POP_PAD - BLOCK_PAD - 7 * S - bw
            by = row_top + (SKILL_H - bh) // 2
            draw.rounded_rectangle(
                [bx, by, bx + bw, by + bh],
                radius=bh // 2,
                outline=BRAND,
                width=max(1, S // 2),
            )
            draw.text((bx + bw // 2, by + bh // 2), badge, font=font_small, fill=BRAND, anchor="mm")
        sy += SKILL_H + SKILL_GAP
    y += height

# ------------------------------------------------------------------ composer row
row_x = 28 * S
row_y = pop_y + pop_h + 18 * S
draw.rounded_rectangle(
    [row_x, row_y, row_x + row_w, row_y + row_h],
    radius=14 * S,
    fill=ROW,
    outline=ROW_EDGE,
    width=max(1, S // 2),
)

cy = row_y + row_h // 2
top = cy - CHIP_H // 2
x = row_x + 16 * S

# the trigger, drawn in its open state
draw.rounded_rectangle(
    [x, top, x + trigger_w, top + CHIP_H],
    radius=CHIP_H // 2,
    fill=(42, 42, 47, 255),
    outline=BRAND,
    width=max(1, round(1.2 * S)),
)
tx = x + PAD
draw.text((tx, cy), TRIGGER, font=font, fill=TEXT_PRIMARY, anchor="lm")
tx += text_w(TRIGGER, font) + GAP_IN
draw.text((tx, cy), TRIGGER_COUNT, font=font_bold, fill=BRAND, anchor="lm")
tx += text_w(TRIGGER_COUNT, font_bold) + GAP_IN + 2 * S
# caret, rotated up because the list is open
draw.line(
    [tx, cy + 2 * S, tx + 4 * S, cy - 2 * S, tx + 8 * S, cy + 2 * S],
    fill=TEXT_SECONDARY,
    width=max(1, round(1.2 * S)),
)

sep_x = x + trigger_w + 9 * S
draw.line([sep_x, top + 4, sep_x, top + CHIP_H - 4], fill=ROW_EDGE, width=max(1, S // 2))

mx = sep_x + 9 * S
draw.rounded_rectangle(
    [mx, top, mx + model_w, top + CHIP_H],
    radius=CHIP_H // 2,
    outline=BORDER,
    width=max(1, round(1.2 * S)),
)
draw.text((mx + PAD, cy), MODEL, font=font, fill=TEXT_PRIMARY, anchor="lm")
caret_x = mx + PAD + text_w(MODEL, font) + GAP_IN + 3 * S
draw.line(
    [caret_x, cy - 2 * S, caret_x + 4 * S, cy + 2 * S, caret_x + 8 * S, cy - 2 * S],
    fill=TEXT_SECONDARY,
    width=max(1, round(1.2 * S)),
)

final = img.convert("RGB")
target_w = 1200
final = final.resize((target_w, round(final.height * target_w / final.width)), Image.LANCZOS)
out = Path(__file__).with_name("rail.png")
final.save(out)
print("wrote", out, final.size)
