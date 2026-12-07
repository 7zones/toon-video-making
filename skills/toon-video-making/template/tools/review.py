"""Build out/index.html, a review page with every draft of this reel (served on localhost for the owner).
usage: tools/serve.sh [port]   (builds this page in Docker and serves out/ on localhost)"""
import os, json, subprocess, html
R = json.load(open('reel.json'))
SH = [('9x16', 9 / 16), ('4x5', 4 / 5), ('1x1', 1), ('16x9', 16 / 9)]
dur = lambda f: float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f], capture_output=True, text=True).stdout)
cards = ''
for s, ar in SH:
    f = f'drafts/reel_{s}.mp4'
    if not os.path.exists('out/' + f): continue
    v = int(os.path.getmtime('out/' + f))
    cards += f'<article style="--ar:{ar}"><video src="{f}?v={v}" controls preload="metadata" playsinline></video><p>{s.replace("x", ":")}<span>{round(dur("out/" + f))} s</span></p></article>'
page = f'''<!doctype html><html lang="vi"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>{html.escape(R.get("title", R["id"]))}</title>
<style>:root{{--bg:#111;--card:#1b1b1b;--t:#eee;--d:#999}}body{{margin:0;background:var(--bg);color:var(--t);font:15px/1.5 -apple-system,sans-serif}}main{{max-width:1300px;margin:0 auto;padding:28px 16px}}
h1{{font-size:20px;margin:0 0 18px}}.g{{display:flex;flex-wrap:wrap;gap:16px;align-items:flex-start}}article{{background:var(--card);border-radius:12px;overflow:hidden;width:min(100%,calc(420px * var(--ar) + 60px))}}
video{{display:block;width:100%;aspect-ratio:var(--ar);background:#000}}p{{margin:0;padding:10px 12px;display:flex;justify-content:space-between}}span{{color:var(--d)}}</style></head>
<body><main><h1>{html.escape(R.get("title", R["id"]))}</h1><div class="g">{cards}</div></main></body></html>'''
os.makedirs('out', exist_ok=True); open('out/index.html', 'w').write(page); print('out/index.html')
