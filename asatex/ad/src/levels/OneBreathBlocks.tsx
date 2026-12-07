// @ts-nocheck
// 一口氣・章魚方塊拼圖（Shorts 影片版）。時間軸＝onebreath_blocks.json（聲音 sound_blocks.py 讀同一份）。
// 一次只看一個棋盤（輪流）：吸氣看「下一個」→ 吐氣每 1 秒落一塊（喀）→ 拼完整盒發光。
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
// @ts-ignore
import aw from "../kit/awaluz7.gen.js";
import D from "./onebreath_blocks.json";
import { W, H, INK, SANS, RND, COL, NAME, bg, header, timer, bubbles, squid, PC, blk, cellsOf, nextBox, turns, LV2 } from "./OneBreath";

const FPS = D.fps; export const blocksDur = Math.round(D.total * FPS);
const cl = (u) => Math.max(0, Math.min(1, u)), ease = (u) => 0.5 - 0.5 * Math.cos(Math.PI * cl(u));
const BX = 90, BY = 580, CELL = 115, ALL = [..."ABCDE"];
const draw = (id, x, y, s, calm, fill, f, pose) => id === "octo" ? aw.awaluz7({ x, y, s, state: calm ? "out" : "in", pose, f, fill, lively: 1 }) : squid(id, x, y, s * 0.8, calm, fill, f);
const placed = (id, t) => D.rounds.filter((r) => r.id === id).flatMap((r) => r.drops).filter((d) => t >= d.at).map((d) => d.L);
const board = (x, y, cell, map, hide) => {
  const rows = map.length, cols = map[0].length;
  let s = `<rect x="${x - 16}" y="${y - 16}" width="${cols * cell + 32}" height="${rows * cell + 32}" rx="18" fill="#a9784a" stroke="#6b4426" stroke-width="6"/><rect x="${x}" y="${y}" width="${cols * cell}" height="${rows * cell}" fill="#5e3d22" opacity="0.65"/>`;
  map.forEach((row, r) => [...row].forEach((ch, c) => { const X = x + c * cell, Y = y + r * cell;
    s += hide.includes(ch) ? `<rect x="${X + 6}" y="${Y + 6}" width="${cell - 12}" height="${cell - 12}" rx="10" fill="none" stroke="#fff" stroke-width="2" stroke-dasharray="6 8" opacity="0.5"/>` : blk(X, Y, cell, PC[ch]); }));
  return s;
};

// ───── 3D 版（11/12 用戶：章魚要動、像 3D 遊戲把方塊往前丟）─────
// 木盤斜放在前面（透視），章魚站在盤子後面面向鏡頭：吸氣把下一塊舉過頭、吐氣每 1 秒往前丟一塊，飛過來落進格子「喀」。
const COLS = 6, ROWS = 3, YF = 900, YN = 1480, WN = 960, SF = 0.62, HB = 0.42; // 遠邊 y、近邊 y、近邊寬、遠邊縮放、方塊高（格）
const sc = (v) => SF + (1 - SF) * cl(v / ROWS + 0.0001) * 1 + (v < 0 ? (1 - SF) * (v / ROWS) : 0);
const P = (u, v, z = 0) => { const k = SF + (1 - SF) * (v / ROWS), cw = WN / COLS; return [540 + (u - COLS / 2) * cw * k, YF + (YN - YF) * (v / ROWS) - z * cw * k * 0.62]; };
const poly = (pts, fill, extra = "") => `<path d="M${pts.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(" L")} Z" fill="${fill}" ${extra}/>`;
const shade = (hex, k) => { const n = parseInt(hex.slice(1), 16), r = n >> 16, g = (n >> 8) & 255, b = n & 255, f = (c) => Math.round(Math.min(255, c * k)); return `rgb(${f(r)},${f(g)},${f(b)})`; };
// 一顆木頭方塊（頂面有彩色玻璃），u,v＝格子左上；z＝離地高度（格）
const cube = (u, v, z, col, op = 1) => {
  const t0 = P(u, v, z + HB), t1 = P(u + 1, v, z + HB), t2 = P(u + 1, v + 1, z + HB), t3 = P(u, v + 1, z + HB), b2 = P(u + 1, v + 1, z), b3 = P(u, v + 1, z);
  let s = `<g opacity="${op}">`;
  const cx = u + 0.5;
  if (cx < COLS / 2) s += poly([t1, t2, b2, P(u + 1, v, z)], "#b98a55", `stroke="#6b4426" stroke-width="1.5"`); // 右側面
  else s += poly([t0, t3, b3, P(u, v, z)], "#b98a55", `stroke="#6b4426" stroke-width="1.5"`);                     // 左側面
  s += poly([t3, t2, b2, b3], "#d2a46c", `stroke="#6b4426" stroke-width="1.5"`);                                  // 前面
  s += poly([t0, t1, t2, t3], "#efd3a4", `stroke="#8a5a32" stroke-width="1.5"`);                                  // 頂面木框
  const i0 = P(u + 0.16, v + 0.16, z + HB), i1 = P(u + 0.84, v + 0.16, z + HB), i2 = P(u + 0.84, v + 0.84, z + HB), i3 = P(u + 0.16, v + 0.84, z + HB);
  s += poly([i0, i1, i2, i3], col, `stroke="${shade(col, 0.6)}" stroke-width="2"`);                               // 彩色玻璃
  const h0 = P(u + 0.22, v + 0.22, z + HB), h1 = P(u + 0.62, v + 0.22, z + HB), h2 = P(u + 0.56, v + 0.36, z + HB), h3 = P(u + 0.22, v + 0.36, z + HB);
  s += poly([h0, h1, h2, h3], "#ffffff", `opacity="0.55"`);
  return s + `</g>`;
};
const tray = () => {
  const a = P(-0.25, -0.25), b = P(COLS + 0.25, -0.25), c = P(COLS + 0.25, ROWS + 0.25), d = P(-0.25, ROWS + 0.25), c2 = P(COLS + 0.25, ROWS + 0.25, -0.35), d2 = P(-0.25, ROWS + 0.25, -0.35);
  let s = `<ellipse cx="540" cy="${YN + 70}" rx="560" ry="60" fill="#0b1030" opacity="0.25"/>` + poly([d, c, c2, d2], "#8a5a32") + poly([a, b, c, d], "#a9784a", `stroke="#6b4426" stroke-width="5"`);
  for (let v = 0; v < ROWS; v++) for (let u = 0; u < COLS; u++) { const q = (du, dv) => P(u + du, v + dv); s += poly([q(0.06, 0.06), q(0.94, 0.06), q(0.94, 0.94), q(0.06, 0.94)], "#5e3d22", `opacity="0.8"`); }
  return s;
};
// 畫順序：遠排→近排、外側→中間（簡單畫家演算法）
const order = () => { const o = []; for (let v = 0; v < ROWS; v++) [...Array(COLS).keys()].sort((a, b) => Math.abs(b + 0.5 - COLS / 2) - Math.abs(a + 0.5 - COLS / 2)).forEach((u) => o.push([u, v])); return o; };
const ORD = order();
const pieceCubes = (L, du, dv, z, op = 1) => cellsOf(LV2, L).sort((p, q) => p[1] - q[1] || Math.abs(q[0] + 0.5 - 3) - Math.abs(p[0] + 0.5 - 3)).map(([c, r]) => cube(c + du, r + dv, z, PC[L], op)).join("");
const pieceBox = (L) => { const cs = cellsOf(LV2, L); return { c0: Math.min(...cs.map((q) => q[0])), c1: Math.max(...cs.map((q) => q[0])) + 1, r0: Math.min(...cs.map((q) => q[1])) }; };
// 手上（頭頂）位置：盤子後方、置中、高高的
const HAND = (L, lift) => { const b = pieceBox(L); return { du: 3 - (b.c0 + b.c1) / 2, dv: -1.25 - b.r0, z: 2.7 + 1.1 * lift }; };

export const blocksScene = (t, lang, f) => {
  const zh = lang === "zh", R = D.rounds; let s = bg(true);
  if (t >= D.res) {
    const u = t - D.res; s = bg(false);
    s += header(lang, zh ? "一口氣，你能拼幾塊？" : "Blocks in one breath?", "");
    [["squid", 120, zh ? "2 口氣 ✓" : "2 breaths ✓"], ["octo", 600, zh ? "1 口氣 ✓" : "1 breath ✓"]].forEach(([id, x, lb], i) => {
      const a = ease((u - i * 0.4) / 0.8);
      s += `<g opacity="${a}">` + board(x, 560, 60, LV2, []) + draw(id, x + 180, 1010, 0.26, true, 0.4, f, "idle") +
        `<text x="${x + 180}" y="1230" text-anchor="middle" font-family="${RND}" font-size="34" font-weight="900" fill="#fff">${NAME[id]}</text>` +
        `<text x="${x + 180}" y="1290" text-anchor="middle" font-family="${zh ? SANS : RND}" font-size="42" font-weight="900" fill="${COL[id]}" stroke="${INK}" stroke-width="7" paint-order="stroke">${lb}</text></g>`;
    });
    const b = ease((u - 1.2) / 0.8);
    s += `<g opacity="${b}"><rect x="360" y="1360" width="360" height="200" rx="18" fill="none" stroke="#fff" stroke-width="5" stroke-dasharray="14 12" opacity="${0.6 + 0.3 * Math.sin(u * 3)}"/><text x="540" y="1478" text-anchor="middle" font-family="${zh ? SANS : RND}" font-size="52" font-weight="900" fill="#fff">${zh ? "你？" : "You?"}</text></g>`;
    return s;
  }
  s += header(lang, zh ? "章魚方塊拼圖賽" : "Octopus Block Race", zh ? "第 2 關 · 5 塊" : "Level 2 · 5 blocks");
  const cur = R.find((r) => t < r.next) ?? R[R.length - 1];
  const id = cur.id, have = placed(id, t);
  s += turns(lang, id, { squid: `${placed("squid", t).length}/5`, octo: `${placed("octo", t).length}/5` });
  // 這一刻：飛行中的那塊（落地前 0.7 秒出手）、手上拿的那塊
  const fly = cur.drops.find((d) => t >= d.at - 0.7 && t < d.at);
  const left = ALL.filter((L) => !have.includes(L) && L !== fly?.L);
  let lift = 0, ph = "rest";
  if (t >= cur.s && t < cur.ex) { ph = "in"; lift = ease((t - cur.s) / D.in); }
  else if (t >= cur.ex && t < cur.end) { ph = "out"; lift = 1; }
  else if (t >= cur.end) { lift = Math.max(0, 1 - (t - cur.end) / 0.8); }
  if (t < R[0].s) lift = 0;
  // 剛出手：下一塊 0.25 秒後才從下面升回頭頂
  const lastThrow = cur.drops.filter((d) => t >= d.at - 0.7).pop();
  const regrab = lastThrow ? cl((t - (lastThrow.at - 0.7) - 0.25) / 0.2) : 1;
  const holdL = ph !== "rest" || t < cur.end + 0.8 ? left[0] : null;
  // 角色（盤子後面）：吸氣蹲下＋舉高、丟的瞬間拉長
  const sinceThrow = lastThrow ? t - (lastThrow.at - 0.7) : 9;
  let sy = 1;
  if (ph === "in") sy = 1 - 0.18 * ease((t - cur.s) / D.in);
  if (sinceThrow < 0.5) sy = 0.82 + 0.38 * Math.sin(Math.PI * Math.min(1, sinceThrow / 0.5));
  const ox = 540, oy = 760, foot = oy + 150;
  const done = cur.done && t >= cur.done;
  const face = done ? "happy" : ph === "in" ? "in" : ph === "out" ? "out" : "rest";
  const pose = ph === "in" ? aw.tween("idle", "stretch", (t - cur.s) / D.in) : sinceThrow < 0.5 ? aw.tween("stretch", "jump", Math.sin(Math.PI * sinceThrow / 0.5)) : ph === "out" ? "stretch" : "idle";
  const char = id === "octo" ? aw.awaluz7({ x: ox, y: oy, s: 0.3, state: face, pose, f, fill: ph === "in" ? 0.4 + 0.55 * lift : 0.5, lively: 1 })
    : squid(id, ox, oy, 0.3, ph !== "in", ph === "in" ? 0.4 + 0.55 * lift : 0.5, f);
  // 手上那塊：舉在頭頂稍後方 → 先畫，角色的頭自然擋住下緣
  if (holdL && regrab > 0.02) { const h = HAND(holdL, lift); s += pieceCubes(holdL, h.du, h.dv, h.z, regrab); }
  s += `<g transform="translate(${ox},${foot}) scale(${(1 / Math.sqrt(sy)).toFixed(3)},${sy.toFixed(3)}) translate(${-ox},${-foot})">${char}</g>`;
  if (ph === "out") s += bubbles(ox + 70, oy - 140, 4);
  // 盤子＋已放好的方塊
  s += tray();
  const cellL = {}; LV2.forEach((row, r) => [...row].forEach((ch, c) => (cellL[`${c},${r}`] = ch)));
  ORD.forEach(([u, v]) => { const L = cellL[`${u},${v}`]; if (have.includes(L)) s += cube(u, v, 0, PC[L]); });
  // 手上的那塊（在頭頂上方，前景）
  
  // 飛行：從頭頂拋物線飛向格子（越近越大＝透視）
  if (fly) { const e = cl((t - fly.at + 0.7) / 0.7), h = HAND(fly.L, 1), k = e * e * (3 - 2 * e);
    s += pieceCubes(fly.L, h.du * (1 - k), h.dv * (1 - k), h.z * (1 - k) + 1.8 * Math.sin(Math.PI * e)); }
  const just = cur.drops.find((d) => t >= d.at && t < d.at + 0.7);
  if (just) { const cs = cellsOf(LV2, just.L), [c0, r0] = cs.reduce((m, q) => (q[0] > m[0] ? q : m)), k = 1 - (t - just.at) / 0.7, [X, Y] = P(c0 + 1, r0, HB);
    s += `<text x="${X + 6}" y="${Y - 20 - 30 * (1 - k)}" font-family="${RND}" font-size="46" font-weight="900" fill="#fff6a8" stroke="${INK}" stroke-width="8" paint-order="stroke" opacity="${k}">${zh ? "喀!" : "Tok!"}</text>`;
    const [cx, cy] = P(cs[0][0] + 0.5, cs[0][1] + 1, 0); s += [0, 1, 2, 3].map((j) => `<circle cx="${cx + (j - 1.5) * 50 * (1 + (1 - k))}" cy="${cy + 6}" r="${8 * k + 2}" fill="#fff6d8" opacity="${0.7 * k}"/>`).join(""); }
  if (done) { const u = t - cur.done, a = Math.max(0, 1 - u / 2.2);
    s += poly([P(-0.25, -0.25, HB), P(COLS + 0.25, -0.25, HB), P(COLS + 0.25, ROWS + 0.25, HB), P(-0.25, ROWS + 0.25, HB)], "#fff6a8", `opacity="${0.35 * a * (0.5 + 0.5 * Math.sin(u * 8))}"`);
    s += `<rect x="290" y="1080" width="500" height="150" rx="40" fill="#0b1030" opacity="${0.6 * ease(u / 0.3) * (1 - ease((u - 2) / 0.5))}"/><text x="540" y="1190" text-anchor="middle" font-family="${zh ? SANS : RND}" font-size="104" font-weight="900" fill="#fff6a8" stroke="${INK}" stroke-width="13" paint-order="stroke" opacity="${ease(u / 0.3) * (1 - ease((u - 2) / 0.5))}">${zh ? "完成！" : "Done!"}</text>`; }
  // 下一個（右上小盒，只預告手上之後那塊）
  s += nextBox(lang, 860, 470, 220, LV2, [left[1] ?? null, null]);
  if (ph === "in") s += timer(lang, 240, 1650, 600, t - cur.s, 4, zh ? "吸氣 · 舉起方塊" : "IN · lift the block", "#7fc8ff");
  if (ph === "out") s += timer(lang, 240, 1650, 600, t - cur.ex, cur.n, zh ? "吐氣 · 每秒丟一塊" : "OUT · throw one a second", COL[id]);
  return s;
};

export const OneBreathBlocks: React.FC<{ lang?: "zh" | "en"; at?: number }> = ({ lang = "zh", at }) => {
  const frame = useCurrentFrame(), t = at ?? frame / FPS, f = Math.round(t * FPS);
  const fade = ease(t / 0.6) * (1 - ease((t - D.total + 1.5) / 1.5));
  const cap = D.captions.find((c) => t >= c.a && t < c.b);
  const co = cap ? ease((t - cap.a) / 0.4) * (1 - ease((t - cap.b + 0.4) / 0.4)) : 0;
  return (
    <AbsoluteFill style={{ background: "#173f5c" }}>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", left: 0, top: 0, opacity: fade }} dangerouslySetInnerHTML={{ __html: blocksScene(t, lang, f) }} />
      {cap && co > 0.01 ? <div style={{ position: "absolute", left: 50, right: 50, bottom: 52, display: "flex", justifyContent: "center", opacity: co * fade }}>
        <div style={{ background: "rgba(11,16,48,.62)", borderRadius: 40, padding: "14px 34px", textAlign: "center", fontFamily: lang === "zh" ? SANS : RND, fontWeight: 700, fontSize: lang === "zh" ? 40 : 34, color: "#fff", lineHeight: 1.3 }}>{cap[lang]}</div></div> : null}
    </AbsoluteFill>
  );
};
