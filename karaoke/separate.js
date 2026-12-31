// 한 파일 버전에서는 window.BUNDLE이 파일 주소를 바꿔 준다
const asset = p => window.BUNDLE?.[p] || p;
// 목소리와 반주 나누기. 조각을 그래픽 칩 작업자 하나와 CPU 작업자 여러 개가 함께 가져가 계산한다
const Separator = (() => {
  const { CHUNK, TRIM, GEN } = SepCore, info = {}; let json = null; const wasm = [], whole = {};

  const FILES = ['lib/tf.min.js', 'lib/tf-backend-webgpu.min.js', 'fft.js', 'sepcpu.js', 'sepcore.js'];

  async function load(onProgress) {
    if (json) return;
    for (const f of ['lib/sepcpu-fma.wasm', 'lib/sepcpu.wasm']) wasm.push(await fetch(asset(f)).then(q => q.ok ? q.arrayBuffer() : Promise.reject()).catch(() => { throw new Error('model'); }));
    if (window.BUNDLE) { // 파일로 연 페이지의 작업자는 다른 파일을 못 부르므로 필요한 것을 한 덩어리로 만들어 둔다
      const txt = f => fetch(asset(f)).then(q => q.text()), base = ['fft.js', 'sepcpu.js', 'sepcore.js', 'sepwork.js'], mk = async L => URL.createObjectURL(new Blob(['self.ALONE=1;\n', (await Promise.all(L.map(txt))).join('\n;\n')], { type: 'text/javascript' }));
      whole.cpu = await mk(base); whole.gpu = await mk([...FILES.slice(0, 2), ...base]);
    }
    const res = await fetch(asset('lib/vocal-model.json')).catch(() => null);
    if (!res?.ok) throw new Error('model');
    const parts = []; let got = 0; const rd = res.body.getReader();
    for (;;) { const { done, value } = await rd.read(); if (done) break; parts.push(value); got += value.length; onProgress(Math.min(1, got / 10014985)); }
    const all = new Uint8Array(got); let o = 0; for (const p of parts) { all.set(p, o); o += p.length; } json = all;
  }
  const urls = () => Object.fromEntries(FILES.map(f => [f, new URL(asset(f), document.baseURI).href]));
  // 휴대폰은 메모리가 모자라면 페이지가 통째로 멈추므로 그래픽 칩을 안 쓰고 작업자도 둘만 쓴다(하나에 200MB쯤, 전 방식은 730MB)
  const phone = navigator.userAgentData?.mobile || /Android|iPhone|iPad|Mobile/i.test(navigator.userAgent) || (navigator.maxTouchPoints > 1 && /Mac/.test(navigator.platform));
  // 계산 중에 페이지가 죽으면 표시가 남는다. 다음에 열 때 그것을 보고 가장 가벼운 방식(작업자 하나)으로 한다
  const KEY = 'karaoke-studio-sep', mark = v => { try { v ? localStorage.setItem(KEY, v) : localStorage.removeItem(KEY); } catch { } };
  let light = false; try { const v = localStorage.getItem(KEY); light = v === 'run' || v === 'light'; if (light) mark('light'); } catch { }
  const crew = () => { const c = navigator.hardwareConcurrency || 4, m = navigator.deviceMemory || 4; return light ? 1 : Math.max(1, Math.min(phone ? 2 : m >= 8 ? 4 : m >= 4 ? 3 : 1, Math.floor(c / 2))); };
  const rest = () => mark(light ? 'light' : ''); addEventListener('pagehide', rest);

  // 돌려주는 값: 목소리 L, R. 반주는 원본에서 목소리를 뺀 것.
  function run(L, R, onProgress, cancelled) {
    const n = L.length, vl = new Float32Array(n), vr = new Float32Array(n), total = Math.ceil(n / GEN), t0 = performance.now(), left = Array.from({ length: total }, (_, k) => k), done = new Set(), team = [], U = urls();
    const cut = (x, k) => { const s = k * GEN - TRIM, o = new Float32Array(CHUNK), a = Math.max(0, s); o.set(x.subarray(a, Math.min(n, s + CHUNK)), a - s); return o; };
    const put = (k, l, r) => { const a = k * GEN, m = Math.min(GEN, n - a); vl.set(l.subarray(0, m), a); vr.set(r.subarray(0, m), a); done.add(k); };
    return new Promise((ok, no) => {
      let over = false; const end = f => { if (over) return; over = true; clearInterval(watch); rest(); team.forEach(w => w.th?.terminate()); info.crew = team.map(w => `${w.backend || w.kind}:${w.ms.map(v => (v / 1000).toFixed(1))}`); info.sec = (performance.now() - t0) / 1000; f(); };
      const alive = () => team.filter(w => w.st !== 'dead'), kill = w => { w.st = 'dead'; w.th?.terminate(); if (w.k != null && !(w.kind === 'gpu' && !w.sure) && !done.has(w.k) && !team.some(q => q !== w && q.st !== 'dead' && q.k === w.k)) left.unshift(w.k); w.k = null; };
      const give = w => {
        if (over || w.st !== 'idle') return; let k;
        if (w.kind === 'gpu' && !w.sure) { // 그래픽 칩의 첫 조각은 CPU도 푸는 조각으로 시켜 답이 같은지 본다
          if (w.test) return; const q = team.find(z => z.kind === 'cpu' && z.st === 'busy'); if (!q) return; k = q.k; w.test = { k };
        } else k = left.shift();
        if (k == null) { // 남은 조각이 없으면 느린 작업자의 조각을 같이 푼다. 먼저 끝난 쪽을 쓴다
          const late = team.filter(q => q.st === 'busy' && !done.has(q.k) && q.kind + !q.sure !== 'gputrue' && team.filter(z => z.k === q.k).length < 2).sort((a, b) => a.t - b.t)[0]; if (!late || !w.ms.length || performance.now() + w.ms.at(-1) > late.t + (late.ms.at(-1) || Infinity)) return; k = late.k;
        }
        w.st = 'busy'; w.k = k; w.t = performance.now(); const a = cut(L, k), b = cut(R, k); w.th.postMessage({ op: 'chunk', k, L: a, R: b }, [a.buffer, b.buffer]);
      };
      const check = (k, l, r, w) => { // 두 답의 차이가 원래 소리보다 40dB 넘게 작아야 같은 것으로 본다
        const g = team.find(z => z.kind === 'gpu' && z.st !== 'dead'); if (!g?.test || g.sure || g.test.k !== k) return; g.test[w.kind] = [l, r]; const { gpu, cpu } = g.test; if (!gpu || !cpu) return;
        let e = 0, m = 1e-6; for (let c = 0; c < 2; c++) { const x = c ? R : L, a = k * GEN; for (let i = 0; i < GEN; i += 3) { e += (gpu[c][i] - cpu[c][i]) ** 2; m += (x[a + i] || 0) ** 2; } }
        info.gpuErr = 10 * Math.log10(e / m); g.test = { k }; if (info.gpuErr < -40) g.sure = true; else lost(g, 'differs');
      };
      const lost = (w, why) => { if (w.st === 'dead') return; console.warn('작업자', w.kind, why); kill(w); if (over) return; if (!alive().length) return end(() => alone()); alive().forEach(give); };
      // 그래픽 칩이 아주 빠르면 CPU를 쉬게 하고, 도움이 안 될 만큼 느리면 그래픽 칩을 쉬게 한다. 첫 조각은 준비 시간이 섞여서 두 번째부터 본다
      const judge = () => {
        const g = team.find(w => w.kind === 'gpu' && w.st !== 'dead'), c = alive().filter(w => w.kind === 'cpu'), cm = c.filter(w => w.ms.length).map(w => w.ms.at(-1)); if (!g?.sure || !c.length) { if (g?.st === 'busy' && cm.length && performance.now() - g.t > Math.max(...cm) * 3) kill(g); return; }
        if (g.ms.length > 1) { if (cm.length ? g.ms.at(-1) * 6 < Math.min(...cm) : g.ms.at(-1) * 3 < performance.now() - Math.min(...c.map(w => w.t || Infinity))) c.forEach(kill); }
        if (cm.length && g.st === 'busy' && performance.now() - g.t > Math.max(...cm) * 3) kill(g);
      };
      const eta = () => { const T = performance.now(), rate = alive().reduce((s, w) => s + (w.ms.length ? 1 / w.ms.at(-1) : 0), 0), part = Math.min(total - done.size, team.reduce((s, w) => s + (w.st === 'busy' && w.ms.length && !done.has(w.k) ? Math.min(.95, (T - w.t) / w.ms.at(-1)) : 0), 0)); return rate ? onProgress((done.size + part) / total, Math.max(2, (total - done.size - part) / rate / 1000)) : 0; };
      const hire = kind => {
        const w = { kind, st: 'new', ms: [], k: null }; team.push(w);
        try { w.th = new Worker(whole[kind] || 'sepwork.js'); } catch (e) { return lost(w, e); }
        w.th.onerror = e => { e.preventDefault?.(); lost(w, e.message || 'error'); };
        w.th.onmessage = ({ data: m }) => {
          if (over || w.st === 'dead') return;
          if (m.op === 'fail') return lost(w, m.err);
          if (m.op === 'ready') { w.st = 'idle'; w.backend = m.backend; info.probe = m.probe || info.probe; if (m.probe > 500) return lost(w, 'slow'); return give(w); }
          w.ms.push(m.ms); if (w.kind === 'gpu' && !w.sure) w.ms.length = 0; w.st = 'idle'; w.k = null; if (!done.has(m.k) && (w.kind === 'cpu' || w.sure)) put(m.k, m.l, m.r); check(m.k, m.l, m.r, w); eta(); if (done.size === total) return end(() => ok([vl, vr])); judge(); alive().forEach(give);
        };
        const j = json.slice(); w.th.postMessage({ op: 'init', kind, json: j, wasm, urls: U }, [j.buffer]);
      };
      const watch = setInterval(() => { if (cancelled()) return end(() => no(new Error('cancel'))); judge(); eta(); alive().forEach(give); }, 400);
      async function alone() { // 작업자가 하나도 안 될 때: 화면 쪽에서 차례로
        try {
          info.backend = await SepCore.init('cpu', json, wasm); let i = 0;
          const tick = async drop => { if (++i % 3) return; await new Promise(r => setTimeout(r)); if (cancelled()) { drop(); throw new Error('cancel'); } }, t1 = performance.now(), had = done.size;
          for (let k = 0; k < total; k++) if (!done.has(k)) { const [l, r] = await SepCore.chunk(cut(L, k), cut(R, k), tick); put(k, l, r); onProgress(done.size / total, (performance.now() - t1) / (done.size - had) * (total - done.size) / 1000); }
          ok([vl, vr]);
        } catch (e) { no(e); }
      }
      mark('run'); info.light = light; if (!phone && !light) hire('gpu'); for (let i = crew(); i--;) hire('cpu');
    });
  }
  return { load, run, info };
})();
