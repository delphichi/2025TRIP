// FeelFul BR-1 呼吸引擎：可以拆開看的橫膈膜＋肺＋心跳。
// 一個輸入（呼吸法＋時間）推動畫面、面板和圖表；沒人碰時自己導覽，點一下就交給你，25 秒沒動作再接回導覽。
import * as THREE from 'three';
import {breathAt, ORDER, PATTERNS, PHASE_ZH, P} from './breath.js';
import {ACCENT, buildBody} from './body.js';

const W = 1600;
const H = 900;
const IDLE = 25;
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const ease = (x) => {
  const u = clamp(x, 0, 1);
  return u < 0.5 ? 4 * u * u * u : 1 - (-2 * u + 2) ** 3 / 2;
};

const VIEWS = {
  hero: {label: '斜角', az: 32, el: 12, d: 9.2, ty: -0.25},
  front: {label: '正面', az: 0, el: 4, d: 8.8, ty: -0.3},
  side: {label: '側面', az: 88, el: 6, d: 8.8, ty: -0.3},
  dia: {label: '橫膈膜', az: 20, el: 34, d: 6.4, ty: -1.15},
};
const TOGGLES = {glass: '肋骨透明', isolate: '只看橫膈膜', labels: '標籤'};
const LABELS = {
  diaphragm: '橫膈膜（吸氣的主力）',
  lungs: '肺（自己會回彈）',
  heart: '心臟',
  airway: '氣管',
  ribs: '肋骨（往上往外張）',
  belly: '腹壁（被推出去）',
};

const CSS = `
html,body{background:#eef1ef;overflow:hidden;margin:0}
#app{position:absolute!important;inset:auto!important;left:0;top:0;width:${W}px;height:${H}px;transform-origin:0 0;font-family:'Inter','PingFang TC','Noto Sans TC',sans-serif;color:#1f2a2c}
#gl{position:absolute;left:0;top:0;width:${W}px!important;height:${H}px!important;touch-action:none;cursor:grab}
#gl.drag{cursor:grabbing}
.ui{position:absolute;inset:0;pointer-events:none}
.panel{position:absolute;background:rgba(250,251,250,.9);border:1px solid #dfe5e2;border-radius:10px;padding:14px 16px;box-shadow:0 1px 0 rgba(0,0,0,.03)}
.k{font:600 11px 'JetBrains Mono',monospace;letter-spacing:1.4px;color:#7d8a87;text-transform:uppercase}
.title{left:36px;top:28px;background:none;border:none;box-shadow:none;padding:0}
.title h1{margin:0;font-size:30px;font-weight:800;letter-spacing:.5px}
.title p{margin:4px 0 0;font-size:15px;color:#5d6b68}
.bt{pointer-events:auto;cursor:pointer;display:flex;align-items:center;gap:8px;height:38px;padding:0 14px;border:1px solid #d8e0dd;border-radius:7px;background:#fff;font-size:15px;font-weight:600;color:#33403e;margin-top:8px;transition:background .2s,border-color .2s}
.bt small{font:600 10px 'JetBrains Mono',monospace;color:#97a29f;letter-spacing:1px;margin-left:auto}
.bt.on{background:${ACCENT};border-color:${ACCENT};color:#fff}
.bt.on small{color:#ffe6d8}
.row{display:flex;gap:8px}
.row .bt{margin-top:0}
.phase{font-size:46px;font-weight:800;line-height:1;margin-top:6px}
.phase span{font:600 22px 'JetBrains Mono',monospace;color:#7d8a87;margin-left:10px}
.segs{display:flex;gap:4px;margin-top:12px}
.segs div{height:8px;border-radius:4px;background:#dfe5e2;position:relative;overflow:hidden}
.segs div i{position:absolute;left:0;top:0;bottom:0;background:${ACCENT}}
.segs div.h i{background:#9fb3ae}
.seglab{display:flex;gap:4px;margin-top:5px;font:600 10px 'JetBrains Mono',monospace;color:#97a29f}
.r{display:flex;justify-content:space-between;align-items:baseline;padding:7px 0;border-bottom:1px solid #edf1ef}
.r:last-child{border-bottom:none}
.r b{font:700 24px 'JetBrains Mono',monospace;color:#1f2a2c}
.r b.acc{color:${ACCENT}}
.r em{font-style:normal;font-size:12px;color:#8a9693;margin-left:4px}
.r span{font-size:14px;color:#4c5957}
.note{position:absolute;left:36px;bottom:16px;width:1100px;font-size:11.5px;line-height:1.5;color:#8a9693}
.tourchip{position:absolute;right:36px;top:34px;display:flex;align-items:center;gap:7px;height:26px;padding:0 12px;border:1px solid #dfe5e2;border-radius:5px;background:rgba(255,255,255,.95);font:700 10px 'JetBrains Mono',monospace;letter-spacing:1.3px;cursor:pointer;pointer-events:auto;white-space:nowrap}
.tourchip i{display:block;width:7px;height:7px;border-radius:50%;background:${ACCENT}}
.tourchip.on i{animation:blink 1.2s steps(2) infinite}
@keyframes blink{50%{opacity:.15}}
svg.lead{position:absolute;inset:0;overflow:visible}
.lab{position:absolute;font-size:15px;font-weight:700;color:#2b3634;background:rgba(255,255,255,.88);padding:3px 8px;border-radius:5px;white-space:nowrap;border:1px solid #e3e9e6}
.lab.acc{border-color:${ACCENT};color:${ACCENT}}
.cursor{position:absolute;width:22px;height:22px;margin:-2px 0 0 -2px}
.ringc{position:absolute;width:44px;height:44px;margin:-22px 0 0 -22px;border:2px solid ${ACCENT};border-radius:50%}
.turn{position:fixed;left:0;right:0;bottom:10px;text-align:center;font:600 12px 'JetBrains Mono',monospace;color:#8a9693;display:none}
@media (orientation:portrait) and (max-width:820px){.turn{display:block}}
`;

// 導覽腳本：時間（秒）→ 動作。游標先移過去，再按。
const TOUR = [
  {t: 0.0, view: 'hero', pat: 'normal', show: {labels: 1, glass: 0, isolate: 0}},
  {t: 9.0, click: 'pat:f478'},
  {t: 14.0, click: 'view:front'},
  {t: 22.0, click: 'tog:isolate'},
  {t: 23.0, click: 'view:dia'},
  {t: 34.0, click: 'tog:isolate'},
  {t: 35.0, click: 'view:side'},
  {t: 36.5, click: 'tog:glass'},
  {t: 44.0, click: 'pat:res'},
  {t: 47.0, click: 'view:hero'},
  {t: 64.0, click: 'pat:box'},
  {t: 66.0, click: 'tog:glass'},
  {t: 82.0, end: true},
];
const TOUR_LEN = 82;

function main() {
  const st = document.createElement('style');
  st.textContent = CSS;
  document.head.appendChild(st);
  document.title = 'FeelFul BR-1 呼吸引擎';
  const app = document.getElementById('app');

  // ------------------------------------------------------------ 3D
  const canvas = document.createElement('canvas');
  canvas.id = 'gl';
  app.appendChild(canvas);
  const renderer = new THREE.WebGLRenderer({canvas, antialias: true, preserveDrawingBuffer: true});
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.NeutralToneMapping;
  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#eef1ef');
  const camera = new THREE.PerspectiveCamera(30, W / H, 0.1, 100);
  scene.add(new THREE.HemisphereLight('#ffffff', '#cdd6d2', 1.5));
  const key = new THREE.DirectionalLight('#fff8ee', 2.2);
  key.position.set(-3, 5, 6);
  scene.add(key);
  const rim = new THREE.DirectionalLight('#dfeeff', 1.1);
  rim.position.set(4, 2, -5);
  scene.add(rim);
  const body = buildBody();
  body.root.position.x = 0.15;
  scene.add(body.root);

  // ------------------------------------------------------------ 面板
  const ui = document.createElement('div');
  ui.className = 'ui';
  app.appendChild(ui);
  const el = (cls, html, style = {}) => {
    const d = document.createElement('div');
    d.className = cls;
    d.innerHTML = html;
    Object.assign(d.style, style);
    ui.appendChild(d);
    return d;
  };
  el('panel title', `<h1>FeelFul BR-1 呼吸引擎</h1><p>按一種呼吸法，看橫膈膜怎麼把空氣「拉」進來</p>`);
  const btn = {};
  const left = el('panel', `<div class="k">呼吸法 · PATTERN</div>`, {left: '36px', top: '118px', width: '270px'});
  for (const k of ORDER) {
    const p = PATTERNS[k];
    const b = document.createElement('div');
    b.className = 'bt';
    b.innerHTML = `${p.name}<small>${p.seg.map(([, d]) => d).join('-')}</small>`;
    left.appendChild(b);
    btn['pat:' + k] = b;
  }
  const phaseP = el('panel', `<div class="k">現在 · PHASE</div><div class="phase" id="ph"></div><div class="segs" id="segs"></div><div class="seglab" id="seglab"></div>`, {left: '36px', top: '370px', width: '270px'});
  const vp = el('panel', `<div class="k">視角 · VIEW</div><div class="row" id="vrow"></div><div class="k" style="margin-top:14px">拆開看 · TEARDOWN</div><div id="trow"></div>`, {left: '36px', top: '560px', width: '270px'});
  for (const [k, v] of Object.entries(VIEWS)) {
    const b = document.createElement('div');
    b.className = 'bt';
    b.textContent = v.label;
    b.style.padding = '0 10px';
    vp.querySelector('#vrow').appendChild(b);
    btn['view:' + k] = b;
  }
  for (const [k, v] of Object.entries(TOGGLES)) {
    const b = document.createElement('div');
    b.className = 'bt';
    b.textContent = v;
    vp.querySelector('#trow').appendChild(b);
    btn['tog:' + k] = b;
  }
  const RD = [
    ['V', '肺裡的空氣', 'mL'],
    ['dV', '這口氣吸進', 'mL'],
    ['dia', '橫膈膜往下', 'cm'],
    ['Ppl', '胸膜腔壓力', 'cmH₂O'],
    ['Palv', '肺泡壓力', 'cmH₂O'],
    ['flow', '氣流（＋吸／−吐）', 'L/s'],
    ['HR', '心跳', 'bpm'],
    ['rate', '呼吸', '次/分'],
  ];
  const right = el('panel', `<div class="k">讀數 · LIVE</div>` + RD.map(([k, n, u]) => `<div class="r"><span>${n}</span><div><b id="r-${k}"></b><em>${u}</em></div></div>`).join(''), {right: '36px', top: '118px', width: '300px'});
  const chartP = el('panel', `<div class="k">最近 20 秒 · 肺容量（橘）· 心跳（灰）</div>`, {right: '36px', top: '560px', width: '300px', height: '214px'});
  const cv = document.createElement('canvas');
  cv.width = 536;
  cv.height = 340;
  Object.assign(cv.style, {width: '268px', height: '170px', marginTop: '8px', display: 'block'});
  chartP.appendChild(cv);
  const g2 = cv.getContext('2d');
  el('note', `數字取教科書常見值（Guyton & Hall《醫學生理學》、West《呼吸生理學》）：平常一口氣約 500 mL、吐完後肺裡約剩 2,400 mL、胸膜腔壓力約 −5 → −7.5 cmH₂O、橫膈膜負責約七成。慢呼吸的吸氣量與心跳起伏幅度是示意值。教學用，不是醫療建議。拖曳可旋轉，滾輪可縮放。`);
  const tourChip = el('tourchip', '');
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('class', 'lead');
  svg.setAttribute('width', W);
  svg.setAttribute('height', H);
  ui.appendChild(svg);
  const labs = {};
  for (const [k, t] of Object.entries(LABELS)) {
    const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
    line.setAttribute('stroke', '#7d8a87');
    line.setAttribute('stroke-width', '1.2');
    svg.appendChild(line);
    const dot = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
    dot.setAttribute('r', '3.5');
    svg.appendChild(dot);
    labs[k] = {line, dot, div: el('lab', t)};
  }
  const cursor = el('cursor', `<svg width="22" height="22" viewBox="0 0 22 22"><path d="M2 2 L2 18 L7 13.5 L10.5 20.5 L13.5 19 L10 12 L17 12 Z" fill="#1f2a2c" stroke="#fff" stroke-width="1.5"/></svg>`);
  const ringc = el('ringc', '');
  const note = document.createElement('div');
  note.className = 'turn';
  note.textContent = '手機請轉橫向看完整畫面';
  document.body.appendChild(note);

  // ------------------------------------------------------------ 尺寸
  let scale = 1;
  const fit = () => {
    scale = Math.min(innerWidth / W, innerHeight / H);
    app.style.transform = `translate(${(innerWidth - W * scale) / 2}px, ${(innerHeight - H * scale) / 2}px) scale(${scale})`;
    renderer.setPixelRatio(clamp((devicePixelRatio || 1) * scale, 0.75, 2));
    renderer.setSize(W, H, false);
  };
  fit();
  addEventListener('resize', fit);

  // ------------------------------------------------------------ 狀態
  let T = 0;
  let pat = 'normal';
  let pt = 0; // 這個呼吸法開始後的秒數
  let view = 'hero';
  let viewT = -9;
  const tog = {glass: {on: 0, t: -9}, isolate: {on: 0, t: -9}, labels: {on: 1, t: -9}};
  const off = {az: 0, el: 0, k: 1};
  const cam = {...VIEWS.hero};
  let beat = 0;
  const hist = [];
  let ring = {t: -9, x: 0, y: 0};
  const eased = (k, dur = 0.7) => {
    const x = ease((T - tog[k].t) / dur);
    return tog[k].on ? x : 1 - x;
  };
  const center = (b) => {
    const r = b.getBoundingClientRect();
    const a = app.getBoundingClientRect();
    return [(r.left + r.width / 2 - a.left) / scale, (r.top + r.height / 2 - a.top) / scale];
  };
  const act = (id) => {
    const [kind, k] = id.split(':');
    if (kind === 'pat') {
      if (pat !== k) {
        pat = k;
        pt = 0;
      }
    } else if (kind === 'view') {
      view = k;
      viewT = T;
      Object.assign(off, {az: 0, el: 0, k: 1});
    } else if (kind === 'tog') {
      tog[k].on = tog[k].on ? 0 : 1;
      tog[k].t = T;
    }
    const [x, y] = center(btn[id]);
    ring = {t: T, x, y};
  };

  // ------------------------------------------------------------ 導覽
  const AP = {on: true, t0: 0, idx: 0};
  let lastInput = 0;
  const startTour = () => {
    AP.on = true;
    AP.t0 = T;
    AP.idx = 0;
    const s = TOUR[0];
    pat = s.pat;
    pt = 0;
    view = s.view;
    viewT = T;
    for (const [k, v] of Object.entries(s.show)) {
      tog[k].on = v;
      tog[k].t = T - 9;
    }
    Object.assign(off, {az: 0, el: 0, k: 1});
  };
  const takeOver = () => {
    lastInput = T;
    AP.on = false;
  };
  tourChip.addEventListener('pointerdown', (e) => {
    e.stopPropagation();
    lastInput = T;
    if (AP.on) takeOver();
    else startTour();
  });
  for (const [id, b] of Object.entries(btn))
    b.addEventListener('pointerdown', (e) => {
      e.stopPropagation();
      takeOver();
      act(id);
    });
  let drag = null;
  canvas.addEventListener('pointerdown', (e) => {
    takeOver();
    drag = {x: e.clientX, y: e.clientY};
    canvas.setPointerCapture(e.pointerId);
    canvas.classList.add('drag');
  });
  canvas.addEventListener('pointermove', (e) => {
    if (!drag) return;
    off.az += ((e.clientX - drag.x) / scale) * 0.3;
    off.el = clamp(off.el + ((e.clientY - drag.y) / scale) * 0.2, -25, 60);
    drag = {x: e.clientX, y: e.clientY};
    lastInput = T;
  });
  const endDrag = () => {
    drag = null;
    canvas.classList.remove('drag');
  };
  canvas.addEventListener('pointerup', endDrag);
  canvas.addEventListener('pointercancel', endDrag);
  canvas.addEventListener(
    'wheel',
    (e) => {
      e.preventDefault();
      takeOver();
      off.k = clamp(off.k * Math.exp(e.deltaY * 0.0012), 0.5, 2.2);
    },
    {passive: false},
  );
  addEventListener('keydown', (e) => {
    const m = {1: 'pat:normal', 2: 'pat:f478', 3: 'pat:box', 4: 'pat:res', g: 'tog:glass', i: 'tog:isolate', l: 'tog:labels'}[e.key.toLowerCase()];
    if (!m) return;
    takeOver();
    act(m);
  });

  // 導覽游標：下一個要按的按鈕前 1.1 秒開始移過去
  const cursorAt = (c) => {
    let prev = [W / 2, H * 0.62];
    for (const s of TOUR) {
      if (!s.click) continue;
      const tgt = center(btn[s.click]);
      if (c < s.t - 1.1) return {x: prev[0], y: prev[1]};
      if (c < s.t) {
        const k = ease((c - (s.t - 1.1)) / 1.1);
        return {x: prev[0] + (tgt[0] - prev[0]) * k, y: prev[1] + (tgt[1] - prev[1]) * k};
      }
      prev = tgt;
    }
    return {x: prev[0], y: prev[1]};
  };

  // ------------------------------------------------------------ 圖表
  const drawChart = () => {
    const w = cv.width;
    const h = cv.height;
    g2.clearRect(0, 0, w, h);
    g2.strokeStyle = '#e6ebe9';
    g2.lineWidth = 2;
    for (let i = 1; i < 4; i++) {
      g2.beginPath();
      g2.moveTo(0, (h * i) / 4);
      g2.lineTo(w, (h * i) / 4);
      g2.stroke();
    }
    if (hist.length < 2) return;
    const t1 = hist[hist.length - 1].t;
    const X = (t) => w - ((t1 - t) / 20) * w;
    const line = (f, col, lw) => {
      g2.strokeStyle = col;
      g2.lineWidth = lw;
      g2.beginPath();
      hist.forEach((p, i) => (i ? g2.lineTo(X(p.t), f(p)) : g2.moveTo(X(p.t), f(p))));
      g2.stroke();
    };
    line((p) => h - 14 - ((p.V - P.FRC) / 1600) * (h - 40), ACCENT, 5);
    line((p) => h / 2 - (p.HR - P.HR0) * 9, '#8fa39e', 3);
    g2.fillStyle = '#97a29f';
    g2.font = '600 20px JetBrains Mono, monospace';
    g2.fillText('−20 s', 8, h - 8);
    g2.fillText('現在', w - 48, h - 8);
  };

  // ------------------------------------------------------------ 每一格
  const fmt = (x, n = 0) => (x < 0 ? '−' : '') + Math.abs(x).toLocaleString('en-US', {minimumFractionDigits: n, maximumFractionDigits: n});
  const R = Object.fromEntries(RD.map(([k]) => [k, document.getElementById('r-' + k)]));
  const ph = document.getElementById('ph');
  const segs = document.getElementById('segs');
  const seglab = document.getElementById('seglab');
  let segKey = '';
  const pv = new THREE.Vector3();
  const project = (v) => {
    pv.copy(v).add(body.root.position).project(camera);
    return [(pv.x * 0.5 + 0.5) * W, (-pv.y * 0.5 + 0.5) * H];
  };
  const LABEL_POS = {diaphragm: [1075, 610], lungs: [400, 250], heart: [1075, 440], airway: [1075, 150], ribs: [1075, 300], belly: [420, 700]};
  let last = performance.now();
  let lastHist = -1;

  const frame = (now) => {
    const dt = Math.min(0.1, Math.max(0, (now - last) / 1000));
    last = now;
    T += dt;
    pt += dt;
    let cur = {x: -99, y: -99};
    if (AP.on) {
      const c = T - AP.t0;
      if (c >= TOUR_LEN) startTour();
      else {
        while (AP.idx + 1 < TOUR.length && TOUR[AP.idx + 1].t <= c) {
          AP.idx++;
          if (TOUR[AP.idx].click) act(TOUR[AP.idx].click);
        }
        cur = cursorAt(c);
      }
    } else if (T - lastInput > IDLE) startTour();

    const b = breathAt(pat, pt);
    beat += (b.HR / 60) * dt;
    if (T - lastHist > 0.05) {
      hist.push({t: T, V: b.V, HR: b.HR});
      lastHist = T;
      while (hist.length && T - hist[0].t > 20.5) hist.shift();
    }

    // 相機：慢慢追目標，導覽時加一點緩慢環繞
    const tv = VIEWS[view];
    const drift = AP.on ? 4 * Math.sin((T - viewT) * 0.15) : 0;
    const tgt = {az: tv.az + off.az + drift, el: clamp(tv.el + off.el, -20, 80), d: tv.d * off.k, ty: tv.ty};
    const k = 1 - Math.exp(-dt / 0.5);
    for (const key2 of ['az', 'el', 'd', 'ty']) cam[key2] += (tgt[key2] - cam[key2]) * k;
    const az = (cam.az * Math.PI) / 180;
    const elv = (cam.el * Math.PI) / 180;
    camera.position.set(cam.d * Math.cos(elv) * Math.sin(az), cam.ty + cam.d * Math.sin(elv), cam.d * Math.cos(elv) * Math.cos(az));
    camera.lookAt(0, cam.ty, 0);
    camera.setViewOffset(W, H, 0, 0, W, H);
    camera.updateMatrixWorld();

    body.update(b, {beat, glass: eased('glass'), isolate: eased('isolate')});
    renderer.render(scene, camera);

    // 面板
    for (const [id, el2] of Object.entries(btn)) {
      const [kind, kk] = id.split(':');
      const on = kind === 'pat' ? pat === kk : kind === 'view' ? view === kk : !!tog[kk].on;
      el2.classList.toggle('on', on);
    }
    const p = PATTERNS[pat];
    const sk = pat;
    if (segKey !== sk) {
      segKey = sk;
      segs.innerHTML = p.seg.map(([kk, d]) => `<div class="${kk === 'in' || kk === 'out' ? '' : 'h'}" style="flex:${d}"><i></i></div>`).join('');
      seglab.innerHTML = p.seg.map(([kk, d]) => `<span style="flex:${d}">${PHASE_ZH[kk]} ${d}s</span>`).join('');
    }
    const tc = ((pt % b.cycle) + b.cycle) % b.cycle;
    let acc = 0;
    [...segs.children].forEach((d, i) => {
      const dd = p.seg[i][1];
      d.firstChild.style.width = `${clamp((tc - acc) / dd, 0, 1) * 100}%`;
      acc += dd;
    });
    ph.innerHTML = `${PHASE_ZH[b.phase]}<span>${b.left.toFixed(1)} s</span>`;
    ph.style.color = b.phase === 'in' ? ACCENT : '#1f2a2c';
    R.V.textContent = fmt(b.V);
    R.dV.textContent = '+' + fmt(b.dV);
    R.dia.textContent = fmt(b.dia, 1);
    R.dia.classList.toggle('acc', b.phase === 'in');
    R.Ppl.textContent = fmt(b.Ppl, 1);
    R.Palv.textContent = fmt(Math.abs(b.Palv) < 0.05 ? 0 : b.Palv, 1);
    R.flow.textContent = (b.flow > 0.005 ? '+' : '') + fmt(Math.abs(b.flow) < 0.005 ? 0 : b.flow, 2);
    R.HR.textContent = fmt(b.HR);
    R.rate.textContent = fmt(b.rate, 0);
    drawChart();

    // 標籤和引線
    const lo = eased('labels', 0.5);
    const iso = eased('isolate');
    for (const [kk, L] of Object.entries(labs)) {
      const vis = lo * (kk === 'diaphragm' || kk === 'lungs' ? 1 : 1 - iso);
      const [ax, ay] = project(body.anchors[kk]);
      const [lx, ly] = LABEL_POS[kk];
      const hot = (kk === 'diaphragm' && b.working === 'diaphragm') || (kk === 'lungs' && b.working === 'lungs');
      L.div.style.opacity = vis;
      L.div.classList.toggle('acc', hot);
      const lw = L.div.offsetWidth;
      const leftSide = lx < W / 2;
      L.div.style.left = `${leftSide ? lx - lw : lx}px`;
      L.div.style.top = `${ly - 13}px`;
      L.line.setAttribute('x1', ax);
      L.line.setAttribute('y1', ay);
      L.line.setAttribute('x2', lx);
      L.line.setAttribute('y2', ly);
      L.line.setAttribute('opacity', vis);
      L.line.setAttribute('stroke', hot ? ACCENT : '#7d8a87');
      L.dot.setAttribute('cx', ax);
      L.dot.setAttribute('cy', ay);
      L.dot.setAttribute('fill', hot ? ACCENT : '#4c5957');
      L.dot.setAttribute('opacity', vis);
    }

    // 游標
    cursor.style.display = AP.on ? 'block' : 'none';
    cursor.style.left = `${cur.x}px`;
    cursor.style.top = `${cur.y}px`;
    const rk = Math.max(0, 1 - (T - ring.t) / 0.55);
    ringc.style.opacity = rk;
    ringc.style.left = `${ring.x}px`;
    ringc.style.top = `${ring.y}px`;
    ringc.style.transform = `scale(${1.4 - 0.6 * rk})`;
    if (tourChip.classList.contains('on') !== AP.on || !tourChip.firstChild) {
      tourChip.classList.toggle('on', AP.on);
      tourChip.innerHTML = AP.on ? '<i></i>自動導覽中 · 點一下自己操作' : '▶ 回到自動導覽';
    }
    requestAnimationFrame(frame);
  };
  startTour();
  requestAnimationFrame(frame);
  window.BR = {
    get T() {
      return T;
    },
    jump(t) {
      // 截圖用：快轉導覽到 t 秒
      AP.on = true;
      AP.t0 = T - t;
      AP.idx = 0;
      startTour();
      AP.t0 = T - t;
      for (const s of TOUR) if (s.click && s.t <= t) act(s.click);
      AP.idx = TOUR.filter((s) => s.t <= t).length - 1;
      pt = t - [...TOUR].reverse().find((s) => s.t <= t && (s.click || '').startsWith('pat') || s.t === 0).t;
    },
  };
}

main();
