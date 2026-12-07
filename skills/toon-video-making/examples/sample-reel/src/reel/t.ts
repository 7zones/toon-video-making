// Every moment of this reel, keyed to a word of src/data/reel.json (no hard-coded seconds). Reactions land 2 frames
// before their word: k(line, word, fallback fraction of the line, nth occurrence). A word that comes back in a later
// line carries that line's letter (bAnh, dMay...). Pure numbers only: the sound cues read this file too.
import d from "../data/reel.json";
import { ReelData } from "../lib/timeline";
import { keyer } from "../engine/t";

export const D = d as unknown as ReelData;
const { s, e, k } = keyer(D);

export const T = {
  // a: the hook on the pier at dusk: the phone slips out of his hand ("đánh rơi"), hits the water ("lần"), the photos
  // tied to it strain in the air ("ảnh trong iPhone") and are pulled under one by one ("có thể mất hết")
  aStart: s("a"), roi: k("a", "rơi", 0.12), lan: k("a", "lần", 0.18), aAnh: k("a", "ảnh", 0.27), cuaBan: k("a", "của", 0.43),
  coThe: k("a", "có", 0.54), the: k("a", "thể", 0.57), aMat: k("a", "mất", 0.63), het: k("a", "hết", 0.68),
  neu: k("a", "nếu", 0.73), saoLuu: k("a", "sao", 0.89), aEnd: e("a"),
  // b: under the water: the photos live only in that phone; it lands on the bed, its screen dies, they go one by one
  bStart: s("b"), chiNam: k("b", "chỉ", 0.15), chiec: k("b", "chiếc", 0.28), bMay: k("b", "máy", 0.44, 1), bRoi: k("b", "rơi", 0.51),
  nuoc: k("b", "nước", 0.6), layMat: k("b", "lấy", 0.68), bThi: k("b", "thì", 0.75), bAnh: k("b", "ảnh", 0.76, 1),
  cung: k("b", "cũng", 0.81), bThe: k("b", "thể", 0.86), bMat: k("b", "mất", 0.89, 1), theo: k("b", "theo", 0.93), bEnd: e("b"),
  // c: the turn (morning, back on the pier): with Ảnh iCloud on, every photo he takes gets a copy up in the cloud
  cStart: s("c"), daBat: k("c", "bật", 0.11), cAnh: k("c", "ảnh", 0.15), chup: k("c", "chụp", 0.36), tam: k("c", "tấm", 0.44),
  luc: k("c", "lúc", 0.52), mang: k("c", "mạng", 0.59), tu: k("c", "tự", 0.7), luu: k("c", "lưu", 0.75), them: k("c", "thêm", 0.77),
  ban: k("c", "bản", 0.83), cLen: k("c", "lên", 0.88), cEnd: e("c"),
  // d: the phone goes into the lake again; the copies stay up there; he signs in on another phone and they come down
  dStart: s("d"), du: k("d", "dù", 0.09), dMay: k("d", "máy", 0.14), dMat: k("d", "mất", 0.2), chiCan: k("d", "chỉ", 0.31),
  dang: k("d", "đăng", 0.39), cuaMinh: k("d", "của", 0.54), tren: k("d", "trên", 0.64), khac: k("d", "khác", 0.74),
  lai: k("d", "lại", 0.8), xem: k("d", "xem", 0.84), dAnh: k("d", "ảnh", 0.92), dEnd: e("d"),
  // e: where the switch is (real iPhone screens): Cài đặt, your name, iCloud, Ảnh, Đồng bộ hóa iPhone này
  eStart: s("e"), mo: k("e", "mở", 0.14), cai: k("e", "cài", 0.18), ten: k("e", "tên", 0.31), eCloud: k("e", "icloud", 0.48),
  eAnh: k("e", "ảnh", 0.65), roiBat: k("e", "bật", 0.74, 1), dong: k("e", "đồng", 0.78), nay: k("e", "này", 0.9), eLen: k("e", "lên", 0.95), eEnd: e("e"),
  // f: do it today
  fStart: s("f"), fBat: k("f", "bật", 0.09), homNay: k("f", "hôm", 0.22), dung: k("f", "đừng", 0.45), fMat: k("f", "mất", 0.6),
  tiec: k("f", "tiếc", 0.86), fEnd: e("f"),
  // the closing card (its line is on the card, not spoken)
  outro: D.outro, close: D.outro + 0.55, end: D.duration,
  /** the hook's headline leaves once its words have been said ("mất hết"); the captions take over on "nếu" */
  headOut: k("a", "nếu", 0.73) + 0.12,
};
