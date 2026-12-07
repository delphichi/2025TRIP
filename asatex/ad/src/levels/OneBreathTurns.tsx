// @ts-nocheck
// 一口氣・輪流比賽 影片版：翻牌（cards）＋記憶力（memory）。時間軸＝onebreath_cards.json／onebreath_memory.json（gen_turns.py）。
// 一個畫面一個焦點：一次只看一副牌／一張數字格，輪到的那隻在下面呼吸。
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
// @ts-ignore
import aw from "../kit/awaluz7.gen.js";
import DC from "./onebreath_cards.json";
import DM from "./onebreath_memory.json";
import { W, H, INK, SANS, RND, COL, NAME, bg, header, timer, bubbles, squid, turns, DECK, card, NUMS, tile } from "./OneBreath";

const DATA = { cards: DC, memory: DM };
export const turnsDur = (g) => Math.round(DATA[g].total * 30);
const cl = (u) => Math.max(0, Math.min(1, u)), ease = (u) => 0.5 - 0.5 * Math.cos(Math.PI * cl(u));
const draw = (id, x, y, s, calm, fill, f, pose) => id === "octo" ? aw.awaluz7({ x, y, s, state: calm ? "out" : "in", pose, f, fill, lively: 1 }) : squid(id, x, y, s * 0.8, calm, fill, f);
const doneVals = (D, id, t) => D.rounds.filter((r) => r.id === id).flatMap((r) => r.acts).filter((a) => t >= a.at).map((a) => a.v);

// 翻牌：吸氣頭 0.5 秒翻開、最後 0.5 秒蓋回；吐氣每對在 at-0.6 翻開變綠、at 消失
const cardsBoard = (D, cur, t) => {
  const done = doneVals(D, cur.id, t); let s = "";
  DECK.forEach((v, i) => {
    const x = 80 + (i % 5) * 186, y = 500 + Math.floor(i / 5) * 252, w = 168, h = 232;
    const act = cur.acts.find((a) => a.v === v);
    let st = "back", sx = 1, sc = 1;
    if (done.includes(v)) { const k = act && t - act.at < 0.4 ? t - act.at : null; if (k == null) { s += card(x, y, w, h, v, "gone"); return; } st = "match"; sc = 1 - k / 0.4; }
    else if (act && t >= act.at - 0.6) { const u = (t - act.at + 0.6) / 0.25; st = u < 0.5 ? "back" : "match"; sx = Math.abs(Math.cos(Math.PI * cl(u))); }
    else if (t >= cur.s && t < cur.ex) { const a = t - cur.s - i * 0.04, b = cur.ex - t; const u = a < 0.5 ? a / 0.5 : b < 0.5 ? 1 - b / 0.5 : 1; st = u > 0.5 ? "face" : "back"; sx = Math.abs(Math.cos(Math.PI * cl(u))); }
    const cx = x + w / 2, cy = y + h / 2;
    s += `<g transform="translate(${cx},${cy}) scale(${(sx * sc).toFixed(3)},${sc.toFixed(3)}) translate(${-cx},${-cy})">${card(x, y, w, h, v, st)}</g>`;
  });
  return s;
};
// 記憶力：吸氣數字亮出來，吐氣蓋起來，每秒按一個（按下＝粉、對了＝綠）
const memBoard = (D, cur, t) => {
  const done = doneVals(D, cur.id, t), showing = t >= cur.s && t < cur.ex;
  return Array.from({ length: 30 }, (_, i) => {
    const n = NUMS[i], x = 150 + (i % 6) * 132, y = 470 + Math.floor(i / 6) * 132;
    if (!n) return tile(x, y, "", "empty");
    if (done.includes(n)) { const a = cur.acts.find((q) => q.v === n); return tile(x, y, n, a && t - a.at < 0.35 ? "tap" : "ok"); }
    return tile(x, y, n, showing && t >= cur.s + 0.3 && t < cur.ex - 0.2 ? "num" : t < D.rounds[0].s ? "empty" : "cover");
  }).join("");
};

// ───── 伸觸手去按（11/12 用戶：吐氣時伸手去按，才像真的在玩）─────
// 從身體長出一條會變細的觸手，e＝伸出比例 0..1；吸盤在內側
const TCOL = { octo: ["#f6a9cf", "#ffd6ea"], squid: ["#a9d8ff", "#e2f3ff"] };
const tentacle = (x0, y0, x1, y1, e, id, side) => {
  if (e <= 0.01) return "";
  const [c1x, c1y, c2x, c2y] = [x0 + side * 110, y0 - 230, x1 + side * 30, y1 + 230];
  const B = (u) => { const a = 1 - u; return [a * a * a * x0 + 3 * a * a * u * c1x + 3 * a * u * u * c2x + u * u * u * x1, a * a * a * y0 + 3 * a * a * u * c1y + 3 * a * u * u * c2y + u * u * u * y1]; };
  const N = 28, pts = Array.from({ length: N + 1 }, (_, i) => B((i / N) * e));
  const L = [], R = [], suck = [];
  pts.forEach((p, i) => { const q = pts[Math.min(N, i + 1)], o = pts[Math.max(0, i - 1)], dx = q[0] - o[0], dy = q[1] - o[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l, w = 26 * (1 - 0.72 * (i / N)) ;
    L.push([p[0] + nx * w, p[1] + ny * w]); R.push([p[0] - nx * w, p[1] - ny * w]); if (i > 4 && i % 4 === 0) suck.push([p[0] - side * nx * w * 0.45, p[1] - side * ny * w * 0.45, w * 0.32]); });
  const tip = pts[N], d = `M${L.map(([a, b]) => `${a.toFixed(1)},${b.toFixed(1)}`).join(" L")} A7,7 0 0 1 ${R[N][0].toFixed(1)},${R[N][1].toFixed(1)} L${R.slice().reverse().map(([a, b]) => `${a.toFixed(1)},${b.toFixed(1)}`).join(" L")} Z`;
  return `<path d="${d}" fill="${TCOL[id][0]}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>` + suck.map(([a, b, r]) => `<circle cx="${a.toFixed(1)}" cy="${b.toFixed(1)}" r="${r.toFixed(1)}" fill="${TCOL[id][1]}" stroke="${INK}" stroke-width="2"/>`).join("") + `<circle cx="${tip[0].toFixed(1)}" cy="${tip[1].toFixed(1)}" r="9" fill="${TCOL[id][0]}" stroke="${INK}" stroke-width="4"/>`;
};
const cardC = (i) => [80 + (i % 5) * 186 + 84, 500 + Math.floor(i / 5) * 252 + 150];
const tileC = (i) => [150 + (i % 6) * 132 + 60, 470 + Math.floor(i / 6) * 132 + 70];
// 這一刻要伸出去的觸手：[目標 x, y, 伸出比例, 剛碰到]
const reaches = (game, cur, t) => {
  const out = [];
  cur.acts.forEach((a) => {
    if (game === "cards") { const t0 = a.at - 0.95, hit = a.at - 0.6; if (t < t0 || t > a.at + 0.4) return;
      const e = t < hit ? ease((t - t0) / 0.35) : t < a.at ? 1 : 1 - ease((t - a.at) / 0.4);
      DECK.forEach((v, i) => { if (v === a.v) out.push([...cardC(i), e, t >= hit && t < hit + 0.25]); }); }
    else { const t0 = a.at - 0.45, hit = a.at - 0.1; if (t < t0 || t > a.at + 0.35) return;
      const e = t < hit ? ease((t - t0) / 0.35) : t < a.at + 0.05 ? 1 : 1 - ease((t - a.at - 0.05) / 0.3);
      const i = +Object.keys(NUMS).find((k) => NUMS[k] === a.v); out.push([...tileC(i), e, t >= hit && t < hit + 0.25]); }
  });
  return out;
};
export const turnsScene = (game, t, lang, f) => {
  const D = DATA[game], zh = lang === "zh", R = D.rounds, cards = game === "cards";
  let s = bg(!cards);
  const title = cards ? (zh ? "章魚翻牌比賽" : "Octopus Card Match") : (zh ? "章魚記憶力比賽" : "Octopus Memory Race");
  if (t >= D.res) {
    const u = t - D.res;
    s += header(lang, cards ? (zh ? "一口氣，你能配幾對？" : "Pairs in one breath?") : (zh ? "一口氣，你記住幾個？" : "How many did you get?"), "");
    [["squid", 300, zh ? "2 口氣 ✓" : "2 breaths ✓"], ["octo", 780, zh ? "1 口氣 ✓" : "1 breath ✓"]].forEach(([id, x, lb], i) => {
      const a = ease((u - i * 0.4) / 0.8);
      s += `<g opacity="${a}">` + draw(id, x, 700, 0.3, true, 0.4, f, "idle") + `<text x="${x}" y="960" text-anchor="middle" font-family="${RND}" font-size="38" font-weight="900" fill="#fff">${NAME[id]}</text>` +
        `<text x="${x}" y="1030" text-anchor="middle" font-family="${zh ? SANS : RND}" font-size="48" font-weight="900" fill="${COL[id]}" stroke="${INK}" stroke-width="7" paint-order="stroke">${lb}</text></g>`;
    });
    const b = ease((u - 1.2) / 0.8);
    s += `<g opacity="${b}"><rect x="360" y="1130" width="360" height="220" rx="24" fill="none" stroke="#fff" stroke-width="5" stroke-dasharray="14 12" opacity="${0.6 + 0.3 * Math.sin(u * 3)}"/><text x="540" y="1260" text-anchor="middle" font-family="${zh ? SANS : RND}" font-size="56" font-weight="900" fill="#fff">${zh ? "你？" : "You?"}</text></g>`;
    if (!cards) s += `<text x="540" y="1520" text-anchor="middle" font-family="${RND}" font-size="24" fill="#fff" opacity="${0.75 * b}">Inoue &amp; Matsuzawa (2007), Current Biology — chimpanzee Ayumu</text>`;
    return s;
  }
  s += header(lang, title, cards ? (zh ? "吸氣看牌、吐氣配對" : "Breathe in to look, out to match") : (zh ? "記住 1→5 的位置" : "Remember where 1→5 are"));
  const cur = R.find((r) => t < r.next) ?? R[R.length - 1], id = cur.id;
  s += turns(lang, id, { squid: `${doneVals(D, "squid", t).length}/5`, octo: `${doneVals(D, "octo", t).length}/5` });
  s += cards ? cardsBoard(D, cur, t) : memBoard(D, cur, t);
  const by = cards ? 742 : 800;
  if (cur.done && t >= cur.done) { const u = t - cur.done;
    const op = ease(u / 0.3) * (1 - ease((u - 2) / 0.5));
    s += `<rect x="290" y="${by - 80}" width="500" height="150" rx="40" fill="#0b1030" opacity="${0.7 * op}"/>`;
    s += `<text x="540" y="${by + 30}" text-anchor="middle" font-family="${zh ? SANS : RND}" font-size="110" font-weight="900" fill="#fff6a8" stroke="${INK}" stroke-width="14" paint-order="stroke" opacity="${ease(u / 0.3) * (1 - ease((u - 2) / 0.5))}">${zh ? "完成！" : "Done!"}</text>`; }
  let ph = "rest", fill = 0.4, pose = "idle";
  if (t >= cur.s && t < cur.ex) { const u = (t - cur.s) / D.in; ph = "in"; fill = 0.4 + 0.55 * ease(u); pose = aw.tween("idle", "crouch", u * 1.5); }
  else if (t >= cur.ex && t < cur.end) { const k = (t - cur.ex) / cur.n; ph = "out"; fill = 0.95 - 0.6 * k; pose = aw.tween("crouch", "stretch", k * 3); }
  else if (t >= cur.end) pose = aw.tween("stretch", "idle", (t - cur.end) * 2);
  if (t < R[0].s) ph = "rest";
  const py = cards ? 1250 : 1390, k = id === "octo" ? 0.32 : 0.36;
  const R2 = reaches(game, cur, t), reaching = R2.length > 0;
  // 玩的時候眼睛要睜著：吐氣中＝專注（主角 hold、家人 ready）
  const char = id === "octo" ? aw.awaluz7({ x: 540, y: py, s: k, state: cur.done && t >= cur.done ? "happy" : ph === "in" ? "in" : ph === "out" ? "hold" : "rest", pose: reaching ? aw.tween(pose, "push", 0.35) : pose, f, fill, lively: 1 })
    : squid(id, 540, py, k * 0.8, ph === "in" ? "in" : ph === "out" ? "ready" : "out", fill, f);
  // 觸手先畫在身體後面（從身體下緣長出）
  R2.forEach(([x1, y1, e], j) => { const side = x1 < 540 ? -1 : 1; s += tentacle(540 + side * 60, py + 70, x1, y1, e, id, side); });
  s += char + (ph === "out" ? bubbles(640, py - 150, 4) : "");
  // 碰到的那一下：小波紋
  R2.forEach(([x1, y1, e, hit]) => { if (hit) s += `<circle cx="${x1}" cy="${y1}" r="${30 + 40 * e}" fill="none" stroke="#fff6a8" stroke-width="6" opacity="0.8"/>`; });
  if (ph === "in") s += timer(lang, 240, 1650, 600, t - cur.s, 4, cards ? (zh ? "吸氣 · 記住牌" : "IN · remember") : (zh ? "吸氣 · 記住位置" : "IN · remember"), "#7fc8ff");
  if (ph === "out") s += timer(lang, 240, 1650, 600, t - cur.ex, cur.n, cards ? (zh ? "吐氣 · 每秒一對" : "OUT · a pair a second") : (zh ? "吐氣 · 每秒一個" : "OUT · one a second"), COL[id]);
  return s;
};

export const OneBreathTurns: React.FC<{ game?: "cards" | "memory"; lang?: "zh" | "en"; at?: number }> = ({ game = "cards", lang = "zh", at }) => {
  const D = DATA[game], frame = useCurrentFrame(), t = at ?? frame / 30, f = Math.round(t * 30);
  const fade = ease(t / 0.6) * (1 - ease((t - D.total + 1.5) / 1.5));
  const cap = D.captions.find((c) => t >= c.a && t < c.b);
  const co = cap ? ease((t - cap.a) / 0.4) * (1 - ease((t - cap.b + 0.4) / 0.4)) : 0;
  return (
    <AbsoluteFill style={{ background: "#173f5c" }}>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", left: 0, top: 0, opacity: fade }} dangerouslySetInnerHTML={{ __html: turnsScene(game, t, lang, f) }} />
      {cap && co > 0.01 ? <div style={{ position: "absolute", left: 50, right: 50, bottom: 52, display: "flex", justifyContent: "center", opacity: co * fade }}>
        <div style={{ background: "rgba(11,16,48,.62)", borderRadius: 40, padding: "14px 34px", textAlign: "center", fontFamily: lang === "zh" ? SANS : RND, fontWeight: 700, fontSize: lang === "zh" ? 40 : 34, color: "#fff", lineHeight: 1.3 }}>{cap[lang]}</div></div> : null}
    </AbsoluteFill>
  );
};
