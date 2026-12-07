// 章魚漫遊 EP01 瓦爾帕萊索：觀景台黃昏封面，Crucible Cook 路徑追蹤（不含章魚，章魚之後用 2D 疊上）
// node cover_valpo.mjs <out.png> [width] [height] [samples] [exposure]
import { createServer } from 'node:http';
import { readFile, writeFile } from 'node:fs/promises';
import { chromium } from 'playwright-core';

const [OUT = 'cover.png', Wd = '480', Ht = '270', SPP = '16', EXPO = '1'] = process.argv.slice(2);

const sceneJs = String.raw`
import { box, sphere, cylinder, createEnvironmentMap } from 'crucible';
import { renderPathTracedImage, toneMapToRgba8 } from 'crucible/addons/path-tracer';
const W = ${+Wd}, H = ${+Ht}, SPP = ${+SPP}, EXPO = ${+EXPO};
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const hex = c => [((c >> 16) & 255) / 255, ((c >> 8) & 255) / 255, (c & 255) / 255].map(v => Math.pow(v, 2.2));
const BOX = box(0.02, 1), SPH = sphere(24, 12), CYL = cylinder(16, 0);
// 欄優先 4x4：位移 * 旋轉(Y,X,Z) * 縮放
function M(p, s = [1, 1, 1], r = [0, 0, 0]) {
  const [rx, ry, rz] = r, cx = Math.cos(rx), sx = Math.sin(rx), cy = Math.cos(ry), sy = Math.sin(ry), cz = Math.cos(rz), sz = Math.sin(rz);
  const Ry = [[cy, 0, sy], [0, 1, 0], [-sy, 0, cy]], Rx = [[1, 0, 0], [0, cx, -sx], [0, sx, cx]], Rz = [[cz, -sz, 0], [sz, cz, 0], [0, 0, 1]];
  const mul = (A, B) => A.map((row, i) => [0, 1, 2].map(j => row[0] * B[0][j] + row[1] * B[1][j] + row[2] * B[2][j]));
  const R = mul(mul(Ry, Rx), Rz);
  return new Float32Array([R[0][0] * s[0], R[1][0] * s[0], R[2][0] * s[0], 0, R[0][1] * s[1], R[1][1] * s[1], R[2][1] * s[1], 0, R[0][2] * s[2], R[1][2] * s[2], R[2][2] * s[2], 0, p[0], p[1], p[2], 1]);
}
const parts = []; globalThis.NOSLAB = true;
const mat = (c, o = {}) => ({ color: Array.isArray(c) ? c : hex(c), metallic: 0, roughness: 0.8, emission: 0, ...o });
const B = (w, h, d, c, x, y, z, r, o) => parts.push({ name: 'b' + parts.length, geometry: BOX, matrix: M([x, y, z], [w, h, d], r), material: mat(c, o) });
const C = (rad, h, c, x, y, z, r, o) => parts.push({ name: 'c' + parts.length, geometry: CYL, matrix: M([x, y, z], [rad, h, rad], r), material: mat(c, o) });
const S = (rad, c, x, y, z, sc = [1, 1, 1], o) => parts.push({ name: 's' + parts.length, geometry: SPH, matrix: M([x, y, z], sc.map(v => v * rad)), material: mat(c, o) });
function rod(a, b, rad, c) { const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], L = Math.hypot(...d); const yaw = Math.atan2(d[0], d[2]), pitch = Math.acos(d[1] / L);
  parts.push({ name: 'r' + parts.length, geometry: CYL, matrix: M([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], [rad, L, rad], [pitch, yaw, 0]), material: mat(c, { metallic: 0.6, roughness: 0.45 }) }); }
const PAL = [0xff6b6b, 0xffd166, 0x4ecdc4, 0x9b8cff, 0xff9f6e, 0x7fc8ff, 0xf78fb3, 0x6fbf73, 0xe9e2d0, 0x3d6fb6, 0xc2483d];
const pick = () => PAL[Math.floor(rnd() * PAL.length)];

// 海＋船＋貨櫃吊車
B(800, 0.2, 400, 0x174e78, 0, -22.1, -160, [0, 0, 0], { roughness: 0.18, metallic: 0 });
function ship(x, y, z, s, c) { B(6 * s, 1 * s, 1.6 * s, c, x, y + 0.5 * s, z); B(1.6 * s, 1 * s, 1.3 * s, 0xffffff, x + 1.8 * s, y + 1.5 * s, z); for (let i = 0; i < 4; i++) B(0.9 * s, 0.7 * s, 1.2 * s, PAL[(i * 3) % PAL.length], x - 2.2 * s + i * 0.95 * s, y + 1.35 * s, z); }
ship(-22, -22, -60, 2.4, 0xc2483d); ship(-6, -22, -95, 3, 0x3d6fb6); ship(4, -22, -40, 2, 0xff9f6e);
for (let i = 0; i < 3; i++) { const x = -2 + i * 7, y = -22, z = -48, s = 2; rod([x - s, y, z], [x - s, y + 6 * s, z], 0.12 * s, 0xd9534f); rod([x + s, y, z], [x + s, y + 6 * s, z], 0.12 * s, 0xd9534f); rod([x - 3 * s, y + 6 * s, z], [x + 4 * s, y + 6 * s, z], 0.14 * s, 0xd9534f); }
// 兩側山坡上一層層的鐵皮屋
function hillside(cx, cz, width, rows, baseY, step, dz) {
  for (let r = 0; r < rows; r++) {
    const y = baseY + r * step, z = cz - r * dz, wr = width * (1 - r * 0.02);
    B(wr + 6, step + 0.4, dz + 0.2, r % 3 === 2 ? 0x6f7a4a : 0x7d6a50, cx, y - step / 2, z - 0.1);
    for (let x = -wr / 2; x < wr / 2; x += 2.4 + rnd() * 1.4) {
      if (rnd() < 0.12) { S(1.0 + rnd() * 0.5, 0x4f7f45, cx + x, y + 0.9, z); continue; }      // 樹
      const hh = 1.4 + rnd() * 2.2, ww = 1.6 + rnd() * 1.0, dd = 1.4 + rnd() * 0.8;
      B(ww, hh, dd, pick(), cx + x, y + hh / 2, z + (rnd() - 0.5) * 0.6, [0, (rnd() - 0.5) * 0.2, 0], { roughness: 0.6 });
      if (rnd() < 0.5) B(ww + 0.3, 0.14, dd + 0.3, 0x8f979f, cx + x, y + hh + 0.07, z, [0.12, 0, 0], { metallic: 0.5, roughness: 0.4 });
    }
  }
}
hillside(48, -62, 120, 13, -22, 2.5, 2.6);
// 觀景台：木地板、鐵欄杆、長椅、路燈
B(30, 0.3, 5, 0x9c8a72, 0, -0.15, 0, [0, 0, 0], { roughness: 0.9 });
for (let i = -14; i <= 14; i++) C(0.04, 1, 0x222222, i, 0.5, -2.4, [0, 0, 0], { metallic: 0.7, roughness: 0.4 });
rod([-14.5, 1, -2.4], [14.5, 1, -2.4], 0.05, 0x222222); rod([-14.5, 0.55, -2.4], [14.5, 0.55, -2.4], 0.03, 0x222222);
B(2.2, 0.08, 0.5, 0x7a4a2a, 0, 0.48, -1.2, [0, 0, 0], { roughness: 0.55 }); for (const x of [-0.95, 0.95]) B(0.08, 0.48, 0.5, 0x333333, x, 0.24, -1.2);
C(0.06, 2.6, 0x23302a, -3.5, 1.3, -2.0, [0, 0, 0], { metallic: 0.6, roughness: 0.4 }); S(0.16, 0xffe2a0, -3.5, 2.7, -2.0, [1, 1, 1], { emission: 6, emissiveColor: [1, 0.75, 0.4] });
// 鵜鶘停在欄杆上
{ const x = 5.6, y = 1.05, z = -2.4; S(0.28, 0x8a8f99, x, y, z, [1.4, 0.9, 0.9]); C(0.08, 0.4, 0xe8e4dc, x + 0.25 * 0.95, y + 0.3, z - 0.07); S(0.11, 0xf2efe8, x + 0.27, y + 0.52, z - 0.08);
  B(0.5, 0.06, 0.1, 0xe8b04a, x + 0.5, y + 0.44, z - 0.12, [0, 0.3, -0.4]); }

// 天空：程式產生的黃昏等距長方圖（中心看向 -Z）
const EW = 1024, EH = 512, data = new Float32Array(EW * EH * 3);
const sunDir = (() => { const v = [-0.42, 0.06, -0.9]; const l = Math.hypot(...v); return v.map(a => a / l); })();
for (let j = 0; j < EH; j++) for (let i = 0; i < EW; i++) {
  const lon = (i / EW - 0.5) * 2 * Math.PI, lat = (0.5 - j / EH) * Math.PI;
  const d = [Math.sin(lon) * Math.cos(lat), Math.sin(lat), -Math.cos(lon) * Math.cos(lat)];
  const e = Math.max(0, d[1]); let c;
  if (d[1] >= 0) { const t = Math.pow(e, 0.45); c = [1.3 * (1 - t) + 0.12 * t, 0.5 * (1 - t) + 0.16 * t, 0.2 * (1 - t) + 0.42 * t]; }
  else c = [0.25, 0.18, 0.15];
  const cosA = d[0] * sunDir[0] + d[1] * sunDir[1] + d[2] * sunDir[2];
  const glow = Math.pow(Math.max(0, cosA), 64) * 3 + Math.pow(Math.max(0, cosA), 8) * 0.6;
  c = [c[0] + glow * 1.0, c[1] + glow * 0.6, c[2] + glow * 0.3];
  const disk = Math.pow(Math.max(0, cosA), 3000) * 40; c = [c[0] + disk, c[1] + disk * 0.75, c[2] + disk * 0.45];
  data.set(c, (j * EW + i) * 3);
}
const environment = { map: createEnvironmentMap({ width: EW, height: EH, data, intensity: 0.55 }), lightDirection: sunDir, keyColor: [1, 0.6, 0.32], keyIntensity: 4 };
const camera = { eye: [0, 2.4, 3.4], target: [6, -4, -50], fov: 56 };
document.title = 'parts ' + parts.length;
try {
  const { linear, report } = await renderPathTracedImage({ parts, environment, camera }, { width: W, height: H, samples: SPP, bounces: 6, seed: 0, denoise: true, backend: 'gpu', maxSeconds: 600 });
  const L = new Float32Array(linear.length); for (let k = 0; k < linear.length; k++) L[k] = linear[k] * ((k % 4) === 3 && linear.length === W * H * 4 ? 1 : EXPO);
  const rgba = toneMapToRgba8(L, W, H, {});
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H; cv.getContext('2d').putImageData(new ImageData(rgba, W, H), 0, 0);
  window.result = { png: cv.toDataURL('image/png'), report };
} catch (e) { window.result = { error: String(e && e.stack || e) }; }
`;
const page = `<!doctype html><script type="importmap">{ "imports": { "crucible": "/node_modules/crucible/build/67.module.js", "crucible/addons/path-tracer": "/node_modules/crucible/build/path-tracer.js" } }</script><script type="module">${sceneJs}</script>`;
const server = createServer(async (req, res) => {
  if (req.url === '/') return res.writeHead(200, { 'Content-Type': 'text/html' }).end(page);
  let buf; try { buf = await readFile('.' + req.url.split('?')[0]); } catch { return res.writeHead(404).end(); } res.writeHead(200, { 'Content-Type': req.url.endsWith('.wasm') ? 'application/wasm' : 'text/javascript' }).end(buf);
});
await new Promise(r => server.listen(0, '127.0.0.1', r));
const browser = await chromium.launch({ channel: 'chrome', args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] });
const tab = await browser.newPage(); tab.on('pageerror', e => console.log('pageerror', e.message));
const t0 = Date.now();
await tab.goto(`http://127.0.0.1:${server.address().port}/`);
await tab.waitForFunction(() => window.result, null, { timeout: 900000, polling: 1000 });
const r = await tab.evaluate(() => window.result);
console.log(await tab.title(), ((Date.now() - t0) / 1000).toFixed(1) + 's');
if (r.error) console.log(r.error); else { await writeFile(OUT, Buffer.from(r.png.split(',')[1], 'base64')); console.log(JSON.stringify(r.report)); }
await browser.close(); server.close();
