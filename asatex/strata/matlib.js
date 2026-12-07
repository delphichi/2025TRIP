// 材質畫風共用工具（2026-12-01）：亂數、雜訊、畫布、高度圖→逐像素上色、Awaluz7（原本 2D）擺放、卡片文字
// 每張卡＝「先做形狀的高低／顏色區，再讓材質自己決定樣子」（模擬成因，見 asatex/FeelFul-逼真度七線索.md）
const W = 1080, H = 1080;
function rng(s) { let x = s; const R = () => (x = (x * 16807) % 2147483647) / 2147483647; R.rr = (a, b) => a + (b - a) * R(); return R; }
function noise(seed) {
  const R = rng(seed), P = new Uint8Array(512); for (let i = 0; i < 256; i++) P[i] = i;
  for (let i = 255; i > 0; i--) { const j = (R() * (i + 1)) | 0; [P[i], P[j]] = [P[j], P[i]]; } for (let i = 0; i < 256; i++) P[i + 256] = P[i];
  const f = t => t * t * (3 - 2 * t), h = (x, y) => P[P[x & 255] + (y & 255)] / 255;
  const vn = (x, y) => { const xi = Math.floor(x), yi = Math.floor(y), xf = f(x - xi), yf = f(y - yi); const a = h(xi, yi), b = h(xi + 1, yi), c = h(xi, yi + 1), d = h(xi + 1, yi + 1); return a + (b - a) * xf + (c - a) * yf + (a - b - c + d) * xf * yf; };
  return { vn, fbm: (x, y) => vn(x, y) * .5 + vn(x * 2.1, y * 2.1) * .27 + vn(x * 4.3, y * 4.3) * .15 + vn(x * 8.7, y * 8.7) * .08 };
}
const mk = () => { const cv = document.createElement('canvas'); cv.width = W; cv.height = H; return cv; };
const gray = v => `rgb(${v},${v},${v})`;
function blurOf(cv, px) { const o = mk(), x = o.getContext('2d'); x.filter = `blur(${px}px)`; x.drawImage(cv, 0, 0); return x.getImageData(0, 0, W, H).data; }
// 高度圖 → 每個像素交給 fn(x,y,info) 決定顏色；info：h（0–1）、cav（凹＝正）、法線 nx ny nz、dif（右上光）、spec(power)
function shade(ctx, heightCv, fn, o = {}) {
  const A = blurOf(heightCv, o.small ?? 2), B = blurOf(heightCv, o.big ?? 14), k = o.bump ?? 6;
  const img = ctx.getImageData(0, 0, W, H), d = img.data, L = [.5, -.58, .64], Hh = [L[0], L[1], L[2] + 1], hl = Math.hypot(...Hh);
  for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) {
    const i = (y * W + x) * 4;
    let nx = -(A[i + 4] - A[i - 4]) / 255 * k, ny = -(A[i + W * 4] - A[i - W * 4]) / 255 * k, nz = 1; const nl = Math.hypot(nx, ny, nz); nx /= nl; ny /= nl; nz /= nl;
    const dif = Math.max(0, nx * L[0] + ny * L[1] + nz * L[2]), hd = Math.max(0, (nx * Hh[0] + ny * Hh[1] + nz * Hh[2]) / hl);
    const c = fn(x, y, { h: A[i] / 255, cav: (B[i] - A[i]) / 255, nx, ny, nz, dif, spec: p => Math.pow(hd, p), i, prev: [d[i], d[i + 1], d[i + 2]] });
    if (!c) continue; d[i] = c[0]; d[i + 1] = c[1]; d[i + 2] = c[2]; d[i + 3] = 255;
  }
  ctx.putImageData(img, 0, 0);
}
// Awaluz7：原本 2D；tint＝材質反光顏色（從 side 那側照過來），shadowDx＝影子往哪偏
function awaluz(ctx, o) {
  return new Promise((res) => {
    const svg = awaluz7({ state: o.state || 'in', pose: o.pose || null, x: 0, y: 0, s: 1, f: 0, fill: o.fill ?? .6, lively: .6, view: o.view || 'front' });
    const t = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); t.style.position = 'absolute'; t.innerHTML = svg; document.body.appendChild(t); const bb = t.getBBox(); t.remove();
    const p = 20, vw = bb.width + 2 * p, vh = bb.height + 2 * p, im = new Image();
    im.onload = () => {
      const sc = o.sc || .3, dw = vw * sc, dh = vh * sc, ox = o.x - dw / 2, oy = o.y - dh;
      if (o.shadow !== false) { ctx.save(); ctx.filter = 'blur(7px)'; ctx.fillStyle = o.shadowCol || 'rgba(0,0,0,.4)'; ctx.beginPath(); ctx.ellipse(o.x + (o.shadowDx ?? -16), o.y + 2, dw * .42, 12, 0, 0, 6.283); ctx.fill(); ctx.restore(); }
      ctx.drawImage(im, ox, oy, dw, dh);
      if (o.tint) {
        const l = mk(), q = l.getContext('2d'); q.drawImage(im, ox, oy, dw, dh); q.globalCompositeOperation = 'source-in';
        const right = o.side === 'right', g = q.createLinearGradient(right ? ox + dw : ox, 0, right ? ox + dw * .3 : ox + dw * .7, 0);
        g.addColorStop(0, o.tint); g.addColorStop(1, 'rgba(0,0,0,0)'); q.fillStyle = g; q.fillRect(0, 0, W, H);
        ctx.save(); ctx.globalCompositeOperation = o.tintMode || 'screen'; ctx.drawImage(l, 0, 0); ctx.restore();
      }
      res();
    };
    im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${bb.x - p} ${bb.y - p} ${vw} ${vh}" width="${vw}" height="${vh}">${svg}</svg>`);
  });
}
// 卡片文字：大標＋兩行副標＋右下兩行說明＋左下系列名
function card(ctx, o) {
  const serif = o.font || '"Songti TC","STSong",serif';
  ctx.save(); ctx.textBaseline = 'alphabetic'; ctx.textAlign = 'left';
  if (o.titleShadow) { ctx.fillStyle = o.titleShadow; ctx.font = `600 ${o.size || 160}px ${serif}`; ctx.fillText(o.title, 62, (o.ty || 190) + 2); }
  ctx.fillStyle = o.titleCol; ctx.font = `600 ${o.size || 160}px ${serif}`; ctx.fillText(o.title, 60, o.ty || 190);
  const tw = ctx.measureText(o.title).width;
  ctx.font = `500 36px ${serif}`; ctx.fillStyle = o.subCol; ctx.fillText(o.sub1, 90 + tw, (o.ty || 190) - 80);
  ctx.font = `400 28px ${serif}`; ctx.fillText(o.sub2, 90 + tw, (o.ty || 190) - 34);
  ctx.textAlign = 'right'; ctx.font = `400 24px ${serif}`; ctx.fillStyle = o.capCol || o.subCol;
  ctx.fillText(o.cap1, W - 50, 1010); ctx.fillText(o.cap2, W - 50, 1046);
  ctx.textAlign = 'left'; ctx.font = '600 26px "PingFang TC",sans-serif'; ctx.fillStyle = o.footCol || o.subCol; ctx.fillText(o.foot, 50, 1046);
  ctx.restore();
}
