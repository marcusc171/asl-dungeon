#!/usr/bin/env python3
"""Builds each boss sentence clip by joining its word clips back-to-back.
Usage: python3 tools/build-sentences.py
Reads window.SENTENCES from js/data.js (needs Node) and writes clips/sentences/<id>.mp4."""
import json, os, subprocess

root = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
os.chdir(root)
dump = subprocess.run(["node", "-e", 'global.window={};require("./js/data.js");console.log(JSON.stringify(window.SENTENCES))'],
                      capture_output=True, text=True, check=True).stdout
for s in json.loads(dump):
    inputs, chains = [], []
    for i, sign in enumerate(s["signs"]):
        inputs += ["-i", f"clips/words/{sign}.mp4"]
        chains.append(f"[{i}:v]fps=30,scale=640:360,setsar=1[v{i}]")
    n = len(s["signs"])
    graph = ";".join(chains) + ";" + "".join(f"[v{i}]" for i in range(n)) + f"concat=n={n}:v=1:a=0[out]"
    subprocess.run(["ffmpeg", "-loglevel", "error", "-y", *inputs, "-filter_complex", graph, "-map", "[out]",
                    "-c:v", "libx264", "-preset", "veryfast", "-crf", "26", "-pix_fmt", "yuv420p", "-movflags", "+faststart",
                    f"clips/sentences/{s['id']}.mp4"], check=True)
    print("built", s["id"], " ".join(s["signs"]))
