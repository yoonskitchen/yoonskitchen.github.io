// 목소리에 울림과 색을 입히고 반주와 섞는다. 미리 듣기와 저장이 같은 결과를 쓴다.
const RATE = 44100;
const OAC = window.OfflineAudioContext || window.webkitOfflineAudioContext;
function toBuf(ctx, chs, rate = RATE) { const b = ctx.createBuffer(chs.length, chs[0].length, rate); chs.forEach((c, i) => b.copyToChannel(c, i)); return b; }

async function resample(chs, from) {
  if (from === RATE) return chs;
  const n = Math.round(chs[0].length * RATE / from), c = new OAC(2, n, RATE), s = c.createBufferSource(); s.buffer = toBuf(c, chs, from); s.connect(c.destination); s.start();
  const r = await c.startRendering(); return [r.getChannelData(0), r.getChannelData(1)];
}
function hall(ctx, sec) { // 공연장 울림
  const n = Math.floor(sec * RATE), b = ctx.createBuffer(2, n, RATE); let seed = 7; const r = () => (seed = (seed * 16807) % 2147483647) / 1073741823 - 1;
  for (let ch = 0; ch < 2; ch++) { const d = b.getChannelData(ch); let lp = 0; for (let i = 0; i < n; i++) { const t = i / RATE, a = Math.exp(-6.9 * t / sec) * Math.min(1, t / .012), k = .55 * Math.exp(-2.2 * t / sec) + .08; lp += k * (r() - lp); d[i] = lp * a; } }
  return b;
}
async function vocalBus(voc, har, fx, bpm) {
  const n = voc.length, c = new OAC(2, n, RATE), N = (t, o) => Object.assign(c['create' + t](), {}, o), src = N('BufferSource'); src.buffer = toBuf(c, [voc]);
  const eq = (type, f, g, q = .8) => { const b = c.createBiquadFilter(); b.type = type; b.frequency.value = f; b.gain.value = g; b.Q.value = q; return b; };
  const gain = v => { const g = c.createGain(); g.gain.value = v; return g; }, chain = (...a) => { a.reduce((p, q) => (p.connect(q), q)); return a[a.length - 1]; };
  const comp = c.createDynamicsCompressor(); comp.threshold.value = -24; comp.ratio.value = 3.2; comp.attack.value = .006; comp.release.value = .14; comp.knee.value = 10;
  const v = chain(src, eq('highpass', 95, 0, .7), eq('peaking', 280, -3.5), eq('peaking', 3200, 3.5 * fx.air, .7), eq('highshelf', 8000, 5 * fx.air), comp, gain(.5)); v.connect(c.destination);
  const side = (node, ms, pan, g, mod = 0) => { const d = c.createDelay(1), p = c.createStereoPanner(); d.delayTime.value = ms / 1000; p.pan.value = pan; if (mod) { const o = c.createOscillator(), m = gain(mod / 1000); o.frequency.value = pan > 0 ? .31 : .23; o.connect(m); m.connect(d.delayTime); o.start(); } return chain(node, d, p, gain(g)); };
  const send = gain(1); v.connect(send);
  if (fx.double > 0) for (const s of [-1, 1]) side(v, 18 + 5 * s, .85 * s, fx.double * .55, 2.4).connect(c.destination);
  if (har) { const h = N('BufferSource'); h.buffer = toBuf(c, [har]); const w = chain(h, eq('highpass', 180, 0, .7), eq('peaking', 350, -4), eq('highshelf', 6000, 3), gain(.8)); for (const s of [-1, 1]) { const q = side(w, 16 + 6 * s, .7 * s, fx.harmony * .7, 1.8); q.connect(c.destination); q.connect(send); } h.start(); }
  if (fx.reverb > 0) { const cv = c.createConvolver(), d = c.createDelay(.1); d.delayTime.value = .028; cv.buffer = hall(c, 1.2 + 1.9 * fx.reverb); chain(send, d, cv, eq('highpass', 260, 0, .7), gain(fx.reverb * 1.1)).connect(c.destination); }
  if (fx.echo > 0) { let t = 45 / bpm; while (t > .5) t /= 2; while (t < .22) t *= 2; const d = c.createDelay(1), f = eq('lowpass', 3600, 0, .7), fb = gain(.34); d.delayTime.value = t; chain(send, d, f, gain(fx.echo * .55)).connect(c.destination); f.connect(fb); fb.connect(d); }
  src.start(); const r = await c.startRendering(); return [r.getChannelData(0), r.getChannelData(1)];
}
async function instBus(L, R) { // 목소리 자리를 살짝 비워 줌
  const c = new OAC(2, L.length, RATE), s = c.createBufferSource(); s.buffer = toBuf(c, [L, R]); const a = c.createBiquadFilter(), b = c.createBiquadFilter(), d = c.createBiquadFilter(); a.type = 'highpass'; a.frequency.value = 35; b.type = 'peaking'; b.frequency.value = 2600; b.Q.value = .6; b.gain.value = -2.5; d.type = 'highshelf'; d.frequency.value = 9000; d.gain.value = 2;
  s.connect(a); a.connect(b); b.connect(d); d.connect(c.destination); s.start(); const r = await c.startRendering(); return [r.getChannelData(0), r.getChannelData(1)];
}
function lufs(chs) { // ITU-R BS.1770 방식 음량
  const n = chs[0].length, bl = Math.floor(RATE * .4), hop = Math.floor(RATE * .1), m = Math.ceil(n / hop), e = new Float64Array(m);
  for (const x of chs) { let a1 = 0, a2 = 0, b1 = 0, b2 = 0, c1 = 0, c2 = 0, d1 = 0, d2 = 0;
    for (let i = 0; i < n; i++) { const v = x[i], y = 1.5308412300 * v - 2.6509799951 * a1 + 1.1690790799 * a2 + 1.6636551132 * b1 - .7125954281 * b2; a2 = a1; a1 = v; b2 = b1; b1 = y; const z = y - 2 * c1 + c2 + 1.9891696736 * d1 - .9891990357 * d2; c2 = c1; c1 = y; d2 = d1; d1 = z; e[(i / hop) | 0] += z * z; } }
  const p = []; for (let i = 0; i + 4 <= m; i++) p.push((e[i] + e[i + 1] + e[i + 2] + e[i + 3]) / bl); const mean = a => a.reduce((s, v) => s + v, 0) / (a.length || 1), a = p.filter(v => v > 1.17e-7), g = mean(a) * .1, q = mean(a.filter(v => v > g)); return q ? -.691 + 10 * Math.log10(q) : -70;
}
function master(chs, target = -14) { // 틱톡에 알맞은 크기로 맞추고 찢어지지 않게 막기
  const l = lufs(chs), g = l > -69 ? 10 ** (Math.min(24, target - l) / 20) : 1, n = chs[0].length, top = .87, A = 220, out = chs.map(() => new Float32Array(n)); let e = 1, hold = 0, need = 1;
  for (let i = 0; i < n + A; i++) { let p = 0; if (i < n) for (const c of chs) p = Math.max(p, Math.abs(c[i] * g)); const w = p > top ? top / p : 1; if (w <= need) { need = w; hold = A; } else if (hold > 0) hold--; else need = Math.min(1, need + .00004); e += (need - e) * (need < e ? .025 : .002); const j = i - A; if (j >= 0) for (let c = 0; c < chs.length; c++) { const v = chs[c][j] * g * e; out[c][j] = v > .97 ? .97 : v < -.97 ? -.97 : v; } }
  return out;
}
function sum(voc, inst, voiceDb, instDb, lv, li) { // 목소리를 반주보다 2dB 크게 맞춘 뒤 사용자의 조절을 더함
  const gv = 10 ** ((voiceDb + (lv > -60 && li > -60 ? li + 2 - lv : 0)) / 20), gi = 10 ** (instDb / 20); return [0, 1].map(c => { const a = voc[c], b = inst[c], o = new Float32Array(a.length); for (let i = 0; i < o.length; i++) o[i] = a[i] * gv + b[i] * gi; return o; });
}
