"""Writes ../2026-12-08-pitch-script.md from the deck's speaker notes, so script and slides never drift apart."""
import html, re, sys
from pathlib import Path

here = Path(__file__).parent
src = (here / "index.html").read_text(encoding="utf-8")
scenes = re.findall(r'<section class="scene" id="([^"]+)" data-chapter="([^"]+)".*?<aside class="notes" data-who="([^"]+)">(.*?)</aside>', src, re.S)
out, chapter, total, talk = [], None, 0, {}
out.append("# EnergyMind Tunisia: pitch script (two voices)\n")
out.append("Generated from the deck's speaker notes (`deck/index.html`); edit the notes, then rerun `python deck/make_script.py`.\n")
out.append("Each **▸** is one click (→, space or the clicker). Press **N** on a slide for its notes, **P** for the presenter window.\n")
for n, (sid, chap, who, body) in enumerate(scenes, 1):
    text = html.unescape(re.sub(r"<[^>]+>", "", body)).strip()
    if chap != chapter:
        chapter = chap
        out.append(f"\n## {chap} · {who.title()}\n")
    out.append(f"**{n}.** {text}\n")
    if who.startswith("SPEAKER"):
        w = len(text.replace("▸", "").split()); total += w; talk[who] = talk.get(who, 0) + w
out.append(f"\n---\n\nSpoken words: **{total}** ({', '.join(f'{k.title()} {v}' for k, v in talk.items())}). "
           f"At 145 words a minute that is about **{total/145:.1f} minutes**.\n")
(here.parent / "2026-12-08-pitch-script.md").write_text("\n".join(out), encoding="utf-8")
print(total, talk)
