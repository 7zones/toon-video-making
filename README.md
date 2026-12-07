<div align="center">

# Toon Video Making

**Short cartoon explainer videos for social feeds, made with Claude Code.**

How-to reels, safety tips, one idea explained in about a minute

[![Claude Code skill](https://img.shields.io/badge/Claude_Code-skill-D97757)](https://claude.com/claude-code)
[![Built with Remotion](https://img.shields.io/badge/built_with-Remotion-0B84F3)](https://www.remotion.dev)
[![License: MIT](https://img.shields.io/badge/license-MIT-green)](LICENSE)

<img src="media/preview.gif" alt="Moments from the sample video: a phone falls into a lake, photo copies fly up to a cloud, a real iPhone screen, the end card" width="720">

</div>

---

## What it does

You give Claude a topic. Claude then:

1. **Researches the facts** and writes a fact sheet with sources.
2. **Writes the script** with GPT in three passes (writer, cold review, settle), from a hook you pick.
3. **Records the narrator** with ElevenLabs and checks every word against the script.
4. **Builds a new cartoon world** for the story: its place, its cast and its props.
5. **Keys every picture to a spoken word**, so a new recording never knocks the picture out of sync.
6. **Adds music and sound effects** and mixes to -14 LUFS.
7. **Checks the result**: readable frames, platform safe zones, loudness and a frame-by-frame motion check.
8. **Exports** 9:16, 4:5, 1:1 and 16:9.

The whole video is code and data in one folder, so it can be rebuilt, re-timed after a script change or re-voiced with the same commands.

## The look

| | |
|---|---|
| **Cartoon in 3D** | Flat characters in a toon-shaded world with ink outlines, soft focus and one gliding camera. |
| **A new world every time** | Each video gets its own place, cast and props, designed from its script. |
| **Real phone screens** | Where the viewer has to act, a real iPhone screen grows out of the 3D phone. |
| **Captions that follow the voice** | The spoken word lights up. A two-line headline on the first frame, a brand card at the end. |

## Gallery

Frames from the sample video that ships with the skill, a 44-second explainer on photo backup.

<table>
  <tr>
    <td><img src="media/still-1.jpg" alt="The hook: a phone slips from a man's hand on a pier, photos tied to it"></td>
    <td><img src="media/still-2.jpg" alt="Under water, the phone sinks and drags the photos down"></td>
    <td><img src="media/still-3.jpg" alt="Copies of each photo fly up to a cloud"></td>
    <td><img src="media/still-4.jpg" alt="A real iPhone screen with the backup switch turned on"></td>
    <td><img src="media/still-5.jpg" alt="The end card with a placeholder logo"></td>
  </tr>
</table>

## Install

You need [Claude Code](https://claude.com/claude-code).

**As a plugin** (recommended, so you get updates):

```
/plugin marketplace add 7zones/toon-video-making
/plugin install toon-video-making@toon-video-making
```

**With the skills installer:**

```bash
npx skills add 7zones/toon-video-making
```

**By hand:**

```bash
git clone https://github.com/7zones/toon-video-making.git
cp -R toon-video-making/skills/toon-video-making ~/.claude/skills/
```

### Your computer needs

- **A Mac with Apple Silicon.** Word timing runs Whisper on Apple MLX
- **Node.js 20+, ffmpeg, uv and zsh:** `brew install node ffmpeg uv`
- **Docker:** Docker Desktop, OrbStack or Colima. The mix and the checks run inside it
- **An [ElevenLabs](https://elevenlabs.io) API key** for the narrator
- **The [Codex CLI](https://github.com/openai/codex), signed in,** for the script passes

### Sound files

The skill works with 70 sound effects and 10 music tracks from Pixabay. Pixabay's licence lets you download and use them for free, but not pass the files on, so they are not in this repo. Two lists give every file's name and its page:

- `skills/toon-video-making/template/assets/sfx/SOURCES.md`
- `skills/toon-video-making/music/SOURCES.md`

Claude names the ones a video needs. Save them once in the skill's folder and every later video has them.

## Usage

Describe the video you want. The skill starts on its own, or you can type `/toon-video-making`.

> Make a one-minute cartoon explainer on why to turn on photo backup before a phone is lost, and where the switch is.

Then give feedback in plain words:

> The hook is too soft, and the sign in the second shot runs off the edge.

**How long it takes:** about an hour for a one-minute video.

**Language:** Vietnamese by default. The script rules, the spoken-language guide and the default narrator are Vietnamese. For another language, change `template/docs/rules.md`, the guide in `template/docs/ref/` and the voice in `template/reel.json`.

**Your brand:** replace `template/public/brand/logo.png` and the site name in `template/reel.json`.

## What's inside

```
skills/toon-video-making/
├── SKILL.md       workflow and rules
├── references/    the picture engine, sound, and the checks before anything is shown
├── template/      the project every video starts from: engine, tools, prompts, house rules
├── examples/      a complete sample video to learn from and render
├── music/         the music library list
├── scripts/       creates a new video project from the template
└── licenses/      licences of the two kits the engine builds on
```

## Credits

The engine's look builds on [claude-animated-shorts](https://github.com/mromidev/claude-animated-shorts) by mromidev. The characters and the motion check come from stickstyle-kit by caesarscales. Both are MIT; their licences are in `skills/toon-video-making/licenses/`.

Fonts are Be Vietnam Pro, Inter and Baloo 2 under the SIL Open Font License, loaded at render time. [Remotion](https://www.remotion.dev/docs/license) is free for individuals, non-profits and companies of up to three people.

## License

[MIT](LICENSE)
