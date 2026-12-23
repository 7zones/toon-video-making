---
name: toon-video-making
description: Make a short educational explainer video (a social reel, Vietnamese by default, usually 45 s to 2 min with the talk setting the length, 9:16 plus 4:5, 1:1, 16:9) in a 2.5D cartoon style - flat cartoon characters in a toon-shaded, ink-outlined 3D world built new for each story, one gliding camera, real iPhone screens where the viewer has to act, word-synced captions - with the script written by GPT (writer, cold review, settle), the narrator voiced by ElevenLabs, and everything rebuildable from the project's files. Use when asked to make an animated, cartoon or motion explainer, a "video hoạt hình", a safety or how-to reel, or a short cartoon video that explains one thing, even if the style is not named.
compatibility: Tested on macOS (Apple Silicon) with Node 20+, Docker, ffmpeg, uv and zsh. Needs an ElevenLabs API key for the narrator and a signed-in Codex CLI for the GPT script passes.
---

# toon-video-making

Builds a whole explainer video from a topic: facts, GPT script, ElevenLabs narration, a 3D cartoon story keyed to the
words, sound, checks, drafts for the owner, finals in four shapes. Everything is code and data in one project folder,
so the video can be rebuilt, re-timed after a script change, or re-voiced, by running the same commands.

"The owner" below is the person you make the video for. The rules here come from an owner's notes on real reels made
this way; their words are quoted where they set a rule.

## The look (what stays the same) and the world (new every time)
The style is fixed: flat cartoon characters on cards in a toon-shaded 3D world with black ink outlines, depth-of-field
blur, one light mood for the danger that turns into another at the fix (default warm evening, or night, then daylight), and one
camera that keeps gliding. Frame 0 carries a two-line headline (the hook). Real iPhone screens grow out of a 3D phone
where the viewer must act. Cartoon captions with the spoken word in yellow. A brand end card with a two-part closing
line.

The world is new for every video: the place where its story happens, its own cast with their own looks, and its own
props that carry the explanation, designed from the script and built in `src/reel/set.ts`. Never reuse another video's
place, characters or props: the owner rejected a test video that did.

## Where things are
- `template/`: the project every video starts from (engine, starter story, tools, assets, prompts, rules).
- `scripts/new.sh`: makes a new project from the template and sets it up.
- `references/story.md`: the engine and how to write a story (read before writing `src/reel/`).
- `references/sound.md`: voice, music, cues, mix.
- `references/checks.md`: the checks before showing anything, and every lesson learned.
- `examples/sample-reel/`: a complete 44 s video on this engine with its own world (`set.ts`), to learn the API from
  (`examples/README.md` says how to render it).
- `references/stickstyle-rulebook.md`: the original kit's 51 motion rules (take the craft rules; ignore its "no
  captions", "English only", "never an explainer" and its script rules: word counts, 40-65 s, hook length; the script
  follows `docs/rules.md`).
- `music/SOURCES.md`: the music library (ten cleared tracks with their pages, beat grids and which video used which).
- `template/assets/sfx/SOURCES.md`: the sound-effect library (70 files with their pages and what each sounds like).
- `template/docs/rules.md`: the house rules for the script, the hook and natural voice lines (GPT reads it too).

## How to work (Claude Opus 5.6)
- Hold on to the goal: who watches, and what they must do afterwards. Every picture, and every check, is judged by it.
- Rough cut first: all beats keyed and staged with plain shapes, one draft end to end, before any detail. Then repeat:
  look, name the single worst thing, fix it, look again. Detail goes where that shows it is needed.
- Look at stills at full size yourself; a script cannot tell you that a hand misses its prop. You cannot play the video
  or hear it: movement is read from strips and the motion check, sound from the mix's numbers.
- Whoever built a shot sees what they meant. A fresh critic (a new subagent, `tools/critic.py`) sees what is there.
- Two critic rounds at most. After that fix only confirmed faults, and tell the owner what is still weakest.
- End every subagent's brief with: "Think for yourself; don't just trust or obey other agents."

## Workflow

### 1. New project
```bash
<this skill's folder>/scripts/new.sh "<projects folder>/<id>-reel" <id>
```
Setup installs node modules and the render browser, builds the Docker image `reel-py` if missing, and the Whisper
environment `~/.venvs/reel` (uv, mlx-whisper). It ends by listing the sound files that are still missing.

The ElevenLabs key goes in the project's `.env` (copy `.env.example`; git-ignored), or in a `.env` in any folder above
the project so every video shares it, or in the environment as `ELEVENLABS_API_KEY`. Ask the owner for it once; never
print it.

Sound files: the music and sound-effect libraries are lists, not files. Both come from Pixabay, whose licence lets
anyone download and use the files but not pass the files themselves on, so this skill cannot ship them. Each list gives
the file name to save as and the page it comes from (free, no attribution needed). Download the sound effects once
into this skill's `template/assets/sfx/` so every new project gets them, and music tracks into this skill's `music/`.
A video needs only the effects its cues use: `node tools/cues.mjs` names any that are missing, with their pages.
Run every command below from the project folder.

### 2. Facts and brief
- Research the topic and write `docs/facts.md`: each fact with its source link and date, plus a "Do not claim" list
  (claims that are wrong, unverified or misleading). Use the web; use a real browser only for pages
  that need a signed-in session. GPT may only use these facts.
- Fill `docs/brief.md`: topic and why now (paste any request word for word), what the script must carry (numbered),
  fixed lines and names, the World (a first idea of the place, cast and key props for this story), the target length.
- Set `reel.json`: `id`, `title`, `brand` (logo in `public/brand/`, site), `say` (respellings for the voice),
  `whisper_prompt` (the topic's unusual words), `compounds` (word pairs a caption must not split).

### 3. The hook
If the owner has not given a hook: `tools/gpt.sh hooks` writes 10 options to `docs/hooks.json`. Show them to the owner
and let them pick (when running on your own, pick by `docs/rules.md` and list the runners-up in the report). Put the
chosen hook in the brief as a fixed line; from then on it is locked word for word.

### 4. Script (GPT, three passes)
```bash
tools/gpt.sh write     # docs/script_draft.json + docs/notes_write.md
tools/gpt.sh review    # a cold editor: docs/script_review.json + docs/notes_review.md
tools/gpt.sh settle    # flow wins: docs/script_final.json + docs/notes_settle.md
docker run --rm -v "$PWD":/w -w /w reel-py python tools/apply_script.py   # lines, headline, closing line -> reel.json
```
The passes run on the Codex CLI you are signed in to, with `gpt-6.2-sol` at high reasoning; override with `GPT_MODEL`,
`GPT_EFFORT`, or `CODEX_HOME` for another Codex account. Every run is told to work only from `docs/` (no web, browser or skills). The
apply step flags a headline line over 20 characters or a closing part over 18; shorten those. Read every pass's notes. The review tends to chop the talk into stand-alone
facts and to drop words like "chỉ cần"; the settle pass exists to restore the flow. Check the result against
`docs/rules.md` yourself before recording: read every line aloud as the narrator would say it to a friend; anything
clipped, headline-like or bookish gets rewritten as full everyday sentences (the owner called a compressed script
"silly"); then the hook, the zero-context test for every line, the spoken links, the banned words. A rewrite is cheap now and costs voice credits later.

### 5. Voice, timing, cues, mix
```bash
tools/build.sh    # record (new or changed passages only) -> assemble (word times, captions) -> cues -> mix
                  # tools/build.sh c d --takes 5 records more takes of the passages holding lines c and d
```
- Read the recording output: each take's word differences from the script and which one was picked. Check every
  tone-critical word. Its last line is the ElevenLabs characters billed this run and for the whole project; put both
  in the report. Mark `"take": "new"` on the first line of the fix (a take keeps its first line's tone, so otherwise
  the advice is read as gravely as the danger) and wherever else a split helps. Respell numbers in `say` ("tháng 4" ->
  "tháng tư") before the first recording.
- `gaps` in `reel.json`: `breath` 0.5 s at every sentence break from `breath_from` on (the owner found anything tighter
  rushed after the hook), `before` for extra pause before a take, `outro_gap`, `outro_len`.
- Music: one track for the whole video, one no earlier video used, from the library in `music/SOURCES.md` (download it
  from its page into `music/` if it is not there yet; when nothing fits the story, add a new cleared track to the
  library the way it says). Copy it to
  `assets/music/`, map it with `docker run --rm -v "$PWD":/w -w /w reel-py python tools/beats.py assets/music/<track>`,
  and set `music` in `reel.json`: its grid and `parts`: sections of the same track that follow this story's own turns (often a darker passage
  under the danger and a brighter one from the fix's first word; a single passage when the track already fits all the
  way), with the real ending on the last frame (`references/sound.md`). Never a second track.
- `src/data/reel.json` is the single timing source for the picture, the captions and the sound.

### 6. World and story (the picture)
First design the world from the script's pictures and update the brief's World section: the place (and a second place
for a cut, if needed), the cast with a look each, the key props, the two light moods. Then build it in
`src/reel/set.ts` (replace the starter's placeholder completely) and write `src/reel/t.ts` (one key per picture beat),
`story.ts`, `props.ts` and `pages.ts` as needed, `screens.tsx`, `cues.ts`, and the caption rest windows in `config.ts`,
following `references/story.md`. Every line's `picture` in `reel.json` is the plan; improve it, but every picture must
say what its words say at the moment they are said. Then stage every beat roughly, make one draft, and only then add
detail (`references/story.md`, "Rough cut first"). Look at the first stills as a stranger would: a lived-in place,
characters who read at a glance, props that explain. Then:
```bash
node tools/keys.mjs                       # every key next to its word; misses listed
tools/still.sh 0.5 2 4 6 ...              # stills + contact sheets of 24 (out/stills/9x16/sheet.jpg, sheet2.jpg ...), queued
node tools/cues.mjs && docker run --rm -v "$PWD":/w -w /w reel-py python tools/mix.py   # after cue changes
```

### 7. Draft and checks
```bash
tools/draft.sh                            # out/drafts/reel_9x16.mp4
docker run --rm -v "$PWD":/w -w /w reel-py python tools/qa.py out/drafts/reel_9x16.mp4
docker run --rm -v "$PWD":/w -w /w reel-py python tools/qa_motion.py out/drafts/reel_9x16.mp4
python3 tools/critic.py out/drafts/reel_9x16.mp4   # a pack for a fresh critic: references/checks.md, "The fresh critic"
tools/draft.sh 4x5; tools/draft.sh 1x1; tools/draft.sh 16x9
tools/serve.sh 4951                       # the owner's review page on http://localhost:4951 (background; re-run after new drafts)
```
Go through `references/checks.md` in full before showing anything. Fix and re-check; never deliver a known defect.

### 8. Finals (after the owner's OK)
```bash
tools/final.sh 9x16; tools/final.sh 4x5; tools/final.sh 1x1; tools/final.sh 16x9   # out/final/<shape>_<id>.mp4
```
QA each final with `tools/qa.py` and `tools/qa_motion.py` (a draft's coarser encoding adds noise the motion check
counts as movement, so a still stretch can pass on the draft and fail on the final). File names start with the shape.

## Rebuilding (why every video is regenerable)
- Source, kept: `reel.json` (script, voice, gaps, music), `docs/` (facts, brief, prompts, GPT outputs and notes),
  `src/reel/` (the story), `voice/takes/` and `voice/picks.json` (the paid voice takes; never delete them).
- Derived, rebuilt by `tools/build.sh` and the render scripts: `voice/.words/` (cache), `public/audio/`,
  `src/data/reel.json`, `docs/cues.json`, `out/`. Deleting them and running `tools/build.sh` gives the same timing data
  and the same mix, byte for byte; renders are deterministic frame by frame.
- Change the script: edit `reel.json` (or re-run the GPT passes and `apply_script.py`), `tools/build.sh` (only changed
  passages are re-recorded), `node tools/keys.mjs` (re-key what moved), stills, draft.
- Takes are named by a hash of their text, speed and voice: an unchanged passage is never recorded or paid for again.

## Rules that always apply
- The script rules in `template/docs/rules.md`: the hook (severe, concrete, personal, one natural spoken sentence, locked once picked),
  natural voice lines (talk the way people talk, full everyday sentences, clarity before shortness, zero-context test,
  one connected talk; `docs/ref/noi-tu-nhien.md`), general audience, the banned
  words, facts only from `docs/facts.md`.
- One render at a time on one machine: always through `tools/still.sh`, `draft.sh`, `final.sh` (they queue on one lock).
  Never call `npx remotion render` or `bundle()` directly.
- Drafts first; full quality only after the owner has seen every draft. Never publish anything anywhere without asking.
- Python runs in Docker (`reel-py`): the mix, the checks, the script and review steps. Only the voice recording and
  Whisper run natively (`~/.venvs/reel`, they need the Mac's GPU); the shell tools call ffmpeg and ffprobe natively for
  quick probes and contact sheets.
- ElevenLabs by API key only; never print the key. No paid service, plan or credit purchase without the owner's OK.
- Every video builds its own world (place, cast, props) in `src/reel/`; never copy another video's. `src/engine/` is
  the style and the toolkit, shared by every later reel: change it only for something every video needs. Credit the MIT kits
  (`licenses/`): the engine's look comes from claude-animated-shorts by mromidev, the characters and the motion check
  from stickstyle-kit by caesarscales. Remotion is free for individuals, non-profits and companies of up to 3 people.
- Reports to the owner: plain English, short, what it looks like, the draft's path and length, the check numbers, the
  timeline of key moments against the words, the ElevenLabs characters used, anything not done.
