// @ts-nocheck
// 一口氣・章魚記憶力比賽 3D 版（11/12 用戶：換 3D、吐氣時用手去點、兩隻的數字位置不同才不會太簡單）
// 斜放的按鈕盤（透視），章魚站在盤後面向鏡頭：吸氣看數字 → 數字蓋起來 → 吐氣每 1 秒伸觸手按一個（按下去、變綠）。
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
// @ts-ignore
import aw from "../kit/awaluz7.gen.js";
import D from "./onebreath_memory.json";
import { W, H, INK, SANS, RND, COL, bg, header, timer, bubbles, squid, turns } from "./OneBreath";
import { turnsScene } from "./OneBreathTurns";

export const memory3DDur = Math.round(D.total * 30);
const cl = (u) => Math.max(0, Math.min(1, u)), ease = (u) => 0.5 - 0.5 * Math.cos(Math.PI * cl(u));
const COLS = 6, ROWS = 4, YF = 860, YN = 1500, WN = 980, SF = 0.6, HB = 0.2;
const P = (u, v, z = 0) => { const k = SF + (1 - SF) * (v / ROWS), cw = WN / COLS; return [540 + (u - COLS / 2) * cw * k, YF + (YN - YF) * (v / ROWS) - z * cw * k * 0.62]; };
const kAt = (v) => SF + (1 - SF) * (v / ROWS);
const poly = (pts, fill, extra = "") => `<path d="M${pts.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(" L")} Z" fill="${fill}" ${extra}/>`;
// 兩組不同位置：數字 → [欄, 列]
const LAYOUT = { squid: { 1: [4, 0], 2: [1, 1], 3: [3, 2], 4: [0, 3], 5: [5, 3] }, octo: { 1: [2, 3], 2: [5, 1], 3: [0, 0], 4: [3, 1], 5: [1, 2] } };
const doneVals = (id, t) => D.rounds.filter((r) => r.id === id).flatMap((r) => r.acts).filter((a) => t >= a.at).map((a) => a.v);
// 一顆按鈕：st＝hidden（藍灰）／num（米白＋數字）／tap（粉、壓下）／ok（綠＋數字）
const button = (u, v, st, n, press = 0) => {
  const m = 0.1, z = HB * (1 - 0.7 * press);
  const t0 = P(u + m, v + m, z), t1 = P(u + 1 - m, v + m, z), t2 = P(u + 1 - m, v + 1 - m, z), t3 = P(u + m, v + 1 - m, z), b2 = P(u + 1 - m, v + 1 - m, 0), b3 = P(u + m, v + 1 - m, 0);
  const top = { hidden: "#3d78a8", num: "#fffaf2", tap: "#ffd8ee", ok: "#6fe3a1" }[st], side = { hidden: "#24527a", num: "#d9cdb8", tap: "#e9a8c8", ok: "#3fb57a" }[st];
  let s = poly([t3, t2, b2, b3], side, `stroke="${INK}" stroke-width="2"`) + poly([t0, t1, t2, t3], top, `stroke="${INK}" stroke-width="2.5"`);
  if (st === "hidden") { const h0 = P(u + 0.22, v + 0.22, z), h1 = P(u + 0.6, v + 0.22, z), h2 = P(u + 0.55, v + 0.32, z), h3 = P(u + 0.22, v + 0.32, z); s += poly([h0, h1, h2, h3], "#fff", `opacity="0.25"`); }
  if (st !== "hidden" && n) { const [cx, cy] = P(u + 0.5, v + 0.5, z), k = kAt(v + 0.5);
    s += `<g transform="translate(${cx.toFixed(1)},${cy.toFixed(1)}) scale(${(k * 1.15).toFixed(3)},${(k * 0.8).toFixed(3)})"><text y="26" text-anchor="middle" font-family="${RND}" font-size="80" font-weight="900" fill="${st === "ok" ? "#fff" : INK}" ${st === "ok" ? `stroke="${INK}" stroke-width="6" paint-order="stroke"` : ""}>${n}</text></g>`; }
  return s;
};
const TCOL = { octo: ["#f6a9cf", "#ffd6ea"], squid: ["#a9d8ff", "#e2f3ff"] };
// 從盤子後面的身體伸出去、往前（往下）點到按鈕的觸手
const tentacle = (x0, y0, x1, y1, e, id, side) => {
  if (e <= 0.01) return "";
  const c1x = x0 + side * 90, c1y = y0 + 40, c2x = x1 + side * 20, c2y = y1 - Math.min(220, Math.max(60, (y1 - y0) * 0.6));
  const B = (u) => { const a = 1 - u; return [a * a * a * x0 + 3 * a * a * u * c1x + 3 * a * u * u * c2x + u * u * u * x1, a * a * a * y0 + 3 * a * a * u * c1y + 3 * a * u * u * c2y + u * u * u * y1]; };
  const N = 28, pts = Array.from({ length: N + 1 }, (_, i) => B((i / N) * e)), L = [], R = [], suck = [];
  pts.forEach((p, i) => { const q = pts[Math.min(N, i + 1)], o = pts[Math.max(0, i - 1)], dx = q[0] - o[0], dy = q[1] - o[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l, w = 24 * (1 - 0.7 * (i / N));
    L.push([p[0] + nx * w, p[1] + ny * w]); R.push([p[0] - nx * w, p[1] - ny * w]); if (i > 4 && i % 4 === 0) suck.push([p[0] - side * nx * w * 0.45, p[1] - side * ny * w * 0.45, w * 0.32]); });
  const tip = pts[N], d = `M${L.map(([a, b]) => `${a.toFixed(1)},${b.toFixed(1)}`).join(" L")} A7,7 0 0 1 ${R[N][0].toFixed(1)},${R[N][1].toFixed(1)} L${R.slice().reverse().map(([a, b]) => `${a.toFixed(1)},${b.toFixed(1)}`).join(" L")} Z`;
  return `<path d="${d}" fill="${TCOL[id][0]}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>` + suck.map(([a, b, r]) => `<circle cx="${a.toFixed(1)}" cy="${b.toFixed(1)}" r="${r.toFixed(1)}" fill="${TCOL[id][1]}" stroke="${INK}" stroke-width="2"/>`).join("") + `<circle cx="${tip[0].toFixed(1)}" cy="${tip[1].toFixed(1)}" r="9" fill="${TCOL[id][0]}" stroke="${INK}" stroke-width="4"/>`;
};

export const memory3DScene = (t, lang, f) => {
  const zh = lang === "zh", R = D.rounds;
  if (t >= D.res) return turnsScene("memory", t, lang, f);
  let s = bg(false) + header(lang, zh ? "章魚記憶力比賽" : "Octopus Memory Race", zh ? "每隻章魚的數字位置都不一樣" : "Each octopus gets different spots");
  const cur = R.find((r) => t < r.next) ?? R[R.length - 1], id = cur.id, LY = LAYOUT[id];
  s += turns(lang, id, { squid: `${doneVals("squid", t).length}/5`, octo: `${doneVals("octo", t).length}/5` });
  const done = doneVals(id, t), showing = t >= cur.s + 0.3 && t < cur.ex - 0.2 && t >= R[0].s;
  // 觸手：每個數字在 at-0.45 開始伸、at-0.1 按下、at+0.05 開始收
  const reach = cur.acts.map((a) => { const t0 = a.at - 0.45, hit = a.at - 0.1; if (t < t0 || t > a.at + 0.4) return null;
    const e = t < hit ? ease((t - t0) / 0.35) : t < a.at + 0.05 ? 1 : 1 - ease((t - a.at - 0.05) / 0.35); return { a, e, press: t >= hit && t < a.at + 0.15 ? 1 : 0 }; }).filter(Boolean);
  // 角色（盤子後面）
  let ph = "rest", fill = 0.45, pose = "idle";
  if (t >= cur.s && t < cur.ex && t >= R[0].s) { const u = (t - cur.s) / D.in; ph = "in"; fill = 0.45 + 0.5 * ease(u); pose = aw.tween("idle", "crouch", u * 1.5); }
  else if (t >= cur.ex && t < cur.end) { ph = "out"; fill = 0.95 - 0.6 * ((t - cur.ex) / cur.n); pose = reach.length ? aw.tween("idle", "push", 0.4) : "idle"; }
  const isDone = cur.done && t >= cur.done;
  const ox = 540, oy = 700, k = id === "octo" ? 0.3 : 0.34;
  const char = id === "octo" ? aw.awaluz7({ x: ox, y: oy, s: k, state: isDone ? "happy" : ph === "in" ? "in" : ph === "out" ? "hold" : "rest", pose, f, fill, lively: 1 })
    : squid(id, ox, oy, k * 0.8, ph === "in" ? "in" : ph === "out" ? "ready" : "out", fill, f);
  s += char + (ph === "out" ? bubbles(ox + 80, oy - 140, 4) : "");
  // 盤子
  const a = P(-0.2, -0.2), b = P(COLS + 0.2, -0.2), c = P(COLS + 0.2, ROWS + 0.2), d = P(-0.2, ROWS + 0.2), c2 = P(COLS + 0.2, ROWS + 0.2, -0.3), d2 = P(-0.2, ROWS + 0.2, -0.3);
  s += `<ellipse cx="540" cy="${YN + 70}" rx="560" ry="60" fill="#0b1030" opacity="0.25"/>` + poly([d, c, c2, d2], "#1d3d5c") + poly([a, b, c, d], "#2b5a82", `stroke="#14304a" stroke-width="5"`);
  const at = {}; Object.entries(LY).forEach(([n, [u, v]]) => (at[`${u},${v}`] = +n));
  for (let v = 0; v < ROWS; v++) for (let u = 0; u < COLS; u++) {
    const n = at[`${u},${v}`], r = n ? reach.find((q) => q.a.v === n) : null;
    let st = "hidden";
    if (n && done.includes(n)) st = r && t - r.a.at < 0.3 ? "tap" : "ok";
    else if (n && showing) st = "num";
    s += button(u, v, st, n, r ? r.press : 0);
  }
  // 觸手畫在盤子上（從身體往前伸）
  reach.forEach(({ a, e, press }) => { const [u, v] = LY[a.v], [x1, y1] = P(u + 0.5, v + 0.5, HB), side = x1 < ox ? -1 : 1;
    s += tentacle(ox + side * 50, oy + 110, x1, y1, e, id, side);
    if (press) { const kk = kAt(v + 0.5); s += `<ellipse cx="${x1}" cy="${y1}" rx="${70 * kk}" ry="${40 * kk}" fill="none" stroke="#fff6a8" stroke-width="6" opacity="0.85"/>`; } });
  if (isDone) { const u = t - cur.done, op = ease(u / 0.3) * (1 - ease((u - 2) / 0.5));
    s += `<rect x="290" y="1080" width="500" height="150" rx="40" fill="#0b1030" opacity="${0.6 * op}"/><text x="540" y="1190" text-anchor="middle" font-family="${zh ? SANS : RND}" font-size="104" font-weight="900" fill="#fff6a8" stroke="${INK}" stroke-width="13" paint-order="stroke" opacity="${op}">${zh ? "完成！" : "Done!"}</text>`; }
  if (ph === "in") s += timer(lang, 240, 1650, 600, t - cur.s, 4, zh ? "吸氣 · 記住位置" : "IN · remember", "#7fc8ff");
  if (ph === "out") s += timer(lang, 240, 1650, 600, t - cur.ex, cur.n, zh ? "吐氣 · 每秒按一個" : "OUT · tap one a second", COL[id]);
  return s;
};

export const OneBreathMemory3D: React.FC<{ lang?: "zh" | "en"; at?: number }> = ({ lang = "zh", at }) => {
  const frame = useCurrentFrame(), t = at ?? frame / 30, f = Math.round(t * 30);
  const fade = ease(t / 0.6) * (1 - ease((t - D.total + 1.5) / 1.5));
  const cap = D.captions.find((c) => t >= c.a && t < c.b);
  const co = cap ? ease((t - cap.a) / 0.4) * (1 - ease((t - cap.b + 0.4) / 0.4)) : 0;
  return (
    <AbsoluteFill style={{ background: "#173f5c" }}>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", left: 0, top: 0, opacity: fade }} dangerouslySetInnerHTML={{ __html: memory3DScene(t, lang, f) }} />
      {cap && co > 0.01 ? <div style={{ position: "absolute", left: 50, right: 50, bottom: 52, display: "flex", justifyContent: "center", opacity: co * fade }}>
        <div style={{ background: "rgba(11,16,48,.62)", borderRadius: 40, padding: "14px 34px", textAlign: "center", fontFamily: lang === "zh" ? SANS : RND, fontWeight: 700, fontSize: lang === "zh" ? 40 : 34, color: "#fff", lineHeight: 1.3 }}>{cap[lang]}</div></div> : null}
    </AbsoluteFill>
  );
};
