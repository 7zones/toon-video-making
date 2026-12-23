# Checks and lessons

Every rule here came from a real defect or an owner note on earlier reels.

## Before anything is shown to the owner
1. `node tools/keys.mjs`: every key on its word, no misses.
2. Stills every 2 s (`tools/still.sh 0.5 2 4 ...`, then look at `out/stills/9x16/sheet.jpg` and `sheet2.jpg` ...): each frame shows what its
   words say; no clipped or overlapping text; nothing important under the captions (9:16 y 1140 to 1245) or in
   Facebook's zones (top 14%, bottom 35%, 6% sides); the headline readable on frame 0.
3. `tools/draft.sh`, then in Docker `tools/qa.py out/drafts/reel_9x16.mp4`: no black frames, no freeze over 1.5 s, no
   silence over 1.2 s, -14.0 LUFS, true peak at or below -2.0.
4. `tools/qa_motion.py out/drafts/reel_9x16.mp4` (the kit's motion check): at least 91% of frames with local motion,
   at most 4.5% dead frames, no dead stretch over 0.7 s, moving area at least 30%, a new composition every 2.2 s or
   sooner, at most 2 hard cuts. It measures every shape at its own proportions; the moving-area target was set on
   9:16 videos, so in 4:5, 1:1 and 16:9 it is reported but does not fail (an approved reel measured 28 to 32% there).
   Never add camera moves to one shape just to lift that number. If it fails: more beats, more reactions, more background life, more camera moves.
   What it counts (learned the hard way): a composition change is a big shift in the frame's colours, so a move
   between two similar framings is not one; cut between a face or phone close-up and a board or wide shot instead. The
   moving area counts only fast local motion (over about 90 px/s at 1080p) of part of the frame: walking, a jig on the
   spot, arm pumps, a fright shake, a buzzing phone. A slow sway does not count, and a board that fills the frame and
   swings reads as camera motion. A longer script with the same shots fails both (one reel went from 74 s to 97 s and
   dropped to a change every 2.5 s): add shots on the new words. Run it on the finals too: a full-screen phone page
   held 2.3 s with only the caption changing passed on the draft (its encoding noise counted as motion) and failed on
   the final; give a held screen a small action that says the line (a thumb that comes toward a button and stops).
5. Go through the whole rendered draft, a frame every half second (the critic's sheets have them). Some defects only
   appear in a full render (a ghost of the previous caption over 3D scenes was one); single stills never show them.
6. At every real-screen transition, a strip of frames at 4 to 10 fps: the screen leaves the phone and lands back on it
   exactly, and is gone before anything appears where it was.
7. The other shapes: `tools/still.sh --shape 4x5 ...` (and 1x1, 16x9) at the key moments, then their drafts.
8. The fresh critic (below), at most two rounds; every finding confirmed on a still, then fixed or explained.
9. Write the timeline for the report: every key moment next to the word spoken then.

## The fresh critic
- `python3 tools/critic.py out/drafts/reel_9x16.mp4` packs sheets, full-size stills, the narration with its times and a
  prompt. Start a NEW subagent with only "Read <pack>/prompt.md and do what it says." It tells the story back from the
  pictures alone, then reads the words and lists every line whose picture says something else, then the faults.
- Read its retelling first. Where a stranger guessed wrong with the sound off, viewers will too: change the picture.
- Never tell it what changed or what a prop means. One critic a round. Confirm every finding on a still before touching
  anything. The style, the hook and whatever the owner chose are not up for review, and a fix must keep the house rules
  (it once proposed showing the money fly away).
- Checked on a finished reel with two faults planted: the wrong scene under one sentence and a picture cut at the side.
  It ranked them first and second, both `SURE`, and found the hang-up button read as "edit".
- A new idea against the old one (another cover, another world, a restaged scene): `tools/critic.py <new> --against
  <old>` makes two packs with the sides hidden and swapped, one new subagent each, then `--reveal <winner 1> <winner 2>`.
  Keep the new one only when it wins.

## World
- Every video gets its own world: its own place, cast with their own looks, and props, designed from its script. A
  test video that reused an earlier reel's living room, characters and props was rejected ("ur
  reusing most of the art from the last video"). Check the first stills: nothing in them should look like an earlier
  video.
- A lived-in place: something near the lens, the subject, a background with its own life; plain ground reads unfinished.
- Words on props are subjects: at the first and last frame of every shot that shows a board, sign, label or 3D
  phone (close-ups and the mid shots of a character beside it), its words sit inside the picture zone and nothing is
  under the captions. An agent passed a draft whose captions were written over a shop board's account name for 8 s;
  after a re-voice moved the timing, the seller's mid shots by the same board did it again. Re-check after any re-time.
- Labels in the world stay in frame for their whole window (one went off the top as the camera moved in).
- No line crosses a character or a card. The owner saw the board's strings through a "?" bubble 5 cm off the board,
  and the umbrella pole's lines through a customer's face ("the lines kinda cross over subjects"). The engine now hides
  every world line behind anything drawn in front of it; what is left to check is staging: nobody stands inside a
  pole, post or base, and nothing is posed on top of a prop it should be beside.

## Writing
- Every line must land on first hearing: cause and consequence in one breath, for someone with zero context.
- Connected beats concise: spoken links between sentences; a cold review tends to chop the talk back into stand-alone
  facts, so a settle pass restores the flow (flow wins).
- The headline (at most 20 characters a line) and the closing line (at most 18 a part) stand large on screen; longer
  ones are shrunk to fit and read small. A GPT closing line once ran off the end card.
- GPT runs are told to work only from `docs/`: Codex otherwise loads its own skills and tried to open a browser.
- Talk like people talk: full everyday sentences, clarity before shortness, never words cut to save time. The owner
  called a compressed script "silly" ("Tiền bạn trả có thể vào tay người lạ qua mã QR dán đè"; "sáng nào cũng xem mã
  có tem mới dán đè, mép bong, khác màu hay khác cỡ không"). GPT had been given a guide for formal written reports and
  a 12-tiếng hook target; both pushed it to compress. `docs/ref/noi-tu-nhien.md` is the spoken guide now.
- Hooks: severe, concrete, personal, one natural spoken sentence (usually 12 to 22 tiếng), for everyone ("mọi người", "bạn"); "too light" and "doesn't hook"
  were the owner's rejections of soft hooks. Once picked, the hook is locked word for word.
- The banned list is part of every brief: no bank or app names or logos, no Apple logo, no invented versions, no "Hãy"
  on screen, no vaccine comparison, no middle dot, no Vietnamese word for "card", no exclamation marks except a stamp.
- Safety pictures: never a finger on a scam link, never a green check or happy sound near a scam message, money only
  shown at risk, never leaving.

## Voice
- One take per passage, never per line (per-line takes left unnatural silent gaps); a new take at the fix, so the
  danger's serious tone does not carry into the advice.
- Respell numbers in "say" ("tháng 4" -> "tháng tư").
- Fix rushing with silence at sentence breaks, not with speed.
- `[serious]` for the danger passages.
- Check tone-critical words in every take before trusting the pick.
- Respell foreign names for the voice; keep the real spelling on screen.

## Sound
- One track per video, a new one each time; the danger and the fix are two passages of the same piece, cut on
  downbeats. A dark track handing over to a different bright one was rejected twice ("kinda weird"), and reusing the
  earlier videos' track too ("spice up the bg music").
- Land the music's real ending on the last frame (the last of `parts`).
- Cues come from picture code; rebuild them after any voice change.
- Leave room for the AAC encoder (ceiling -2.3 dBFS).
- Check Content ID before using a track.

## 3D world
- Size framings for the widest thing in them (a 9:16 frame is 0.56 x its height wide): a sign framed too tight ran off
  both edges and into Facebook's top zone, and stills every 2 s missed it. Check every sign at its first and last
  frame.
- Clamp every eased value: an unclamped linear ramp made a progress label read "121%".
- Lights pulse, never flash: police lights switched on and off counted as 4 hard cuts in the motion check.
- Key moments by whole words: `k("f", "20")` once matched inside "2026" (the matcher now takes whole words only).
- Lift the tapping finger fast and tap the right part of a row, or viewers never see the switch turn on.
- Vietnamese glyphs: only fonts with the Vietnamese subset (Be Vietnam Pro, Baloo 2, Inter); the engine waits for every
  accented letter before the first frame.
- Show only the props you use; pose them every frame from `t` (no state carried between frames: any frame must render
  on its own, in any order).
- The engine is shared: a change to `src/engine/` changes every later reel; keep reel-specific things in `src/reel/`.

## Real screens
- Track the 3D phone's projected screen every frame; never hand-measure.
- Gone before the next thing arrives; dim layers follow the opening.
- Full-height layers; camera still while a screen is open.
- Real but generic: exact iOS Vietnamese labels, plain app icons, no brand, the sender's number hidden.

## Shapes
- Design once in 9:16, window the rest; re-check 9:16 after any shape work.
- While something sits at the top of the frame, keep subjects below it.

## Rendering
- One render at a time on one machine: every still, draft and final goes through `tools/lock.sh` (shared by all projects).
- Every render bundles the whole project: a half-edited file fails it; finish the edit, then render.
- Remotion bundles copy `public/` into the temp folder on every call; `tools/still.mjs` deletes its bundle. Never call
  `bundle()` without removing its output (leftovers once filled 72 GB).
- GPU path (`--gl=angle`) for stills, drafts and finals. Fonts are fetched at render time: renders need the internet.

## Process
- Drafts before full quality: every shape as a draft on the review page; finals only after the owner's OK.
- AI reviewers plateau and contradict themselves; resolve against the owner's brief. No automated Gemini runs without
  the owner's OK.
- Delivery names start with the shape: `9x16_<id>.mp4`. On Drive, replacing a file with the same name ("Thay thế mục
  hiện có") keeps its link.
