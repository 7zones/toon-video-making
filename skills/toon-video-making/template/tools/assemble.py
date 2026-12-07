"""Lay the reel out from reel.json and the picked takes: trim and level each take, place the takes with the set gaps, give
every sentence break from line gaps.breath_from on at least gaps.breath seconds of real silence, time every word with
Whisper (mapped onto the script's own words), split captions, and write the voice stem.
usage: ~/.venvs/reel/bin/python tools/assemble.py   -> src/data/reel.json, public/audio/vo.wav, public/audio/lines/*.wav
Whisper's word times are cached in voice/.words (keyed by the audio and the text), so a re-run only transcribes what changed."""
import json, sys, os, re, difflib, subprocess, numpy as np, soundfile as sf, pyloudnorm as pyln
from scipy.signal import resample_poly
import mlx_whisper
sys.path.insert(0, os.path.dirname(__file__))
from passages import passages, pid
SR = 48000
R = json.load(open('reel.json'))
PICKS = json.load(open('voice/picks.json'))
G = R.get('gaps', {})
meter = pyln.Meter(SR)
os.makedirs('public/audio/lines', exist_ok=True); os.makedirs('src/data', exist_ok=True)

def load(p):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', p, '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True).stdout
    return np.frombuffer(raw, dtype=np.float32).copy()

def trim(x, thr_db=-45):
    hop = int(SR * 0.01); n = len(x) // hop
    e = np.array([20 * np.log10(np.sqrt(np.mean(x[i*hop:(i+1)*hop] ** 2)) + 1e-9) for i in range(n)])
    pk = e.max(); idx = np.where(e > pk + thr_db)[0]
    a = max(0, idx[0] - 4) * hop; b = min(len(x), (idx[-1] + 8) * hop)
    y = x[a:b].copy(); f = int(SR * 0.006)
    y[:f] *= np.linspace(0, 1, f); y[-f * 3:] *= np.linspace(1, 0, f * 3)
    return y

def level(x, target=-19.0):
    l = meter.integrated_loudness(x)
    return (x * 10 ** ((target - l) / 20)).astype(np.float32)

def norm_tokens(s):
    return re.sub(r'[^\w\s]', ' ', s.lower().replace('-', ' ')).split()

def words_for(path, text):
    # Whisper is the slow step: cache its words by the exact audio and text, so re-laying a reel only transcribes changed lines
    import hashlib
    h = hashlib.sha1(open(path, 'rb').read() + text.encode()).hexdigest()[:16]
    cache = f'voice/.words/{h}.json'
    if os.path.exists(cache): return json.load(open(cache))
    out = _words_for(path, text)
    os.makedirs('voice/.words', exist_ok=True); json.dump(out, open(cache, 'w'), ensure_ascii=False)
    return out

def _words_for(path, text):
    r = mlx_whisper.transcribe(path, path_or_hf_repo='mlx-community/whisper-large-v3-mlx', language=R.get('language', 'vi'), word_timestamps=True,
                               initial_prompt=R.get('whisper_prompt', ''))
    ww = [w for s in r['segments'] for w in s['words']]
    hyp = [(re.sub(r'[^\w]', '', w['word'].lower()), w['start'], w['end']) for w in ww]
    hyp = [h for h in hyp if h[0]]
    disp = text.split()
    sub = []  # (display index, subtoken)
    for i, w in enumerate(disp):
        for t in norm_tokens(w): sub.append((i, t))
    sm = difflib.SequenceMatcher(a=[t for _, t in sub], b=[h[0] for h in hyp], autojunk=False)
    st = [None] * len(disp); en = [None] * len(disp)
    for op, i1, i2, j1, j2 in sm.get_opcodes():
        if op == 'equal' or (op == 'replace' and (i2 - i1) == (j2 - j1)):
            for k in range(i2 - i1):
                di = sub[i1 + k][0]; h = hyp[j1 + k]
                st[di] = h[1] if st[di] is None else min(st[di], h[1]); en[di] = h[2] if en[di] is None else max(en[di], h[2])
        elif op == 'replace':
            ds = sorted(set(sub[k][0] for k in range(i1, i2)))
            a, b = hyp[j1][1], hyp[j2 - 1][2]
            L = sum(len(disp[k]) for k in ds); acc = 0
            for k in ds:
                s0 = a + (b - a) * acc / L; acc += len(disp[k]); s1 = a + (b - a) * acc / L
                st[k] = s0 if st[k] is None else st[k]; en[k] = s1 if en[k] is None else en[k]
    # interpolate gaps
    dur = len(load(path)) / SR
    known = [i for i in range(len(disp)) if st[i] is not None]
    for i in range(len(disp)):
        if st[i] is None:
            prev = max([k for k in known if k < i], default=None); nxt = min([k for k in known if k > i], default=None)
            a = en[prev] if prev is not None else 0.0; b = st[nxt] if nxt is not None else dur
            cnt = (nxt if nxt is not None else len(disp)) - (prev if prev is not None else -1) - 1
            pos = i - (prev if prev is not None else -1)
            st[i] = a + (b - a) * (pos - 1) / cnt; en[i] = a + (b - a) * pos / cnt
    return [{'w': disp[i], 's': round(float(st[i]), 3), 'e': round(float(max(en[i], st[i] + 0.05)), 3)} for i in range(len(disp))]

# word pairs a caption line never splits (Vietnamese); reel.json "compounds" adds the topic's own
COMPOUNDS = set("""cập nhật|an toàn|điện thoại|mã độc|ngân hàng|mật khẩu|tin nhắn|hình ảnh|phần mềm|công cụ|tấn công|kẻ gian|lừa đảo|điều hành|hệ điều|lỗ hổng|trang web|cài đặt|đường link|giao dịch|chuyển tiền|bình thường|nhân viên|bảo mật|rủi ro|thiết bị|dịch vụ|tiền số|tác dụng|hiểu sai|đăng nhập|tự động|kiểm tra|bản vá|màn hình|vài giây|chính thức|liên hệ|cảnh báo|khách hàng|người dùng|xâm nhập|âm thầm|ghi nhận|tổ chức|sử dụng|ứng dụng|đơn giản|lây được|tiêm phòng|hình dung|con trai|cuối tuần|năm mươi|ba mươi|kẻ khác|tuyệt đối|chắc chắn|giả danh|vô tình|chút nào|thật sự|vẫn còn|còn nguyên|hằng ngày|mã tấn|mỗi lần|lớp khóa|cánh cửa|đường vòng|nhắm thẳng|bảo vệ|lá chắn|cảnh kẻ|tiếp tục|thời gian|cô chú|anh chị|bố mẹ|ông bà|thông tin|dữ liệu|xác nhận|hệ thống|phiên bản|nguy hiểm|tài khoản|hôm nay|màu xanh|các nút|cắm sạc|bật wi|wi fi|app store|dark sword|bộ công|thứ nhất|thứ hai|trong nền|cái thứ|có thể|không hề|bấm vào|lấy mất|người lạ|dùng để|đọc tin|báo gì|vào được|chạy tốt|để sau|lấy đi|rơi vào|tay kẻ|nằm ở|của máy|xưng là|máy chưa|chưa cập|đã bị|bị lấy|bị gài|gài bẫy|gài mã|cài bẫy|cài sẵn|vô tác|hay dùng|bao giờ|đừng bao|làm theo|hay không|giúp mình|ai gửi|đừng bấm|bấm vào|kiểm tra|nhân viên|xưng là|mã độc|chèn mã|có nghĩa|nghĩa là|không có|đăng nhập app|trục trặc|mà vẫn|lộ ảnh|lộ mật|ảnh riêng|tiêm phòng|đúng hay|hay sai|cầm máy|kẻ gian|link lạ|chạy bình|cảnh báo|cũng có|lấy ảnh|một máy|mười iphone|dù không|đã tiêm|trong iphone|lấy mật|vẫn chạy|thể lộ|qua trang|sao chép|bấm thêm|ảnh đã|đã ẩn|nhật của|của apple|kiểu tấn|chặn được|iphone cũ""".split('|'))

COMPOUNDS |= set(R.get('compounds', []))

def _bare(w):
    return re.sub(r'[^\w]', '', w.lower())

# a caption line never ends on a word that leads into what follows ("nếu", "là", "của" ...)
LEADS = set('nếu là và của rồi dù thì về đã bảo mà hay với cho khi để bị cả không các những một đang sẽ cũng'.split())
def chunks(words, maxc=24):
    """split a line's words into one-line caption chunks: clauses first, then balanced splits that never break a compound"""
    def L(ws): return len(' '.join(re.sub(r'[,.:;]$', '', x['w']) for x in ws))
    clauses = []; cur = []
    for i, w in enumerate(words):
        cur.append(w)
        nxt = words[i + 1] if i + 1 < len(words) else None
        if re.search(r'[.:?!]$', w['w']) or (re.search(r',$', w['w'])) or (nxt and nxt['s'] - w['e'] > 0.42):
            clauses.append(cur); cur = []
    if cur: clauses.append(cur)
    # merge tiny clauses into neighbours when the result fits
    merged = []
    for c in clauses:
        open_end = merged and not re.search(r'[.?!]$', merged[-1][-1]['w'])
        # a one- or two-word clause never stands alone: it joins its neighbour, and a long result is split again below
        if open_end and ((len(c) <= 2 or len(merged[-1]) <= 2) and L(merged[-1] + c) <= maxc or len(merged[-1]) <= 2):
            merged[-1] = merged[-1] + c
        else:
            merged.append(c)
    out = []
    for c in merged:
        n = len(c)
        if L(c) <= maxc + 2:
            parts = [c]
        else:
            # DP over split points
            import math
            best = {0: (0.0, [])}
            for j in range(1, n + 1):
                for i in range(max(0, j - 9), j):
                    if i not in best: continue
                    seg = c[i:j]; ln = L(seg)
                    if ln > maxc + 2: continue
                    cost = best[i][0] + (maxc - ln) ** 2 * 0.02 + (30 if len(seg) == 1 else 0) + (12 if len(seg) == 2 and j < n else 0)
                    if j < n and f"{_bare(c[j-1]['w'])} {_bare(c[j]['w'])}" in COMPOUNDS: cost += 60
                    if j < n and _bare(c[j-1]['w']) in LEADS: cost += 40
                    if j < n and j - 2 >= 0 and f"{_bare(c[j-2]['w'])} {_bare(c[j-1]['w'])} {_bare(c[j]['w'])}" in COMPOUNDS: cost += 60
                    if j not in best or cost < best[j][0]: best[j] = (cost, best[i][1] + [(i, j)])
            parts = [c[i:j] for i, j in best[n][1]] if n in best else [c]
        for p in parts:
            out.append({'text': ' '.join(w['w'] for w in p), 's': p[0]['s'], 'e': p[-1]['e'], 'words': list(p)})
    return out

def breathe(x, ws, at, want):
    """give each sentence break in `at` (index of the word that ends the sentence) at least `want` seconds of real silence: the
    gap is measured on the audio (quieter than 45 dB under the take's peak) and the missing time is inserted at its quietest
    point, before any breath the narrator takes; the words after each insert move with it"""
    hop = int(SR * 0.01); n = len(x) // hop
    e = np.array([20 * np.log10(np.sqrt(np.mean(x[i*hop:(i+1)*hop] ** 2)) + 1e-9) for i in range(n)]); quiet = e < e.max() - 45
    cuts = []
    for k in at:
        a, b = int((ws[k]['e'] - 0.15) * 100), min(n, int((ws[k + 1]['s'] + 0.15) * 100))
        run, best, i = 0, (0, a), a
        for i in range(a, b):
            run = run + 1 if quiet[i] else 0
            if run > best[0]: best = (run, i - run + 1)
        add = want - best[0] / 100
        if add > 0: cuts.append((int((best[1] + best[0] // 2 if best[0] else a + int(np.argmin(e[a:b]))) * hop), add, k))
    out, prev, f = [], 0, int(SR * 0.005)
    for c, add, k in cuts:
        seg = x[prev:c].copy(); seg[-f:] *= np.linspace(1, 0, f)
        if prev: seg[:f] *= np.linspace(0, 1, f)
        out += [seg, np.zeros(int(add * SR), dtype=np.float32)]; prev = c
        for w in ws[k + 1:]: w['s'] = round(w['s'] + add, 3); w['e'] = round(w['e'] + add, 3)
    tail = x[prev:].copy()
    if prev: tail[:f] *= np.linspace(0, 1, f)
    return np.concatenate(out + [tail]).astype(np.float32), ws

def build():
    """the narrator one passage (one continuous take) at a time; a line inside a passage keeps the narrator's own pause
    before it, and reel.json "gaps" sets the pauses between takes ("before": {line id: seconds}, default 0.45)"""
    L = R['lines']
    t = G.get('lead', 0.3); lines = []; caps = []; vo = np.zeros(int(SR * 300), dtype=np.float32)
    first = next((i for i, l in enumerate(L) if l['id'] == G.get('breath_from')), 0)
    for i0, run in passages(L):
        name = pid(run); src = PICKS.get(name)
        if not src or not os.path.exists(src): sys.exit(f'no recorded take for passage {name}: run tools/record.py')
        x = level(trim(load(src)))
        if i0 > 0: t += G.get('before', {}).get(run[0]['id'], 0.45)
        lp = f"public/audio/lines/{name}.wav"; sf.write(lp, x, SR, subtype='FLOAT')
        ws = words_for(lp, ' '.join(l['text'] for l in run))
        if G.get('breath'):
            # silence after every sentence that leads into line "breath_from" or a later one
            at, k = [], 0
            for j, l in enumerate(run):
                n = len(l['text'].split())
                at += [k + m for m in range(n) if re.search(r'[.?!]$', ws[k + m]['w']) and k + m + 1 < len(ws) and (m < n - 1 and i0 + j >= first or m == n - 1 and i0 + j + 1 >= first)]
                k += n
            x, ws = breathe(x, ws, at, G['breath']); sf.write(lp, x, SR, subtype='FLOAT')
        for w in ws: w['s'] = round(w['s'] + t, 3); w['e'] = round(w['e'] + t, 3)
        a = int(t * SR); vo[a:a + len(x)] += x
        k = 0; end = round(t + len(x) / SR, 3)
        for j, l in enumerate(run):
            lw = ws[k:k + len(l['text'].split())]; k += len(lw)
            last = j == len(run) - 1
            lines.append({'id': l['id'], 'text': l['text'], 'start': round(t, 3) if j == 0 else lw[0]['s'], 'end': end if last else min(round(lw[-1]['e'] + 0.12, 3), ws[k]['s']),
                          'words': lw, 'file': lp.replace('public/', '')})
            caps += chunks(lw)
        t += len(x) / SR
    outro = round(t + G.get('outro_gap', 1.0), 3); total = round(outro + G.get('outro_len', 4.3), 3)
    sf.write('public/audio/vo.wav', vo[:int(total * SR)], SR, subtype='FLOAT')
    data = {'id': R['id'], 'fps': 30, 'width': 1080, 'height': 1920, 'duration': total, 'lines': lines, 'captions': caps, 'outro': outro}
    json.dump(data, open('src/data/reel.json', 'w'), ensure_ascii=False, indent=1)
    print(R['id'], f'{total:.1f}s', len(lines), 'lines', len(caps), 'captions', flush=True)

build()
