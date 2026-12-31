// 목소리 분리 계산. 작업자(sepwork.js) 여러 개가 조각을 나눠 맡고, 작업자를 못 쓰는 곳에서는 화면 쪽에서 바로 부른다
// MDX-Net 모델(UVR), 44.1kHz 스테레오 전용. 이어지는 계산(합성곱+켜짐, 배율+켜짐)은 한 번에 묶어 빠르게 한다. 결과는 같다
const SepCore = (() => {
  const N = 6144, HOP = 1024, T = 256, F = 2048, CHUNK = HOP * (T - 1), TRIM = N / 2, GEN = CHUNK - 2 * TRIM;
  let ops = null, last = null, backend = '', cpu = null;

  async function init(kind, json, wasm) { // kind: 'gpu'(webgpu, 안 되면 webgl) 또는 'cpu'
    if (kind === 'cpu') backend = 'cpu';
    else for (const b of ['webgpu', 'webgl']) try {
      if (b === 'webgpu' && (!self.navigator?.gpu || !tf.findBackendFactory('webgpu'))) continue;
      if (await tf.setBackend(b)) { await tf.ready(); backend = b; break; }
    } catch (e) { console.warn(b, e); }
    if (!backend) throw new Error('nobackend');
    const L = JSON.parse(new TextDecoder().decode(json)), size = s => s.reduce((a, b) => a * b, 1);
    const bytes = t => { const s = atob(t), u = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); return u.buffer; };
    const vec = d => new Float32Array(bytes(d.f));
    const mat = d => { // int8 가중치를 채널별 배율로 풀기
      const n = size(d.s), c = d.s[d.s.length - 1], q = new Int8Array(bytes(d.q)), k = new Float32Array(bytes(d.k)), f = new Float32Array(n);
      for (let i = 0; i < n; i++) f[i] = q[i] * k[i % c];
      return f;
    };
    ops = []; const uses = {}; L.forEach(e => e.i.forEach(x => uses[x] = (uses[x] || 0) + 1));
    for (let i = 0; i < L.length; i++) {
      const e = L[i], o = { t: e.t, i: e.i, r: e.r, st: e.st, p: e.p }; let w = e.w && mat(e.w), b = e.b && vec(e.b), g = e.g && vec(e.g);
      const next = () => { const q = L[i + 1]; return q && q.i.length === 1 && q.i[0] === o.r && uses[o.r] === 1 ? q : null; }; let q = next();
      if (e.t === 'ConvTranspose' && q?.t === 'Affine') { // 뒤따르는 채널별 배율을 가중치에 녹이기. 필터 모양은 [h, w, 나감, 들어옴]
        const G = vec(q.g), B = vec(q.b), [, , co, ci] = e.w.s; for (let k = 0; k < w.length; k++) w[k] *= G[Math.floor(k / ci) % co]; b = b.map((v, k) => v * G[k] + B[k]); o.r = q.r; i++; q = next();
      } else if (e.t === 'MatMul' && q?.t === 'Affine') { g = vec(q.g); b = vec(q.b); o.r = q.r; i++; q = next(); }
      if (q?.t === 'Relu' && (e.t === 'Conv' || e.t === 'ConvTranspose' || e.t === 'MatMul')) { o.relu = true; o.r = q.r; i++; }
      if (backend === 'cpu') Object.assign(o, { w, b, g, s: e.w?.s }); else { if (w) o.W = e.t === 'MatMul' ? tf.tensor2d(w, e.w.s) : tf.tensor4d(w, e.w.s); if (b) o.B = tf.tensor1d(b); if (g) o.G = tf.tensor1d(g); }
      ops.push(o);
    }
    last = {}; ops.forEach((e, i) => e.i.forEach(x => last[x] = i)); if (backend === 'cpu') cpu = await CpuNet(ops, last, wasm); return backend;
  }

  function dense(a, e) { // 주파수 방향 행렬곱
    const [, t, f, c] = a.shape, m = e.W.shape[1]; let y = tf.transpose(tf.reshape(tf.matMul(tf.reshape(tf.transpose(a, [0, 1, 3, 2]), [t * c, f]), e.W), [1, t, c, m]), [0, 1, 3, 2]);
    if (e.G) y = tf.add(tf.mul(y, e.G), e.B); return e.relu ? tf.relu(y) : y;
  }
  async function forward(x) { // x: [1, 시간, 주파수, 4]
    const v = { input: x };
    for (let i = 0; i < ops.length; i++) {
      const e = ops[i];
      v[e.r] = tf.tidy(() => {
        const a = v[e.i[0]];
        switch (e.t) {
          case 'Conv': return tf.fused.conv2d({ x: a, filter: e.W, strides: e.st, pad: e.p ? 'same' : 'valid', bias: e.B, activation: e.relu ? 'relu' : 'linear' });
          case 'ConvTranspose': { const y = tf.add(tf.conv2dTranspose(a, e.W, [1, a.shape[1] * 2, a.shape[2] * 2, e.W.shape[2]], 2, 'valid'), e.B); return e.relu ? tf.relu(y) : y; }
          case 'MatMul': return dense(a, e);
          case 'Relu': return tf.relu(a);
          case 'Affine': return tf.add(tf.mul(a, e.G), e.B);
          case 'Add': return tf.add(a, v[e.i[1]]);
          case 'Mul': return tf.mul(a, v[e.i[1]]);
        }
      });
      for (const k of e.i) if (last[k] === i && k !== 'input' && v[k]) { v[k].dispose(); delete v[k]; }
    }
    return v.output;
  }

  const fft = new FFT(N), win = new Float32Array(N).map((_, i) => .5 - .5 * Math.cos(2 * Math.PI * i / N));
  const re = new Float64Array(N), im = new Float64Array(N);
  function stft(L, R) { // 조각(CHUNK 샘플)의 스펙트럼. 끝은 거울처럼 접음
    const out = new Float32Array(T * F * 4);
    for (let t = 0; t < T; t++) {
      for (let i = 0; i < N; i++) { let p = t * HOP - TRIM + i; if (p < 0) p = -p; if (p >= CHUNK) p = 2 * (CHUNK - 1) - p; re[i] = L[p] * win[i]; im[i] = R[p] * win[i]; }
      fft.run(re, im);
      for (let f = 3; f < F; f++) { // 스펙트럼 두 개를 복소수 FFT 하나에서 갈라냄
        const g = N - f, o = (t * F + f) * 4;
        out[o] = (re[f] + re[g]) / 2; out[o + 1] = (im[f] - im[g]) / 2;
        out[o + 2] = (im[f] + im[g]) / 2; out[o + 3] = (re[g] - re[f]) / 2;
      }
    }
    return out;
  }
  const env = new Float32Array(CHUNK + N); for (let t = 0; t < T; t++) for (let i = 0; i < N; i++) env[t * HOP + i] += win[i] * win[i];
  function istft(S) {
    const bl = new Float32Array(CHUNK + N), br = new Float32Array(CHUNK + N), l = new Float32Array(GEN), r = new Float32Array(GEN);
    for (let t = 0; t < T; t++) {
      re.fill(0); im.fill(0);
      for (let f = 0; f < F; f++) { // Z = L + iR, 역변환은 켤레를 이용
        const o = (t * F + f) * 4, a = S[o], b = S[o + 1], c = S[o + 2], d = S[o + 3];
        re[f] = a - d; im[f] = -(b + c);
        if (f) { re[N - f] = a + d; im[N - f] = b - c; }
      }
      fft.run(re, im);
      for (let i = 0; i < N; i++) { bl[t * HOP + i] += re[i] / N * win[i]; br[t * HOP + i] -= im[i] / N * win[i]; }
    }
    for (let i = 0; i < GEN; i++) { const q = TRIM + TRIM + i, e = env[q]; l[i] = bl[q] / e * 1.03; r[i] = br[q] / e * 1.03; }
    return [l, r];
  }
  async function chunk(L, R, tick) { // CHUNK 샘플을 받아 가운데 GEN 샘플의 목소리를 돌려준다
    let d; if (cpu) d = await cpu.run(stft(L, R), tick);
    else { const x = tf.tensor4d(stft(L, R), [1, T, F, 4]), y = await forward(x); d = await y.data(); x.dispose(); y.dispose(); }
    if (!Number.isFinite(d[4096]) || !Number.isFinite(d[d.length >> 1])) throw new Error('nan'); return istft(d);
  }
  async function probe() { // 그래픽 칩이 쓸 만한지 작은 계산으로 재기(ms)
    const go = async () => { const y = tf.tidy(() => { let a = tf.ones([1, 128, 512, 32]); const w = tf.fill([3, 3, 32, 32], .01); for (let i = 0; i < 3; i++) a = tf.relu(tf.conv2d(a, w, 1, 'same')); return a.mean(); }); await y.data(); y.dispose(); };
    await go(); const t = performance.now(); await go(); return performance.now() - t;
  }
  return { init, probe, mem: () => cpu?.bytes(), chunk, CHUNK, TRIM, GEN };
})();
