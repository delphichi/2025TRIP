// @ts-nocheck
// 一口氣・章魚跳高（Shorts 影片版）。時間軸＝onebreath_jump.json（聲音 sound_jump.py 讀同一份）。
// 一次只有一隻在跳（一個焦點）：吸氣蹲下鼓起來 → 吐氣哼「嗯——」每秒升 1 公尺 → 插旗 → 飄回地面。最後不分輸贏的長條圖＋「你？」
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
// @ts-ignore
import aw from "../kit/awaluz7.gen.js";
import D from "./onebreath_jump.json";
import { W, H, INK, SANS, RND, COL, NAME, bg, header, timer, rings, bubbles, tag, squid, ruler, M, G } from "./OneBreath";

const FPS = D.fps; export const jumpDur = Math.round(D.total * FPS);
const cl = (u) => Math.max(0, Math.min(1, u)), ease = (u) => 0.5 - 0.5 * Math.cos(Math.PI * cl(u));
const XS = { mini: 300, squid: 500, reef: 700, octo: 900 }, BASE = 1480;
// 某一隻在 t 秒的狀態：高度（公尺）、吸飽程度、是不是在吐氣
const stateOf = (r, t) => {
  if (t < r.s) return { h: 0, fill: 0.45, ph: "wait" };
  if (t < r.ex) { const u = (t - r.s) / D.in; return { h: 0, fill: 0.45 + 0.5 * ease(u), ph: "in", u }; }
  if (t < r.end) { const k = t - r.ex; return { h: Math.min(r.n, k), fill: 0.95 - 0.6 * (k / r.n), ph: "out", k }; }
  if (t < r.land) { const u = (t - r.end) / D.land; return { h: r.n * (1 - ease(u)), fill: 0.35, ph: "land", u }; }
  return { h: 0, fill: 0.4, ph: "done" };
};
const draw = (id, x, y, s, calm, fill, f, pose) => id === "octo" ? aw.awaluz7({ x, y, s, state: calm ? "out" : "in", pose, f, fill, lively: 1 }) : squid(id, x, y, s * 0.8, calm, fill, f);

export const jumpScene = (t, lang, f) => {
  const zh = lang === "zh", R = D.rounds;
  const done = R.filter((r) => t >= r.end).map((r) => [r.id, r.n]);
  let s = bg() + ruler(lang, done);
  // 結果畫面
  if (t >= D.res) {
    const u = t - D.res; s = bg() + ruler(lang, []);
    s += header(lang, zh ? "一口氣，你跳幾公尺？" : "How high did you jump?", "");
    [...R.map((r) => [r.id, r.n]), ["you", 0]].forEach(([id, m], i) => {
      const x = 200 + i * 180, grow = ease((u - i * 0.25) / 1.0);
      if (id === "you") { const top = G - 4.5 * M * grow, pulse = 0.6 + 0.3 * Math.sin(u * 3);
        s += `<rect x="${x - 66}" y="${top}" width="132" height="${G - top}" rx="18" fill="none" stroke="#fff" stroke-width="5" stroke-dasharray="14 12" opacity="${pulse * grow}"/><text x="${x}" y="${top - 30}" text-anchor="middle" font-family="${zh ? SANS : RND}" font-size="46" font-weight="900" fill="#fff" opacity="${grow}">${zh ? "你？" : "You?"}</text>`; return; }
      const top = G - m * M * grow;
      s += `<rect x="${x - 66}" y="${top}" width="132" height="${G - top}" rx="18" fill="${COL[id]}" opacity="0.55"/>` + draw(id, x, top - 110, 0.19, true, 0.4, f, "idle") +
        `<text x="${x}" y="${G - 30}" text-anchor="middle" font-family="${RND}" font-size="40" font-weight="900" fill="#fff" stroke="${INK}" stroke-width="7" paint-order="stroke" opacity="${grow}">${m} m</text>`;
    });
    return s;
  }
  // 開場：大標題，四隻站好
  if (t < R[0].s) s += header(lang, zh ? "一口氣 你能跳幾公尺？" : "How High in One Breath?", zh ? "章魚跳高比賽" : "Octopus High Jump");
  else s += `<g font-family="${zh ? SANS : RND}"><rect x="${zh ? 340 : 250}" y="40" width="${zh ? 400 : 580}" height="54" rx="27" fill="#0b1030" opacity="0.55"/><text x="540" y="78" text-anchor="middle" font-size="28" font-weight="800" fill="#ffd8ee" letter-spacing="${zh ? 6 : 3}">${zh ? "一口氣 · 章魚跳高" : "ONE BREATH · HIGH JUMP"}</text></g>`;
  const cur = R.find((r) => t >= r.s && t < r.land);
  R.forEach((r) => {
    const st = stateOf(r, t), x = XS[r.id], active = cur === r;
    const y = BASE - st.h * M;
    if (active && st.ph === "out") {
      // 最高點的虛線＋目前高度
      s += `<line x1="${x - 90}" x2="${x + 90}" y1="${G - st.h * M}" y2="${G - st.h * M}" stroke="${COL[r.id]}" stroke-width="4" stroke-dasharray="10 8" opacity="0.8"/>`;
      s += rings(x, y + 150, 4 + Math.round(2 * Math.sin(t * 6) ** 2));
      s += bubbles(x + 40, y - 120, 4);
      const side = r.id === "octo" || r.id === "reef" ? -1 : 1;
      s += `<text x="${x + side * 150}" y="${y + 20}" text-anchor="${side < 0 ? "end" : "start"}" font-family="${zh ? SANS : RND}" font-size="58" font-weight="900" fill="#ffd8ee" stroke="${INK}" stroke-width="9" paint-order="stroke" opacity="${0.75 + 0.25 * Math.sin(t * 4)}">${zh ? "嗯——" : "Mmm—"}</text>`;
      s += `<text x="${x + side * 150}" y="${y + 90}" text-anchor="${side < 0 ? "end" : "start"}" font-family="${RND}" font-size="52" font-weight="900" fill="#fff" stroke="${INK}" stroke-width="8" paint-order="stroke">${st.h.toFixed(1)} m</text>`;
    }
    if (st.ph === "land" && active) s += bubbles(x, y - 100, 3);
    const pose = st.ph === "in" ? aw.tween("idle", "crouch", st.u * 1.5) : st.ph === "out" ? aw.tween("crouch", "jump", st.k / 0.5) : st.ph === "land" ? aw.tween("jump", "idle", st.u * 1.5) : "idle";
    const k = active ? 0.28 : 0.24;
    // 身體變化（11/12 用戶：要蹲下再跳）：吸氣壓扁變寬 → 起跳瞬間拉長 → 上升保持微拉長 → 落地再壓扁、彈回
    let sy = 1;
    if (st.ph === "in") sy = 1 - 0.28 * ease(st.u * 1.2);
    else if (st.ph === "out") sy = st.k < 0.3 ? 0.72 + 0.53 * ease(st.k / 0.3) : 1.25 - 0.17 * ease((st.k - 0.3) / 1.2);
    else if (st.ph === "land") sy = st.u < 0.8 ? 1.08 - 0.08 * ease(st.u / 0.8) : 1 - 0.22 * Math.sin(Math.PI * (st.u - 0.8) / 0.2);
    const sx = 1 / Math.sqrt(sy), foot = y + 165 * (k / 0.28);
    if (active && st.ph === "out" && st.k < 0.8) { const a = 1 - st.k / 0.8; // 起跳揚起的沙
      s += [-1, 1].map((d) => [0, 1, 2].map((j) => `<circle cx="${x + d * (50 + j * 34 + 60 * st.k)}" cy="${G - 14 - j * 10 - 30 * st.k}" r="${12 - j * 3}" fill="#e9d9ad" opacity="${0.8 * a}"/>`).join("")).join(""); }
    s += `<g opacity="${cur && !active ? 0.55 : 1}"><g transform="translate(${x},${foot}) scale(${sx.toFixed(3)},${sy.toFixed(3)}) translate(${-x},${-foot})">` + draw(r.id, x, y, k, st.ph !== "in", st.fill, f, pose) + `</g></g>`;
    const lbl = t >= r.end ? `${r.n} m ✓` : zh ? `${r.n} 秒` : `${r.n} s`;
    s += tag(x, 1610, lbl, COL[r.id]);
  });
  // 計時條（一次只有一條，在底部）
  if (cur) { const st = stateOf(cur, t);
    if (st.ph === "in") s += timer(lang, 200, 1712, 680, t - cur.s, 4, zh ? "吸氣 · 蹲下鼓起來" : "IN · crouch", "#7fc8ff");
    else if (st.ph === "out") s += timer(lang, 200, 1712, 680, t - cur.ex, cur.n, zh ? "吐氣 · 哼「嗯——」" : "OUT · hum “Mmm—”", COL[cur.id]);
  }
  return s;
};

export const OneBreathJump: React.FC<{ lang?: "zh" | "en"; at?: number }> = ({ lang = "zh", at }) => {
  const frame = useCurrentFrame(), t = at ?? frame / FPS, f = Math.round(t * FPS);
  const fade = ease(t / 0.6) * (1 - ease((t - D.total + 1.5) / 1.5));
  const cap = D.captions.find((c) => t >= c.a && t < c.b);
  const co = cap ? ease((t - cap.a) / 0.4) * (1 - ease((t - cap.b + 0.4) / 0.4)) : 0;
  return (
    <AbsoluteFill style={{ background: "#173f5c" }}>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", left: 0, top: 0, opacity: fade }} dangerouslySetInnerHTML={{ __html: jumpScene(t, lang, f) }} />
      {cap && co > 0.01 ? <div style={{ position: "absolute", left: 50, right: 50, bottom: 52, display: "flex", justifyContent: "center", opacity: co * fade }}>
        <div style={{ background: "rgba(11,16,48,.62)", borderRadius: 40, padding: "14px 34px", textAlign: "center", fontFamily: lang === "zh" ? SANS : RND, fontWeight: 700, fontSize: lang === "zh" ? 40 : 34, color: "#fff", lineHeight: 1.3 }}>{cap[lang]}</div></div> : null}
    </AbsoluteFill>
  );
};
