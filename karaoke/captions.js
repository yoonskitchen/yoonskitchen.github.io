// 알아서 들어가는 자막. 노래의 흐름을 보고 자리를 정하고, 문구는 [한국어, 베트남어, 영어] 묶음에서 고른다
const CAPS = {
  hook: [['오늘은 내가 가수', 'Hôm nay tui là ca sĩ', 'Today I am the singer'], ['끝까지 들어 주세요', 'Nghe tới cuối nha mọi người', 'Stay until the end'], ['노래방 오면 이 노래지', 'Vô karaoke là phải hát bài này', 'My go-to karaoke song'], ['마이크만 잡으면 달라져요', 'Cầm mic là thành người khác liền', 'Give me a mic and watch this']],
  start: [['자, 시작할게요', 'Rồi, bắt đầu nha', 'Okay, here we go'], ['감정 잡는 중', 'Đang lấy cảm xúc nè', 'Getting into the feeling'], ['살짝 떨려요', 'Hơi run xíu', 'A little nervous']],
  high: [['여기가 제일 높아요!', 'Đoạn này cao nhất nè!', 'This is the highest part!'], ['고음 갑니다!', 'Lên nốt cao nha!', 'High note coming!'], ['목아, 버텨 줘', 'Cổ họng ơi, ráng lên!', 'Hang in there, voice!']],
  long: [['어디까지 끌 수 있을까', 'Ngân được tới đâu ta?', 'How long can I hold it?'], ['숨이 모자라요', 'Sắp hết hơi rồi nè', 'Running out of breath']],
  gap: [['잠깐 숨 고르기', 'Nghỉ lấy hơi xíu nha', 'Quick breather'], ['반주 듣는 시간', 'Giờ nghe nhạc xíu nha', 'Enjoying the music for a bit']],
  mid: [['아는 노래면 같이 불러요', 'Biết bài này thì hát chung nha', 'Sing along if you know it'], ['감정이 올라와요', 'Cảm xúc dâng trào rồi', 'Feeling it now'], ['이 부분이 제일 좋아요', 'Mê nhất đoạn này luôn', 'My favourite part'], ['집중한 표정 좀 보세요', 'Nhìn mặt tập trung chưa kìa', 'Look at that focused face'], ['몇 점 나올 것 같아요?', 'Đoán xem được mấy điểm?', 'Guess my score?'], ['노래방은 역시 즐거워요', 'Đi karaoke vui ghê', 'Karaoke is always fun']],
  end: [['몇 점 줄래요? 댓글로 알려 주세요', 'Cho mình mấy điểm? Bình luận nha', 'What score do I get? Comment below'], ['다음엔 무슨 노래 부를까요?', 'Lần sau hát bài gì đây ta?', 'What should I sing next?'], ['좋았으면 하트 눌러 주세요', 'Thấy hay thì thả tim nha', 'Tap the heart if you liked it']],
};
const CAPKIND = { hook: '시작 화면', start: '첫 소절', high: '가장 높은 음', long: '길게 끄는 음', gap: '쉬는 부분', mid: '중간', end: '마무리' };

function capSlots(D, ana, endCut) { // 자리 정하기: { kind, t, e }
  const stop = D - endCut, out = [{ kind: 'hook', t: 0, e: Math.min(6, D) }], LEN = 3.2;
  const put = (kind, t) => { t = Math.max(.2, Math.min(t, stop - LEN)); if (t < 0 || out.some(s => s.kind !== 'hook' && Math.abs(s.t - t) < LEN + 1.6)) return false; out.push({ kind, t, e: Math.min(stop, t + LEN) }); return true; };
  if (D > 7) put('end', stop - LEN - .1);
  if (ana?.notes?.length) {
    const fr = ana.fr, big = ana.notes.filter(n => n.e - n.s > .35 * fr), first = ana.phrases[0];
    const hi = [...big].sort((a, b) => b.auto - a.auto || (b.e - b.s) - (a.e - a.s))[0], lg = [...big].sort((a, b) => (b.e - b.s) - (a.e - a.s))[0];
    if (D > 12 && hi) put('high', hi.s / fr - .3);
    if (D > 12 && first) put('start', first[0] - .2);
    if (D > 16) { let g = null; ana.phrases.forEach(([, e], i) => { const n = ana.phrases[i + 1]; if (n && n[0] - e > 2.5 && (!g || n[0] - e > g[1])) g = [e, n[0] - e]; }); if (g) put('gap', g[0] + .2); }
    if (D > 24 && lg && lg.e - lg.s > .9 * fr) put('long', lg.s / fr + .1);
    let last = 0; for (const [a] of ana.phrases) if (a - last > 8 && put('mid', a)) last = a;
  } else { if (D > 14) put('start', 1); for (let t = 9; t < stop - 8; t += 9.5) put('mid', t); }
  return out.sort((a, b) => a.t - b.t);
}
function capFill(slots, bank, seed, out, ui) { // bank는 AI가 쓴 [뜻, 문구]
  // 자리마다 문구. 같은 문구는 되풀이하지 않는다
  const used = {}; return slots.map(s => { const own = Array.isArray(bank?.[s.kind]) ? bank[s.kind].filter(v => Array.isArray(v) && v.length === 2 && v.every(q => typeof q === 'string')) : [], L = own.length ? [...own, ...CAPS[s.kind]] : CAPS[s.kind], n = used[s.kind] = (used[s.kind] ?? -1) + 1; if (n >= L.length) return null; const k = own.length ? n : (n + seed) % L.length; const v = L[k], at = { ko: 0, vi: 1, en: 2 }; return { ...s, ko: v.length === 3 ? v[at[ui]] : v[0], vi: v.length === 3 ? v[at[out]] : v[1] }; }).filter(Boolean);
}
function drawCaps(x, t, c) {
  const k = (c.caps || []).find(q => q.kind !== 'hook' && t >= q.t && t < q.e && q.text); if (!k) return;
  const u = t - k.t, o = Math.max(0, Math.min(1, u / .22, (k.e - t) / .22)); x.save(); x.globalAlpha = o; x.textAlign = 'center'; x.textBaseline = 'middle';
  const [s, L] = fitFont(x, k.text, F.jua, 66, 760, 2), lh = s * 1.2, w = Math.max(...L.map(l => x.measureText(l).width)) + 76, h = lh * L.length + 40, X = (SAFE.l + SAFE.r) / 2, Y = SAFE.bottom - h + (1 - Math.min(1, u / .22)) * 16;
  x.fillStyle = k.kind === 'high' ? '#ffd23e' : '#fff'; x.beginPath(); x.roundRect(X - w / 2, Y, w, h, 34); x.fill(); x.fillStyle = '#221013'; L.forEach((l, i) => x.fillText(l, X, Y + 20 + lh * (i + .5) + s * .06)); x.restore();
}
