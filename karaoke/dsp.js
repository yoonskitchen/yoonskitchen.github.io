// 음정 분석과 보정(작업자 스레드). 소리는 모두 44.1kHz 모노.
if (typeof importScripts !== 'undefined') importScripts('fft.js');
const SR = 44100, HOP = 256, FR = SR / HOP;
const hz2m = f => 69 + 12 * Math.log2(f / 440);
let S = null; // 분석 상태

function half(x) { // 22.05kHz로 줄이기
  const K = 31, h = new Float32Array(K); let s = 0;
  for (let i = 0; i < K; i++) { const t = i - 15; h[i] = (t ? Math.sin(Math.PI * t * .46) / (Math.PI * t) : .46) * (.54 - .46 * Math.cos(2 * Math.PI * i / 30)); s += h[i]; }
  const n = x.length >> 1, y = new Float32Array(n);
  for (let i = 0; i < n; i++) { let a = 0; for (let k = 0; k < K; k++) a += h[k] * (x[2 * i + k - 15] || 0); y[i] = a / s; }
  return y;
}

// YIN 후보 여러 개를 뽑고, 앞뒤가 가장 자연스럽게 이어지는 길을 고른다
function track(x2, prog) {
  const sr = SR / 2, hop = HOP / 2, W = 800, TM = 330, TN = 22, M = 2048, fft = new FFT(M), n = Math.floor(x2.length / hop);
  const re = new Float64Array(M), im = new Float64Array(M), d = new Float32Array(TM + 2), rms = new Float32Array(n), cands = [];
  for (let i = 0; i < n; i++) {
    const s = i * hop - (W >> 1) - 80; re.fill(0); im.fill(0);
    let e0 = 0, e = 0;
    for (let k = 0; k < W + TM + 1; k++) { const v = x2[s + k] || 0; if (k < W) { re[k] = v; e0 += v * v; } im[k] = v; }
    rms[i] = Math.sqrt(e0 / W);
    const c = []; cands.push(c);
    if (rms[i] < 1e-4) continue;
    const buf = Float32Array.from(im.subarray(0, W + TM + 2));
    fft.run(re, im);
    const pr = new Float64Array(M), pi = new Float64Array(M);
    for (let k = 0; k < M; k++) { const g = (M - k) % M, ar = (re[k] + re[g]) / 2, ai = (im[k] - im[g]) / 2, br = (im[k] + im[g]) / 2, bi = (re[g] - re[k]) / 2; pr[k] = ar * br + ai * bi; pi[k] = -(ar * bi - ai * br); }
    fft.run(pr, pi);
    e = e0; let cum = 0; d[0] = 1;
    for (let t = 1; t <= TM; t++) { e += buf[W + t - 1] ** 2 - buf[t - 1] ** 2; const v = Math.max(0, e0 + e - 2 * pr[t] / M); cum += v; d[t] = cum ? v * t / cum : 1; }
    for (let t = TN; t < TM; t++) if (d[t] < .55 && d[t] <= d[t - 1] && d[t] < d[t + 1]) {
      const a = d[t - 1], b = d[t], g = d[t + 1], den = a - 2 * b + g, tt = t + (den ? .5 * (a - g) / den : 0);
      c.push([sr / tt, b + .02 * Math.log2(tt / TN)]);
    }
    c.sort((a, b) => a[1] - b[1]); c.length = Math.min(c.length, 5);
    if (prog && !(i % 2000)) prog(i / n);
  }
  const loud = Float32Array.from(rms).sort()[Math.floor(n * .95)] || 1, gate = loud * .03;
  let prev = [[0, 0]]; const back = [];
  for (let i = 0; i < n; i++) {
    const cur = [[0, .32 + (rms[i] < gate ? -1 : 0)], ...cands[i]], b = [], next = [];
    for (const [f, cost] of cur) {
      let best = 1e9, bi = 0;
      prev.forEach(([pf, pc], j) => { const tr = f && pf ? Math.min(1.2, .9 * Math.abs(Math.log2(f / pf))) : f || pf ? .16 : 0; if (pc + tr < best) { best = pc + tr; bi = j; } });
      next.push([f, best + cost]); b.push(bi);
    }
    const m = Math.min(...next.map(a => a[1])); next.forEach(a => a[1] -= m);
    back.push([cur, b]); prev = next;
  }
  const f0 = new Float32Array(n); let j = 0; prev.forEach((a, k) => { if (a[1] < prev[j][1]) j = k; });
  for (let i = n - 1; i >= 0; i--) { f0[i] = back[i][0][j][0]; j = back[i][1][j]; }
  for (let i = 0; i < n;) { if (!f0[i]) { i++; continue; } let k = i; while (k < n && f0[k]) k++; if (k - i < 9) f0.fill(0, i, k); i = k; } // 50ms보다 짧은 소리는 버림
  return { f0, rms, loud };
}

// 반주의 음 분포: 조율, 조성, 구간별 화음
function harmony(x2) {
  const M = 8192, hop = 4096, sr = SR / 2, fft = new FFT(M), n = Math.max(1, Math.floor((x2.length - M) / hop) + 1), re = new Float64Array(M), im = new Float64Array(M), mag = new Float32Array(M / 2);
  const peaks = []; let cx = 0, cy = 0;
  for (let i = 0; i < n; i++) {
    for (let k = 0; k < M; k++) { re[k] = (x2[i * hop + k] || 0) * (.5 - .5 * Math.cos(2 * Math.PI * k / M)); im[k] = 0; }
    fft.run(re, im); for (let k = 0; k < M / 2; k++) mag[k] = Math.hypot(re[k], im[k]);
    const p = []; peaks.push(p);
    for (let k = 30; k < 800; k++) if (mag[k] > mag[k - 1] && mag[k] >= mag[k + 1] && mag[k] > .05) {
      const a = Math.log(mag[k - 1] + 1e-9), b = Math.log(mag[k] + 1e-9), g = Math.log(mag[k + 1] + 1e-9), f = (k + .5 * (a - g) / (a - 2 * b + g)) * sr / M, m = hz2m(f), w = Math.sqrt(mag[k]);
      p.push([m, w]); const th = 2 * Math.PI * m; cx += w * Math.cos(th); cy += w * Math.sin(th);
    }
  }
  const tune = cx || cy ? Math.atan2(cy, cx) / (2 * Math.PI) : 0, sum = new Float32Array(12);
  const chroma = peaks.map(p => { const c = new Float32Array(12); for (const [m, w] of p) { const q = m - tune, r = Math.round(q), g = w * Math.max(0, 1 - 2 * Math.abs(q - r)); c[(r % 12 + 12) % 12] += g; } const mx = Math.max(...c, 1e-9); for (let k = 0; k < 12; k++) { c[k] /= mx; sum[k] += c[k]; } return c; });
  return { tune, sum, chroma, hop: hop * 2 };
}
const MAJ = [6.35, 2.23, 3.48, 2.33, 4.38, 4.09, 2.52, 5.19, 2.39, 3.66, 2.29, 2.88], MIN = [6.33, 2.68, 3.52, 5.38, 2.6, 3.53, 2.54, 4.75, 3.98, 2.69, 3.34, 3.17], DEG = [0, 2, 4, 5, 7, 9, 11];
function findKey(h) {
  const corr = (p, r) => { let a = 0, b = 0, c = 0, mh = 0, mp = 0; for (let i = 0; i < 12; i++) { mh += h[i] / 12; mp += p[i] / 12; } for (let i = 0; i < 12; i++) { const u = h[(i + r) % 12] - mh, v = p[i] - mp; a += u * v; b += u * u; c += v * v; } return a / Math.sqrt(b * c + 1e-9); };
  let best = [-2, 0, 0]; for (let r = 0; r < 12; r++) { const a = corr(MAJ, r), b = corr(MIN, r); if (a > best[0]) best = [a, r, 0]; if (b > best[0]) best = [b, (r + 3) % 12, 1]; }
  return { root: best[1], minor: best[2] }; // root는 언제나 나란한 장조의 으뜸음
}
const inKey = (n, root) => DEG.includes(((n - root) % 12 + 12) % 12);

function makeNotes(root) { // 부른 음마다 "원래 내려던 음"을 짐작한다. root -1은 반음 모두
  const { p, n, har } = S, LO = 34, HI = 88, K = HI - LO, notes = [];
  for (let i = 0; i < n;) {
    if (!p[i]) { i++; continue; }
    let e = i; while (e < n && p[e]) e++;
    const L = e - i; let c = new Float32Array(K); const bk = new Uint8Array(L * K);
    for (let t = 0; t < L; t++) {
      const ch = har.chroma[Math.min(har.chroma.length - 1, Math.floor((i + t) * HOP / har.hop))]; let m = 1e9, mi = 0;
      for (let k = 0; k < K; k++) if (c[k] < m) { m = c[k]; mi = k; }
      const c2 = new Float32Array(K);
      for (let k = 0; k < K; k++) {
        const stay = c[k] <= m + 9, note = k + LO;
        bk[t * K + k] = stay ? k : mi;
        c2[k] = (stay ? c[k] : m + 9) - m + Math.min(4, Math.abs(p[i + t] - note)) + (root < 0 || inKey(note, root) ? 0 : .45) + (ch ? .3 * (1 - ch[note % 12]) : 0);
      }
      c = c2;
    }
    let k = 0; for (let q = 1; q < K; q++) if (c[q] < c[k]) k = q;
    const path = new Int16Array(L); for (let t = L - 1; t >= 0; t--) { path[t] = k + LO; k = bk[t * K + k]; }
    for (let t = 0; t < L;) { let u = t; while (u < L && path[u] === path[t]) u++; const a = Array.from(p.subarray(i + t, i + u)).sort((x, y) => x - y); notes.push({ s: i + t, e: i + u, m: path[t], auto: path[t], sung: a[a.length >> 1] }); t = u; }
    i = e;
  }
  return notes;
}

function curve(par, notes, shift = 0) { // 프레임마다 얼마나 올리고 내릴지(반음)
  const { p, n } = S, c = new Float32Array(n), on = new Float32Array(n);
  for (const nt of notes) {
    if (nt.off) { if (!shift) on.fill(1, nt.s, nt.e); continue; }
    const r = 14; let sum = 0, cnt = 0, a = nt.s, b = nt.s; // 음 안에서만 평균을 내 떨림(비브라토)을 가려냄
    for (let i = nt.s; i < nt.e; i++) {
      while (b < nt.e && b <= i + r) { sum += p[b++]; cnt++; } while (a < i - r) { sum -= p[a++]; cnt--; }
      const mid = sum / cnt, tgt = nt.m + (shift ? harm(nt.m, shift, S.root) : 0);
      let v = par.amount * (tgt - mid) - par.amount * (1 - par.vib) * (p[i] - mid);
      if (nt.m !== nt.auto || shift) v = (tgt - mid) - par.amount * (1 - par.vib) * (p[i] - mid);
      c[i] = Math.max(-12, Math.min(12, v)); on[i] = 1;
    }
  }
  const g = Math.max(.6, par.speed / 1000 * FR / 2), R = Math.ceil(g * 2.5), out = new Float32Array(n);
  for (let i = 0; i < n; i++) if (on[i]) { let s = 0, w = 0; for (let k = -R; k <= R; k++) { const j = i + k; if (j < 0 || j >= n || !on[j]) continue; const q = Math.exp(-.5 * (k / g) ** 2); s += q * c[j]; w += q; } out[i] = s / w; }
  return { c: out, on };
}
function harm(m, steps, root) { // 조성 안에서 몇 칸 위(3도 화음)
  if (root < 0) return 4; let k = m, left = steps; while (left > 0) { k++; if (inKey(k, root)) left--; } return k - m;
}

// 음의 주기마다 표시
function marks() {
  const { x, f0, n } = S, pos = [], per = [], vo = [], N = x.length; let t = 0;
  const lp = new Float32Array(N); { let a = 0, b = 0; for (let i = 0; i < N; i++) { a += .12 * (x[i] - a); b += .12 * (a - b); lp[i] = b; } }
  const F = s => Math.min(n - 1, Math.max(0, Math.round(s / HOP)));
  while (t < N) {
    const f = f0[F(t)];
    if (!f) { pos.push(t); per.push(HOP); vo.push(0); t += HOP; continue; }
    let T = SR / f;
    if (!vo.length || !vo[vo.length - 1]) { let best = -1, bi = t; for (let i = Math.floor(t); i < t + T && i < N; i++) { const v = Math.abs(lp[i]); if (v > best) { best = v; bi = i; } } t = bi; }
    else {
      const a = Math.round(pos[pos.length - 1]), q = Math.round(a + T), R = Math.max(2, Math.round(T * .1)), W = Math.round(T * .6), sc = []; let bi = 0;
      for (let r = -R - 1; r <= R + 1; r++) { let s = 0, e = 1e-9; for (let k = -W; k <= W; k += 2) { const u = lp[a + k] || 0, v = lp[q + r + k] || 0; s += u * v; e += v * v; } sc.push(s / Math.sqrt(e)); }
      bi = 1; for (let k = 2; k < sc.length - 1; k++) if (sc[k] > sc[bi]) bi = k;
      const d = sc[bi - 1] - 2 * sc[bi] + sc[bi + 1], fr = d < 0 ? Math.max(-.5, Math.min(.5, .5 * (sc[bi - 1] - sc[bi + 1]) / d)) : 0;
      t = q + bi - R - 1 + fr;
    }
    pos.push(t); per.push(T); vo.push(1); t += T;
  }
  return { pos, per, vo };
}
const TAPS = 8, PH = 128, SINC = new Float32Array((PH + 1) * TAPS * 2);
for (let p = 0; p <= PH; p++) for (let k = 0; k < 2 * TAPS; k++) { const t = k - TAPS + 1 - p / PH; SINC[p * 2 * TAPS + k] = Math.abs(t) >= TAPS ? 0 : (t ? Math.sin(Math.PI * t) / (Math.PI * t) : 1) * (.5 + .5 * Math.cos(Math.PI * t / TAPS)); }
function read(x, t) { const i = Math.floor(t), p = Math.round((t - i) * PH) * 2 * TAPS; let s = 0; for (let k = 0; k < 2 * TAPS; k++) s += (x[i + k - TAPS + 1] || 0) * SINC[p + k]; return s; }

// 주기 단위로 잘라 다시 붙이기(TD-PSOLA). 음높이만 바뀌고 목소리 색은 그대로 남는다
function psola(cv) {
  const { x, n } = S, { pos, per, vo } = S.mk, N = x.length, y = new Float32Array(N), w = new Float32Array(N); let k = 0, t = pos[0] || 0;
  while (k < pos.length) {
    while (k + 1 < pos.length && Math.abs(pos[k + 1] - t) <= Math.abs(pos[k] - t)) k++;
    if (t > pos[pos.length - 1] + HOP) break;
    const a = pos[k], l = k ? Math.max(8, a - pos[k - 1]) : per[k], r = k + 1 < pos.length ? Math.max(8, pos[k + 1] - a) : per[k], d = a - t;
    const i0 = Math.max(0, Math.ceil(t - l)), i1 = Math.min(N - 1, Math.floor(t + r)), whole = Math.abs(d - Math.round(d)) < 1e-6;
    for (let i = i0; i <= i1; i++) { const u = i - t, g = .5 + .5 * Math.cos(Math.PI * (u < 0 ? u / l : u / r)); y[i] += g * (whole ? x[i + Math.round(d)] || 0 : read(x, i + d)); w[i] += g; }
    if (vo[k]) { const f = Math.min(n - 1, Math.round(a / HOP)); let nt = t + r / 2 ** (cv.c[f] / 12); if (k + 1 < pos.length && !vo[k + 1]) { if (nt >= pos[k + 1] - 4) nt = Math.max(pos[k + 1], t + 8); } t = nt; }
    else { if (k + 1 >= pos.length) break; const nx = pos[k + 1]; t = nx > t ? nx : t + HOP; }
  }
  for (let i = 0; i < N; i++) y[i] = w[i] > .05 ? y[i] / w[i] : x[i] * (1 - w[i] / .05);
  return y;
}

function polish(y, gateOn) { // 소리 고르기, 쉬는 곳 잡음 줄이기, 치찰음 누르기
  const { rms, loud, f0, n } = S, N = y.length, g = new Float32Array(n + 1); let lev = 0, e = 0;
  for (let i = 0; i < n; i++) {
    const r = rms[i] / loud; if (f0[i] && r > .08) lev += .012 * (Math.max(-7, Math.min(5, -7 - 20 * Math.log10(r))) * .6 - lev);
    let a = 10 ** (lev / 20); if (gateOn && r < .1) a *= Math.max(.12, (r / .1) ** 1.5); e += (a > e ? .25 : .05) * (a - e); g[i] = e;
  }
  g[n] = g[n - 1] || 1; let z1 = 0, hp = 0, he = 0, le = 0;
  for (let i = 0; i < N; i++) {
    const f = i / HOP, k = Math.min(n - 1, f | 0), a = g[k] + (g[k + 1] - g[k]) * (f - k), v = y[i];
    z1 += .52 * (v - z1); hp = v - z1; he += .004 * (hp * hp - he); le += .004 * (v * v - le);
    const q = he / (le + 1e-9), ds = q > .25 ? Math.max(.4, Math.sqrt(.25 / q)) : 1; y[i] = (z1 + hp * ds) * a;
  }
  return y;
}

function score(cv, notes) { // 목표 음에서 35센트 안에 든 시간의 비율
  const { p } = S; let ok = 0, all = 0;
  for (const t of notes) { if (t.e - t.s < 14 || t.off) continue; for (let i = t.s + 4; i < t.e - 4; i++) { let s = 0, k = 0; for (let j = Math.max(t.s, i - 14); j <= Math.min(t.e - 1, i + 14); j++) { s += p[j] + (cv ? cv.c[j] : 0); k++; } all++; if (Math.abs(s / k - t.m) < .35) ok++; } }
  return all ? Math.round(100 * ok / all) : 0;
}

function analyze(voc, inst, prog) {
  const { f0, rms, loud } = track(half(voc), a => prog(a * .7)), h2 = half(inst), har = harmony(h2), n = f0.length, p = new Float32Array(n);
  for (let i = 0; i < n; i++) p[i] = f0[i] ? hz2m(f0[i]) - har.tune : 0;
  const hist = new Float32Array(12); for (let i = 0; i < n; i++) if (p[i]) hist[(Math.round(p[i]) % 12 + 12) % 12]++;
  const hs = Math.max(...hist, 1), cs = Math.max(...har.sum, 1), mix = new Float32Array(12).map((_, i) => har.sum[i] / cs + .5 * hist[i] / hs);
  S = { x: voc, f0, rms, loud, n, p, har };
  const key = findKey(mix); S.root = key.root; S.mk = marks(); prog(.9);
  const beat = new Float32Array(Math.ceil(inst.length / SR * 30)); // 화면 효과용 박자 세기, 1초에 30개
  { let lp = 0, mx = 1e-6; const st = SR / 30; for (let i = 0; i < beat.length; i++) { let e = 0; for (let k = 0; k < st; k++) { const v = inst[(i * st + k) | 0] || 0; lp += .02 * (v - lp); e += lp * lp; } beat[i] = Math.sqrt(e / st); }
    const on = beat.map((v, i) => Math.max(0, v - (beat[i - 2] ?? v))); for (const v of on) mx = Math.max(mx, v); const srt = Float32Array.from(on).sort(), ref = srt[Math.floor(srt.length * .97)] || mx; let e = 0; for (let i = 0; i < beat.length; i++) { e = Math.max(e * .84, Math.min(1, on[i] / ref)); beat[i] = e; } }
  let bpm = 0; { let b = -1; for (let lag = 10; lag <= 26; lag += .25) { let s = 0; for (let i = 60; i < beat.length; i++) for (let m = 1; m <= 2; m++) { const q = i - lag * m, u = q | 0; if (u >= 0) s += beat[i] * (beat[u] + ((beat[u + 1] || 0) - beat[u]) * (q - u)); } if (s > b) { b = s; bpm = 1800 / lag; } } }
  const level = new Float32Array(beat.length).map((_, i) => Math.min(1, rms[Math.min(n - 1, Math.round(i / 30 * FR))] / loud)), phrases = [];
  for (let i = 0; i < n;) { if (!f0[i]) { i++; continue; } let e = i, q = i; while (q < n && q - e < FR * .32) { if (f0[q]) e = q; q++; } if (e - i > FR * .25) phrases.push([i / FR, e / FR]); i = q; }
  return { key, tune: har.tune, notes: makeNotes(key.root), p, beat, level, bpm, phrases, fr: FR };
}

function render(par, notes) {
  S.root = par.root; const cv = curve(par, notes), voc = polish(psola(cv), par.clean);
  let har = null; if (par.harmony > 0) { const c2 = curve({ ...par, amount: 1 }, notes, 2); har = polish(psola(c2), par.clean); let e = 0; for (let i = 0; i < har.length; i++) { const f = Math.min(S.n - 1, (i / HOP) | 0); e += .002 * ((c2.on[f] ? 1 : 0) - e); har[i] *= e; } }
  const after = new Float32Array(S.n); for (let i = 0; i < S.n; i++) after[i] = S.p[i] ? S.p[i] + cv.c[i] : 0;
  return { voc, har, after, before: score(null, notes), score: score(cv, notes) };
}

if (typeof importScripts !== 'undefined') onmessage = ({ data: m }) => {
  try {
    let r; const prog = v => postMessage({ prog: v });
    if (m.op === 'analyze') r = analyze(m.voc, m.inst, prog);
    if (m.op === 'notes') r = makeNotes(m.root);
    if (m.op === 'render') r = render(m.par, m.notes);
    postMessage({ id: m.id, r }, r.voc ? [r.voc.buffer, r.after.buffer, ...(r.har ? [r.har.buffer] : [])] : []);
  } catch (e) { postMessage({ id: m.id, err: String(e && e.stack || e) }); }
};
if (typeof module !== 'undefined') module.exports = { analyze, render, makeNotes, track, half, get S() { return S; } };
