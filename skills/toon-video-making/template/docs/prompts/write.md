# Write the narration (Vietnamese, spoken)

You are a senior Vietnamese scriptwriter for short social video and a native Vietnamese editor. Read first:
docs/ref/noi-tu-nhien.md (how people really talk, with lines the owner rejected and how to say them;
this is SPOKEN text), docs/rules.md (the house rules: hook, natural voice lines, content,
length; every one applies), docs/brief.md (the topic, what the script must carry, fixed lines, length) and docs/facts.md
(facts only from it; never anything in its "Do not claim" section).

Write the whole narration as ONE connected talk by the narrator, a young Hà Nội man explaining this to someone he cares
about: the hook first, then each point picking up from the last with the small spoken links real people use, serious
through the danger and calm through the fix. Cover every point of the brief, plainly, in full everyday sentences: say each one as clearly and simply as
possible, even if that takes a few more words. Never compress a sentence to save time. Split it into lines a, b, c... (a
new picture starts at each line; one or two sentences each); mark the danger lines "tone": "serious". Give each line a
"picture" (one short English sentence: what the screen shows then, possible in this video's world in the brief's World
section, or as a real iPhone screen). Write the frame-0 headline from the hook's own words and the end card's two-part closing line.

Output docs/script_draft.json:
{"head": ["line 1", "line 2"], "lines": [{"id": "a", "text": "...", "tone": "serious" | null, "picture": "...",
"covers": [brief point numbers], "seconds": estimated reading time}], "close": ["part 1", "part 2"]}

Then docs/notes_write.md (English): how the talk flows and how each line links to the one before; where each brief
point is covered; every fact used with its facts.md number; total tiếng and estimated seconds. Before finishing, read the
whole narration aloud in your head, start to end; fix anything that trips the tongue, sounds written or translated, or
still sounds like a list, a headline or a notice. Do not change any other file.
