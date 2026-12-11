#!/usr/bin/env python3
"""Builds fingerspelled word clips from the 26 letter clips in tools/letters/.
Usage: python3 tools/build-fingerspelling.py            (builds every word in window.FINGERSPELL)
       python3 tools/build-fingerspelling.py PIZZA KITE  (builds just these words)
Each word -> clips/fingerspell/<word>.mp4 (lowercase)."""
import json, os, subprocess, sys

HOLD = 0.55   # seconds each still letter is shown
FADE = 0.14   # blend between letters, so it looks like one moving hand
END_HOLD = 0.5
MOVING = {"J", "Z"}  # letters with movement: use the whole clip

root = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
os.chdir(root)

def duration(path):
    return float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", path],
                                capture_output=True, text=True, check=True).stdout)

def build(word):
    word = word.upper()
    inputs, chains, lens = [], [], []
    for i, L in enumerate(word):
        src = f"tools/letters/{L}.mp4"
        d = duration(src)
        if L in MOVING:
            start, length = 0.0, d
        else:
            length = min(HOLD, d)
            start = max(0.0, (d - length) / 2)
        double = i > 0 and word[i - 1] == L
        inputs += ["-ss", f"{start:.3f}", "-t", f"{length:.3f}", "-i", src]
        # Same slight crop on every letter; a doubled letter slides sideways, the usual way to show double letters.
        x = "15+40*t" if double else "15"
        pad = f",tpad=stop_mode=clone:stop_duration={END_HOLD}" if i == len(word) - 1 else ""
        chains.append(f"[{i}:v]setpts=PTS-STARTPTS,crop=510:340:x='{x}':y=10,scale=540:360,setsar=1,fps=30,format=yuv420p{pad}[s{i}]")
        lens.append(length + (END_HOLD if pad else 0))
    graph = chains[:]
    cur, total = "[s0]", lens[0]
    for i in range(1, len(word)):
        out = f"[x{i}]"
        graph.append(f"{cur}[s{i}]xfade=transition=fade:duration={FADE}:offset={total - FADE:.3f}{out}")
        total = total + lens[i] - FADE
        cur = out
    os.makedirs("clips/fingerspell", exist_ok=True)
    subprocess.run(["ffmpeg", "-loglevel", "error", "-y", *inputs, "-filter_complex", ";".join(graph), "-map", cur,
                    "-c:v", "libx264", "-preset", "veryfast", "-crf", "26", "-pix_fmt", "yuv420p", "-movflags", "+faststart",
                    "-an", f"clips/fingerspell/{word.lower()}.mp4"], check=True)
    return total

words = sys.argv[1:]
if not words:
    dump = subprocess.run(["node", "-e", 'global.window={};require("./js/data.js");console.log(JSON.stringify(window.FINGERSPELL||[]))'],
                          capture_output=True, text=True, check=True).stdout
    words = json.loads(dump)
for w in words:
    print(f"built {w.upper():10s} {build(w):.1f}s")
