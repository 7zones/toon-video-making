# sample-reel: a complete 44 s video on this engine

"Bật sao lưu ảnh trước khi mất điện thoại": why to turn on Ảnh iCloud before a phone is lost, and where the switch is.
It is a neutral sample with no organisation behind it. Read it to see how a whole story is set, keyed, framed, posed and
cued. It is that video's own world: learn the API from it, but never copy its place, cast or props into a new video.
Its keys refer to its own lines (a to f).

## Try it
The folder mirrors a project, so it drops onto a fresh one:
```bash
<this skill's folder>/scripts/new.sh ~/videos/sample-reel sample
cp -R <this skill's folder>/examples/sample-reel/. ~/videos/sample-reel/
cd ~/videos/sample-reel
node tools/keys.mjs                                  # every key next to its word
tools/still.sh 0.5 7 19.9 34.6 43                    # out/stills/9x16/sheet.jpg
tools/still.sh --shape 16x9 2 19.9 43
```
Stills render straight away because the word timing (`src/data/reel.json`) is included. A draft needs sound, which is
not in this folder: `tools/build.sh` records the narrator with your ElevenLabs key and rewrites the timing to your
recording (the picture follows, because every moment is keyed to a word), `node tools/cues.mjs` names the sound effects
to download, and the music track is "Lofi - Lofi Music" from `music/SOURCES.md`.

The timing here was measured on a stand-in voice. The `say` spellings in `reel.json` were tuned for that voice, so
listen to "iPhone" and "iCloud" in your own recording and respell them if needed.

## What is in it
- `docs/brief.md`, `docs/facts.md`: the brief with its World section, and the fact sheet with sources and a "Do not
  claim" list. The script in `reel.json` uses only those facts.
- `reel.json`: six lines with a picture plan each, the headline, the closing line, caption word pairs, pauses, and one
  music track cut into three passages that follow the story's turn.
- `src/reel/set.ts`: the place as a `World` subclass: a wooden pier on a lake, the lake bed for the two hard cuts, a
  father and his daughter, and every prop the story uses (hidden until posed): photos tied to the phone by strings,
  the cloud that keeps the copies, a second phone.
- `src/reel/t.ts`: every moment keyed to a word (`k(line, word, fallback, nth)`).
- `src/reel/story.ts`: the camera framings (two hard cuts, a still framing where the real screens open), the cast's
  expressions and arms beat by beat, every prop posed from `t`, dusk for the danger and morning from the turn.
- `src/reel/paint.ts`: textures painted for this video (the photos, the water, the small signs).
- `src/reel/pages.ts`: what the two 3D phones show (photo library, camera, a dying screen, signing in, the home screen).
- `src/reel/screens.tsx`: the real iPhone screens for the path to the switch, simplified to the labels in the fact
  sheet, with a thumb that taps on each spoken word.
- `src/reel/cues.ts`: the sound cues from the same keys. `src/reel/config.ts`: the headline exit and caption rest
  windows.
