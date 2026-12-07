# Sound: voice, music, cues, mix

## Voice (ElevenLabs)
- `reel.json` "voice": the default narrator is ElevenLabs model `eleven_v4`, voice Ninh Đôn (`aN7cv9yXNrfIR87bDmyD`, a
  young Northern Vietnamese man, crisp), stability 0.4, similarity 0.8, speed 1.0. It was blind-picked over softer
  voices from ElevenLabs' voice library; keep it unless the owner asks. If the API answers that the voice is not found,
  add it to the account's voices from the library, or set the id of a voice the account has. For another language, set
  `language` and a voice that speaks it.
- The API key is read from `ELEVENLABS_API_KEY` in the environment, else from the project's `.env`, else from the
  nearest `.env` in a folder above it. API key only; never automate the ElevenLabs website; never print the key.
- One take per passage: consecutive lines are read together so the sentences flow with real breaths. Mark a line
  `"take": "new"` to start a new passage there (for example after a long pause, or to re-record half the script). 
- Danger passages (first line `"tone": "serious"`) are read with the v4 `[serious]` cue (not spoken) at 0.92 speed:
  lower and weightier at the same calm pace. `[serious, urgent]` came out faster and higher, `[grave, low voice]` breathy.
  A passage keeps its first line's tone to the end, so start a new take (`"take": "new"`) at the first line of the fix:
  otherwise the calm advice is read as gravely as the danger.
- `tools/record.py` makes 3 takes per passage, Whisper-checks each against the script (word differences printed) and
  picks the cleanest, then the one closest to the typical pace. Read its output: tone marks change meanings in
  Vietnamese (a take said "vã" for "vá"), so check every tone-critical word; Whisper hearing "trúng" as "chúng" is
  Whisper's error, not the voice's (it heard "mà" as "mặt" in every take of one
  passage); when one word is flagged in every take, listen to it before paying for more. Re-pick by editing `voice/picks.json` or record more with `--takes 6`.
- Names and numbers: `reel.json` "say" respells for the voice (DarkSword: "Đác-sót", OTP: "ô-tê-pê", QR: "kiu-a");
  captions keep the written form. Respell digits too, or the voice guesses: "tháng 4" must be "tháng tư", "6,5" "sáu
  phẩy năm", "2026" "hai nghìn không trăm hai mươi sáu". `whisper_prompt` lists the topic's unusual words so Whisper spells them right.
- Pacing: "speech a bit fast, don't talk like in a rush" was fixed with real silence, not speed: `gaps.breath` (0.5 s)
  at every sentence break from line `gaps.breath_from` on. The hook and the first lines may stay tight.
- Cost: ElevenLabs bills characters, so every passage costs its length times the takes. Takes are named by a hash of
  their text: an unchanged passage is never recorded again, a rewritten one always is.

## Music (`reel.json` "music")
- One track for the whole video, new for every video: pick it from the skill's library (`music/SOURCES.md`: ten
  cleared tracks with a description, a beat grid, the page to download each from and which video used it), download it
  into the skill's `music/` if it is not there yet, and copy it to `assets/music/`. The owner:
  "spice up the bg music, dont keep it same with the original one", and, about a dark track that handed over to a
  different bright one at the fix, "i dont like having the second part music completely different. kinda weird" (the
  second time a switch of tracks was rejected).
- The mood turns inside the same track, following this story's own turns: usually its sparse or darker passage under
  the danger and a brighter passage of the same piece from the fix; a story with another shape gets parts to match, and
  a track that already fits all the way plays as one part. `tools/beats.py <track>` prints the BPM, the downbeat grid ("bar0", "bar") and every bar's
  level in three bands: a rising "high" column is a brighter section (bells, strings), a low drop a break.
- "parts" says where each part of the video plays from in the track:
  `[{"from": 0}, {"at": "h", "from": 56.47}, {"from": 123.66, "end": 138.06}]`: from frame 0 at the track's start;
  from the fix's first word (line h, where the picture cuts) at the bright section, entering on its own downbeat; and
  the outro phrase to the track's real ending, placed on a bar line so the ending lands on the last frame (the mix
  prints how close: within half a bar; tune `gaps.outro_len` by that much to land it exactly). The first part starts
  up to a bar later so it reaches the cut on a downbeat too; every entrance is a 0.25 s crossfade into a downbeat, so
  it sounds like an edit of one piece, not a change of song.
- Music at about -18.5 LUFS before ducking, ducked 7 dB under the voice, with a dip in the speech band.

## Sound cues (`src/reel/cues.ts` -> `node tools/cues.mjs` -> `docs/cues.json`)
- Built from the same `T` the picture uses: a cue never drifts from its action after a re-record.
- Cartoon foley locked to actions, a soft whoosh on each camera glide (`GLIDES`), a fuller one on a half-circle turn,
  cuts silent, a low `impact_2` at 0.08 s under the hook. Restraint under the voice; nothing cheerful near a scam
  (no `correct`, `success` or `ding` there).
- Files for `assets/sfx` (each has a `_2` variant; `SOURCES.md` says what each sounds like, where its peak is and the
  page to download it from; `node tools/cues.mjs` names the ones this video's cues still miss):
  boom_low, braam, buzz_alarm, click, clock, correct, data_beeps, ding, glitch, glitch_short, heartbeat, impact, keyboard,
  lock, marker, notif, page, paper, pop, reverse_swell, riser, scribble, shimmer, shutter, stamp_soft, success, swish,
  tap, tick, typing, unlock, vibrate, whoosh_big, whoosh_soft, wrong_soft.
- Gains: whooshes -15 to -19 dB, foley -10 to -16, the hook hit -9, a stamp -8. Whooshes and risers are placed by their
  peak, everything else by its onset.

## Mix (`tools/mix.py`, in Docker)
- Voice stem + music + cues -> `public/audio/mix.wav`, normalised to -14 LUFS with a true-peak limiter at -2.3 dBFS
  (the AAC encode adds about 0.1 dB, so finals measure -2.3 dBTP and stay under Meta's -2). It prints the voice-to-music
  margin per line: keep the median above about 10 dB.
