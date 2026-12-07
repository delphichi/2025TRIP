// @ts-nocheck
// 故事 Shorts〈這片海裡，吐一口氣就能把東西托起來〉靜態分鏡（11/13 用戶：good story）。
// 結構＝3-5-20-60（腳本心法）：3 秒規則／5 秒目標／20 秒埋伏筆（兄弟牽觸手泡泡合體）／60 秒全家牽手一起吐、燈泡回燈塔。
// 角色：Awaluz7（粉紅章魚，aw.awaluz7）＋ Calmar4 小烏賊、Sereno6 軟絲、Aire8 小卷（Squid）。
import React from "react";
import { AbsoluteFill } from "remotion";
import aw from "../kit/awaluz7.gen.js";
import { W, H, INK, SANS, RND, COL, caption, cue, bubbles, tag, squid, timer } from "./OneBreath";

const T = (lang, zh, en) => (lang === "zh" ? zh : en);
const octo = (x, y, s, state, pose = "idle", fill = 0.5) => aw.awaluz7({ x, y, s, state, pose, f: 20, fill });

// 海：上淺下深；surf＝海面高度（null＝看不到海面）
const sea = (surf = null, deep = 0.5) => {
  let s = `<defs><linearGradient id="ls-sea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${surf === null ? "#2d6f92" : "#3f8fb0"}"/><stop offset="${0.55}" stop-color="#1d4d6e"/><stop offset="1" stop-color="${deep > 0.5 ? "#081a2e" : "#10304a"}"/></linearGradient>
  <linearGradient id="ls-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1b1f4a"/><stop offset="1" stop-color="#d98bb5"/></linearGradient>
  <radialGradient id="ls-glow"><stop offset="0" stop-color="#fff6c8" stop-opacity="0.95"/><stop offset="0.35" stop-color="#ffe17a" stop-opacity="0.5"/><stop offset="1" stop-color="#ffe17a" stop-opacity="0"/></radialGradient>
  <linearGradient id="ls-beam" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff2a8" stop-opacity="0.85"/><stop offset="1" stop-color="#fff2a8" stop-opacity="0"/></linearGradient>
  <linearGradient id="ls-ray" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e8fbff" stop-opacity="0.22"/><stop offset="1" stop-color="#e8fbff" stop-opacity="0"/></linearGradient></defs>
  <rect width="${W}" height="${H}" fill="url(#ls-sea)"/>`;
  if (surf !== null) {
    s += `<rect width="${W}" height="${surf}" fill="url(#ls-sky)"/>`;
    let d = `M0,${surf}`; for (let x = 0; x <= W; x += 60) d += ` Q${x + 30},${surf + ((x / 60) % 2 ? 10 : -10)} ${x + 60},${surf}`;
    s += `<path d="${d} L${W},${surf + 30} L0,${surf + 30} Z" fill="#3f8fb0"/><path d="${d}" stroke="#e8fbff" stroke-width="4" fill="none" opacity="0.7"/>`;
  }
  const y0 = surf === null ? 0 : surf + 20;
  [[180, 130], [520, 180], [880, 150]].forEach(([x, w]) => { s += `<path d="M${x - w / 2},${y0} L${x + w / 2},${y0} L${x + w * 1.3 + 80},${H} L${x - w * 0.4 + 80},${H} Z" fill="url(#ls-ray)" opacity="${1 - deep * 0.6}"/>`; });
  s += Array.from({ length: 12 }, (_, i) => `<circle cx="${(i * 233) % W}" cy="${y0 + 120 + (i * 397) % (H - y0 - 200)}" r="${4 + (i % 3) * 3}" fill="none" stroke="#e8f7ff" stroke-width="3" opacity="0.3"/>`).join("");
  return s;
};
// 深溝：兩邊岩壁＋溝底
const trench = (top = 1250) => `<path d="M0,${top - 120} C120,${top - 60} 220,${top + 40} 300,${top + 200} C340,${top + 320} 330,${H - 120} 360,${H} L0,${H} Z" fill="#14263a"/>
  <path d="M${W},${top - 160} C${W - 140},${top - 80} ${W - 230},${top + 60} ${W - 300},${top + 220} C${W - 340},${top + 340} ${W - 330},${H - 120} ${W - 360},${H} L${W},${H} Z" fill="#14263a"/>
  <path d="M300,${H - 60} Q540,${H - 110} ${W - 300},${H - 60} L${W - 300},${H} L300,${H} Z" fill="#0d1b2b"/>
  <circle cx="200" cy="${top + 120}" r="10" fill="#7fe3c4" opacity="0.5"/><circle cx="${W - 220}" cy="${top + 260}" r="8" fill="#ff9ecf" opacity="0.5"/>`;
// 燈泡（玻璃＋銅座），glow 0–1
const lamp = (x, y, k = 1, glow = 0.3) => `<g transform="translate(${x},${y}) scale(${k})">
  <circle r="${150}" fill="url(#ls-glow)" opacity="${glow}"/>
  <path d="M-46,-10 C-60,-70 -30,-110 0,-110 C30,-110 60,-70 46,-10 C40,10 30,22 26,40 L-26,40 C-30,22 -40,10 -46,-10 Z" fill="#fff8d8" fill-opacity="${0.55 + 0.4 * glow}" stroke="#ffffff" stroke-width="5"/>
  <path d="M-14,30 C-12,-10 -20,-40 0,-50 C20,-40 12,-10 14,30" stroke="#ffb84d" stroke-width="5" fill="none" opacity="${0.5 + 0.5 * glow}"/>
  <rect x="-30" y="38" width="60" height="16" rx="5" fill="#c9954a"/><rect x="-28" y="54" width="56" height="14" rx="5" fill="#b07c35"/><rect x="-24" y="68" width="48" height="14" rx="6" fill="#c9954a"/>
  <ellipse cx="-22" cy="-62" rx="9" ry="20" fill="#fff" opacity="0.8" transform="rotate(-20 -22 -62)"/></g>`;
// 泡泡托著東西：大泡泡
const bigBubble = (x, y, r, o = 1) => `<g opacity="${o}"><circle cx="${x}" cy="${y}" r="${r}" fill="#e8f7ff" fill-opacity="0.12" stroke="#e8f7ff" stroke-width="5"/><path d="M${x - r * 0.55},${y - r * 0.35} A${r * 0.7},${r * 0.7} 0 0 1 ${x - r * 0.1},${y - r * 0.68}" stroke="#fff" stroke-width="${Math.max(4, r * 0.08)}" fill="none" stroke-linecap="round" opacity="0.9"/></g>`;
// 燈塔（站在海面上的小島），lit＝亮燈＋光束
const lighthouse = (x, surf, lit = false, k = 1) => `<g transform="translate(${x},${surf}) scale(${k})">
  ${lit ? `<path d="M0,-330 L-640,-430 L-640,-250 Z" fill="url(#ls-beam)" transform="scale(-1,1)"/><path d="M0,-330 L-640,-420 L-640,-260 Z" fill="url(#ls-beam)"/><circle cx="0" cy="-330" r="120" fill="url(#ls-glow)"/>` : ""}
  <path d="M-150,10 Q0,-60 150,10 Z" fill="#5a4a3e"/>
  <path d="M-62,-20 L-42,-280 L42,-280 L62,-20 Z" fill="#ffffff"/>
  <path d="M-58,-70 L58,-70 L54,-120 L-54,-120 Z M-50,-170 L50,-170 L47,-220 L-47,-220 Z" fill="#ff9ecf"/>
  <rect x="-58" y="-292" width="116" height="16" rx="6" fill="#3b2466"/>
  <rect x="-38" y="-368" width="76" height="76" rx="10" fill="${lit ? "#fff2a8" : "#33405e"}" stroke="#3b2466" stroke-width="8"/>
  <path d="M-50,-368 L0,-412 L50,-368 Z" fill="#ff9ecf" stroke="#3b2466" stroke-width="6" stroke-linejoin="round"/>
  <rect x="-14" y="-90" width="28" height="44" rx="12" fill="#3b2466"/></g>`;
// 計數牌（右上）
const counter = (lang, label, val, col = "#ffd8ee") => `<g font-family="${RND}"><rect x="700" y="330" width="320" height="130" rx="28" fill="#0b1030" opacity="0.6"/><rect x="700" y="330" width="320" height="130" rx="28" fill="none" stroke="${col}" stroke-width="4"/>
  <text x="860" y="378" text-anchor="middle" font-family="${lang === "zh" ? SANS : RND}" font-size="30" font-weight="800" fill="#fff" opacity="0.85">${label}</text>
  <text x="860" y="440" text-anchor="middle" font-size="60" font-weight="900" fill="${col}">${val}</text></g>`;
// 觸手牽觸手（虛線弧）
const link = (a, b, y, col = "#e7b8e8") => `<path d="M${a},${y} Q${(a + b) / 2},${y + 70} ${b},${y}" stroke="${col}" stroke-width="10" fill="none" stroke-linecap="round" stroke-dasharray="2 18"/>`;
const top = (lang, txt) => `<g font-family="${lang === "zh" ? SANS : RND}"><text x="1040" y="60" text-anchor="end" font-family="${RND}" font-size="24" font-weight="800" letter-spacing="4" fill="#fff" opacity="0.7">FEELFUL</text>${txt ? `<rect x="60" y="100" width="960" height="2" fill="#fff" opacity="0"/>` : ""}</g>`;
const shotNo = (n, sec) => `<g font-family="${RND}"><rect x="40" y="30" width="230" height="52" rx="26" fill="#0b1030" opacity="0.55"/><text x="155" y="66" text-anchor="middle" font-size="26" font-weight="800" fill="#fff">#${n} · ${sec}</text></g>`;

const SHOTS = {
  // 0–3 秒：規則一句話
  1: (lang) => sea(null, 0.2) + `<path d="M0,1660 C260,1630 560,1690 820,1660 C940,1648 1020,1655 1080,1650 L1080,1920 L0,1920 Z" fill="#d8c393"/>` +
    bigBubble(560, 760, 150) + `<g transform="translate(560,790)"><path d="M-80,30 Q0,-80 80,30 Q60,50 0,52 Q-60,50 -80,30 Z" fill="#ffd2c2" stroke="#e8a08a" stroke-width="6"/><path d="M-40,40 L-20,-30 M0,48 L0,-40 M40,40 L20,-30" stroke="#e8a08a" stroke-width="5"/></g>` +
    bubbles(560, 1080, 6) + octo(540, 1380, 0.34, "out", "push", 0.3) +
    cue(lang, T(lang, "吐多久，托多久", "Longer out, longer lift"), 330, "#fff6a8") +
    caption(lang, T(lang, "在這片海裡，吐一口氣，泡泡會把東西托起來", "In this sea, one breath out lifts things up"), 1800) + shotNo(1, "0–3s"),
  // 5 秒：目標＋期限
  2: (lang) => sea(420, 0.6) + lighthouse(470, 420, false, 0.8) + `<path d="M120,412 l70,0 l-14,22 l-44,0 Z M150,412 l0,-50 l30,40 Z" fill="#0b1030" opacity="0.7"/>` +
    trench(1150) + lamp(540, 1560, 0.9, 0.35) + octo(540, 1080, 0.3, "shock", "idle", 0.5) +
    counter(lang, T(lang, "日出", "Sunrise"), "6:00") +
    caption(lang, T(lang, "燈塔的燈泡掉進深溝了。天亮前要送回去！", "The lamp fell into the trench. Lift it before dawn!"), 1800) + shotNo(2, "5s"),
  // 5–20 秒：示範＋數字差距
  3: (lang) => sea(null, 0.4) + `<path d="M0,1660 C260,1630 560,1690 820,1660 C940,1648 1020,1655 1080,1650 L1080,1920 L0,1920 Z" fill="#d8c393"/>` +
    bigBubble(280, 760, 130) + `<ellipse cx="280" cy="790" rx="90" ry="60" fill="#7a8494" stroke="#4d5563" stroke-width="6"/>` + bubbles(290, 1040, 6) + squid("reef", 280, 1300, 0.36, "out", 0.3) + timer(lang, 90, 1560, 380, 8, 8, "Sereno6", COL.reef) +
    bigBubble(800, 1050, 60) + `<path d="M770,1060 Q800,1030 830,1060 Q815,1072 800,1072 Q785,1072 770,1060 Z" fill="#ffd2c2"/>` + bubbles(800, 1200, 3) + octo(800, 1380, 0.3, "rest", "idle", 0.3) + timer(lang, 610, 1560, 380, 3, 8, "Awaluz7", COL.octo) +
    tag(800, 1640, T(lang, "全家最短", "Shortest in the family"), COL.octo) +
    caption(lang, T(lang, "Sereno6 一口氣 8 秒，能托起石頭；我只有 3 秒", "Sereno6: 8 seconds, lifts a rock. Me: 3 seconds."), 1800) + shotNo(3, "8–20s"),
  // 約 20 秒：伏筆（背景小小的、不強調）
  4: (lang) => sea(null, 0.4) + `<path d="M0,1660 C260,1630 560,1690 820,1660 C940,1648 1020,1655 1080,1650 L1080,1920 L0,1920 Z" fill="#d8c393"/>` +
    `<g opacity="0.9">` + squid("squid", 760, 820, 0.2, "out", 0.3) + squid("mini", 940, 830, 0.2, "out", 0.3) + link(790, 910, 900) + bubbles(850, 700, 3) + bigBubble(850, 480, 110) + `</g>` +
    octo(360, 1360, 0.34, "in", "idle", 0.7) + bubbles(380, 1220, 2) +
    caption(lang, T(lang, "旁邊，Calmar4 和 Aire8 勾著觸手玩泡泡", "Nearby, Calmar4 and Aire8 play, tentacles linked"), 1800) + shotNo(4, "~20s"),
  // 20–60 秒：一個人硬幹，不夠
  5: (lang) => sea(null, 0.7) + trench(1000) + bigBubble(540, 1380, 110, 0.8) + lamp(540, 1400, 0.7, 0.3) +
    `<path d="M540,1520 L540,1600 M515,1575 L540,1605 L565,1575" stroke="#ffd8ee" stroke-width="8" fill="none" stroke-linecap="round" opacity="0.8"/>` +
    bubbles(540, 1250, 4) + octo(540, 1100, 0.3, "rest", "push", 0.2) +
    counter(lang, T(lang, "深度", "Depth"), "37 m") + tag(860, 500, T(lang, "又沉回 40 m", "Sinking back to 40 m"), "#ffd8ee") +
    caption(lang, T(lang, "一口氣 3 秒，托一點點……又沉下去", "3 seconds lifts it a little… then it sinks"), 1800) + shotNo(5, "20–60s"),
  // 約 60 秒：伏筆回收，全家一起吐
  6: (lang) => sea(360, 0.3) + lighthouse(540, 360, true, 0.75) +
    bigBubble(540, 760, 230) + lamp(540, 790, 1.2, 1) + Array.from({ length: 4 }, (_, i) => bubbles(240 + i * 200, 1260, 5)).join("") +
    [["mini", 180], ["squid", 380], ["octo", 620], ["reef", 860]].map(([id, x]) => id === "octo" ? octo(x - 40, 1450, 0.26, "out", "push", 0.3) : squid(id, x, 1450, 0.26, "out", 0.3)).join("") +
    link(210, 360, 1540) + link(410, 560, 1540) + link(640, 840, 1540) +
    counter(lang, T(lang, "全家一起", "Together"), "8 s", "#fff6a8") +
    caption(lang, T(lang, "勾起觸手，全家一起吐一口長長的氣", "Tentacles linked — all breathe out together"), 1800) + shotNo(6, "~60s"),
  // 結尾：溫暖收尾＋跟觀眾一起吐
  7: (lang) => sea(300, 0.2).replace("#1b1f4a", "#f7c9a4").replace("#d98bb5", "#ffe6c8") + lighthouse(860, 300, true, 0.5) +
    [["mini", 220], ["squid", 400], ["octo", 620], ["reef", 840]].map(([id, x]) => id === "octo" ? octo(x - 30, 1180, 0.24, "out", "idle", 0.3) : squid(id, x, 1180, 0.24, "out", 0.3)).join("") +
    link(250, 380, 1270) + link(430, 560, 1270) + link(650, 820, 1270) + timer(lang, 190, 1480, 700, 5.2, 8, T(lang, "跟我們一起吐", "Breathe out with us"), "#ff9ecf") +
    cue(lang, T(lang, "留言：你吐了幾秒？", "Comment your seconds!"), 1660, "#fff6a8") +
    caption(lang, T(lang, "從那晚起，全家睡前都一起吐一口氣", "Now they breathe out together every bedtime"), 1800) + shotNo(7, T(lang, "結尾", "end")),
};

export const LampStoryStill: React.FC<{ shot?: number; lang?: "zh" | "en" }> = ({ shot = 1, lang = "zh" }) => (
  <AbsoluteFill><svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} dangerouslySetInnerHTML={{ __html: SHOTS[shot](lang) }} /></AbsoluteFill>
);

// 2.5D 版共用
export { T, octo, sea, lamp, bigBubble, lighthouse, counter, link, shotNo };
