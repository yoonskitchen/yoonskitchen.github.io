// 영상 전체의 소리 크기를 0.1초 단위로 읽는 작업자
import { Input, BlobSource, ALL_FORMATS, AudioSampleSink } from './lib/mediabunny.min.mjs';
onmessage = async ({ data: { file, n } }) => {
  try {
    const at = await new Input({ source: new BlobSource(file), formats: ALL_FORMATS }).getPrimaryAudioTrack(), p = new Float32Array(n); let k = 0;
    for await (const s of new AudioSampleSink(at).samples()) {
      const o = { planeIndex: 0, format: 'f32-planar' }, x = new Float32Array(s.allocationSize(o) / 4); s.copyTo(x, o); let e = 0; for (let i = 0; i < x.length; i += 3) e += x[i] * x[i];
      const i = Math.min(n - 1, Math.max(0, Math.floor(s.timestamp * 10))); p[i] = Math.max(p[i], Math.sqrt(e * 3 / x.length)); s.close();
      if (!(++k % 1500)) postMessage({ p: p.slice() });
    }
    postMessage({ p, done: true });
  } catch (e) { postMessage({ err: String(e) }); }
};
