# EnergyMind Tunisia: TSYP14 pitch

The keynote and the two-voice script for the EnergyMind Tunisia final pitch (TSYP14 technical challenge).

- `deck/`: the presentation (HTML + three.js, works offline)
- `2026-12-08-pitch-script.md`: the script, generated from the deck's speaker notes

## Present

Browsers block the deck's modules when the file is opened directly, so serve the folder:

```powershell
cd deck
python -m http.server 8812
```

Open http://localhost:8812.

| Key | Action |
|---|---|
| → · space · click | next step |
| ← | back |
| N | speaker notes |
| P | presenter window (notes, timer, next slide) |
| F | full screen |

## Edit the script

The script lives in the slides' speaker notes (`<aside class="notes">` in `deck/index.html`). After editing them:

```powershell
python deck/make_script.py
```

three.js r170 is vendored in `deck/vendor` under its MIT licence.
