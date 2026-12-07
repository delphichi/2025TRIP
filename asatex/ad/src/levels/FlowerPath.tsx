// @ts-nocheck
// 〈Awaluz7 你正在吸收什麼，就正在走向什麼〉靜態分鏡（原〈人生的花路〉）（11/13 用戶）：視覺聽覺影響決策與未來。
// 呼吸三拍 CHARGE 吸 4／FOCUS 停 2／RELEASE 吐 6。
// 第一輪（沒察覺）：手機叮＋新聞 → 下單畫面 → 線圖下跌、灰路。
// 第二輪（察覺了）：咖啡機＋跑步機 → 翻書 → 公園散步、花開。
import React from "react";
import { AbsoluteFill } from "remotion";
import { W, H, INK, SANS, RND, caption, cue, tag } from "./OneBreath";
import { T, octo, shotNo } from "./LampStory";

const PINK = "#ff9ecf", GRAY = "#8a8f9c";

// 天空＋地面；mood: dawn / gray / warm
const land = (mood = "dawn") => {
  const sky = { dawn: ["#2b2f63", "#f5b9c8"], gray: ["#4a4f5e", "#9aa0ad"], warm: ["#7fc4e8", "#ffe6c8"] }[mood];
  const gr = { dawn: ["#7bb38a", "#3f7a5a"], gray: ["#7d8580", "#4e5552"], warm: ["#9fd38a", "#4f9a62"] }[mood];
  return `<defs><linearGradient id="fp-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${sky[0]}"/><stop offset="1" stop-color="${sky[1]}"/></linearGradient>
  <linearGradient id="fp-gr" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${gr[0]}"/><stop offset="1" stop-color="${gr[1]}"/></linearGradient>
  <radialGradient id="fp-glow"><stop offset="0" stop-color="#fff6c8" stop-opacity="0.95"/><stop offset="1" stop-color="#fff6c8" stop-opacity="0"/></radialGradient></defs>
  <rect width="${W}" height="${H}" fill="url(#fp-sky)"/>
  ${mood !== "gray" ? `<circle cx="780" cy="900" r="220" fill="url(#fp-glow)" opacity="0.8"/><circle cx="780" cy="900" r="70" fill="#fff2b8"/>` : ""}
  <path d="M0,980 Q270,880 540,950 Q810,1010 1080,900 L1080,${H} L0,${H} Z" fill="${gr[0]}" opacity="0.7"/>
  <rect y="1000" width="${W}" height="${H - 1000}" fill="url(#fp-gr)"/>`;
};
// 花（bloom 0＝花苞，1＝盛開，-1＝枯掉）
const flower = (x, y, k = 1, bloom = 1) => {
  if (bloom < 0) return `<g transform="translate(${x},${y}) scale(${k})"><path d="M0,0 Q4,-30 -14,-48" stroke="#6b6450" stroke-width="5" fill="none"/><circle cx="-16" cy="-50" r="8" fill="#7a6f66"/></g>`;
  const r = 6 + 16 * bloom;
  return `<g transform="translate(${x},${y}) scale(${k})"><path d="M0,0 L0,-50" stroke="#3f8a4f" stroke-width="5"/><path d="M0,-22 Q16,-30 20,-18 Q8,-14 0,-22 Z" fill="#5fae6a"/>
  ${bloom > 0.2 ? [0, 72, 144, 216, 288].map((a) => `<ellipse cx="${Math.cos((a * Math.PI) / 180) * r * 0.8}" cy="${-56 + Math.sin((a * Math.PI) / 180) * r * 0.8}" rx="${r * 0.62}" ry="${r * 0.45}" transform="rotate(${a} ${Math.cos((a * Math.PI) / 180) * r * 0.8} ${-56 + Math.sin((a * Math.PI) / 180) * r * 0.8})" fill="${PINK}"/>`).join("") : `<ellipse cx="0" cy="-58" rx="7" ry="11" fill="${PINK}"/>`}
  <circle cx="0" cy="-56" r="${bloom > 0.2 ? r * 0.35 : 0}" fill="#ffe28a"/></g>`;
};
// 分岔路：左＝灰路，右＝花路
const fork = (grayOn = 0.5, bloom = 0) => {
  let s = `<path d="M340,${H} L740,${H} L590,1190 L490,1190 Z" fill="#e9dcc4" opacity="0.95"/>
  <path d="M490,1200 L590,1200 L250,1000 L150,1000 Z" fill="${grayOn > 0.6 ? "#8d929b" : "#d8ccb4"}" opacity="0.95"/>
  <path d="M490,1200 L590,1200 L930,1000 L830,1000 Z" fill="#efd9c0" opacity="0.95"/>`;
  [0, 1, 2, 3].forEach((i) => { const u = i / 3.4; s += flower(640 + u * 300, 1190 - u * 190, 1 - u * 0.4, bloom) + flower(560 + u * 300 + 150, 1225 - u * 175 + 20, 1 - u * 0.4, bloom); });
  [0, 1, 2].forEach((i) => { const u = i / 2.6; s += flower(440 - u * 280, 1190 - u * 190, 1 - u * 0.4, grayOn > 0.6 ? -1 : 0); });
  return s;
};
// 上方三拍提示（active: 0 CHARGE / 1 FOCUS / 2 RELEASE / -1 全亮）
const phases = (lang, active) => {
  const L = [["CHARGE", T(lang, "吸 4", "in 4"), "#9fe0ff"], ["FOCUS", T(lang, "停 2", "hold 2"), "#fff6a8"], ["RELEASE", T(lang, "吐 6", "out 6"), PINK]];
  return `<g font-family="${RND}">` + L.map(([a, b, c], i) => { const x = 90 + i * 310, on = active === i || active === -1;
    return `<rect x="${x}" y="120" width="280" height="110" rx="30" fill="#0b1030" opacity="${on ? 0.75 : 0.35}"/><rect x="${x}" y="120" width="280" height="110" rx="30" fill="none" stroke="${c}" stroke-width="${on ? 6 : 2}" opacity="${on ? 1 : 0.4}"/>
    <text x="${x + 140}" y="168" text-anchor="middle" font-size="34" font-weight="900" fill="${on ? c : "#fff"}" opacity="${on ? 1 : 0.5}">${a}</text><text x="${x + 140}" y="210" text-anchor="middle" font-family="${lang === "zh" ? SANS : RND}" font-size="30" font-weight="700" fill="#fff" opacity="${on ? 1 : 0.5}">${b}</text>`; }).join("") + `</g>`;
};
// 聲波弧線
const waves = (x, y, dir = 1, col = "#fff", n = 3) => Array.from({ length: n }, (_, i) => `<path d="M${x + dir * (20 + i * 26)},${y - 30 - i * 14} Q${x + dir * (42 + i * 30)},${y} ${x + dir * (20 + i * 26)},${y + 30 + i * 14}" stroke="${col}" stroke-width="7" fill="none" stroke-linecap="round" opacity="${0.9 - i * 0.22}"/>`).join("");
// 察覺亮點（面罩上方）
const aware = (x, y, on) => `<circle cx="${x}" cy="${y}" r="${on ? 70 : 0}" fill="url(#fp-glow)"/><circle cx="${x}" cy="${y}" r="16" fill="${on ? "#fff6a8" : "#5a5f6e"}" stroke="#fff" stroke-width="4"/>`;
// 道具
const phone = (x, y, k, lang) => `<g transform="translate(${x},${y}) scale(${k})"><rect x="-70" y="-130" width="140" height="260" rx="26" fill="#1c1f2b" stroke="#fff" stroke-width="5"/><rect x="-58" y="-110" width="116" height="210" rx="10" fill="#3b4a6b"/>
  <rect x="-52" y="-96" width="104" height="44" rx="12" fill="#fff"/><circle cx="-30" cy="-74" r="12" fill="#ff5f5f"/><rect x="-12" y="-82" width="54" height="8" rx="4" fill="#9aa0ad"/><rect x="-12" y="-68" width="40" height="8" rx="4" fill="#c8ccd4"/>
  <circle cx="60" cy="-130" r="28" fill="#ff5f5f" stroke="#fff" stroke-width="4"/><text x="60" y="-119" text-anchor="middle" font-family="${RND}" font-size="30" font-weight="900" fill="#fff">3</text></g>
  <text x="${x}" y="${y - 160 * k}" text-anchor="middle" font-family="${lang === "zh" ? SANS : RND}" font-size="46" font-weight="900" fill="#fff" stroke="${INK}" stroke-width="8" paint-order="stroke">${T(lang, "叮！", "Ding!")}</text>`;
const tv = (x, y, k, lang) => `<g transform="translate(${x},${y}) scale(${k})"><rect x="-150" y="-100" width="300" height="190" rx="18" fill="#2a2d38" stroke="#fff" stroke-width="5"/><rect x="-132" y="-84" width="264" height="140" rx="8" fill="#5c6b8a"/>
  <rect x="-132" y="20" width="264" height="36" fill="#d9443b"/><text x="-120" y="47" font-family="${lang === "zh" ? SANS : RND}" font-size="26" font-weight="900" fill="#fff">${T(lang, "快訊！市場…", "BREAKING!")}</text>
  <rect x="-40" y="-60" width="80" height="70" rx="30" fill="#c8ccd4"/><path d="M-30,90 L-50,130 M30,90 L50,130" stroke="#fff" stroke-width="6"/></g>`;
const orderScreen = (x, y, lang, hover = true) => `<g transform="translate(${x},${y})"><rect x="-330" y="-260" width="660" height="520" rx="34" fill="#141a2e" stroke="#fff" stroke-width="5"/>
  ${Array.from({ length: 10 }, (_, i) => { const up = [1, 1, 0, 1, 1, 1, 0, 1, 1, 1][i], h = 40 + ((i * 37) % 70), cy = -40 - i * 14; return `<line x1="${-270 + i * 56}" y1="${cy - h / 2 - 16}" x2="${-270 + i * 56}" y2="${cy + h / 2 + 16}" stroke="#9aa0ad" stroke-width="3"/><rect x="${-286 + i * 56}" y="${cy - h / 2}" width="32" height="${h}" rx="4" fill="${up ? "#4fc28a" : "#e0605a"}"/>`; }).join("")}
  <rect x="-220" y="120" width="440" height="100" rx="50" fill="#4fc28a" stroke="#fff" stroke-width="5"/><text x="0" y="187" text-anchor="middle" font-family="${lang === "zh" ? SANS : RND}" font-size="50" font-weight="900" fill="#fff">${T(lang, "買進", "BUY")}</text>
  ${hover ? `<circle cx="150" cy="210" r="40" fill="#ff9ecf" stroke="${INK}" stroke-width="6"/>` : ""}</g>`;
const chartDown = (x, y) => `<g transform="translate(${x},${y})"><rect x="-330" y="-220" width="660" height="440" rx="34" fill="#141a2e" stroke="#fff" stroke-width="5"/>
  <path d="M-280,-140 L-200,-160 L-130,-90 L-60,-110 L20,-10 L90,-30 L170,90 L280,160" stroke="#e0605a" stroke-width="12" fill="none" stroke-linejoin="round" stroke-linecap="round"/>
  <path d="M240,120 L285,165 L225,175 Z" fill="#e0605a"/></g>`;
const coffee = (x, y, k, lang) => `<g transform="translate(${x},${y}) scale(${k})"><rect x="-110" y="-150" width="220" height="280" rx="24" fill="#c98a5a" stroke="#fff" stroke-width="5"/><rect x="-90" y="-130" width="180" height="70" rx="12" fill="#5a3a28"/>
  <circle cx="-40" cy="-95" r="14" fill="#ffe28a"/><rect x="-30" y="-50" width="60" height="30" fill="#3a2a20"/><path d="M-50,40 L50,40 L40,110 L-40,110 Z" fill="#fff" stroke="${INK}" stroke-width="5"/><path d="M50,55 Q80,70 50,95" stroke="${INK}" stroke-width="5" fill="none"/>
  ${[-20, 0, 20].map((d) => `<path d="M${d},30 Q${d + 14},0 ${d},-15" stroke="#fff" stroke-width="6" fill="none" stroke-linecap="round" opacity="0.8"/>`).join("")}</g>
  <text x="${x}" y="${y - 175 * k}" text-anchor="middle" font-family="${lang === "zh" ? SANS : RND}" font-size="44" font-weight="900" fill="#fff" stroke="${INK}" stroke-width="8" paint-order="stroke">${T(lang, "嘶～", "Hiss~")}</text>`;
const treadmill = (x, y, k, lang) => `<g transform="translate(${x},${y}) scale(${k})"><path d="M-170,90 L170,90 L150,60 L-150,60 Z" fill="#3a3f4c" stroke="#fff" stroke-width="5"/><path d="M130,60 L110,-120" stroke="#fff" stroke-width="12" stroke-linecap="round"/>
  <rect x="70" y="-160" width="100" height="60" rx="12" fill="#2a2d38" stroke="#fff" stroke-width="4"/><text x="120" y="-120" text-anchor="middle" font-family="${RND}" font-size="28" font-weight="900" fill="#7fe3c4">5.0</text>
  ${[-120, -60, 0, 60].map((d) => `<line x1="${d}" y1="75" x2="${d + 30}" y2="75" stroke="#9fe0ff" stroke-width="5" stroke-linecap="round"/>`).join("")}</g>
  <text x="${x}" y="${y - 200 * k}" text-anchor="middle" font-family="${lang === "zh" ? SANS : RND}" font-size="44" font-weight="900" fill="#fff" stroke="${INK}" stroke-width="8" paint-order="stroke">${T(lang, "嗡嗡", "Whirr")}</text>`;
const book = (x, y, k) => `<g transform="translate(${x},${y}) scale(${k})"><path d="M0,-10 Q-120,-50 -260,-20 L-260,160 Q-120,130 0,170 Z" fill="#fffaf2" stroke="${INK}" stroke-width="6"/><path d="M0,-10 Q120,-50 260,-20 L260,160 Q120,130 0,170 Z" fill="#fffaf2" stroke="${INK}" stroke-width="6"/>
  ${[0, 1, 2, 3, 4].map((i) => `<line x1="-220" y1="${20 + i * 26}" x2="-40" y2="${14 + i * 26}" stroke="#c8ccd4" stroke-width="6"/><line x1="40" y1="${14 + i * 26}" x2="220" y2="${20 + i * 26}" stroke="#c8ccd4" stroke-width="6"/>`).join("")}
  <path d="M0,-10 Q90,-140 200,-110 L190,60 Q90,40 0,170 Z" fill="#fff" stroke="${INK}" stroke-width="6" opacity="0.95"/>
  ${waves(150, -150, 1, "#fff6a8", 2)}</g>`;
const bird = (x, y, k = 1) => `<g transform="translate(${x},${y}) scale(${k})"><ellipse rx="34" ry="26" fill="#ffd86a" stroke="${INK}" stroke-width="5"/><circle cx="20" cy="-14" r="5" fill="${INK}"/><path d="M32,-6 L50,0 L32,6 Z" fill="#ff9a4a"/><path d="M-10,-6 Q-30,-40 -44,-10" fill="#ffc94a" stroke="${INK}" stroke-width="4"/></g>
  <text x="${x + 50 * k}" y="${y - 40 * k}" font-family="${RND}" font-size="40" fill="#fff" stroke="${INK}" stroke-width="5" paint-order="stroke">♪</text>`;
const tree = (x, y, k = 1) => `<g transform="translate(${x},${y}) scale(${k})"><rect x="-16" y="-20" width="32" height="140" rx="10" fill="#8a5a3a"/><circle cx="0" cy="-80" r="100" fill="#4f9a62"/><circle cx="-60" cy="-40" r="70" fill="#5fae6a"/><circle cx="60" cy="-50" r="70" fill="#5fae6a"/></g>`;
const rewind = (x, y) => `<g transform="translate(${x},${y})"><circle r="90" fill="#0b1030" opacity="0.6"/><circle r="90" fill="none" stroke="#fff6a8" stroke-width="6"/><path d="M10,-40 L-40,0 L10,40 Z M50,-40 L0,0 L50,40 Z" fill="#fff6a8"/></g>`;

// 房間：A＝晚上暗房、螢幕光；B＝早晨陽光灑進來
const room = (mood, id = mood) => mood === "A"
  ? `<defs><radialGradient id="fp-scr${id}"><stop offset="0" stop-color="#7fa8ff" stop-opacity="0.45"/><stop offset="1" stop-color="#7fa8ff" stop-opacity="0"/></radialGradient></defs>
  <rect width="${W}" height="${H}" fill="#262c48"/><rect y="1250" width="${W}" height="${H - 1250}" fill="#191d30"/>
  <rect x="700" y="330" width="260" height="300" rx="14" fill="#141833" stroke="#3a4266" stroke-width="10"/><circle cx="880" cy="400" r="30" fill="#e8e6c8" opacity="0.7"/>
  <ellipse cx="540" cy="800" rx="520" ry="420" fill="url(#fp-scr${id})"/>`
  : `<defs><linearGradient id="fp-sun${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff2b8" stop-opacity="0.75"/><stop offset="1" stop-color="#fff2b8" stop-opacity="0"/></linearGradient></defs>
  <rect width="${W}" height="${H}" fill="#ffe9cf"/><rect y="1250" width="${W}" height="${H - 1250}" fill="#e3c39a"/>
  <rect x="120" y="330" width="300" height="340" rx="14" fill="#9fdcff" stroke="#fff" stroke-width="12"/><circle cx="330" cy="420" r="46" fill="#fff2b8"/><line x1="270" y1="330" x2="270" y2="670" stroke="#fff" stroke-width="8"/>
  <path d="M120,670 L420,670 L1080,1500 L1080,1900 L560,1900 Z" fill="url(#fp-sun${id})"/>`;
// 左右兩半：左 A、右 B
const split = () => `<defs><clipPath id="fpL"><rect width="540" height="${H}"/></clipPath><clipPath id="fpR"><rect x="540" width="540" height="${H}"/></clipPath></defs>
  <g clip-path="url(#fpL)">${room("A", "s")}</g><g clip-path="url(#fpR)"><g transform="translate(560,0)">${room("B", "s")}</g></g><line x1="540" y1="0" x2="540" y2="${H}" stroke="#fff" stroke-width="6" opacity="0.8"/>`;
const badge = (lang, r) => `<g font-family="${lang === "zh" ? SANS : RND}"><rect x="${r === "A" ? 60 : 540}" y="270" width="480" height="70" rx="35" fill="#0b1030" opacity="0.6"/><rect x="${r === "A" ? 60 : 540}" y="270" width="480" height="70" rx="35" fill="none" stroke="${r === "A" ? GRAY : PINK}" stroke-width="4"/>
  <text x="${r === "A" ? 300 : 780}" y="317" text-anchor="middle" font-size="32" font-weight="800" fill="#fff">${r === "A" ? T(lang, "A 被刺激牽著走", "A · pulled along") : T(lang, "B 主動選擇", "B · choosing")}</text></g>`;
// 眉頭緊鎖（畫在面罩上）
const brows = (x, y, k = 1) => `<g transform="translate(${x},${y}) scale(${k})"><path d="M-110,-70 L-30,-40 M110,-70 L30,-40" stroke="${INK}" stroke-width="16" stroke-linecap="round"/><path d="M150,-90 q14,24 0,36 q-14,-12 0,-36 Z" fill="#9fdcff" stroke="${INK}" stroke-width="4"/></g>`;
const ticker = (lang, y) => `<g font-family="${lang === "zh" ? SANS : RND}"><rect y="${y}" width="${W}" height="70" fill="#d9443b"/><text x="20" y="${y + 48}" font-size="36" font-weight="900" fill="#fff">${T(lang, "快訊 ▸ 市場震盪 ▸ 專家警告 ▸ 最新消息 ▸", "BREAKING ▸ markets swing ▸ experts warn ▸")}</text>
  ${[0, 1, 2].map((i) => `<path d="M${880 + i * 50},${y + 20} l30,15 l-30,15" stroke="#fff" stroke-width="6" fill="none" opacity="${0.4 + i * 0.3}"/>`).join("")}</g>`;
const silent = (x, y, lang) => `<g transform="translate(${x},${y})"><path d="M-40,-20 L-15,-20 L15,-45 L15,45 L-15,20 L-40,20 Z" fill="#fff"/><path d="M35,-25 L75,25 M75,-25 L35,25" stroke="#fff" stroke-width="10" stroke-linecap="round"/></g>
  <text x="${x + 110}" y="${y + 14}" font-family="${lang === "zh" ? SANS : RND}" font-size="38" font-weight="800" fill="#fff">${T(lang, "聲音消失", "Silence")}</text>`;
const notifOff = (x, y, lang) => `<g transform="translate(${x},${y})"><rect x="-180" y="-300" width="360" height="600" rx="50" fill="#1c1f2b" stroke="#fff" stroke-width="8"/><rect x="-150" y="-260" width="300" height="520" rx="20" fill="#f4f1ea"/>
  <text x="-120" y="-180" font-family="${lang === "zh" ? SANS : RND}" font-size="40" font-weight="800" fill="${INK}">${T(lang, "通知", "Alerts")}</text>
  <rect x="-120" y="-130" width="240" height="2" fill="#c8ccd4"/>
  <path d="M-80,-60 q0,-50 40,-50 q40,0 40,50 l10,30 l-100,0 Z" fill="${GRAY}"/><path d="M-110,-120 L30,20" stroke="#e0605a" stroke-width="10" stroke-linecap="round"/>
  <rect x="-60" y="60" width="120" height="66" rx="33" fill="#c8ccd4"/><circle cx="-26" cy="93" r="27" fill="#fff" stroke="${INK}" stroke-width="3"/>
  <text x="0" y="200" text-anchor="middle" font-family="${RND}" font-size="44" font-weight="900" fill="${GRAY}">OFF</text>
  <circle cx="-26" cy="93" r="44" fill="none" stroke="${PINK}" stroke-width="8"/></g>`;
const shoes = (x, y, k = 1) => `<g transform="translate(${x},${y}) scale(${k})">${[-90, 70].map((d) => `<g transform="translate(${d},0)"><path d="M-70,0 Q-70,-60 -20,-70 L20,-40 Q60,-30 80,-10 L80,10 L-70,10 Z" fill="${PINK}" stroke="${INK}" stroke-width="6"/><rect x="-74" y="6" width="158" height="20" rx="10" fill="#fff" stroke="${INK}" stroke-width="5"/><path d="M-10,-50 l30,10 M-5,-38 l30,10" stroke="#fff" stroke-width="5"/></g>`).join("")}</g>`;
const freezeFrame = () => `<rect width="${W}" height="${H}" fill="#5a5f6e" opacity="0.55"/><g transform="translate(940,120)"><rect x="-40" y="-40" width="26" height="80" rx="6" fill="#fff"/><rect x="14" y="-40" width="26" height="80" rx="6" fill="#fff"/></g>`;
const word = (lang, txt, y, col = "#fff") => `<text x="540" y="${y}" text-anchor="middle" font-family="${lang === "zh" ? SANS : RND}" font-size="${lang === "zh" ? 52 : 44}" font-weight="800" fill="${col}" stroke="${INK}" stroke-width="8" paint-order="stroke">${txt}</text>`;

// FeelFul 四步驟（INPUT / AWARENESS / CHOICE / ACTION），on＝亮的那幾格
const steps = (lang, on) => { const L = [["INPUT", T(lang, "接收", "take in")], ["AWARENESS", T(lang, "察覺", "notice")], ["CHOICE", T(lang, "選擇", "choose")], ["ACTION", T(lang, "行動", "act")]];
  return `<g font-family="${RND}">` + L.map(([a, b], i) => { const x = 60 + i * 245, o = on.includes(i);
    return `<rect x="${x}" y="265" width="225" height="84" rx="22" fill="#0b1030" opacity="${o ? 0.75 : 0.3}"/><rect x="${x}" y="265" width="225" height="84" rx="22" fill="none" stroke="#7fe3c4" stroke-width="${o ? 5 : 2}" opacity="${o ? 1 : 0.4}"/>
    <text x="${x + 112}" y="300" text-anchor="middle" font-size="${a.length > 7 ? 22 : 26}" font-weight="900" fill="${o ? "#7fe3c4" : "#fff"}" opacity="${o ? 1 : 0.5}">${a}</text><text x="${x + 112}" y="335" text-anchor="middle" font-family="${lang === "zh" ? SANS : RND}" font-size="26" font-weight="700" fill="#fff" opacity="${o ? 1 : 0.5}">${b}</text>`; }).join("") + `</g>`; };
const garden = () => [[120, 1500, 1.4], [260, 1640, 1.6], [420, 1560, 1.2], [660, 1600, 1.5], [820, 1520, 1.3], [960, 1650, 1.6], [180, 1760, 1.5], [900, 1780, 1.4]].map(([x, y, k]) => flower(x, y, k, 1)).join("");

const O = {
  // 0–3 秒：同一隻章魚，兩個房間
  1: (lang) => split() + octo(540, 1420, 0.42, "in", "idle", 0.5) +
    cue(lang, T(lang, "你正在吸收什麼", "What you take in"), 1000) + cue(lang, T(lang, "就正在走向什麼", "is where you're heading"), 1100) +
    caption(lang, T(lang, "同一個 Awaluz7，兩個房間", "Same Awaluz7, two rooms"), 1800) + shotNo(1, "0–3s"),
  // A 吸：手機叮、新聞跑馬燈（快速捲動，不閃）
  2: (lang) => room("A") + phases(lang, 0) + badge(lang, "A") + phone(250, 780, 1.1, lang) + tv(780, 760, 1.1, lang) + ticker(lang, 1040) +
    octo(540, 1430, 0.42, "in", "stretch", 0.8) +
    caption(lang, T(lang, "吸氣……叮、叮，新聞跑馬燈一直跑", "Inhale… ding, ding, the news ticker racing"), 1800) + shotNo(2, "3–7s"),
  // B 吸：沖咖啡、跑步機、陽光
  3: (lang) => room("B") + phases(lang, 0) + badge(lang, "B") + coffee(300, 900, 1, lang) + treadmill(800, 980, 1, lang) +
    octo(540, 1430, 0.42, "in", "stretch", 0.8) +
    caption(lang, T(lang, "吸氣……咖啡機嘶～，跑步機一步一步", "Inhale… coffee hiss, treadmill steps"), 1800) + shotNo(3, "7–11s"),
  // A 停：聲音消失，觸手懸在買進上
  4: (lang) => room("A") + phases(lang, 1) + badge(lang, "A") + orderScreen(540, 760, lang, true) + silent(380, 1130, lang) +
    octo(540, 1430, 0.42, "hold", "idle", 0.8) + brows(540, 1430, 0.42) +
    caption(lang, T(lang, "停住。觸手懸在「買進」上，猶豫、等待", "Hold. A tentacle hovers over BUY, waiting"), 1800) + shotNo(4, "11–13s"),
  // B 停：翻書，安靜下來
  5: (lang) => room("B") + phases(lang, 1) + badge(lang, "B") + book(540, 800, 1.2) +
    octo(540, 1430, 0.42, "hold", "sit", 0.8) +
    caption(lang, T(lang, "停住。書頁翻開，房間安靜下來", "Hold. A page turns, the room goes quiet"), 1800) + shotNo(5, "13–15s"),
  // A 吐：線圖下跌、紅色數字（慢慢變紅，不閃），眉頭緊鎖
  6: (lang) => room("A") + phases(lang, 2) + badge(lang, "A") + chartDown(540, 720) +
    `<text x="540" y="1060" text-anchor="middle" font-family="${RND}" font-size="80" font-weight="900" fill="#e0605a" stroke="${INK}" stroke-width="8" paint-order="stroke">−3.2%</text>` +
    octo(540, 1430, 0.42, "in", "idle", 0.5) + brows(540, 1430, 0.42) +
    caption(lang, T(lang, "吐氣……線往下掉，眼睛還盯著螢幕", "Exhale… the line drops, eyes stuck on screen"), 1800) + shotNo(6, "15–21s"),
  // B 吐：公園、鳥叫、風吹葉子、花開
  7: (lang) => land("warm") + tree(150, 960, 1) + tree(950, 940, 0.9) + bird(860, 760, 1) + fork(0.3, 1) + phases(lang, 2) + badge(lang, "B") +
    [[200, 1500], [300, 1620], [820, 1540], [920, 1660], [880, 1440]].map(([x, y]) => flower(x, y, 1.1, 1)).join("") +
    octo(680, 1330, 0.38, "out", "wave", 0.3) +
    caption(lang, T(lang, "吐氣……鳥叫、風吹葉子，花開了", "Exhale… birdsong, leaves in the wind, flowers open"), 1800) + shotNo(7, "21–27s"),
  // 轉折：全部停住、聲音消失，Awaluz7 睜眼看鏡頭
  8: (lang) => room("A") + orderScreen(540, 640, lang, true) + freezeFrame() + steps(lang, [0, 1]) + silent(330, 1120, lang) +
    octo(540, 1430, 0.6, "shock", "idle", 0.5) +
    word(lang, T(lang, "「等等。」", "“Wait.”"), 470, "#fff6a8") +
    word(lang, T(lang, "我現在聽見的是什麼？我正在看什麼？", "What am I hearing? What am I looking at?"), 1700) +
    caption(lang, T(lang, "這些聲音與畫面，正在把我帶向哪裡？", "Where are these sounds and sights taking me?"), 1800) + shotNo(8, "~27s"),
  // 主動選擇 ① CHARGE：關掉通知
  9: (lang) => room("A") + `<rect width="${W}" height="${H}" fill="#ffe9cf" opacity="0.25"/>` + phases(lang, 0) + steps(lang, [2]) + notifOff(540, 860, lang) +
    octo(540, 1480, 0.4, "in", "push", 0.8) + aware(540, 1305, true) +
    caption(lang, T(lang, "吸氣。自己動手，關掉通知", "Inhale. Turn the notifications off yourself"), 1800) + shotNo(9, "~33s"),
  // 主動選擇 ② FOCUS：打開書
  10: (lang) => room("B") + phases(lang, 1) + steps(lang, [3]) + book(540, 800, 1.2) + octo(540, 1430, 0.42, "hold", "sit", 0.8) + aware(540, 1255, true) +
    caption(lang, T(lang, "停住。打開書，聽見自己的想法", "Hold. Open the book, hear your own thoughts"), 1800) + shotNo(10, "~39s"),
  // 主動選擇 ③ RELEASE：穿上鞋，走向公園
  11: (lang) => land("warm") + tree(150, 960, 1) + bird(880, 760, 0.9) + fork(0.2, 1) + phases(lang, 2) + steps(lang, [3]) + shoes(540, 1620, 1) +
    octo(540, 1400, 0.42, "out", "jump", 0.3) + aware(540, 1225, true) +
    caption(lang, T(lang, "吐氣。穿上運動鞋，走向公園", "Exhale. Running shoes on, out to the park"), 1800) + shotNo(11, "~45–60s"),
  // 結尾：換觀眾＋花園問題
  12: (lang) => land("warm") + fork(0.2, 1) + phases(lang, -1) + octo(540, 1400, 0.42, "happy", "wave", 0.4) + aware(540, 1225, true) +
    word(lang, T(lang, "如果你的人生是一座花園，", "If your life were a garden,"), 560, "#fff6a8") +
    word(lang, T(lang, "你今天正在讓什麼進入這座花園？", "what are you letting in today?"), 640, "#fff6a8") +
    tag(540, 1600, T(lang, "留言告訴我們", "Tell us in the comments"), PINK) +
    caption(lang, T(lang, "換你：吸 4、停 2、吐 6", "Your turn: in 4, hold 2, out 6"), 1800) + shotNo(12, "~60–70s"),
  // 收尾卡
  13: (lang) => land("warm") + garden() + `<rect x="60" y="380" width="960" height="760" rx="48" fill="#0b1030" opacity="0.55"/>` +
    word(lang, T(lang, "走上人生的花路", "Walk your flower path"), 500, PINK) +
    word(lang, T(lang, "你每天看見什麼，聽見什麼，", "What you see and hear each day"), 640) +
    word(lang, T(lang, "都可能成為下一個選擇的起點。", "can start your next choice."), 710) +
    word(lang, T(lang, "察覺，然後選擇。", "Notice, then choose."), 840, "#fff6a8") +
    word(lang, T(lang, "讓好的聲音與畫面，", "Let good sounds and sights"), 940) +
    word(lang, T(lang, "帶你走上人生的花路。", "lead you down the flower path."), 1010) +
    `<text x="540" y="1250" text-anchor="middle" font-family="${RND}" font-size="40" font-weight="900" letter-spacing="6" fill="#fff" stroke="${INK}" stroke-width="6" paint-order="stroke">FEELFUL</text>` +
    word(lang, T(lang, "給自己一分鐘，好好呼吸", "Give yourself one minute to breathe"), 1320) + shotNo(13, T(lang, "片尾", "end card")),
};

// 11/13 定案順序：A 完整走兩輪 → 暫停看鏡頭 → B 一次走完（不交錯）
const re = (k, n, sec) => (lang) => O[k](lang).replace(/#\d+ · [^<]*/, `#${n} · ${sec}`);
const SHOTS = {
  1: re(1, 1, "0–3s"),
  2: re(2, 2, "3–7s"),
  3: re(4, 3, "7–9s"),
  4: re(6, 4, "9–15s"),
  // A 第二輪：又叮了，同一個循環
  5: (lang) => room("A") + phases(lang, 0) + badge(lang, "A") + phone(540, 760, 1.4, lang) +
    `<path d="M300,1050 A240,90 0 1 0 780,1050" stroke="${GRAY}" stroke-width="10" fill="none" stroke-dasharray="4 22" stroke-linecap="round"/><path d="M780,1050 l-10,-40 l40,20 Z" fill="${GRAY}"/>` +
    octo(540, 1430, 0.42, "in", "idle", 0.8) + brows(540, 1430, 0.42) +
    caption(lang, T(lang, "又叮了……同一個循環，再一輪", "Ding again… the same loop, one more round"), 1800) + shotNo(5, "15–27s"),
  6: re(8, 6, "~27s"),
  // B 吸：自己關掉通知，咖啡機、跑步機、陽光（CHOICE）
  7: (lang) => room("B") + phases(lang, 0) + steps(lang, [2]) + coffee(290, 900, 1, lang) + treadmill(800, 980, 1, lang) +
    `<g transform="translate(560,640) scale(0.5)">${notifOff(0, 0, lang)}</g>` +
    octo(540, 1430, 0.42, "in", "stretch", 0.8) + aware(540, 1255, true) +
    caption(lang, T(lang, "吸氣。關掉通知，咖啡機嘶～，陽光灑進來", "Inhale. Alerts off, coffee hiss, sunlight in"), 1800) + shotNo(7, "~33s"),
  8: re(10, 8, "~37s"),
  9: (lang) => O[11](lang).replace(/#\d+ · [^<]*/, "#9 · ~39–50s").replace(/(caption[^]*)$/, "$1") + [[220, 1520], [860, 1560], [180, 1700]].map(([x, y]) => flower(x, y, 1.1, 1)).join(""),
  10: re(12, 10, "50–65s"),
  11: re(13, 11, T("zh", "片尾", "end")),
};

export const FlowerPathStill: React.FC<{ shot?: number; lang?: "zh" | "en" }> = ({ shot = 1, lang = "zh" }) => (
  <AbsoluteFill><svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} dangerouslySetInnerHTML={{ __html: SHOTS[shot](lang) }} /></AbsoluteFill>
);
export { phases, steps, notifOff, book, shoes, brows, word, waves, aware, PINK, GRAY };
