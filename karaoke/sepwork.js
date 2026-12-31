// 목소리 분리 작업자. 첫 편지에서 파일 주소를 받아 준비하고, 그 뒤로는 조각을 하나씩 계산해 돌려준다
const url = p => self.URLS[p] || p;
onmessage = async ({ data: m }) => {
  try {
    if (m.op === 'init') {
      self.URLS = m.urls; if (!self.ALONE && m.kind === 'gpu') importScripts(url('lib/tf.min.js'), url('lib/tf-backend-webgpu.min.js')); if (!self.ALONE) importScripts(url('fft.js'), url('sepcpu.js'), url('sepcore.js'));
      const backend = await SepCore.init(m.kind, m.json, m.wasm), probe = m.kind === 'gpu' ? await SepCore.probe() : 0; return postMessage({ op: 'ready', backend, probe });
    }
    const t = performance.now(), [l, r] = await SepCore.chunk(m.L, m.R); postMessage({ op: 'done', k: m.k, l, r, ms: performance.now() - t }, [l.buffer, r.buffer]);
  } catch (e) { postMessage({ op: 'fail', k: m.k, err: String(e?.message || e) }); }
};
