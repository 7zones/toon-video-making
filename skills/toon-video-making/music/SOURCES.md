# Music library (pick a new track for every video)

Ten instrumental tracks from **Pixabay Music** under the [Pixabay Content License](https://pixabay.com/service/license-summary/)
(free for commercial use, no attribution needed), none registered with YouTube Content ID (a registered track can get
a post claimed or muted).

The files are not in this repository: the licence lets anyone download and use a track, but not pass the file itself
on. Download a track from its page ("Source") and save the original MP3 in this folder under the name in "File".
Descriptions come from a full listen; the grid from `tools/beats.py` on the original MP3 (run it again on your copy
before relying on the numbers).

Rules (from the owner):
- Every video gets a track no earlier video used ("spice up the bg music, dont keep it same with the original one").
  Fill in "Used by" when a video ships with it.
- One track for the whole video. Its own sections carry the mood (a sparse or dark passage under the danger, a brighter
  one from the fix), cut together on downbeats by `tools/mix.py` "parts". Never a second, different track for the
  fix: the owner found that "kinda weird" twice.
- Pick a track whose character fits the story (a sneaky night prank, a cold phone threat, a warm family moment), with a
  steady beat (a loose grid cannot be cut on the beat), and with sections that match the arc.
- To add a track: Pixabay (or another free source with a clear licence), not marked AI-generated, Content ID "No" on its
  page, then run `tools/beats.py` on it and add a row here.

| File | Title | Artist | Source | Duration | Loudness | Content ID | Grid | Used by | How it sounds |
|---|---|---|---|---|---|---|---|---|---|
| `vitmatnotes-midnight-tiptoe.mp3` | Midnight Tiptoe | VitMatNotes | [Pixabay](https://pixabay.com/music/cartoons-midnight-tiptoe-532222/) | 2:20 | -13.4 LUFS, peak -0.0 dBFS | No | BPM 100, bar0 1.269, bar 2.39990 |  | Curious marimba and pizzicato with glockenspiel and soft hits; suspense intro, main groove from about 0:09, pulls back at about 0:39, warm strings from about 0:58, warm climax around 1:47, quiet outro after 2:06. Tells the curious-to-warm arc on its own. |
| `xtremefreddy-string-pizzicatos.mp3` | String Pizzicatos | XtremeFreddy | [Pixabay](https://pixabay.com/music/modern-classical-string-pizzicatos-150668/) | 2:04 | -17.5 LUFS, peak -2.6 dBFS | No | BPM 55 (rubato; grid loose), bar0 2.213, bar 4.36517 |  | Pizzicato and marimba with synth strings, switching between tiptoe suspense and warm string phrases about every 10 to 20 s; dips around 0:50 and 1:20, warmest at 1:40 to 1:55. Strings sound slightly synthetic. |
| `lemonmusiclab-lofi-lofi-music.mp3` | Lofi - Lofi Music | LemonMusicLab | [Pixabay](https://pixabay.com/music/lofi-lofi-lofi-music-499264/) | 2:44 | -10.4 LUFS, peak +0.1 dBFS | No | BPM 153 (felt as 77), bar0 0.069, bar 1.56480 |  | Warm lo-fi hip-hop with clean guitar arpeggios, soft keys, bass and boom-bap drums; drums in at about 0:12, fuller with a soft bell lead around 0:36 and 1:52, guitar-and-keys breaks at about 1:02 and 2:17. Gentle and steady under a talking head. |
| `kulakovka-lofi-relax.mp3` | LoFi Relax | Kulakovka | [Pixabay](https://pixabay.com/music/lofi-lofi-relax-570489/) | 2:20 | -11.7 LUFS, peak -0.5 dBFS | No | BPM 86, bar0 9.833, bar 2.79064 |  | Relaxed lo-fi with electric piano, boom-bap drums and a muted brass melody; drums at about 0:11, brass lead 0:33 to 0:55 and again from about 1:40, keys-and-beat only in between, piano outro from about 2:02. Use the 0:55 to 1:40 stretch under dense talk. |
| `paulyudin-piano-piano-music.mp3` | Piano - Piano Music | PaulYudin | [Pixabay](https://pixabay.com/music/solo-piano-piano-piano-music-508963/) | 2:11 | -14.4 LUFS, peak -0.3 dBFS | No | BPM 123 (rubato; grid loose), bar0 1.955, bar 1.94448 |  | Arpeggiated piano with warm strings, soft pads and a light pulse; strings in at about 0:15, fuller from about 0:30, deepest and most emotional around 1:02, pulls back to piano at about 1:32, fades on held chords from 2:00. Steady, leaves room for a voice. |
| `atlasaudio-cinematic-piano.mp3` | Cinematic Piano | AtlasAudio | [Pixabay](https://pixabay.com/music/modern-classical-cinematic-piano-625695/) | 1:56 | -14.6 LUFS, peak +0.1 dBFS | No | BPM 107 (rubato; grid loose), bar0 2.391, bar 2.23892 |  | Warm arpeggiated piano, soft strings and very light percussion; solo piano intro, strings at about 0:24, gentle build from about 0:48, emotional peak around 1:12, back to solo piano at about 1:36 and a soft final chord. |
| `atlasaudio-corporate.mp3` | Corporate | AtlasAudio | [Pixabay](https://pixabay.com/music/corporate-corporate-635584/) | 1:50 | -15.2 LUFS, peak -0.0 dBFS | No | BPM 110, bar0 3.334, bar 2.18187 |  | Upbeat light plucks, warm pads and a mid-tempo beat with claps; beat and claps at about 0:18, a brighter synth melody from about 0:36, lighter break at about 0:53, full groove from about 1:11, soft outro from about 1:28. |
| `epic-musictracks-to-frighten.mp3` | To Frighten | epic_musictracks | [Pixabay](https://pixabay.com/music/comedy-to-frighten-121407/) | 2:16 | -10.6 LUFS, peak -0.6 dBFS | No | BPM 130, bar0 0.107, bar 1.84624 |  | Bouncy comic quiz music: tuba bass, bright brass stabs, woodblock, snare and xylophone; A theme, call-and-response brass section at about 0:29, marching-snare bridge at about 0:58, theme returns, clean stinger at about 2:12. Busy upper mids; duck well. |
| `universfield-mysterious-cinematic-tension.mp3` | Mysterious Cinematic Tension | Universfield | [Pixabay](https://pixabay.com/music/pulses-mysterious-cinematic-tension-226020/) | 1:37 | -15.5 LUFS, peak -1.5 dBFS | No | BPM 154 (felt as 77), bar0 1.139, bar 1.56024 |  | Tense nocturnal electronic: pulsing bass and filter-swept arpeggios, drums from about 0:15, brighter pads from about 0:45, eases off and fades by about 1:36. More melodic than the other two; keep it lower. |
| `mickeyscat-happy-strings-fun-background-music-no-copyright.mp3` | Happy Strings - Fun Background Music No Copyright | MickeysCat | [Pixabay](https://pixabay.com/music/folk-happy-strings-fun-background-music-no-copyright-633325/) | 2:05 | -10.1 LUFS, peak +0.4 dBFS | No | BPM 102, bar0 2.703, bar 2.35292 |  | Light acoustic guitar with shaker and claps, then a bright bell and marimba lead; claps at about 0:09, full beat at about 0:19, soft guitar-and-pad break 0:38 to 0:58, full again from about 1:18, final chord at about 1:58. |
