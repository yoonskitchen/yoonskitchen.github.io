// 화면 꾸미기: 색감(WebGL), 조명과 반짝이, 제목, 가사. 미리보기와 저장이 같은 함수를 쓴다.
const LOOKS = {
  orig: { n: '원본' },
  clear: { n: '맑은 피부', ex: .16, co: 1.03, sa: 1.06, sm: .75, gl: .16, hi: [1.02, 1, 1.01] },
  stage: { n: '콘서트', ex: .06, co: 1.18, sa: 1.15, sm: .4, gl: .5, sh: [-.03, 0, .09], hi: [1.07, .97, 1.06], vi: .55 },
  film: { n: '필름', ex: .06, co: .92, sa: .86, sm: .3, gl: .12, fa: .06, hi: [1.07, 1.01, .9], sh: [0, .015, .03], gr: .07, vi: .3 },
  candy: { n: '캔디', ex: .14, co: 1.05, sa: 1.32, sm: .6, gl: .3, hi: [1.05, .98, 1.05], sh: [.05, 0, .05] },
  night: { n: '도시의 밤', ex: 0, co: 1.2, sa: .95, sm: .35, gl: .4, hi: [.95, 1.01, 1.1], sh: [-.02, .02, .08], vi: .5 },
  retro: { n: '비디오테이프', ex: .06, co: 1.06, sa: 1.2, sm: .2, gl: .2, fa: .05, sp: .004, sc: .13, gr: .09, vi: .35 },
  mono: { n: '흑백', ex: .1, co: 1.2, sa: 0, sm: .4, gl: .25, gr: .06, vi: .4 },
};
const FX = { beam: '무대 조명', zoom: '박자 줌', spark: '반짝이', heart: '하트', wave: '소리 물결', frame: '네온 테두리' };
const TITLES = { show: '예능 자막', neon: '네온사인', hand: '손글씨', card: '음반 카드' };
const LYRICS = { fill: '노래방 화면', soft: '감성', bounce: '통통' };
const SAFE = { l: 70, r: 930, top: 190, bottom: 1460 }; // 틱톡 버튼과 글에 가리지 않는 자리(1080x1920 기준)

const rnd = n => { const s = Math.sin(n * 127.1 + 11.7) * 43758.5453; return s - Math.floor(s); };
const FS = `precision highp float;varying vec2 v;uniform sampler2D a,b;uniform vec2 px;uniform float ex,co,sa,sm,gl,fa,gr,vi,sp,sc,t,br;uniform vec3 sh,hi;
float L(vec3 c){return dot(c,vec3(.299,.587,.114));}
void main(){vec3 c=texture2D(a,v).rgb;
if(sp>0.){c.r=texture2D(a,v+vec2(sp,0.)).r;c.b=texture2D(a,v-vec2(sp,0.)).b;}
if(sm>0.){vec3 s=c;float w=1.;for(int i=0;i<20;i++){float k=float(i),r=sqrt((k+1.)/20.)*9.,g=k*2.39996;vec3 q=texture2D(a,v+vec2(cos(g),sin(g))*r*px).rgb;float d=exp(-dot(q-c,q-c)*140.);s+=q*d;w+=d;}
 s/=w;float cb=.5-.169*c.r-.331*c.g+.5*c.b,cr=.5+.5*c.r-.419*c.g-.081*c.b;float skin=smoothstep(.5,.54,cr)*(1.-smoothstep(.70,.74,cr))*smoothstep(.28,.34,cb)*(1.-smoothstep(.50,.56,cb));c=mix(c,s,sm*skin);}
vec3 g=vec3(0.);for(int i=0;i<12;i++){float k=float(i),r=sqrt((k+1.)/12.)*34.,n=k*2.39996;g+=texture2D(b,v+vec2(cos(n),sin(n))*r*px).rgb;}g/=12.;
c=c*(1.+ex+br);c=1.-(1.-clamp(c,0.,1.))*(1.-clamp((g-.35)*gl,0.,1.));
c=(c-.5)*co+.5;float l=L(c);c=mix(vec3(l),c,sa);c=c*mix(vec3(1.),hi,smoothstep(.1,.9,l))+sh*(1.-smoothstep(0.,.6,l));c=c*(1.-fa)+fa;
if(sc>0.)c*=1.-sc*(.5+.5*sin(v.y/px.y*2.1));
if(gr>0.)c+=gr*(fract(sin(dot(floor(v/px/2.)+floor(t*24.)*7.3,vec2(12.9898,78.233)))*43758.5453)-.5);
vec2 q=v-.5;c*=1.-vi*smoothstep(.25,.85,length(q*vec2(1.,1.1)));gl_FragColor=vec4(clamp(c,0.,1.),1.);}`;

class Look {
  constructor() {
    const mk = () => document.createElement('canvas');
    this.base = mk(); this.small = mk(); this.gc = mk();
    this.bx = this.base.getContext('2d'); this.sx = this.small.getContext('2d');
    const g = this.gl = this.gc.getContext('webgl', { preserveDrawingBuffer: true, premultipliedAlpha: false });
    if (!g) return;
    const sh = (t, s) => { const o = g.createShader(t); g.shaderSource(o, s); g.compileShader(o); if (!g.getShaderParameter(o, g.COMPILE_STATUS)) throw new Error(g.getShaderInfoLog(o)); return o; };
    const p = g.createProgram(); g.attachShader(p, sh(g.VERTEX_SHADER, 'attribute vec2 p;varying vec2 v;void main(){v=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0.,1.);}')); g.attachShader(p, sh(g.FRAGMENT_SHADER, FS)); g.linkProgram(p); g.useProgram(p);
    g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW); g.enableVertexAttribArray(0); g.bindAttribLocation(p, 0, 'p'); g.vertexAttribPointer(g.getAttribLocation(p, 'p'), 2, g.FLOAT, false, 0, 0);
    this.u = {}; for (const k of 'a b px ex co sa sm gl fa gr vi sp sc t br sh hi'.split(' ')) this.u[k] = g.getUniformLocation(p, k);
    this.tx = [0, 1].map(i => { const t = g.createTexture(); g.activeTexture(g.TEXTURE0 + i); g.bindTexture(g.TEXTURE_2D, t); for (const [k, v] of [[g.TEXTURE_MIN_FILTER, g.LINEAR], [g.TEXTURE_MAG_FILTER, g.LINEAR], [g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE]]) g.texParameteri(g.TEXTURE_2D, k, v); return t; });
    g.uniform1i(this.u.a, 0); g.uniform1i(this.u.b, 1);
  }

  place(src, sw, sh, W, H, c, beat) { // 세로 화면에 앉히기
    const x = this.bx, z = (c.zoom || 1) * (c.fx.zoom ? 1 + .015 * beat : 1);
    if (this.base.width !== W || this.base.height !== H) { this.base.width = W; this.base.height = H; }
    x.setTransform(1, 0, 0, 1, 0, 0); x.fillStyle = '#000'; x.fillRect(0, 0, W, H);
    const put = (s, dx, dy) => { x.save(); x.translate(W / 2 + dx, H / 2 + dy); x.scale(c.mirror ? -s : s, s); x.drawImage(src, -sw / 2, -sh / 2, sw, sh); x.restore(); };
    const cover = Math.max(W / sw, H / sh), contain = Math.min(W / sw, H / sh);
    if (c.fit === 'blur') {
      const s = this.small; s.width = 27; s.height = 48; const k = Math.max(27 / sw, 48 / sh); this.sx.drawImage(src, 13.5 - sw * k / 2, 24 - sh * k / 2, sw * k, sh * k);
      x.imageSmoothingQuality = 'high'; x.drawImage(s, -W * .05, -H * .05, W * 1.1, H * 1.1); x.fillStyle = 'rgba(0,0,0,.35)'; x.fillRect(0, 0, W, H);
      put(contain * z, 0, (c.y || 0) * H * .3);
    } else { const s = cover * z, mx = Math.max(0, (sw * s - W) / 2), my = Math.max(0, (sh * s - H) / 2); put(s, (c.x || 0) * mx, (c.y || 0) * my); }
  }

  grade(W, H, look, c, t) {
    const g = this.gl, k = c.lookAmt, u = this.u; if (!g || g.isContextLost()) return this.base;
    const s = this.small; s.width = W >> 3; s.height = H >> 3; this.sx.drawImage(this.base, 0, 0, s.width, s.height);
    if (this.gc.width !== W || this.gc.height !== H) { this.gc.width = W; this.gc.height = H; g.viewport(0, 0, W, H); }
    [this.base, s].forEach((cv, i) => { g.activeTexture(g.TEXTURE0 + i); g.bindTexture(g.TEXTURE_2D, this.tx[i]); g.texImage2D(g.TEXTURE_2D, 0, g.RGB, g.RGB, g.UNSIGNED_BYTE, cv); });
    const f = (n, v, d = 0) => g.uniform1f(u[n], d + ((v ?? d) - d) * k);
    g.uniform2f(u.px, 1080 / W / 1080, 1920 / H / 1920); f('ex', look.ex); f('co', look.co, 1); f('sa', look.sa, 1); f('gl', look.gl); f('fa', look.fa); f('gr', look.gr); f('vi', look.vi); f('sp', look.sp); f('sc', look.sc);
    g.uniform1f(u.sm, Math.min(1, c.smooth)); g.uniform1f(u.br, c.bright); g.uniform1f(u.t, t % 60);
    g.uniform3fv(u.sh, (look.sh || [0, 0, 0]).map(v => v * k)); g.uniform3fv(u.hi, (look.hi || [1, 1, 1]).map(v => 1 + (v - 1) * k));
    g.drawArrays(g.TRIANGLES, 0, 3); return this.gc;
  }

  // out: 그릴 2D 캔버스, d: { beat, level, dur }
  draw(out, src, sw, sh, t, c, d) {
    const W = out.canvas.width, H = out.canvas.height, k = W / 1080;
    this.place(src, sw, sh, W, H, c, d.beat);
    out.setTransform(1, 0, 0, 1, 0, 0); out.globalAlpha = 1; out.globalCompositeOperation = 'source-over';
    out.drawImage(this.grade(W, H, LOOKS[c.look], c, t), 0, 0, W, H);
    out.setTransform(k, 0, 0, k, 0, 0);
    if (c.fx.beam) beams(out, t, d); if (c.fx.wave) wave(out, t, d); if (c.fx.spark) sparks(out, t, d); if (c.fx.heart) hearts(out, t, d); if (c.fx.frame) frame(out, t, d);
    if (!c.score || t < d.dur - 3.2) lyrics(out, t, c, d); if (c.auto) drawCaps(out, t, c); title(out, t, c, d); if (c.score) scoreBoard(out, t, c, d);
    out.setTransform(1, 0, 0, 1, 0, 0);
  }
  thumb(cv, key, c) { // 지금 화면으로 색감 견본
    const W = 144, H = 192, b = this.base, x = cv.getContext('2d'); if (!b.width) return;
    const keep = document.createElement('canvas'); keep.width = b.width; keep.height = b.height; keep.getContext('2d').drawImage(b, 0, 0);
    this.bx.setTransform(1, 0, 0, 1, 0, 0); const h = keep.width * H / W, y = keep.height * .12;
    this.bx.drawImage(keep, 0, y, keep.width, h, 0, 0, b.width, b.height);
    const g = this.grade(b.width, b.height, LOOKS[key], { lookAmt: 1, smooth: LOOKS[key].sm || 0, bright: 0 }, 1);
    x.drawImage(g, 0, 0, cv.width, cv.height); this.bx.drawImage(keep, 0, 0);
  }
}

const HUES = [[255, 70, 110], [255, 206, 70], [90, 190, 255], [255, 120, 220], [120, 255, 200]];
function beams(x, t, d) {
  x.save(); x.globalCompositeOperation = 'screen';
  for (let i = 0; i < 5; i++) {
    const ox = 90 + i * 225, a = Math.sin(t * (.5 + i * .13) + i * 1.7) * .42, len = 1500, w = 150 + 60 * d.beat, [r, g, b] = HUES[(i + Math.floor(t / 4)) % 5], p = .16 + .26 * d.beat;
    const ex = ox + Math.sin(a) * len, ey = Math.cos(a) * len, G = x.createLinearGradient(ox, 0, ex, ey);
    G.addColorStop(0, `rgba(${r},${g},${b},${p})`); G.addColorStop(1, `rgba(${r},${g},${b},0)`); x.fillStyle = G;
    x.beginPath(); x.moveTo(ox - 12, -20); x.lineTo(ox + 12, -20); x.lineTo(ex + Math.cos(a) * w, ey - Math.sin(a) * w); x.lineTo(ex - Math.cos(a) * w, ey + Math.sin(a) * w); x.fill();
  }
  x.restore();
}
function sparks(x, t, d) {
  x.save(); x.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 46; i++) {
    const life = 2.2 + rnd(i) * 2, q = t / life + rnd(i + 90), n = Math.floor(q), f = q - n, s = i * 13 + n * 7.7, px = rnd(s) * 1080, py = rnd(s + 1) * 1500 + f * 90, r = (5 + 17 * rnd(s + 2)) * Math.sin(Math.PI * f) * (1 + .5 * d.beat);
    x.fillStyle = rnd(s + 3) > .5 ? 'rgba(255,255,255,.9)' : 'rgba(255,222,130,.9)'; x.beginPath();
    for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4, R = k % 2 ? r * .2 : r; x.lineTo(px + Math.cos(a) * R, py + Math.sin(a) * R); } x.fill();
  }
  x.restore();
}
function hearts(x, t, d) {
  for (let i = 0; i < 16; i++) {
    const life = 4 + rnd(i) * 2.5, q = t / life + rnd(i + 50), n = Math.floor(q), f = q - n, s = i * 9 + n * 5.3, r = 20 + 34 * rnd(s + 2), px = (i % 2 ? 40 + 190 * rnd(s) : 850 + 190 * rnd(s)) + Math.sin(f * 7 + i) * 26, py = 1760 - f * 1350;
    x.save(); x.globalAlpha = Math.min(1, 4 * f, 3 * (1 - f)) * .92; x.translate(px, py); x.rotate(Math.sin(f * 5 + i) * .3); x.scale(r / 20, r / 20); x.fillStyle = ['#ff3b5c', '#ff8fa8', '#ffd23e'][i % 3];
    x.beginPath(); x.moveTo(0, 16); x.bezierCurveTo(-30, -4, -14, -24, 0, -9); x.bezierCurveTo(14, -24, 30, -4, 0, 16); x.fill(); x.restore();
  }
}
function wave(x, t, d) {
  const n = 40, w = 1080 / n; x.save(); x.globalAlpha = .85;
  for (let i = 0; i < n; i++) { const m = 1 - Math.abs(i - n / 2 + .5) / (n / 2), v = .5 + .5 * Math.sin(t * (6 + 5 * rnd(i)) + i * 1.9), h = 14 + (d.level * .75 + d.beat * .35) * (90 + 190 * m) * (.35 + .65 * v); x.fillStyle = i % 2 ? '#ffd23e' : '#fff'; x.beginPath(); x.roundRect(i * w + 5, 1900 - h, w - 10, h + 40, 7); x.fill(); }
  x.restore();
}
function frame(x, t, d) {
  x.save(); const c = `hsl(${(t * 24) % 360},100%,66%)`; x.lineJoin = 'round';
  for (const [w, a] of [[46, .1], [30, .16], [18, .3]]) { x.globalAlpha = a * (.7 + .6 * d.beat); x.strokeStyle = c; x.lineWidth = w; x.beginPath(); x.roundRect(30, 30, 1020, 1860, 60); x.stroke(); }
  x.globalAlpha = 1; x.strokeStyle = '#fff'; x.lineWidth = 7; x.beginPath(); x.roundRect(30, 30, 1020, 1860, 60); x.stroke(); x.restore();
}

function wrap(x, s, max) { // 낱말 단위로 줄 바꾸기, 너무 긴 낱말은 글자 단위
  const out = []; let l = '';
  for (const w of s.split(/\s+/).filter(Boolean)) { const n = l ? l + ' ' + w : w; if (x.measureText(n).width <= max) { l = n; continue; } if (l) out.push(l); l = ''; for (const ch of w) { if (x.measureText(l + ch).width > max) { out.push(l); l = ''; } l += ch; } }
  if (l) out.push(l); return out;
}
function fitFont(x, s, font, size, max, lines) { if (lines > 1) { const o = fitFont(x, s, font, size, max, 1); if (o[1].length === 1 && o[0] >= size * .74) return o; } let L; for (; size > 34; size -= 4) { x.font = font(size); L = wrap(x, s, max); if (L.length <= lines) break; } return [size, L]; }
const back = p => { p = Math.min(1, Math.max(0, p)); return 1 + 2.7 * (p - 1) ** 3 + 1.7 * (p - 1) ** 2; };
// 영상 글자는 베트남어나 영어. 뒤의 한글 글꼴은 번역 전 미리보기에만 쓰인다
const F = { black: s => `900 ${s}px "Be Vietnam Pro","Black Han Sans",sans-serif`, show: s => `400 ${s}px Anton,"Black Han Sans",sans-serif`, neon: s => `400 ${s}px Lobster,"Black Han Sans",cursive`, jua: s => `800 ${s}px "Baloo 2",Jua,sans-serif`, pen: s => `400 ${s}px "Patrick Hand","Nanum Pen Script",cursive`, dodum: s => `600 ${s}px "Be Vietnam Pro","Gowun Dodum",sans-serif` };

function title(x, t, c, d) {
  const a = c.title.trim(), b = c.artist.trim(); if (!a && !b) return;
  const end = c.titleAll ? d.dur : 6; if (t > end + .4) return;
  const p = Math.min(1, t / .5), o = Math.min(1, t / .25, (end + .4 - t) / .4); x.save(); x.globalAlpha = Math.max(0, o); x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round';
  if (c.titleStyle === 'card') {
    x.translate(0, (1 - back(p)) * -200); x.fillStyle = 'rgba(20,10,12,.72)'; x.beginPath(); x.roundRect(SAFE.l, SAFE.top, 860, 210, 40); x.fill();
    x.save(); x.translate(SAFE.l + 105, SAFE.top + 105); x.rotate(t * 2); x.fillStyle = '#111'; x.beginPath(); x.arc(0, 0, 80, 0, 7); x.fill(); x.strokeStyle = 'rgba(255,255,255,.18)'; x.lineWidth = 2; for (const r of [70, 60, 50]) { x.beginPath(); x.arc(0, 0, r, 0, 7); x.stroke(); } x.fillStyle = '#ffd23e'; x.beginPath(); x.arc(0, 0, 34, 0, 7); x.fill(); x.fillStyle = '#e5322d'; x.beginPath(); x.arc(0, -16, 9, 0, 7); x.fill(); x.fillStyle = '#111'; x.beginPath(); x.arc(0, 0, 6, 0, 7); x.fill(); x.restore();
    x.textAlign = 'left'; x.fillStyle = '#fff'; const [s, L] = fitFont(x, a || b, F.black, 62, 600, 1); x.fillText(L[0], 300, SAFE.top + (b && a ? 65 : 85)); if (b && a) { fitFont(x, b, F.dodum, 38, 600, 1); x.globalAlpha *= .8; x.fillText(b, 300, SAFE.top + 118); x.globalAlpha = Math.max(0, o); }
    x.fillStyle = 'rgba(255,255,255,.3)'; x.fillRect(300, SAFE.top + 166, 590, 8); x.fillStyle = '#ffd23e'; x.fillRect(300, SAFE.top + 166, 590 * Math.min(1, t / d.dur), 8);
  } else {
    const font = { hand: F.pen, neon: F.neon, show: F.show }[c.titleStyle], [s, L] = fitFont(x, a || b, font, c.titleStyle === 'hand' ? 150 : 128, 860, 2), lh = s * 1.3; x.translate(540, SAFE.top + lh / 2 + 10);
    if (c.titleStyle === 'show') { x.scale(back(p), back(p)); x.rotate(-.035); }
    const sub = a && b;
    L.forEach((l, i) => { const y = i * lh; x.font = font(s);
      if (c.titleStyle === 'neon') { const f = t < .9 && rnd(Math.floor(t * 18)) > .55 ? .35 : 1; x.globalAlpha = o * f; x.strokeStyle = '#ff2d6b'; for (const [w, q] of [[44, .12], [28, .18], [15, .5]]) { x.globalAlpha = o * f * q; x.lineWidth = w; x.strokeText(l, 0, y); } x.globalAlpha = o * f; x.fillStyle = '#fff4f7'; x.fillText(l, 0, y); }
      else if (c.titleStyle === 'show') { x.strokeStyle = '#221013'; x.lineWidth = 34; x.strokeText(l, 5, y + 9); x.strokeStyle = '#fff'; x.lineWidth = 20; x.strokeText(l, 0, y); x.fillStyle = '#e5322d'; x.fillText(l, 0, y); }
      else { x.shadowColor = 'rgba(0,0,0,.55)'; x.shadowBlur = 18; x.fillStyle = '#fff'; x.fillText(l, 0, y); x.shadowBlur = 0; } });
    if (sub) { const y = L.length * lh - s * .05; const bf = c.titleStyle === 'hand' ? F.pen : F.jua; fitFont(x, b, bf, c.titleStyle === 'hand' ? 78 : 54, 800, 1); const w = x.measureText(b).width; if (c.titleStyle === 'show') { x.fillStyle = '#ffd23e'; x.beginPath(); x.roundRect(-w / 2 - 30, y - 38, w + 60, 76, 38); x.fill(); x.fillStyle = '#221013'; } else { x.shadowColor = 'rgba(0,0,0,.6)'; x.shadowBlur = 14; x.fillStyle = '#fff'; } x.fillText(b, 0, y + 2); }
  }
  x.restore();
}

function lyrics(x, t, c, d) {
  const L = c.lines; let i = -1; for (let k = 0; k < L.length; k++) if (L[k].t != null && L[k].t <= t) i = k; if (i < 0) return;
  let nx = d.dur; for (let k = i + 1; k < L.length; k++) if (L[k].t != null) { nx = L[k].t; break; }
  const cur = L[i], end = Math.min(nx, cur.t + 9), u = t - cur.t; if (t > end || !cur.text.trim()) return;
  const sung = Math.min(cur.e && cur.e < nx ? cur.e : end, end) - .1, font = { fill: F.black, soft: F.dodum, bounce: F.jua }[c.lyrStyle]; x.save(); x.textBaseline = 'middle'; x.textAlign = 'left'; x.lineJoin = 'round';
  const [s, rows] = fitFont(x, cur.text, font, c.lyrStyle === 'soft' ? 68 : 80, SAFE.r - SAFE.l, 2), lh = s * 1.38, y0 = SAFE.bottom - lh * (rows.length - .5), wd = rows.map(r => x.measureText(r).width), tot = wd.reduce((a, b) => a + b, 0);
  let done = Math.min(1, u / Math.max(.4, sung - cur.t)) * tot, n = 0; x.globalAlpha = Math.min(1, u / .15, (end - t) / .15 + .01);
  rows.forEach((r, k) => { const X = (SAFE.l + SAFE.r) / 2 - wd[k] / 2, y = y0 + k * lh;
    if (c.lyrStyle === 'fill') {
      x.strokeStyle = '#1a2a8f'; x.lineWidth = 20; x.strokeText(r, X, y); x.fillStyle = '#fff'; x.fillText(r, X, y);
      x.save(); x.beginPath(); x.rect(X - 12, y - lh, Math.max(0, Math.min(wd[k], done)) + (done > 0 ? 12 : 0), lh * 2); x.clip(); x.strokeStyle = '#fff'; x.lineWidth = 20; x.strokeText(r, X, y); x.fillStyle = '#e5322d'; x.fillText(r, X, y); x.restore(); done -= wd[k];
    } else if (c.lyrStyle === 'soft') { x.shadowColor = 'rgba(0,0,0,.7)'; x.shadowBlur = 20; x.fillStyle = '#fff'; x.fillText(r, X, y + (1 - Math.min(1, u / .4)) * 18); }
    else { let X2 = X; for (const ch of r) { const w = x.measureText(ch).width, q = back((u - n * .035) / .28); x.save(); x.translate(X2 + w / 2, y - 14 * d.beat * (n % 2)); x.scale(q, q); x.textAlign = 'center'; x.strokeStyle = '#221013'; x.lineWidth = 20; x.strokeText(ch, 0, 0); x.fillStyle = ['#ffd23e', '#fff', '#ff9db0'][n % 3]; x.fillText(ch, 0, 0); x.restore(); X2 += w; n++; } }
  }); x.restore();
}

function scoreBoard(x, t, c, d) {
  const en = c.out === 'en', unit = en ? 'pts' : 'điểm', u = t - (d.dur - 3.2); if (u < 0) return; const q = back(u / .45), n = Math.round(c.scoreVal * Math.min(1, u / 1.4)); x.save(); x.translate(500, 1130); x.scale(q, q); x.rotate(-.03);
  x.fillStyle = '#221013'; x.beginPath(); x.roundRect(-330, -190, 660, 380, 50); x.fill(); x.fillStyle = '#ffd23e'; x.beginPath(); x.roundRect(-310, -170, 620, 340, 36); x.fill();
  x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#221013'; x.font = F.jua(52); x.fillText(en ? "Today's score" : 'Điểm hôm nay', 0, -112); x.fillStyle = '#e5322d'; x.font = F.black(210); const w = x.measureText(n).width; x.font = F.black(64); const w2 = x.measureText(unit).width, x0 = -(w + 16 + w2) / 2; x.textAlign = 'left'; x.fillText(unit, x0 + w + 16, 88); x.font = F.black(210); x.fillText(n, x0, 38); x.restore();
  if (u > 1.4) for (let i = 0; i < 60; i++) { const v = u - 1.4, px = 540 + (rnd(i) - .5) * 1500 * Math.min(1, v * 1.4), py = 900 - 700 * rnd(i + 9) * Math.sin(Math.min(1.6, v * 2)) + 520 * v * v; x.save(); x.translate(px, py); x.rotate(v * 6 * (rnd(i + 3) - .5) + i); x.fillStyle = ['#e5322d', '#fff', '#5abeff', '#ffd23e', '#ff9db0'][i % 5]; x.fillRect(-11, -18, 22, 36); x.restore(); }
}

// 영상을 고르기 전에 보이는 그림
function demoScene(x, t) {
  const W = 720, H = 1280, b = Math.max(0, Math.sin(t * Math.PI * 2 * 1.8)) ** 6; x.fillStyle = '#d8323a'; x.fillRect(0, 0, W, H);
  x.fillStyle = '#f2a4a8'; for (let i = 0; i < 6; i++) x.fillRect(i * 130 + 10, 0, 62, 960);
  const pic = (px, py, w, h, f) => { x.fillStyle = '#7a1520'; x.fillRect(px + 8, py + 10, w, h); x.fillStyle = '#f3c534'; x.fillRect(px, py, w, h); x.fillStyle = f; x.fillRect(px + 14, py + 14, w - 28, h - 28); };
  pic(40, 400, 150, 190, '#9fc4e0'); pic(540, 330, 140, 150, '#fbe9d2'); pic(560, 540, 110, 130, '#e88a90');
  x.fillStyle = '#fff'; x.beginPath(); x.ellipse(115, 530, 32, 28, 0, 0, 7); x.ellipse(98, 475, 9, 32, -.15, 0, 7); x.ellipse(130, 475, 9, 32, .15, 0, 7); x.fill();
  x.fillStyle = '#e5322d'; x.beginPath(); x.moveTo(610, 440); x.bezierCurveTo(560, 400, 590, 370, 610, 392); x.bezierCurveTo(630, 370, 660, 400, 610, 440); x.fill();
  x.fillStyle = '#8c1a26'; x.fillRect(0, 960, W, 320);
  x.save(); x.translate(360 + Math.sin(t * 1.8 * Math.PI) * 9, 640 - b * 8); x.rotate(Math.sin(t * 1.8 * Math.PI) * .025);
  x.fillStyle = '#20262e'; x.beginPath(); x.moveTo(-230, 660); x.bezierCurveTo(-250, 260, -170, 190, -70, 170); x.lineTo(70, 170); x.bezierCurveTo(170, 190, 250, 260, 230, 660); x.fill();
  x.fillStyle = '#e0a184'; x.fillRect(-48, 90, 96, 110); x.fillStyle = '#f3bfa2'; x.beginPath(); x.ellipse(0, 0, 122, 148, 0, 0, 7); x.fill(); x.fillStyle = '#e0a184'; x.beginPath(); x.ellipse(-124, 8, 17, 30, 0, 0, 7); x.ellipse(124, 8, 17, 30, 0, 0, 7); x.fill();
  x.fillStyle = '#2a1a1c'; x.beginPath(); x.moveTo(-134, -8); x.bezierCurveTo(-170, -190, -40, -215, 6, -190); x.bezierCurveTo(90, -225, 165, -130, 134, -8); x.bezierCurveTo(118, -70, 90, -96, 20, -92); x.bezierCurveTo(-60, -88, -112, -76, -134, -8); x.fill();
  x.strokeStyle = '#2a1a1c'; x.lineWidth = 9; x.lineCap = 'round'; for (const s of [-1, 1]) { x.beginPath(); x.arc(s * 50, 8, 22, Math.PI * 1.15, Math.PI * 1.85); x.stroke(); x.beginPath(); x.moveTo(s * 28, -40); x.quadraticCurveTo(s * 52, -56, s * 78, -40); x.stroke(); }
  x.fillStyle = '#f0928c'; x.beginPath(); x.ellipse(-74, 48, 20, 12, 0, 0, 7); x.ellipse(74, 48, 20, 12, 0, 0, 7); x.fill(); x.fillStyle = '#8c1a26'; x.beginPath(); x.ellipse(0, 78, 26, 14 + 18 * b, 0, 0, 7); x.fill();
  x.fillStyle = '#20262e'; x.beginPath(); x.moveTo(215, 420); x.lineTo(110, 250); x.lineTo(50, 300); x.lineTo(150, 520); x.fill();
  x.save(); x.translate(26, 128); x.rotate(-.28); x.fillStyle = '#c9ccd2'; x.fillRect(-20, 30, 40, 190); x.fillStyle = '#ffd23e'; x.fillRect(-24, 44, 48, 16); x.fillStyle = '#2d3036'; x.beginPath(); x.arc(0, 0, 46, 0, 7); x.fill(); x.fillStyle = '#565b64'; x.beginPath(); x.arc(-13, -14, 16, 0, 7); x.fill(); x.fillStyle = '#f3bfa2'; for (let i = 0; i < 4; i++) { x.beginPath(); x.roundRect(-36, 84 + i * 27, 74, 25, 12); x.fill(); } x.restore();
  x.restore();
}
