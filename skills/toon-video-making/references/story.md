# Building the picture: the engine, this video's world, and the story

The engine (`src/engine/`) is the style and the toolkit: the toon shading and ink, the depth-of-field blur, the light's
two moods, the one gliding camera, flat cartoon characters on cards, building helpers, a big phone prop, real iPhone
screens, the headline, captions and end card. It has no place of its own. Every video builds its own world in
`src/reel/set.ts` (the place, the cast, the props) and its story in `src/reel/story.ts`. Never reuse an earlier video's
place, characters or props: a test video that did was rejected by the owner ("ur reusing most of the art from the last
video"). A complete video to learn the API from is in `examples/sample-reel/` (44 s, a pier on a lake); the same rule
applies to it.

## Files you write
| File | What goes in it |
|---|---|
| `src/reel/set.ts` | This video's world: a class extending `World` whose `build()` makes the place, the cast (`this.cast()`) and every prop (hidden until posed), and whose `life(t)` moves the place's background life. Also the place's coordinates. |
| `src/reel/t.ts` | `T`: every moment keyed to a word. One key per picture beat. Pure numbers (the sound reads it). |
| `src/reel/story.ts` | `S` (camera framings), `pose` (cast and props for time t, and any phone screens), `STORY = { Set, camAt, day, moods?, pose }`, `GLIDES`. |
| `src/reel/props.ts` | Bigger props for this reel, if set.ts gets long (a class built in the set's `build()`). |
| `src/reel/pages.ts` | Pages for a 3D phone's screen (canvas drawings, 720 x 1480). |
| `src/reel/screens.tsx` | Real iPhone screens over a 3D phone (`Screens` component), if the story needs them. |
| `src/reel/cues.ts` | Sound cues from the same `T` (see sound.md). The starter's cues use `T.turn` and `T.firstWordOfLast`: keep those keys or rewrite cues.ts with t.ts (`tools/cues.mjs` stops on any cue without a time). |
| `src/reel/config.ts` | Headline exit, caption rest windows (`quiet`), end card timing. Text comes from `reel.json` (the headline and closing line shrink to fit if too long, so keep them short). |

## Design the world first (before any code)
From the script's pictures, decide and write in `docs/brief.md` (World):
- **The place** where this story really happens in Vietnam, chosen for the topic: a market stall, a bus stop, a school
  gate, a rented room, a farm, a bank hall, a café, a factory gate, a hospital corridor, a delivery depot... and, if
  the story needs a cut, a second place the camera can turn or cut to. Real local detail (signboards without brands,
  plastic stools, scooters, power lines, tiled floors, plants) makes it feel lived in.
- **The cast**: who is in it, each with a look of their own (age, outfit, hair, hat, colours). An everyday person is
  not always a young woman and a villain is not always a masked thief: a grandmother, a student, a farmer, a
  shopkeeper, a delivery rider, a friend online. Kids use `kid: true`.
- **The key props**: the few picture ideas that carry the explanation (what each stands for and when it appears),
  built in 3D for this video. Simple strong shapes with one or two colours read best through the ink and the blur.
- **The light**: the mood of the danger and the mood after the turn (default dusk, then daylight; a story at night or
  in the rain passes its own pair).

- **One object that carries the story**, when the topic allows: the same thing in every scene, changing its meaning (a
  key that becomes a code, then a lock; a coin that rolls from hand to hand and leads the camera). It joins the scenes
  and gives the explanation one picture to remember.

## Rough cut first
Pose the whole story with plain boxes, the cast in simple stances and every `T` key in place, then draft it. Check that
a stranger could follow it, that the shots alternate (the motion check below) and that nothing needs a word to be
understood. Only then build the place, the props and the small life, starting with whatever that draft shows is
weakest. Detail added to a shot that later changes is lost, and a finished first scene hides a story that doesn't work.

## Building the place (`set.ts`)
```ts
export class Place extends World {
  seller!: Card; buyer!: Card; board = new THREE.Group();
  build() {
    this.plane(80, 80, lam("street", "#ffffff", rep(tiles("pave", "#c9b8a4", "#b8a28c", "#8f7f6e"), 50, 50)), 0, 0, 0, { rx: -Math.PI / 2 });
    this.boxAt(-1.2, 0, -2, 1.2, 0.9, -1.2, lam("counter", "#ffffff", wood("stallWood", "#a8683c")));   // min corner, max corner
    this.sign(this.board, "board", [{ t: "Rau sạch" }, { t: "mỗi ngày", c: "#1f7a4d" }], 1.4, 0.5, 0.8); // a board on ropes
    this.pot(2, 0, -3, 1.0); this.tree(-4, -6, 1.1); this.scooter(3, 1, Math.PI / 2);
    this.seller = this.cast(); this.buyer = this.cast();
  }
  life(t: number) { /* awnings flap, a fan turns, traffic passes: from t only */ }
}
```
- Metres; x right, y up; the camera usually looks down -z. `this.add(geo, mat, x, y, z, { rx, ry, rz, parent, cast,
  recv })`, `this.boxAt(x0, y0, z0, x1, y1, z1, mat)`, `this.plane(w, h, mat, x, y, z, o)`, `this.sign(group, key,
  lines, w, h, ropes, stick)`, `this.pot`, `this.tree` (sways by itself), `this.scooter`.
- Materials: `lam(key, colour, map)` takes the toon shading and the ink (use it for everything solid); `flat(colour,
  map)` is unlit (screens, glowing windows, labels). `slab`, `roundShape`, `planarUV` for rounded shapes.
- Textures (`engine/paint.ts`): `tiles`, `plaster`, `wood`, `fabric`, `asphalt`, `ashlar`, `roofTiles` with `rep(tex,
  x, y)` to repeat; `ctex(key, w, h, draw)` for any canvas painting (labels, posters, a stall's goods); `boardTex`,
  `glassTex`, `pictureTex`, `calendarTex`, `clockTex`, `coinTex`, `padlock`. On-screen words: `font()` and `fitText()`
  (Be Vietnam Pro or Baloo 2, which have Vietnamese glyphs). Put camera-facing sprites on layer `NOINK` (no outline).
- Everything a story shows later starts hidden (`visible = false`) and is posed every frame from `t` in the story; no
  state carried between frames (any frame must render on its own, in any order).
- Fill the frame's depth: something near the lens, the subject, a background with its own life. Plain empty ground
  reads as unfinished.
- A big phone where the story needs one: `this.phone = new BigPhone(this, SPEC)` with `SPEC = { x, z, yaw, lean, w, h, d,
  base }` (for example 0.72 x 1.48 m on a stand); paint it in the story's pose with `w.phone.paint(t, page)`.
  `phoneAt(SPEC)` gives `screenPt(u, v, off)` and the lens angles `a`, `p` square on to it, without the world.
- A phone in someone's hand: `new BigPhone(this, { x: 0, z: 0, yaw: 0, lean: 0, w: 0.2, h: 0.41, d: 0.024, base: 0 },
  false)` (no stand; about 2.5 times life size reads on a phone screen), hidden until the story calls
  `ph.hold(cam, cardPt(cam, P, 1, HANDS.holdUp(1)[0], HANDS.holdUp(1)[1] + 70, 0.12), tilt)` each frame with the
  character's arm in "holdUp" (`cardPt` finds a point on a character's card, `HANDS` where rick's hands are). A real
  screen can still grow out of a held phone if the framing holds still.
- Labels, bubbles, rings, ticks: `this.label(tex, w, h)` (a picture that always faces the camera, never inked; the
  world's ink lines behind it never draw through it, like every character and card in front of the world, however
  close) and `w.showLabel(m, cam, p, scale)` in the
  pose (scale 0 hides it; `pop(t, at)` makes it spring in).

## The light (`STORY.moods`, `STORY.day`)
Two moods, turned at `day` (the start of the fix): sky colours, sun direction, toon tones, fog, cloud tint, the colour
grade and the cast's tint. Default `[DUSK, DAY]`; `NIGHT` is ready for a story that happens after dark (`moods:
[NIGHT, DAY]`). For anything else copy one from `engine/world.ts` and change it (rain: grey sky, low contrast). Night
needs about a quarter of daylight's brightness (obvious values look like dusk), lit windows and lamps as `flat` glows,
and a `cast` tint: the characters are unlit cards and stay daytime-bright otherwise. A story can tint a card further
after the engine has (warmer near a bulb: `card.mat.color`). The set's `life(t)` can read `this.m` (0 to 1) to switch
lamps or windows with the light.

## Timing: key everything to words
```ts
const { s, e, k } = keyer(D);            // s(line) start, e(line) end
lo: k("a", "lộ", 0.45),                   // start of the word holding "lộ" in line a, 2 frames early
that: k("d", "trang", 0.6, 2),            // the 3rd "trang" in line d; 0.6 = fallback fraction of the line
```
- A reaction lands 0 to 3 frames before its word. Never a hard-coded second.
- If a word is missing (script changed), the key silently falls back to the fraction. After every script or voice
  change run `node tools/keys.mjs`: it prints each key next to the word spoken then, and lists every key that missed.
- A word that comes back in a later line gets that line's letter in its key name (`gLo`, `mDung`).
- Text on screen stays at least max(0.8 s, 0.15 s per word + 0.5 s). Nothing moves on before it can be read.

## Plan for the motion check from the first shot list
`tools/qa_motion.py` counts a new composition only when the frame's big areas of colour change; a glide around the same
room does not count. A 56 s reel needs about 25 such changes (one every 2.2 s or sooner), and no stretch over 0.7 s
without movement. Build them into the shot list:
- Alternate wide and close: a face filling the frame, the dark phone screen close up, a prop close up (a padlock, a
  sign), then wide again.
- Spend the two hard cuts on the biggest change (out to a second place, and back).
- A real screen held still is a dead stretch: keep something happening on it (a banner arriving, text opening out over
  a dimmed layer, a ring drawn round the key word, a finger) and keep it short.
- Background life everywhere: blinks, the fans, people shifting their weight, a sign still swinging.
One test reel's first draft, glides inside a room only, failed 3 of the 7 targets; a cut to the street, close-ups
on faces and on the dark phone, and the text opening out over the dimmed call made it pass.

## The camera (`frame`, `rig`)
```ts
frame(c, H, yFrac, fov, a = 0, p = -8, xShift = 0)
// subject point c sits at yFrac of the frame height, the frame is H metres tall at c's depth, the lens looks a degrees
// right of straight down -z and p degrees up; phoneAt(spec).a and .p = square on to a phone's screen
{ at, move, c, push, drift, turn, via, cInf, focus }
// at: when it arrives; move: glide length (0 = a cut); push: share of the way toward the look point while it holds;
// drift: metres drifted while it holds (default: sideways by about a ninth of the framing's height, so close-ups
// stay on their subject and wide shots move enough; it is a distance over the whole hold, so on a hold under about
// 1.5 s it rushes and on one over about 5 s it barely moves: set your own there); turn: 1 or -1 for a half-circle turn; cInf: background blur (0 to 12)
```
- One continuous camera: glide between framings on the narrator's breaths, creep while holding (push, a slow truck,
  about 1 degree of lean) so no stretch is ever frozen. At most two hard cuts per reel (e.g. to a second place and back).
- Frame 0 is the thumbnail: a strong, readable composition with the headline over it (9:16 y 262).
- Size each framing for the widest thing in it: a 9:16 frame H metres tall is 0.56 H metres wide at the subject's
  depth, and a sign must fit inside the middle 88% (Facebook covers 6% at each side) with its top below the top 14%. A
  1.9 m sign needs H of at least 4.3 (one reel's rule sign ran off both edges at H 3.4).
- Keep subjects inside the picture zone (9:16 y 300 to 1110). Captions sit at y 1140; Facebook covers the top 14%,
  the bottom 35% and 6% at the sides. Words on a prop (a name on a board, a label, a 3D phone's page) are subjects:
  the whole prop with its words must sit inside the zone for the whole hold, since the push and the drift move it. A
  shop board framed with its account name at y 1150 had the captions written over the name for 8 s; a board 0.42 m
  tall needs a framing about 1 m tall with its middle at `yFrac` 0.38 to 0.4.
- A label in the world stays in frame for its whole window: a place label that went off the top as the camera moved in
  left 1.5 s with neither label nor caption. End its window as the camera starts to move and let the captions take over
  (`quiet` in `config.ts` ends at the same time).
- A framing a real screen grows out of must hold perfectly still: fix its lean with
  `const still = (c: Cam, roll: number): Cam => ({ ...c, roll })` and give it `push: 0, drift: [0, 0, 0]`.
- The closing shot rises out over the place under the end card and is still rising on the last frame. A glide that
  arrives exactly on the last frame eases to a stop first and left 0.9 s of frozen picture under one end card: let it
  arrive after the reel ends, or arrive early and let the hold's creep carry on.
- The other shapes are windows on the 9:16 picture (`engine/view.ts`): wider at the sides, cut at the top and bottom.
  16:9 shows only its rows from about y 240 to 1290, 1:1 from 160 to 1385, 4:5 nearly all of it. A prop that has to be
  seen (a cloud over the cast, a sign on a roof) must sit inside the 16:9 rows, or the framing has to be wider.
- `rig(S, T.end)` returns `camAt` and `GLIDES` (the cues put a whoosh on each glide).

## The cast (`engine/rick.ts`, drawn in code on cards facing the camera)
```ts
const o = { pose: "stand", expr, look: 1, L: "hang", R: { a: "hold", b: "point", t: u }, headTilt, blink: blink(t, 0.3) };
w.seller.show(cam, [x, 0, z], 1, (g) => rick(g, SELLER, o), JSON.stringify(o, q2));   w.seller.hide();  w.seller.tint(0.5)
```
- The last argument is the card's cache key: it must change whenever the drawing changes (`JSON.stringify(o, q2)`).
- `pose`: "stand" or "sit" (sit draws from the seat: `g.translate(0, -seatHeight / U)` first). `expr`: neutral, smile,
  grin, beam, laugh, smugsmile, smirk, sly, wink, think, nervous, shock, stern, angry, bored, sleepy. `look`: 1 or -1.
  Arms `L`, `R`: hang, hip, wave, up, point, hold, holdUp, staff, chin, mouth, cross, thumb, open, or a tween `{ a, b,
  t }`. Also `headTilt`, `blink`, `walk` (a phase that swings the legs), `propL`/`propR`, `squash`.
- The look (the outfit object): `outfit` tee, hoodie, vest, suit, trench, lab, school, overalls, pilot, toga; `top`,
  `pants`, `shoes`, `skin` colours; `hairStyle`/`hat` long, bun, pigtails, curly, spiky, bald, cap, straw, beanie,
  fedora, hardhat, hood...; `hair`, `hatCol`; `glasses` (round, aviator, goggles), `beard`, `moustache`, `goatee`
  (each takes its colour, not `true`), `backpack`, `tie`, `mask`; `kid: true` for a child. The `vest` outfit is a
  hi-vis work vest (orange panels, reflective bands), not a waistcoat. Props in hand: phone, coffee, briefcase, clipboard, book, coin, sack, wrench,
  magnifier, scroll... Give every character its own silhouette and colours; never reuse another video's cast designs.
- `this.handCard()` + `drawHand`: a pointing hand for taps on a 3D phone. It comes in, presses on its word and lifts
  off at once so the page change shows. Use it for any control low on the phone: the iOS end-call button sits at
  about 705 pt, below what the 9:16 real screen shows (699 pt) and under the captions:
  ```ts
  const HANGUP = PH.screenPt(0.5, 1270 / 1480, 0.05);        // the red button on a 3D call page (canvas y 1270)
  const inn = ramp(t, T.gCup - 0.45, 0.35, easeOut), out = ramp(t, T.gCup + 0.12, 0.3, easeIn);
  if (inn > 0 && out < 1) {
    const press = Math.min(ramp(t, T.gCup - 0.06, 0.06), 1 - ramp(t, T.gCup + 0.06, 0.08));
    const off = (1 - inn) + out;
    const q: V3 = [HANGUP[0] + 0.12 * off, HANGUP[1] - 0.5 * off, HANGUP[2] + 0.06 + 0.1 * off - 0.02 * press];
    w.hand.show(cam, q, 0.55, (g) => drawHand(g), "hand"); w.hand.mesh.rotation.z = -0.35;
  } else w.hand.hide();
  ```
- Stand every character clear of the props: a card is a flat drawing through its position, so a pole, post or base
  closer than about 30 cm runs through the drawing or sits under its feet (one reel's customer stood inside an
  umbrella's pole and on its base; it showed in the high closing shot). Check each standing place from every camera
  that sees it, the wide and high ones too.
- Expressions carry the story: worried through the danger, relieved or stern at the fix, waving at the end.
- Pop things in with `pop(t, at)` (springy) and out with `ramp(..., easeIn)`.
- Something with weight (a phone dropped, a coin rolling to rest, a sign swinging, a box landing) moves better on a
  measured curve than on an easing. Film the real thing on a phone held still, or use a freely licensed clip, then
  `docker run --rm -v "$PWD":/w -w /w reel-py python tools/motion_ref.py clip.mov --look` (a grid to read the object's
  box from) and `... clip.mov drop --box X,Y,W,H`: it writes `motion/drop.json` and a picture of the path to check. In
  the pose: `const p = follow(drop, t - T.drop, { rest: { x: 1, y: 1 } })` from `engine/motion.ts`, then
  `mesh.position.set(x0 + p.x * w, y0 - p.y * h, z)`; `impact(drop, t - T.drop)` for the squash, and `drop.hits` for the
  sound cues. Characters keep their own cartoon timing.

## A 3D phone's screen (canvas pages, 720 x 1480)
`engine/screen.ts` has the frame and iOS pieces: `status`, `icon`, `G` (glyphs), `badge`, `chevron`, `toggle`, `group`
(rows), `title`, `tapRing`, the real Cài đặt pages `home(s1)`, `settingsRoot(s2)`, `general(s3)`, `swUpdate(cai,
bat)`, `autoPage(a, b)`, `messages`, `callButton(g, x, y, r, "end" | "answer")` for calls (a plain bar on a red circle
read as "edit"), and transitions `slide(g, t, at, from, to)` and `fade(...)`. A page is `(g, t) => void`: draw this
story's own pages in `pages.ts` with big type so they read on a phone. No real brand, no logo, no invented version
number.

## Real iPhone screens (`engine/screens.tsx`, laid over the 3D phone in `src/reel/screens.tsx`)
Use them wherever the viewer has to act or recognise their own phone (settings paths, a scam message, an app screen).
- A screen grows out of the 3D phone's projected screen and shrinks back into it, tracked every frame:
  `const onStand = (t) => screenRect(camAt, [PH.screenPt(0, 0, 0), PH.screenPt(1, 0, 0), PH.screenPt(0, 1, 0)], t);`
  (`PH = phoneAt(SPEC)`, the same spec the set's `BigPhone` was built with).
  Never hand-measure its position: hand-placed screens drifted 80 px and covered the next picture.
- Building blocks in `engine/screens.tsx` and `ios/IOS.tsx`: `Phone`, `Zoom`, `Dim`, `useFull`, `Home` (any `APPS`
  list; `badge` names the app that carries a red "1"; `cell` and `iconAt` give an icon's place), `Rows`, `Root`, `General`, `Update`, `Auto` (the real Cài đặt pages), `FromIcon`, `Finger`, `Push`,
  `StatusBar`, `NavTitle`, `Toggle`. Build each sequence for this video's story.
- The camera holds still while a screen is open (its framing uses `still()`), and settles before it leaves.
- Everything that matters sits in the screen's top 430 pt: the 4:5, 1:1 and 16:9 shapes show a centred phone panel of
  just that part over the blurred, darkened room. A control low on the real phone (the end-call button, the keyboard)
  is shown on the 3D phone with `w.hand` instead.
- Every layer is the full 393 x 852 pt screen (shorter layers let the home dock show through while it shrinks).
- A home screen of your own needs `zIndex: 0` on its root like the engine's `Home`: without it, its white status bar
  stays on top of the app that opens over it and washes out that app's status bar.
- `Finger` alone is too small for the motion check to see: a full-frame screen held between two taps counted as dead
  frames (8% of one draft). Keep a thumb or hand travelling from one tap to the next.
- A shrinking screen is fully faded before the next thing appears there; dim layers follow the opening, never snap on.
- Taps: a soft fingertip on the right part of a row so its words stay readable; it lifts right after.

## Shapes
Designed once in 9:16. `Reel-45`, `Reel-11`, `Reel-169` are windows onto the same 9:16 view (`engine/view.ts`), with
ink, blur and bloom at their 9:16 sizes; the headline and end card lay out per shape. Check them with
`tools/still.sh --shape 16x9 ...`; a subject placed near the 9:16 edges may need its framing nudged. After any layout
change, compare a 9:16 still with the previous one: a shape fix must never move 9:16.

## Captions, headline, end card
Captions come from `src/data/reel.json` (cartoon lettering, the spoken word in yellow) and rest while `quiet(t)` is
true: while the same words stand large on screen (the hook's headline, a sign that says the line). The headline is
`reel.json` "head" on frame 0, leaving at `T.headOut`. The end card shows `brand.logo`, `brand.site` and "close".
