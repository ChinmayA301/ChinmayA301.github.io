"""Generate neo-retro tile illustrations for the Lab's Other explorations.

Every tile: flat retro background, striped sunset, horizon bands, a topic
glyph with an offset print layer, plus the shared lab (flask) and money
(coin stack) motifs. No text in the images. Output: 400x300 SVG.

Usage (titles one per line, in the order they appear on /ideas/):
    python3 scripts/gen_explore_svgs.py assets/lab/explorations < titles.txt
Prints slug, topic and alt text for each title.
"""
import math
import re
import sys
from pathlib import Path

OUT = Path(sys.argv[1])
OUT.mkdir(parents=True, exist_ok=True)

INK = "#1c1916"
PAPER = "#f1e3c6"

# bg, sun, stripes, offset-print accent
PALETTES = [
    ("#2f5d62", "#e9a23b", "#c8553d", "#e9a23b"),
    ("#b5523b", "#f2c14e", "#2b4c59", "#f2c14e"),
    ("#24344d", "#e07a5f", "#3d8a7a", "#f2cc8f"),
    ("#c99536", "#b5523b", "#2f5d62", "#7a2f2a"),
    ("#5b3758", "#f4a259", "#2f6f73", "#f4a259"),
    ("#3f6b4a", "#f2c14e", "#a4442f", "#f2c14e"),
]


def slug(title):
    s = re.sub(r"&amp;", "and", title.lower())
    s = re.sub(r"[^a-z0-9]+", "-", s).strip("-")
    return s[:60].rstrip("-")


# ---------- primitives (local coords roughly within +-50) ----------

def flask():
    return (
        '<path d="M -19.6 10 L 19.6 10 L 30 28 Q 32 35 24 35 L -24 35 Q -32 35 -30 28 Z" fill="ACC" stroke="none"/>'
        '<path d="M -12 -35 L 12 -35 M -8 -35 L -8 -10 L -30 28 Q -32 35 -24 35 L 24 35 Q 32 35 30 28 L 8 -10 L 8 -35" fill="none"/>'
        '<circle cx="-4" cy="2" r="3" fill="none"/><circle cx="5" cy="-6" r="2.2" fill="none"/>'
    )


def coins():
    parts = []
    for i in range(4):
        y = 24 - i * 9
        parts.append(f'<path d="M -22 {y} v -6 a 22 7 0 0 1 44 0 v 6 a 22 7 0 0 1 -44 0 Z" fill="PAPER"/>')
    parts.append('<ellipse cx="0" cy="-9" rx="22" ry="7" fill="ACC"/>')
    parts.append('<ellipse cx="0" cy="-9" rx="12" ry="3.6" fill="none"/>')
    return "".join(parts)


def gear(cx, cy, ro, ri, teeth):
    pts = []
    n = teeth * 4
    for k in range(n):
        a = 2 * math.pi * k / n
        r = ro if (k % 4) in (1, 2) else ri
        pts.append(f"{cx + r * math.cos(a):.1f},{cy + r * math.sin(a):.1f}")
    return (f'<polygon points="{" ".join(pts)}" fill="PAPER"/>'
            f'<circle cx="{cx}" cy="{cy}" r="{ri * 0.38:.1f}" fill="ACC"/>')


G = {}

G["shirt"] = (
    '<path d="M -6 -40 Q -6 -48 2 -48 Q 10 -48 10 -41 Q 10 -36 2 -33" fill="none"/>'
    '<path d="M -30 -24 L -12 -32 Q 0 -24 12 -32 L 30 -24 L 46 -4 L 33 6 L 26 -2 L 26 44 L -26 44 L -26 -2 L -33 6 L -46 -4 Z" fill="PAPER"/>'
    '<path d="M 0 -26 V 44" fill="none"/><circle cx="0" cy="-8" r="2" fill="INK"/><circle cx="0" cy="8" r="2" fill="INK"/><circle cx="0" cy="24" r="2" fill="INK"/>'
)
G["speech"] = (
    '<path d="M -45 -38 h52 a10 10 0 0 1 10 10 v22 a10 10 0 0 1 -10 10 h-30 l-14 13 v-13 h-8 a10 10 0 0 1 -10 -10 v-22 a10 10 0 0 1 10 -10 z" fill="PAPER"/>'
    '<path d="M 45 -6 h-40 a10 10 0 0 0 -10 10 v20 a10 10 0 0 0 10 10 h22 l12 11 v-11 h6 a10 10 0 0 0 10 -10 v-20 a10 10 0 0 0 -10 -10 z" fill="ACC"/>'
    '<path d="M -33 -24 h30 M -33 -14 h20 M 9 10 h24 M 9 20 h14" fill="none"/>'
)
G["bridge"] = (
    '<rect x="-46" y="8" width="10" height="34" fill="PAPER"/><rect x="36" y="8" width="10" height="34" fill="PAPER"/>'
    '<path d="M -50 0 h100 v10 h-100 z" fill="PAPER"/>'
    '<path d="M -42 0 Q 0 -60 42 0" fill="none"/>'
    '<path d="M -24 -20.2 V 0 M -12 -27.5 V 0 M 0 -30 V 0 M 12 -27.5 V 0 M 24 -20.2 V 0" fill="none"/>'
    '<path d="M -54 42 H 54" fill="none"/>'
)
G["shield"] = (
    '<path d="M 0 -46 L 38 -32 V 0 Q 38 30 0 48 Q -38 30 -38 0 V -32 Z" fill="PAPER"/>'
    '<path d="M -16 0 L -4 14 L 20 -14" fill="none" stroke-width="7"/>'
)
G["cloud"] = (
    '<path d="M -34 -6 a16 16 0 0 1 6 -30 a22 22 0 0 1 40 -6 a15 15 0 0 1 20 36 Z" fill="PAPER"/>'
    '<rect x="-30" y="6" width="60" height="11" rx="5" fill="ACC"/>'
    '<rect x="-30" y="21" width="60" height="11" rx="5" fill="PAPER"/>'
    '<rect x="-30" y="36" width="60" height="11" rx="5" fill="ACC"/>'
)
G["civic"] = (
    '<path d="M -50 -18 L 0 -46 L 50 -18 Z" fill="ACC"/>'
    '<rect x="-38" y="-14" width="11" height="40" fill="PAPER"/><rect x="-16" y="-14" width="11" height="40" fill="PAPER"/>'
    '<rect x="5" y="-14" width="11" height="40" fill="PAPER"/><rect x="27" y="-14" width="11" height="40" fill="PAPER"/>'
    '<rect x="-50" y="26" width="100" height="12" fill="PAPER"/>'
)
G["rocket"] = (
    '<path d="M -10 14 Q 0 46 10 14 Z" fill="ACC"/>'
    '<path d="M -16 -2 L -32 22 L -16 16 Z" fill="ACC"/><path d="M 16 -2 L 32 22 L 16 16 Z" fill="ACC"/>'
    '<path d="M 0 -50 Q 20 -30 16 14 L -16 14 Q -20 -30 0 -50 Z" fill="PAPER"/>'
    '<circle cx="0" cy="-18" r="7" fill="ACC"/>'
)
G["mirror"] = (
    '<path d="M -48 -40 v-10 h10 M 38 -50 h10 v10 M 48 30 v10 h-10 M -38 40 h-10 v-10" fill="none"/>'
    '<ellipse cx="0" cy="-4" rx="28" ry="38" fill="PAPER"/>'
    '<circle cx="-10" cy="-12" r="3.2" fill="INK"/><circle cx="10" cy="-12" r="3.2" fill="INK"/>'
    '<path d="M -10 10 Q 0 18 10 10" fill="none"/>'
    '<path d="M -28 -4 H 28" fill="none" stroke-dasharray="4 5"/>'
)
G["screen"] = (
    '<rect x="-46" y="-36" width="92" height="62" rx="8" fill="PAPER"/>'
    '<path d="M -10 -18 L 16 -5 L -10 8 Z" fill="ACC"/>'
    '<path d="M 0 26 V 40 M -20 42 H 20" fill="none"/>'
)
G["briefcase"] = (
    '<path d="M -14 -16 v-10 h28 v10" fill="none"/>'
    '<rect x="-44" y="-16" width="88" height="56" rx="7" fill="PAPER"/>'
    '<path d="M -44 6 H 44" fill="none"/><rect x="-7" y="0" width="14" height="12" rx="2" fill="ACC"/>'
)
G["ticket"] = (
    '<path d="M -50 -28 H 50 V -9 A 9 9 0 0 0 50 9 V 28 H -50 V 9 A 9 9 0 0 0 -50 -9 Z" fill="PAPER"/>'
    '<path d="M 22 -28 V 28" fill="none" stroke-dasharray="4 4"/>'
    '<rect x="-38" y="-16" width="48" height="32" rx="3" fill="ACC"/>'
    '<path d="M -20 -6 L -4 0 L -20 6 Z" fill="INK"/>'
)
G["ar"] = (
    '<path d="M 0 -50 L 13 -43 L 13 -28 L 0 -21 L -13 -28 L -13 -43 Z" fill="ACC"/>'
    '<path d="M 0 -35 L 0 -21 M 0 -35 L 13 -43 M 0 -35 L -13 -43" fill="none"/>'
    '<rect x="-48" y="-4" width="42" height="32" rx="13" fill="PAPER"/><rect x="6" y="-4" width="42" height="32" rx="13" fill="PAPER"/>'
    '<path d="M -6 8 Q 0 2 6 8" fill="none"/>'
)
G["phone"] = (
    '<rect x="-25" y="-48" width="50" height="96" rx="10" fill="PAPER"/>'
    '<rect x="-18" y="-38" width="36" height="64" rx="3" fill="ACC"/>'
    '<path d="M -10 -24 h20 M -10 -10 h20 M -10 4 h14" fill="none" stroke-width="6"/>'
    '<circle cx="0" cy="37" r="4.5" fill="INK"/>'
)
G["clipboard"] = (
    '<rect x="-34" y="-42" width="68" height="88" rx="6" fill="PAPER"/>'
    '<rect x="-15" y="-49" width="30" height="13" rx="3" fill="ACC"/>'
    '<rect x="-24" y="-24" width="9" height="9" fill="ACC"/><path d="M -8 -19.5 h30" fill="none"/>'
    '<rect x="-24" y="-6" width="9" height="9" fill="none"/><path d="M -8 -1.5 h24" fill="none"/>'
    '<rect x="-24" y="12" width="9" height="9" fill="ACC"/><path d="M -8 16.5 h28" fill="none"/>'
)
G["truck"] = (
    '<rect x="-52" y="-26" width="64" height="44" fill="PAPER"/>'
    '<path d="M 12 -12 H 32 L 48 6 V 18 H 12 Z" fill="ACC"/>'
    '<path d="M 18 -6 H 29 L 39 5 H 18 Z" fill="PAPER"/>'
    '<circle cx="-30" cy="22" r="10" fill="INK"/><circle cx="-30" cy="22" r="3.5" fill="PAPER"/>'
    '<circle cx="30" cy="22" r="10" fill="INK"/><circle cx="30" cy="22" r="3.5" fill="PAPER"/>'
)
G["gears"] = gear(-14, 4, 30, 22, 9) + gear(28, -24, 18, 13, 7)
G["lock"] = (
    '<path d="M -17 -8 V -24 A 17 17 0 0 1 17 -24 V -8" fill="none" stroke-width="7"/>'
    '<rect x="-30" y="-8" width="60" height="50" rx="7" fill="PAPER"/>'
    '<circle cx="0" cy="10" r="7" fill="INK"/><path d="M -3 12 h6 v14 h-6 z" fill="INK"/>'
)
G["ball"] = (
    '<circle cx="0" cy="0" r="44" fill="PAPER"/>'
    '<polygon points="0,-14 13.3,-4.3 8.2,11.3 -8.2,11.3 -13.3,-4.3" fill="INK"/>'
    '<path d="M 0 -14 V -30 M 13.3 -4.3 L 28 -10 M 8.2 11.3 L 18 26 M -8.2 11.3 L -18 26 M -13.3 -4.3 L -28 -10" fill="none"/>'
    '<path d="M -12 -40 L 0 -30 L 12 -40 M 34 -24 L 28 -10 L 40 2 M 28 34 L 18 26 L 4 40 M -28 34 L -18 26 L -4 40 M -34 -24 L -28 -10 L -40 2" fill="none"/>'
)
G["bowl"] = (
    '<circle cx="-20" cy="-8" r="13" fill="ACC"/><circle cx="2" cy="-14" r="15" fill="PAPER"/><circle cx="22" cy="-6" r="12" fill="ACC"/>'
    '<path d="M -48 -2 H 48 Q 46 40 0 42 Q -46 40 -48 -2 Z" fill="PAPER"/>'
    '<path d="M -10 -46 q 6 6 0 12 M 8 -48 q 6 6 0 12" fill="none"/>'
)
G["presence"] = (
    '<circle cx="0" cy="0" r="11" fill="ACC"/>'
    '<path d="M -20 -16 A 24 24 0 0 0 -20 16 M 20 -16 A 24 24 0 0 1 20 16" fill="none"/>'
    '<path d="M -32 -28 A 40 40 0 0 0 -32 28 M 32 -28 A 40 40 0 0 1 32 28" fill="none"/>'
)
G["people"] = (
    '<path d="M -46 40 Q -46 4 -28 4 Q -10 4 -10 40 Z" fill="ACC"/><circle cx="-28" cy="-12" r="11" fill="ACC"/>'
    '<path d="M 10 40 Q 10 4 28 4 Q 46 4 46 40 Z" fill="ACC"/><circle cx="28" cy="-12" r="11" fill="ACC"/>'
    '<path d="M -20 44 Q -20 0 0 0 Q 20 0 20 44 Z" fill="PAPER"/><circle cx="0" cy="-20" r="13" fill="PAPER"/>'
)
G["calendar"] = (
    '<rect x="-42" y="-34" width="84" height="76" rx="7" fill="PAPER"/>'
    '<path d="M -42 -16 H 42" fill="none"/><rect x="-42" y="-34" width="84" height="18" rx="7" fill="ACC"/>'
    '<path d="M -22 -44 v16 M 22 -44 v16" fill="none" stroke-width="6"/>'
    + "".join(f'<rect x="{-32 + c * 17}" y="{-8 + r * 15}" width="11" height="9" fill="{"ACC" if (r, c) == (1, 2) else "none"}"/>'
              for r in range(3) for c in range(4))
)
G["barcode"] = (
    '<path d="M -48 -28 H 30 L 50 0 L 30 28 H -48 Z" fill="PAPER"/>'
    '<circle cx="34" cy="0" r="4.5" fill="INK"/>'
    + "".join(f'<rect x="{x}" y="-17" width="{w}" height="34" fill="INK" stroke-width="0"/>'
              for x, w in [(-38, 4), (-31, 2), (-26, 5), (-18, 2), (-13, 3), (-7, 6), (2, 2), (7, 4), (14, 2)])
)
G["tv"] = (
    '<path d="M -4 -32 L -22 -52 M 4 -32 L 22 -52" fill="none"/>'
    '<rect x="-48" y="-32" width="96" height="66" rx="10" fill="PAPER"/>'
    '<rect x="-40" y="-24" width="60" height="50" rx="9" fill="ACC"/>'
    '<circle cx="34" cy="-12" r="5" fill="INK"/><circle cx="34" cy="6" r="5" fill="none"/>'
    '<path d="M -34 34 l -6 10 M 34 34 l 6 10" fill="none"/>'
)
G["wallet"] = (
    '<rect x="-34" y="-40" width="52" height="26" rx="2" fill="ACC"/>'
    '<rect x="-46" y="-24" width="92" height="58" rx="8" fill="PAPER"/>'
    '<rect x="6" y="-6" width="44" height="24" rx="7" fill="ACC"/><circle cx="20" cy="6" r="4" fill="INK"/>'
)
G["bag"] = (
    '<path d="M -16 -14 V -26 A 16 16 0 0 1 16 -26 V -14" fill="none" stroke-width="6"/>'
    '<path d="M -36 -14 H 36 L 42 46 H -42 Z" fill="PAPER"/>'
    '<path d="M -13 36 V 10 Q -13 -2 0 -6 Q 13 -2 13 10 V 36 Z" fill="ACC"/>'
)

TOPICS = {
    "THE COMPANY": "shirt", "Karya": "speech", "Public Infrastructure": "bridge",
    "Compliance Twin": "shield", "Operator Memory": "cloud", "Civic Procurement": "civic",
    "Research Commercialization": "rocket", "Visual Overlay": "mirror", "Ad Delivery": "screen",
    "Career Simulation": "briefcase", "Experience-Based": "ticket", "Text-to-AR": "ar",
    "Senior-Focused": "phone", "Conversational Survey": "clipboard", "Freight": "truck",
    "AI-Native Enterprise": "gears", "High-Friction": "lock", "Sports Intelligence": "ball",
    "Nutrition": "bowl", "Live social": "presence", "In-person": "people", "AI life": "calendar",
    "Physical identity": "barcode", "Video platform": "tv", "Personal finance": "wallet",
    "India consumer": "bag",
}

ALT = {
    "shirt": "a shirt on a hanger", "speech": "two speech bubbles", "bridge": "an arch bridge",
    "shield": "a shield with a check mark", "cloud": "a cloud over stacked records",
    "civic": "a columned civic building", "rocket": "a rocket", "mirror": "a face in a mirror with scan brackets",
    "screen": "a screen with a play button", "briefcase": "a briefcase", "ticket": "an admission ticket",
    "ar": "AR goggles under a floating cube", "phone": "a phone with large on-screen steps",
    "clipboard": "a survey clipboard", "truck": "a freight truck", "gears": "two gears",
    "lock": "a padlock", "ball": "a football", "bowl": "a food bowl", "presence": "signal waves around a dot",
    "people": "three people", "calendar": "a calendar", "barcode": "a barcode tag",
    "tv": "a retro television", "wallet": "a wallet with a banknote", "bag": "a shopping bag with an arch motif",
}


def topic_for(title):
    for k, v in TOPICS.items():
        if title.startswith(k):
            return v
    raise KeyError(title)


def sun(cx, cy, r, sun_col, bg):
    bands = "".join(
        f'<rect x="{cx - r - 2}" y="{cy + r * f:.1f}" width="{2 * r + 4}" height="{h:.1f}" fill="{bg}"/>'
        for f, h in [(0.18, 4), (0.42, 6), (0.66, 8)]
    )
    return (f'<clipPath id="sunclip"><rect x="{cx - r - 2}" y="{cy - r - 2}" width="{2 * r + 4}" height="{r * 1.02:.1f}"/></clipPath>'
            f'<g clip-path="url(#sunclip)"><circle cx="{cx}" cy="{cy}" r="{r}" fill="{sun_col}"/></g>'
            f'<circle cx="{cx}" cy="{cy}" r="{r}" fill="{sun_col}" clip-path="url(#sunlow)"/>'
            f'<clipPath id="sunlow"><rect x="{cx - r - 2}" y="{cy}" width="{2 * r + 4}" height="{r + 2}"/></clipPath>'
            + bands)


def build(i, title):
    bg, sun_col, stripe, acc = PALETTES[i % len(PALETTES)]
    topic = topic_for(title)
    glyph = G[topic]

    def colorize(s, accent):
        return s.replace('"ACC"', f'"{accent}"').replace('"PAPER"', f'"{PAPER}"').replace('"INK"', f'"{INK}"')

    # offset print layer: same glyph, flat accent, no stroke
    offset = re.sub(r'fill="(?:PAPER|ACC|INK|none)"', f'fill="{acc}"', glyph)
    offset = offset.replace(f'fill="{acc}"', f'fill="{acc}" stroke="{acc}"')

    sx = 300 if i % 2 == 0 else 100
    svg = f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300" width="400" height="300">
<rect width="400" height="300" fill="{bg}"/>
{sun(sx, 92, 64, sun_col, bg)}
<rect x="0" y="226" width="400" height="10" fill="{stripe}"/>
<rect x="0" y="244" width="400" height="14" fill="{stripe}"/>
<rect x="0" y="266" width="400" height="34" fill="{stripe}"/>
<path d="M0 226 H400" stroke="{INK}" stroke-width="3"/>
<g transform="translate(206 92) scale(1.05)" opacity="0.9">{offset}</g>
<g transform="translate(200 86) scale(1.05)" stroke="{INK}" stroke-width="4.5" stroke-linejoin="round" stroke-linecap="round">{colorize(glyph, acc if acc != bg else sun_col)}</g>
<g transform="translate(62 232) scale(0.85)" stroke="{INK}" stroke-width="4" stroke-linejoin="round">{colorize(coins(), sun_col)}</g>
<g transform="translate(344 226) scale(0.85)" stroke="{INK}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round">{colorize(flask(), sun_col)}</g>
</svg>
'''
    return topic, svg


if __name__ == "__main__":
    titles = [t.strip() for t in sys.stdin.read().splitlines() if t.strip()]
    for i, t in enumerate(titles):
        topic, svg = build(i, t)
        (OUT / f"{slug(t)}.svg").write_text(svg)
        print(f"{slug(t)}\t{topic}\t{ALT[topic]}")
