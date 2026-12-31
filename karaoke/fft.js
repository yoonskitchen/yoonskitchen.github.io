// 복소수 FFT. 길이는 2의 거듭제곱 또는 3 x 2의 거듭제곱.
class FFT {
  constructor(n) {
    this.n = n;
    this.three = n % 3 === 0;
    const m = this.m = this.three ? n / 3 : n;
    this.rev = new Uint32Array(m);
    const bits = Math.log2(m);
    for (let i = 0; i < m; i++) { let r = 0; for (let b = 0; b < bits; b++) if (i >> b & 1) r |= 1 << (bits - 1 - b); this.rev[i] = r; }
    this.c = new Float64Array(m / 2); this.s = new Float64Array(m / 2);
    for (let i = 0; i < m / 2; i++) { this.c[i] = Math.cos(2 * Math.PI * i / m); this.s[i] = -Math.sin(2 * Math.PI * i / m); }
    if (this.three) {
      this.pr = [0, 1, 2].map(() => new Float64Array(m)); this.pi = [0, 1, 2].map(() => new Float64Array(m));
      this.tc = new Float64Array(n); this.ts = new Float64Array(n);
      for (let i = 0; i < n; i++) { this.tc[i] = Math.cos(2 * Math.PI * i / n); this.ts[i] = -Math.sin(2 * Math.PI * i / n); }
    }
  }
  _p2(re, im) {
    const { m, rev, c, s } = this;
    for (let i = 0; i < m; i++) { const j = rev[i]; if (j > i) { let t = re[i]; re[i] = re[j]; re[j] = t; t = im[i]; im[i] = im[j]; im[j] = t; } }
    for (let len = 2; len <= m; len <<= 1) {
      const h = len >> 1, st = m / len;
      for (let i = 0; i < m; i += len) for (let k = 0, w = 0; k < h; k++, w += st) {
        const a = i + k, b = a + h, xr = re[b] * c[w] - im[b] * s[w], xi = re[b] * s[w] + im[b] * c[w];
        re[b] = re[a] - xr; im[b] = im[a] - xi; re[a] += xr; im[a] += xi;
      }
    }
  }
  run(re, im) {
    if (!this.three) return this._p2(re, im);
    const { m, n, pr, pi, tc, ts } = this;
    for (let q = 0; q < 3; q++) { for (let i = 0; i < m; i++) { pr[q][i] = re[3 * i + q]; pi[q][i] = im[3 * i + q]; } this._p2(pr[q], pi[q]); }
    const H = Math.sqrt(3) / 2;
    for (let k = 0; k < m; k++) {
      const ar = pr[0][k], ai = pi[0][k], k2 = 2 * k;
      const br = pr[1][k] * tc[k] - pi[1][k] * ts[k], bi = pr[1][k] * ts[k] + pi[1][k] * tc[k];
      const cr = pr[2][k] * tc[k2] - pi[2][k] * ts[k2], ci = pr[2][k] * ts[k2] + pi[2][k] * tc[k2];
      const sr = br + cr, si = bi + ci, dr = H * (br - cr), di = H * (bi - ci);
      re[k] = ar + sr; im[k] = ai + si;
      re[k + m] = ar - sr / 2 + di; im[k + m] = ai - si / 2 - dr;
      re[k + 2 * m] = ar - sr / 2 - di; im[k + 2 * m] = ai - si / 2 + dr;
    }
  }
}
if (typeof module !== 'undefined') module.exports = FFT;
