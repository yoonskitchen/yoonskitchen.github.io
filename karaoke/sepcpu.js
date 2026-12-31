// CPU용 계산기(lib/sepcpu*.wasm, 소스는 tools/sepcpu.c). ops는 sepcore.js가 묶어 둔 목록이고, 메모리 하나 안에서 자리를 돌려 쓴다
async function CpuNet(ops, last, wasm) {
  let fma = true, mod; // 곱하고 더하기를 한 번에 하는 명령이 있으면 그것을 씀(휴대폰에서 특히 빠름)
  try { mod = await WebAssembly.compile(wasm[0]); } catch { fma = false; mod = await WebAssembly.compile(wasm[1]); }
  const memory = new WebAssembly.Memory({ initial: 256, maximum: 16384 }), imp = {}; for (const m of WebAssembly.Module.imports(mod)) (imp[m.module] ||= {})[m.name] = memory;
  const w = (await WebAssembly.instantiate(mod, imp)).exports; let top = (w.__heap_base.value + 63) & ~63; const holes = [];
  const grow = () => { const n = Math.ceil((top - memory.buffer.byteLength) / 65536); if (n > 0) memory.grow(n); };
  const get = n => { const b = (n * 4 + 63) & ~63; let k = -1; holes.forEach((h, i) => { if (h[1] >= b && (k < 0 || h[1] < holes[k][1])) k = i; }); if (k >= 0) { const h = holes[k], p = h[0]; if (h[1] === b) holes.splice(k, 1); else { h[0] += b; h[1] -= b; } return [p, b]; } const p = top; top += b; grow(); return [p, b]; };
  const free = ([p, b]) => { holes.push([p, b]); holes.sort((a, c) => a[0] - c[0]); for (let i = holes.length - 1; i > 0; i--) if (holes[i - 1][0] + holes[i - 1][1] === holes[i][0]) { holes[i - 1][1] += holes[i][1]; holes.splice(i, 1); } const l = holes.at(-1); if (l && l[0] + l[1] === top) { top = l[0]; holes.pop(); } };
  const F = (p, n) => new Float32Array(memory.buffer, p, n), put = a => { const q = get(a.length); F(q[0], a.length).set(a); return q; };
  let tmp = 4 * 2048 * 160;
  for (const e of ops) { // 가중치를 계산하기 좋은 모양으로 한 번만 바꿔 둠
    if (e.b) e.pB = put(e.b)[0]; if (e.g) e.pG = put(e.g)[0]; if (!e.w) continue; const s = e.s; let a = e.w, k, n;
    if (e.t === 'Conv' && s[0] === 3) { e.f = 'wino'; const o = get(36 * w.packsize(s[2], s[3])), i = put(a), t = get(s[2] * s[3]); w.wino_w(i[0], s[2], s[3], o[0], t[0]); free(t); free(i); e.pW = o[0]; tmp = Math.max(tmp, w.tmpsize(s[2], s[3])); e.w = null; continue; }
    if (e.t === 'Conv') { e.f = s[0] === 2 ? 'down' : 'one'; k = s[0] * s[1] * s[2]; n = s[3]; }
    else if (e.t === 'ConvTranspose') { const [, , co, ci] = s; a = new Float32Array(a.length); for (let q = 0; q < 4 * co; q++) for (let c = 0; c < ci; c++) a[c * 4 * co + q] = e.w[q * ci + c]; k = ci; n = 4 * co; }
    else { k = s[0]; n = s[1]; }
    const o = get(w.packsize(k, n)), i = put(a); w.pack(i[0], k, n, o[0]); free(i); e.pW = o[0]; e.w = null;
  }
  // 이어지는 셈은 새 자리를 만들지 않고 있던 자리에 바로 더하거나 곱한다(메모리를 반 넘게 아낌)
  for (let i = 0; i + 1 < ops.length; i++) { const e = ops[i], q = ops[i + 1]; if (q.t === (e.t === 'MatMul' ? 'Add' : e.t === 'ConvTranspose' ? 'Mul' : '') && q.i.includes(e.r)) { e.into = q.i.find(k => k !== e.r); e.r = q.r; ops.splice(i + 1, 1); } }
  last = {}; ops.forEach((e, i) => { e.i.forEach(x => last[x] = i); if (e.into) last[e.into] = i; });
  const T = get(tmp)[0], size = s => s[0] * s[1] * s[2];
  async function run(x, tick) { // x: [256, 2048, 4] 펼친 값
    const v = { input: { q: put(x), s: [256, 2048, 4] } };
    for (let i = 0; i < ops.length; i++) {
      const e = ops[i]; if (tick) await tick(() => { for (const k in v) free(v[k].q); });
      const a = v[e.i[0]], [h, f, c] = a.s, p = a.q[0], r = e.relu ? 1 : 0, over = () => { const d = v[e.into]; if (last[e.into] !== i || !e.relu) throw new Error('model'); delete v[e.into]; v[e.r] = d; return d.q[0]; }, mk = s => { const q = get(size(s)); v[e.r] = { q, s }; return q[0]; };
      if (e.f === 'wino') w.conv3(p, h, f, c, e.s[3], e.pW, e.pB, r, last[e.i[0]] === i && c === e.s[3] ? (delete v[e.i[0]], v[e.r] = a, p) : mk([h, f, e.s[3]]), T);
      else if (e.f === 'one') w.conv1(p, h * f, c, e.s[3], e.pW, e.pB, r, mk([h, f, e.s[3]]), T);
      else if (e.f === 'down') w.down2(p, h, f, c, e.s[3], e.pW, e.pB, r, mk([h / 2, f / 2, e.s[3]]), T);
      else if (e.t === 'ConvTranspose') w.up2mul(p, h, f, c, e.s[2], e.pW, e.pB, over(), T);
      else if (e.t === 'MatMul') w.dense(p, h, f, c, e.s[1], e.pW, e.pG, e.pB, e.into ? 1 : 0, e.into ? over() : mk([h, e.s[1], c]), T);
      else throw new Error('model');
      for (const k of e.i) if (last[k] === i && v[k]) { free(v[k].q); delete v[k]; }
    }
    const o = v.output, d = F(o.q[0], size(o.s)).slice(); free(o.q); return d;
  }
  return { run, fma, bytes: () => memory.buffer.byteLength };
}
