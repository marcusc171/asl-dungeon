#!/usr/bin/env bash
# Generates labeled placeholder clips for every word and sentence in js/data.js.
# Real clips simply replace these files (same names). Existing clips are kept
# unless you pass --force.
set -euo pipefail
cd "$(dirname "$0")/.."
FONT=/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf

node -e '
global.window = {};
require("./js/data.js");
for (const w of window.WORDS) console.log(["words", w.id, w.gloss, 2.5].join("\t"));
for (const s of window.SENTENCES) console.log(["sentences", s.id, s.gloss, 4].join("\t"));
' | while IFS=$'\t' read -r dir id gloss dur; do
  out="clips/$dir/$id.mp4"
  if [ -f "$out" ] && [ "${1:-}" != "--force" ]; then continue; fi
  printf '%s' "$gloss" > /tmp/gloss.txt
  fs=26; [ "$dir" = sentences ] && fs=17
  ffmpeg -loglevel error -y \
    -f lavfi -i "color=c=0x2b2d42:s=640x360:d=$dur:r=24" \
    -vf "drawbox=x='280+80*sin(t*3)':y=150:w=80:h=80:color=0xf4a261@0.85:t=fill,\
drawtext=fontfile=$FONT:text='PLACEHOLDER CLIP':fontcolor=0xaaaaaa:fontsize=16:x=(w-tw)/2:y=24,\
drawtext=fontfile=$FONT:textfile=/tmp/gloss.txt:fontcolor=white:fontsize=$fs:x=(w-tw)/2:y=280" \
    -c:v libx264 -preset veryfast -crf 30 -pix_fmt yuv420p -movflags +faststart -an "$out" < /dev/null
done
echo "done"; ls clips/words | wc -l; ls clips/sentences | wc -l; du -sh clips
