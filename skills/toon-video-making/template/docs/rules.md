# House rules for the script (spoken Vietnamese explainer reels)

These rules come from the owner's notes on earlier reels. GPT reads this file on every pass; so does whoever builds the
picture. When a brief says otherwise, the brief wins for that reel.

## Audience and narrator
- The general Vietnamese public on Facebook: every age, many not technical, watching once, on a phone, often with the
  sound low (captions carry it too).
- Address the viewer as "bạn", "mọi người" or "mình", consistently. Never "cô chú", "anh chị", "bác" or any age-specific
  address.
- The narrator is a young Hà Nội man (Northern wording) explaining this to someone he cares about: calm, warm, direct,
  serious when it matters, never preachy or salesy.

## The hook (line a, and the headline on frame 0)
- Frame 0 is the thumbnail and the first second decides whether people stay. Line a is the hook and is said first.
- Severe, concrete and personal: what the viewer can lose, and the condition under which it happens, in the viewer's own
  terms, as one natural spoken sentence (usually 12 to 22 tiếng, 3 to 5 s). Example the owner approved: "Ảnh nhạy cảm
  của bạn có thể đã bị lộ nếu iPhone chưa cập nhật." It is speech, not a headline read aloud: the owner rejected
  "Tiền bạn trả có thể vào tay người lạ qua mã QR dán đè" as silly ("qua mã QR dán đè" squeezes the whole scheme into a
  noun phrase). Say what happens, in full words.
- The weight comes from true, concrete facts (what is taken, how fast, with no sign, who has warned), never from
  adjectives, exclamation marks or invented numbers. "Too light" and "doesn't hook" were the owner's rejections of soft,
  general or clever hooks.
- Not a question for its own sake, not "Bạn có biết", no greeting, no brand first, no meta ("video này sẽ...").
- The headline is two short lines (at most 20 characters each, spaces included) taken from the hook's own words: line 1
  the stake (white), line 2 the threat (red). The captions rest while it stands on screen, so it must say the hook's point by itself.
- When asked for options, write 10 genuinely different hooks; the owner picks one, and then it is locked word for word.

## Natural voice lines
- Talk the way people talk to each other, and say every sentence as clearly and simply as possible. Clarity beats
  shortness: a line may run a few words longer if it is easier to understand. Never cut words to save time (the owner:
  "dont always try to cut words to ensure its short. it can be a bit longer"). Full sentences with their subject and
  verb, the everyday words people really use in that situation, and the small spoken words (thì, là, mà, đấy, nhé, cả,
  luôn) where a person would say them. Read docs/ref/noi-tu-nhien.md first: its examples are lines the owner rejected
  and how to say them.
- Zero-context test: someone with no background understands each line on first hearing, at speaking speed. Each line
  says what can happen, to what, and why, in the same breath. Never two ideas side by side without the link said.
  Rejected for this: "Mở được ứng dụng ngân hàng cũng chưa chắc máy an toàn" (two ideas, no visible link).
- One connected talk, not a list of facts. The owner's words: "less too concise, more connected, natural, cohesive".
  Each sentence picks up from the last with the small spoken links real people use: the reason, the consequence, the
  "but", the "so", a pronoun pointing back ("Lúc đó", "Vì vậy", "Từ màn hình đó", "Bạn nhớ"). No "Thứ nhất, thứ hai".
  Silences between stand-alone sentences feel like gaps; connected sentences fix that, cutting pauses does not.
- Each sentence sayable in one breath: when a thought is too long, make it two full sentences, never one compressed one.
  No headline, notice, slogan, written or translated register, no lists of nouns (see docs/ref/noi-tu-nhien.md).
  Read every passage aloud in your head as the narrator before keeping it; fix anything that trips the tongue.
- No filler, no slogans, no line that only restates another, no line that describes the picture, no meta line.
- Menu and button names exactly as the phone shows them (Cài đặt, Cài đặt chung, Cập nhật phần mềm...).
- Foreign names are written as they are written (DarkSword, OTP, App Store); the voice gets a respelling from reel.json
  "say", the captions keep the real spelling.
- Tone: serious through the danger, calm and clear through the fix. Mark the danger lines "tone": "serious" (the voice
  reads them lower and weightier). The turn from danger to fix should be audible in the words too.

## Content
- Facts only from docs/facts.md, never anything its "Do not claim" section lists. Harm is always "có thể" (can), never
  certain. No invented victims, losses, numbers, dates or software versions. No statistics unless sourced and helpful.
- No real bank, app or company names unless the brief requires them; no logos.
- No "Hãy" in anything shown on screen; no exclamation marks except a stamp such as "Đừng bấm!"; no scare adjectives
  (vô cùng, cực kỳ, kinh hoàng, tinh vi); no "chắc chắn"; no vaccine or medical comparisons.
- Never the Vietnamese word for "card" in on-screen text (use ô, mục, nhãn, or name the item). Never the middle dot.
- Safety: never present tapping a scam link as something to do; never a positive cue near a scam.
- The end card carries a closing line (not spoken) in two short parts of at most 18 characters each (spaces included),
  for example "Gửi cho người thân" / "dùng iPhone nhé": an ask that makes people share it.

## Length and lines
- Aim near the brief's target (most land between 45 and 100 seconds); it is a guide, not a limit. The narrator reads
  about 4 tiếng per second; from line "breath_from" on, every sentence break also gets 0.5 s of silence. The length
  follows the talk, not the other way round: running a little long is fine when every sentence is said in full (the
  owner: "it can be a bit longer, as long as it say out each sentence as clear and as easy to understand as possible";
  one reel ran 97 s). If it runs far past the target, drop a whole minor point (and say which in the notes),
  never compress the sentences.
- Split the narration into lines a, b, c...: a new picture starts at each line; a line is one or two sentences.
- Every line gets a "picture": one short English sentence saying what the screen shows at that moment, possible in this
  video's own 3D world (the place, cast and key props in the brief's World section, built for this video) or as a real
  iPhone screen where the viewer has to act or recognise their phone.
