#!/usr/bin/env python3
"""Cut word clips out of one long recording.
Usage: python3 tools/cut-clips.py tools/unit2-timings.json /path/to/recording.mp4
Each entry is [id, start_seconds, end_seconds] -> clips/words/<id>.mp4 (640x360, no audio)."""
import json, subprocess, sys, os
timings = json.load(open(sys.argv[1])); src = sys.argv[2]
root = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
for cid, a, b in timings["clips"]:
    out = os.path.join(root, "clips", "words", f"{cid}.mp4")
    subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-ss", f"{a:.2f}", "-i", src, "-t", f"{b - a:.2f}",
                    "-map", "0:v:0", "-vf", "scale=640:360", "-c:v", "libx264", "-preset", "veryfast", "-crf", "26",
                    "-pix_fmt", "yuv420p", "-movflags", "+faststart", "-an", out], check=True)
print(f"cut {len(timings['clips'])} clips")
