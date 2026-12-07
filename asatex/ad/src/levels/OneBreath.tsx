// @ts-nocheck
// 「一口氣」系列（11/12 用戶點子）靜態概念圖：一口氣 你能___？ 吐幾秒＝做幾個。直式 9:16 Shorts。
// game：jump 跳高｜blocks 方塊拼圖｜cards 翻牌對對碰｜memory 記憶力；shot：1 吸氣／2 吐氣／3 結果
// 角色：Awaluz7（kit/awaluz7.gen.js，固定 IP）＋家族（Squid.tsx／FamilySheet LOOKS）。只畫靜態圖，之後做成影片再補時間軸。
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { AbsoluteFill } from "remotion";
// @ts-ignore
import aw from "../kit/awaluz7.gen.js";
import { Squid } from "../Squid";
import { LOOKS } from "../FamilySheet";

const W = 1080, H = 1920, INK = "#3b2466";
const SANS = "PingFang TC, Noto Sans TC, sans-serif", RND = "Montserrat, Arial Rounded MT Bold, Arial, sans-serif";
const svg = (el) => renderToStaticMarkup(<svg xmlns="http://www.w3.org/2000/svg">{el}</svg>).replace(/^<svg[^>]*>|<\/svg>$/g, "");
const squid = (id, x, y, k, calm = true, fill = 0.5, f = 20) => `<g transform="translate(${x},${y}) scale(${k})">${svg(<Squid kind={id} boy fill={fill} phase={typeof calm === "string" ? calm : calm ? "out" : "in"} f={f} lively={1} look={LOOKS[id]} />)}</g>`;
const COL = { octo: "#ff9ecf", squid: "#7fc8ff", reef: "#c7a8ff", mini: "#a8f0c0" };
const NAME = { octo: "Awaluz7", squid: "Calmar4", reef: "Sereno6", mini: "Aire8" };
const T = (zh, en) => ({ zh, en });

const bg = (sand = true) => `<defs><linearGradient id="sea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a86a8"/><stop offset="1" stop-color="#173f5c"/></linearGradient>
  <linearGradient id="ray" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e8fbff" stop-opacity="0.25"/><stop offset="1" stop-color="#e8fbff" stop-opacity="0"/></linearGradient></defs>
  <rect width="${W}" height="${H}" fill="url(#sea)"/>` +
  [[200, 140], [520, 200], [860, 160]].map(([x, w]) => `<path d="M${x - w / 2},0 L${x + w / 2},0 L${x + w * 1.4 + 100},${H} L${x - w * 0.4 + 100},${H} Z" fill="url(#ray)"/>`).join("") +
  (sand ? `<path d="M0,1660 C260,1630 560,1690 820,1660 C940,1648 1020,1655 1080,1650 L1080,1920 L0,1920 Z" fill="#d8c393"/>` : "") +
  Array.from({ length: 14 }, (_, i) => `<circle cx="${(i * 233) % W}" cy="${200 + (i * 397) % 1300}" r="${4 + (i % 3) * 3}" fill="none" stroke="#e8f7ff" stroke-width="3" opacity="0.35"/>`).join("");
const header = (lang, game, sub) => `<g font-family="${lang === "zh" ? SANS : RND}">
  <rect x="300" y="70" width="480" height="58" rx="29" fill="#0b1030" opacity="0.55"/><text x="540" y="110" text-anchor="middle" font-size="30" font-weight="800" fill="#ffd8ee" letter-spacing="${lang === "zh" ? 6 : 3}">${lang === "zh" ? "一口氣 · ONE BREATH" : "ONE BREATH"}</text>
  <text x="540" y="220" text-anchor="middle" font-size="${lang === "zh" ? 84 : 70}" font-weight="900" fill="#fff" stroke="${INK}" stroke-width="12" paint-order="stroke">${game}</text>
  ${sub ? `<text x="540" y="290" text-anchor="middle" font-size="36" font-weight="700" fill="#fff" opacity="0.9">${sub}</text>` : ""}
  <text x="1040" y="60" text-anchor="end" font-family="${RND}" font-size="24" font-weight="800" letter-spacing="4" fill="#fff" opacity="0.7">FEELFUL</text></g>`;
const caption = (lang, text, y = 1800) => `<g font-family="${lang === "zh" ? SANS : RND}"><rect x="60" y="${y - 52}" width="960" height="80" rx="40" fill="#0b1030" opacity="0.6"/><text x="540" y="${y + 3}" text-anchor="middle" font-size="${lang === "zh" ? 40 : 34}" font-weight="700" fill="#fff">${text}</text></g>`;
const cue = (lang, text, y, col = "#fff") => `<text x="540" y="${y}" text-anchor="middle" font-family="${lang === "zh" ? SANS : RND}" font-size="${lang === "zh" ? 72 : 60}" font-weight="900" fill="${col}" stroke="${INK}" stroke-width="10" paint-order="stroke" letter-spacing="${lang === "zh" ? 10 : 2}">${text}</text>`;
// 吐氣計時條
const timer = (lang, x, y, w, sec, total, label, col = "#ff9ecf") => `<g font-family="${RND}"><rect x="${x}" y="${y}" width="${w}" height="26" rx="13" fill="#0b1030" opacity="0.5"/><rect x="${x}" y="${y}" width="${(w * Math.min(1, sec / total)).toFixed(1)}" height="26" rx="13" fill="${col}"/>
  ${Array.from({ length: total - 1 }, (_, i) => `<rect x="${x + (w * (i + 1)) / total - 1.5}" y="${y}" width="3" height="26" fill="#0b1030" opacity="0.4"/>`).join("")}
  <text x="${x}" y="${y - 14}" font-size="28" font-weight="800" fill="#fff">${label}</text><text x="${x + w}" y="${y - 14}" text-anchor="end" font-size="28" font-weight="800" fill="#fff">${sec.toFixed(1)} / ${total} s</text></g>`;
const rings = (x, y, n = 4, col = "#ffd8ee") => Array.from({ length: n }, (_, i) => `<ellipse cx="${x}" cy="${y + i * 46}" rx="${70 + i * 34}" ry="${18 + i * 7}" fill="none" stroke="${col}" stroke-width="${6 - i}" opacity="${0.85 - i * 0.18}"/>`).join("");
const bubbles = (x, y, n = 6) => Array.from({ length: n }, (_, i) => `<circle cx="${x + Math.sin(i * 2.1) * 30}" cy="${y - i * 40}" r="${5 + (i % 3) * 4}" fill="none" stroke="#e8f7ff" stroke-width="3" opacity="${0.9 - i * 0.12}"/>`).join("");
const tag = (x, y, text, col) => { const tw = Math.max(140, [...text].reduce((a, ch) => a + (ch.charCodeAt(0) > 255 ? 26 : 15), 0) + 36); return `<g font-family="${RND}"><rect x="${x - tw / 2}" y="${y - 24}" width="${tw}" height="44" rx="22" fill="#0b1030" opacity="0.6"/><rect x="${x - tw / 2}" y="${y - 24}" width="${tw}" height="44" rx="22" fill="none" stroke="${col}" stroke-width="3"/><text x="${x}" y="${y + 8}" text-anchor="middle" font-size="24" font-weight="800" fill="#fff">${text}</text></g>`; };
const member = (id, x, y, k, calm, fill) => id === "octo" ? aw.awaluz7({ x, y, s: k, state: calm ? "out" : "in", pose: fill > 0.7 ? "crouch" : calm ? "jump" : "idle", f: 20, fill }) : squid(id, x, y, k * 0.8, calm, fill);

// ───────── 跳高 ─────────
const JUMP = [["mini", 5], ["squid", 6], ["reef", 7], ["octo", 8]];
const M = 150, G = 1640; // 1 公尺 150px；地面
const ruler = (lang, flags = []) => `<g font-family="${RND}"><rect x="56" y="${G - 8.5 * M}" width="10" height="${8.5 * M}" rx="5" fill="#fff" opacity="0.6"/>` +
  Array.from({ length: 9 }, (_, m) => `<rect x="46" y="${G - m * M - 2}" width="30" height="4" fill="#fff" opacity="0.8"/><text x="88" y="${G - m * M + 10}" font-size="28" font-weight="800" fill="#fff">${m}m</text>`).join("") +
  flags.map(([id, m]) => `<g transform="translate(66,${G - m * M})"><path d="M0,0 L54,-14 L0,-28 Z" fill="${COL[id]}" stroke="${INK}" stroke-width="3"/></g>`).join("") + `</g>`;
const jump = (lang, shot) => {
  const zh = lang === "zh"; let s = bg() + ruler(lang, shot === 2 ? [["mini", 5], ["squid", 6], ["reef", 7]] : []);
  const xs = [300, 500, 700, 900];
  if (shot === 1) {
    s += header(lang, zh ? "章魚跳高比賽" : "Octopus High Jump", zh ? "吐幾秒，就跳幾公尺" : "Seconds out = meters up");
    JUMP.forEach(([id, sec], i) => { s += member(id, xs[i], 1480, 0.26, false, 0.95) + tag(xs[i], 1610, zh ? `${sec} 秒` : `${sec} s`, COL[id]); });
    s += cue(lang, zh ? "吸氣 · 蹲下鼓起來" : "Breathe in · crouch", 560);
    s += timer(lang, 200, 700, 680, 2.6, 4, zh ? "吸氣" : "IN", "#7fc8ff");
    s += caption(lang, zh ? "選一隻跟你差不多的章魚，一起跳" : "Pick the octopus closest to your breath");
  } else if (shot === 2) {
    s += header(lang, zh ? "章魚跳高比賽" : "Octopus High Jump", "");
    const y = G - 6.4 * M;
    s += rings(xs[3], y + 330, 5) + aw.awaluz7({ x: xs[3], y, s: 0.3, state: "out", pose: "jump", f: 20, fill: 0.3 });
    s += `<text x="${xs[3] - 190}" y="${y + 120}" text-anchor="end" font-family="${zh ? SANS : RND}" font-size="64" font-weight="900" fill="#ffd8ee" stroke="${INK}" stroke-width="9" paint-order="stroke">${zh ? "嗯——" : "Mmm—"}</text>`;
    JUMP.slice(0, 3).forEach(([id, sec], i) => { s += member(id, xs[i], 1480, 0.26, true, 0.4) + tag(xs[i], 1610, `${sec} m ✓`, COL[id]); });
    s += timer(lang, 200, 1712, 680, 6.4, 8, zh ? "吐氣＋哼聲" : "OUT + hum");
    s += caption(lang, zh ? "Awaluz7：6.4 公尺……還在上升" : "Awaluz7: 6.4 m… still rising", 1830);
  } else {
    s += header(lang, zh ? "一口氣，你跳幾公尺？" : "How high did you jump?", "");
    const cols = [...JUMP, ["you", 0]];
    cols.forEach(([id, m], i) => {
      const x = 170 + i * 185, top = G - (id === "you" ? 4.5 : m) * M;
      s += id === "you" ? `<rect x="${x - 70}" y="${top}" width="140" height="${G - top}" rx="18" fill="none" stroke="#fff" stroke-width="5" stroke-dasharray="14 12" opacity="0.8"/><text x="${x}" y="${top - 30}" text-anchor="middle" font-family="${zh ? SANS : RND}" font-size="44" font-weight="900" fill="#fff">${zh ? "你？" : "You?"}</text>`
        : `<rect x="${x - 70}" y="${top}" width="140" height="${G - top}" rx="18" fill="${COL[id]}" opacity="0.55"/>` + member(id, x, top - 120, id === "octo" ? 0.2 : 0.2, true, 0.4) + `<text x="${x}" y="${G - 30}" text-anchor="middle" font-family="${RND}" font-size="40" font-weight="900" fill="#fff" stroke="${INK}" stroke-width="7" paint-order="stroke">${m} m</text>`;
    });
    s += caption(lang, zh ? "不分輸贏：你的高度就是你的分數　留言告訴我們" : "No winners — your height is your score. Comment yours", 1800);
  }
  return s;
};

// ───────── 方塊拼圖 ─────────
const BLK = ["#ffb3d1", "#ffd59e", "#a8e6cf", "#a0c4ff", "#d5b3ff"];
const box = (x, y, cols, rows, filled, cell = 74, hl = -1, drop = null, glowRow = -1) => {
  let s = `<rect x="${x - 16}" y="${y - 16}" width="${cols * cell + 32}" height="${rows * cell + 32}" rx="18" fill="#a9784a" stroke="#6b4426" stroke-width="6"/><rect x="${x}" y="${y}" width="${cols * cell}" height="${rows * cell}" fill="#5e3d22" opacity="0.65"/>`;
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const k = r * cols + c, X = x + c * cell, Y = y + (rows - 1 - r) * cell;
    if (k < filled) s += `<rect x="${X + 4}" y="${Y + 4}" width="${cell - 8}" height="${cell - 8}" rx="12" fill="${BLK[k % 5]}" stroke="#fff" stroke-width="3"/><rect x="${X + 12}" y="${Y + 10}" width="${cell - 30}" height="10" rx="5" fill="#fff" opacity="0.55"/>`;
    else if (k < hl) s += `<rect x="${X + 6}" y="${Y + 6}" width="${cell - 12}" height="${cell - 12}" rx="12" fill="none" stroke="#fff" stroke-width="3" stroke-dasharray="8 8" opacity="0.6"/>`;
  }
  if (glowRow >= 0) s += `<rect x="${x - 6}" y="${y + (rows - 1 - glowRow) * cell - 6}" width="${cols * cell + 12}" height="${cell + 12}" rx="16" fill="#fff6a8" opacity="0.45"/><rect x="${x - 6}" y="${y + (rows - 1 - glowRow) * cell - 6}" width="${cols * cell + 12}" height="${cell + 12}" rx="16" fill="none" stroke="#fff6a8" stroke-width="6"/>`;
  if (drop) { const [c, r, k] = drop, X = x + c * cell, Y = y + (rows - 1 - r) * cell - 60; s += `<rect x="${X + 4}" y="${Y + 4}" width="${cell - 8}" height="${cell - 8}" rx="12" fill="${BLK[k % 5]}" stroke="#fff" stroke-width="3"/><text x="${X + cell + 10}" y="${Y + 30}" font-family="${RND}" font-size="34" font-weight="900" fill="#fff6a8" stroke="${INK}" stroke-width="6" paint-order="stroke">喀!</text>` + bubbles(X + cell / 2, Y - 10, 3); }
  return s;
};
// 輪流比賽：一次只看一個棋盤。上方記分條＝誰在玩＋對手成績
const turns = (lang, active, score) => { const zh = lang === "zh"; return ["squid", "octo"].map((id, i) => { const x = 300 + i * 480, on = id === active;
  return `<g font-family="${RND}" opacity="${on ? 1 : 0.6}"><rect x="${x - 210}" y="330" width="420" height="88" rx="44" fill="#0b1030" opacity="0.6"/><rect x="${x - 210}" y="330" width="420" height="88" rx="44" fill="none" stroke="${COL[id]}" stroke-width="${on ? 6 : 2}"/>
  <circle cx="${x - 160}" cy="374" r="22" fill="${COL[id]}"/><text x="${x - 124}" y="368" font-size="30" font-weight="900" fill="#fff">${NAME[id]}</text><text x="${x - 124}" y="402" font-family="${lang === "zh" ? SANS : RND}" font-size="24" font-weight="700" fill="#fff" opacity="0.85">${zh ? `吐 ${id === "octo" ? 5 : 3} 秒` : `${id === "octo" ? 5 : 3}s out`}</text>
  <text x="${x + 190}" y="388" text-anchor="end" font-size="38" font-weight="900" fill="${on ? "#fff6a8" : "#fff"}">${score[id] ?? (on ? (zh ? "輪到" : "NOW") : "–")}</text></g>`; }).join(""); };
const player = (lang, id, y, calm, fill, tm) => member(id, 540, y, id === "octo" ? 0.34 : 0.38, calm, fill) + (calm ? bubbles(600, y - 140, 5) : "") + (tm ? timer(lang, 240, 1650, 600, tm[0], tm[1], lang === "zh" ? "吐氣" : "OUT", COL[id]) : "");
// 多格方塊：地圖由上到下，字母＝哪一塊；右邊「下一個」預告
const PC = { I: "#ffe08a", J: "#9fd8ff", A: "#ffb3d1", B: "#ffd59e", C: "#a8e6cf", D: "#a0c4ff", E: "#d5b3ff", F: "#ffc9a8", G: "#b8f0e6", H: "#f7b8e8" };
const cellsOf = (map, L) => map.flatMap((row, r) => [...row].map((ch, c) => (ch === L ? [c, r] : null)).filter(Boolean));
const blk = (X, Y, cell, col, op = 1) => `<rect x="${X + 3}" y="${Y + 3}" width="${cell - 6}" height="${cell - 6}" rx="${cell * 0.14}" fill="${col}" stroke="#fff" stroke-width="3" opacity="${op}"/><rect x="${X + cell * 0.16}" y="${Y + cell * 0.13}" width="${cell * 0.55}" height="${cell * 0.12}" rx="${cell * 0.06}" fill="#fff" opacity="0.5"/>`;
const pboard = (x, y, cell, map, o = {}) => {
  const rows = map.length, cols = map[0].length;
  let s = `<rect x="${x - 16}" y="${y - 16}" width="${cols * cell + 32}" height="${rows * cell + 32}" rx="18" fill="#a9784a" stroke="#6b4426" stroke-width="6"/><rect x="${x}" y="${y}" width="${cols * cell}" height="${rows * cell}" fill="#5e3d22" opacity="0.65"/>`;
  map.forEach((row, r) => [...row].forEach((ch, c) => { const X = x + c * cell, Y = y + r * cell;
    if (ch === "." || (o.hide || []).includes(ch)) s += `<rect x="${X + 6}" y="${Y + 6}" width="${cell - 12}" height="${cell - 12}" rx="10" fill="none" stroke="#fff" stroke-width="2" stroke-dasharray="6 8" opacity="${ch === "." ? 0.25 : 0.55}"/>`;
    else s += blk(X, Y, cell, PC[ch]); }));
  if (o.glow != null) { const Y = y + o.glow * cell; s += `<rect x="${x - 6}" y="${Y - 6}" width="${cols * cell + 12}" height="${cell + 12}" rx="16" fill="#fff6a8" opacity="0.4"/><rect x="${x - 6}" y="${Y - 6}" width="${cols * cell + 12}" height="${cell + 12}" rx="16" fill="none" stroke="#fff6a8" stroke-width="6"/>`; }
  if (o.drop) { const L = o.drop, cs = cellsOf(map, L), dy = -70; cs.forEach(([c, r]) => (s += blk(x + c * cell, y + r * cell + dy, cell, PC[L])));
    const [c0, r0] = cs.reduce((m, q) => (q[0] > m[0] ? q : m)); s += `<text x="${x + (c0 + 1) * cell + 8}" y="${y + r0 * cell + dy + 40}" font-family="${RND}" font-size="34" font-weight="900" fill="#fff6a8" stroke="${INK}" stroke-width="6" paint-order="stroke">喀!</text>` + bubbles(x + cs[0][0] * cell + cell / 2, y + cs[0][1] * cell + dy - 10, 3); }
  return s;
};
// 預告盒：大的是下一塊，小的是再下一塊
const nextBox = (lang, x, y, h, map, Ls) => {
  const zh = lang === "zh"; let s = `<rect x="${x}" y="${y}" width="190" height="${h}" rx="22" fill="#0b1030" opacity="0.55"/><rect x="${x}" y="${y}" width="190" height="${h}" rx="22" fill="none" stroke="#ffd8ee" stroke-width="3"/>
  <text x="${x + 95}" y="${y + 42}" text-anchor="middle" font-family="${zh ? SANS : RND}" font-size="28" font-weight="800" fill="#ffd8ee">${zh ? "下一個" : "NEXT"}</text>`;
  Ls.forEach((L, i) => { if (!L) return; const cs = cellsOf(map, L), c0 = Math.min(...cs.map((q) => q[0])), r0 = Math.min(...cs.map((q) => q[1])), w = Math.max(...cs.map((q) => q[0])) - c0 + 1, hh = Math.max(...cs.map((q) => q[1])) - r0 + 1;
    const k = i ? 26 : 40, cy = y + (i ? h - 70 : 70 + (h - 140) * 0.32); cs.forEach(([c, r]) => (s += blk(x + 95 - (w * k) / 2 + (c - c0) * k, cy - (hh * k) / 2 + (r - r0) * k + (i ? 0 : 20), k, PC[L], i ? 0.6 : 1))); });
  return s;
};
const LV2 = ["CCDDDE", "ACCDEE", "AAABBB"]; // 5 塊：L、一字、Z、T、小 L
const LV4 = ["......", "GG.FF.", "EGGFHH", "EEDDDH", "AABBCC"].map((r, i) => (i === 4 ? "AABBCC" : r));
const blocks = (lang, shot) => {
  const zh = lang === "zh"; let s = bg(false);
  if (shot === 1) {
    s += header(lang, zh ? "章魚方塊拼圖賽" : "Octopus Block Race", zh ? "第 2 關 · 5 塊" : "Level 2 · 5 blocks") + turns(lang, "squid", {});
    s += pboard(90, 580, 115, LV2, { hide: [..."ABCDE"] }) + nextBox(lang, 830, 564, 377, LV2, ["A", "B"]);
    s += cue(lang, zh ? "吸氣 · 看下一塊" : "Breathe in · see next", 1060, "#a0e1ff");
    s += player(lang, "squid", 1380, false, 0.9);
    s += caption(lang, zh ? "輪流玩：吐氣每 1 秒，放一塊" : "Take turns: one block per second out");
  } else if (shot === 2) {
    s += header(lang, zh ? "章魚方塊拼圖賽" : "Octopus Block Race", zh ? "第 2 關 · 5 塊" : "Level 2 · 5 blocks") + turns(lang, "octo", { squid: "3/5", octo: "4/5" });
    s += pboard(90, 580, 115, LV2, { hide: ["D", "E"], drop: "D" }) + nextBox(lang, 830, 564, 377, LV2, ["E", null]);
    s += player(lang, "octo", 1360, true, 0.4, [4.2, 5]);
    s += caption(lang, zh ? "Calmar4 剛剛放了 3 塊，再吸一口就能拼完" : "Calmar4 placed 3 — one more breath and done");
  } else {
    s += header(lang, zh ? "第 4 關 · 13 塊" : "Level 4 · 13 blocks", zh ? "一排滿了就發光消掉" : "Fill a row, it lights up and clears") + turns(lang, "octo", { squid: zh ? "3 口氣" : "3 breaths", octo: "10/13" });
    s += pboard(90, 540, 112, LV4, { glow: 4 }) + nextBox(lang, 830, 524, 592, ["..I...", ".III..", "..J...", ".JJ..."], ["I", "J"]);
    s += player(lang, "octo", 1400, true, 0.35, [5, 5]);
    s += caption(lang, zh ? "吐短的也拼得完，只是多呼吸幾次" : "Short breaths finish too — just a few more of them");
  }
  return s;
};

// ───────── 翻牌對對碰 ─────────
const icon = (k, x, y, r) => {
  const c = ["#ff8fb8", "#ffc75a", "#6fd3a8", "#6fb6ff", "#b48cff"][k % 5];
  if (k % 5 === 0) return `<path d="${Array.from({ length: 10 }, (_, i) => { const a = -Math.PI / 2 + (i * Math.PI) / 5, rr = i % 2 ? r * 0.45 : r; return `${i ? "L" : "M"}${(x + Math.cos(a) * rr).toFixed(1)},${(y + Math.sin(a) * rr).toFixed(1)}`; }).join("")}Z" fill="${c}" stroke="${INK}" stroke-width="3"/>`;
  if (k % 5 === 1) return `<path d="M${x - r},${y + r * 0.5} Q${x},${y - r * 1.3} ${x + r},${y + r * 0.5} Z" fill="${c}" stroke="${INK}" stroke-width="3"/>${[-0.5, 0, 0.5].map((d) => `<path d="M${x},${y + r * 0.5} L${x + d * r},${y - r * 0.4}" stroke="${INK}" stroke-width="2"/>`).join("")}`;
  if (k % 5 === 2) return `<ellipse cx="${x - r * 0.15}" cy="${y}" rx="${r * 0.75}" ry="${r * 0.45}" fill="${c}" stroke="${INK}" stroke-width="3"/><path d="M${x + r * 0.5},${y} L${x + r},${y - r * 0.4} L${x + r},${y + r * 0.4} Z" fill="${c}" stroke="${INK}" stroke-width="3"/><circle cx="${x - r * 0.5}" cy="${y - r * 0.08}" r="${r * 0.1}" fill="${INK}"/>`;
  if (k % 5 === 3) return `<circle cx="${x}" cy="${y}" r="${r * 0.75}" fill="${c}" opacity="0.5" stroke="${INK}" stroke-width="3"/><circle cx="${x - r * 0.25}" cy="${y - r * 0.25}" r="${r * 0.18}" fill="#fff"/>`;
  return `<path d="M${x},${y + r * 0.7} C${x - r * 1.2},${y - r * 0.1} ${x - r * 0.5},${y - r} ${x},${y - r * 0.35} C${x + r * 0.5},${y - r} ${x + r * 1.2},${y - r * 0.1} ${x},${y + r * 0.7} Z" fill="${c}" stroke="${INK}" stroke-width="3"/>`;
};
const card = (x, y, w, h, k, state) => state === "gone" ? `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="14" fill="none" stroke="#fff" stroke-width="2" stroke-dasharray="6 8" opacity="0.35"/>`
  : state === "back" ? `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="14" fill="#6a3fd8" stroke="#fff" stroke-width="4"/><rect x="${x + 10}" y="${y + 10}" width="${w - 20}" height="${h - 20}" rx="10" fill="none" stroke="#ffd8ee" stroke-width="2"/><text x="${x + w / 2}" y="${y + h / 2 + 10}" text-anchor="middle" font-family="${RND}" font-size="26" font-weight="900" fill="#ffd8ee">F</text>`
  : `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="14" fill="#fffaf2" stroke="${state === "match" ? "#6fe3a1" : "#fff"}" stroke-width="${state === "match" ? 8 : 4}"/>` + icon(k, x + w / 2, y + h / 2, w * 0.3) + (state === "match" ? `<text x="${x + w - 16}" y="${y + 36}" text-anchor="end" font-family="${RND}" font-size="32" font-weight="900" fill="#2fb86f">✓</text>` : "");
const DECK = [0, 3, 1, 4, 2, 2, 4, 0, 3, 1];
const cardGrid = (x0, y0, states) => DECK.map((k, i) => card(x0 + (i % 5) * 186, y0 + Math.floor(i / 5) * 252, 168, 232, k, states[i])).join("");
const cards = (lang, shot) => {
  const zh = lang === "zh"; let s = bg(false);
  if (shot === 1) {
    s += header(lang, zh ? "章魚翻牌比賽" : "Octopus Card Match", zh ? "吸氣看牌、吐氣配對" : "Breathe in to look, out to match") + turns(lang, "squid", {});
    s += cardGrid(80, 500, DECK.map(() => "face")) + cue(lang, zh ? "吸氣 4 秒 · 記住牌" : "Breathe in 4 · remember", 1080, "#a0e1ff");
    s += player(lang, "squid", 1400, false, 0.9);
    s += caption(lang, zh ? "輪流玩：吐氣時牌蓋回去，每 1 秒翻一對" : "Take turns: cards flip back, one pair per second out");
  } else if (shot === 2) {
    s += header(lang, zh ? "章魚翻牌比賽" : "Octopus Card Match", "") + turns(lang, "octo", { squid: "3/5", octo: "4/5" });
    const st = (done, open) => DECK.map((k, i) => (done.includes(k) ? "gone" : open.includes(i) ? "match" : "back"));
    s += cardGrid(80, 500, st([0, 3, 1], [4, 5]));
    s += player(lang, "octo", 1340, true, 0.4, [3.6, 5]);
    s += caption(lang, zh ? "記得住，也要吐得慢" : "Remember it — and breathe out slow");
  } else {
    // 呼吸球：牌貼滿一顆球，吸氣變大、吐氣縮小，配好的牌消失（像霍伯曼伸縮球）
    s += header(lang, zh ? "呼吸球翻牌" : "Breathing Ball", zh ? "吸氣球變大 · 吐氣配對消失" : "In: it grows · Out: pairs vanish");
    const cx = 540, cy = 980, R = 360;
    s += `<circle cx="${cx}" cy="${cy}" r="${R + 30}" fill="#ffd8ee" opacity="0.12"/><circle cx="${cx}" cy="${cy}" r="${R}" fill="#1a5675" stroke="#fff" stroke-width="5"/>`;
    let k = 0;
    for (let row = -3; row <= 3; row++) {
      const lat = (row / 3.6) * (Math.PI / 2), ry = cy + Math.sin(lat) * R * 0.95, rw = Math.cos(lat) * R, n = Math.max(3, Math.round(8 * Math.cos(lat)));
      for (let j = 0; j < n; j++) {
        const lon = -Math.PI / 2 + ((j + 0.5) / n) * Math.PI, X = cx + Math.sin(lon) * rw, sc = Math.cos(lon) * Math.cos(lat), w = 74 * (0.45 + 0.55 * sc), h = 100 * (0.5 + 0.5 * Math.cos(lat));
        const st = k % 7 === 3 ? "gone" : k % 9 === 4 ? "match" : k % 3 ? "back" : "face";
        s += card(X - w / 2, ry - h / 2, w, h, k, st); k++;
      }
    }
    s += aw.awaluz7({ x: 540, y: 1540, s: 0.26, state: "out", pose: "idle", f: 20, fill: 0.3 }) + bubbles(560, 1440, 4);
    s += timer(lang, 200, 1680, 680, 5.0, 8, zh ? "吐氣 · 球慢慢縮小" : "OUT · ball shrinks");
    s += caption(lang, zh ? "球縮到最小，牌就配完了" : "When the ball is smallest, every pair is matched", 1830);
  }
  return s;
};

// ───────── 記憶力（數字順序）─────────
const NUMS = { 2: 1, 9: 2, 13: 3, 20: 4, 26: 5 }; // 格子編號 → 數字（5 個）
const tile = (x, y, n, st) => st === "num" ? `<rect x="${x}" y="${y}" width="120" height="120" rx="18" fill="#fffaf2" stroke="#fff" stroke-width="4"/><text x="${x + 60}" y="${y + 84}" text-anchor="middle" font-family="${RND}" font-size="68" font-weight="900" fill="${INK}">${n}</text>`
  : st === "ok" ? `<rect x="${x}" y="${y}" width="120" height="120" rx="18" fill="#6fe3a1" stroke="#fff" stroke-width="4"/><text x="${x + 60}" y="${y + 84}" text-anchor="middle" font-family="${RND}" font-size="68" font-weight="900" fill="#fff">${n}</text>`
  : st === "tap" ? `<rect x="${x - 6}" y="${y - 6}" width="132" height="132" rx="22" fill="#ffd8ee" stroke="#fff" stroke-width="6"/><text x="${x + 60}" y="${y + 84}" text-anchor="middle" font-family="${RND}" font-size="68" font-weight="900" fill="${INK}">${n}</text>`
  : `<rect x="${x}" y="${y}" width="120" height="120" rx="18" fill="#2c5f8a" stroke="#8fc6e8" stroke-width="3"/>` + (st === "cover" ? `<rect x="${x + 22}" y="${y + 22}" width="76" height="76" rx="14" fill="#fff" opacity="0.85"/>` : "");
const memory = (lang, shot) => {
  const zh = lang === "zh"; let s = bg(true);
  const grid = (states) => Array.from({ length: 30 }, (_, i) => tile(150 + (i % 6) * 132, 470 + Math.floor(i / 6) * 132, NUMS[i] ?? "", states(i))).join("");
  if (shot === 1) {
    s += header(lang, zh ? "章魚記憶力比賽" : "Octopus Memory Race", zh ? "黑猩猩做得到，章魚一家呢？" : "A chimp can do it. Can the octopus family?");
    s += grid((i) => (NUMS[i] ? "num" : "empty"));
    s += cue(lang, zh ? "吸氣 4 秒 · 記住 1→5" : "Breathe in · remember 1→5", 1260, "#a0e1ff");
    s += member("squid", 300, 1480, 0.26, false, 0.9) + tag(300, 1610, zh ? "吐 3 秒" : "3s out", COL.squid) + member("octo", 780, 1470, 0.24, false, 0.9) + tag(780, 1610, zh ? "吐 5 秒" : "5s out", COL.octo);
    s += caption(lang, zh ? "數字只出現一下，吐氣時要照順序按" : "Numbers flash once — tap them in order as you breathe out");
  } else if (shot === 2) {
    s += header(lang, zh ? "章魚記憶力比賽" : "Octopus Memory Race", "");
    s += grid((i) => (NUMS[i] && NUMS[i] <= 3 ? "ok" : NUMS[i] === 4 ? "tap" : NUMS[i] ? "cover" : "empty"));
    s += cue(lang, zh ? "吐氣 · 1、2、3……" : "Breathe out · 1, 2, 3…", 1260, "#ffd8ee");
    s += member("squid", 300, 1480, 0.26, true, 0.4) + tag(300, 1610, "3/5 ✓", COL.squid) + member("octo", 780, 1470, 0.24, true, 0.4) + tag(780, 1610, "4/5…", COL.octo) + bubbles(800, 1360, 4);
    s += timer(lang, 200, 400, 680, 3.8, 5, zh ? "Awaluz7 吐氣" : "Awaluz7 OUT");
    s += caption(lang, zh ? "Calmar4 吐完 3 秒，記到第 3 個" : "Calmar4 used 3 seconds — got to number 3");
  } else {
    s += header(lang, zh ? "一口氣，你記住幾個？" : "How many did you remember?", "");
    s += grid((i) => (NUMS[i] ? "ok" : "empty"));
    s += member("squid", 300, 1480, 0.26, true, 0.4) + tag(300, 1610, zh ? "3 個 + 再一口" : "3 + 1 breath", COL.squid) + member("octo", 780, 1470, 0.24, true, 0.4) + tag(780, 1610, zh ? "5 個 ✓" : "5 ✓", COL.octo);
    s += `<text x="540" y="1300" text-anchor="middle" font-family="${RND}" font-size="24" fill="#fff" opacity="0.75">Inoue &amp; Matsuzawa (2007), Current Biology — chimpanzee Ayumu</text>`;
    s += caption(lang, zh ? "你一口氣記住了幾個？留言告訴我們" : "How many did you get in one breath? Comment below");
  }
  return s;
};

const GAMES = { jump, blocks, cards, memory };
export const OneBreathStill: React.FC<{ game?: string; shot?: number; lang?: "zh" | "en" }> = ({ game = "jump", shot = 1, lang = "zh" }) => (
  <AbsoluteFill><svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} dangerouslySetInnerHTML={{ __html: GAMES[game](lang, shot) }} /></AbsoluteFill>
);

// 給影片版（OneBreathJump.tsx 等）共用
export { W, H, INK, SANS, RND, COL, NAME, bg, header, caption, cue, timer, rings, bubbles, tag, squid, ruler, M, G, PC, blk, cellsOf, nextBox, turns, LV2, DECK, card, icon, NUMS, tile };
