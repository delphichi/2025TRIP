// @ts-nocheck
// 故事 Shorts〈燈泡回燈塔〉影片（11/13 用戶「生成影片」）。2.5D：環境 3D（@remotion/three）＋章魚家族 2D。
// 時間軸 lampstory.json（asatex/lampstory/gen_lamp.py）；聲音 sound_lamp.py 讀同一份（招牌吸／吐聲）。
// 兩個場地：home＝家附近淺灘（世界 x=40）；trench＝燈塔＋深溝（世界 x=0，海面 y=0、燈泡在 y=-11.2）。
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { W, H, COL, caption, cue, bubbles, tag, squid, timer } from "./OneBreath";
import { octo, counter, link } from "./LampStory";
import { Rock, Lighthouse, Lamp, Bubble, halo, PX } from "./LampStory25D";
import data from "./lampstory.json";

// v2：json 是真實時間（開頭多 D 秒給第一口吸氣）；下面畫面程式沿用 v1 的時間，t＝真實時間−D。
const D = data.D || 0, FPS = 30, TOTAL = data.total, SC = data.scenes, BR = data.breaths, CAP = data.captions, TRIES = data.tries.map((x) => x - D), LIGHT = data.light - D;
export const lampStoryDur = () => Math.round(TOTAL * FPS);
const clamp = (x) => Math.max(0, Math.min(1, x));
const ease = (x) => { const u = clamp(x); return 0.5 - 0.5 * Math.cos(Math.PI * u); };
const lerp = (a, b, u) => a + (b - a) * u;
const L = (lang, zh, en) => (lang === "zh" ? zh : en);
const LAMP0 = -11.2, LH = { x: -0.69, y: 0.1, k: 0.85 }, LANTERN = { x: -0.69, y: 0.1 + 3.4 * 0.85 };

// 呼吸狀態：who 在 t 的吸／吐進度
const breath = (who, t0) => {
  const t = t0 + D, b = BR.find((x) => x.who === who && t >= x.a && t < x.b);
  if (!b) return { kind: null, u: 0, fill: 0.25 };
  const u = (t - b.a) / (b.b - b.a);
  return { kind: b.kind, u, fill: b.kind === "in" ? 0.2 + 0.75 * ease(u) : 0.95 - 0.75 * ease(u) };
};
const blink = (t, seed = 0) => ((t + seed * 1.37) % (3.4 + seed * 0.5)) < 0.15;
const octoFace = (t, def = "ready") => { const b = breath("octo", t); if (b.kind === "in") return "in"; if (b.kind === "out") return "out"; return blink(t) ? "out" : def; };
const sqFace = (id, t, seed) => { const b = breath(id, t); if (b.kind === "in") return "in"; if (b.kind === "out") return "out"; return blink(t, seed) ? "out" : "ready"; };
const stream = (x, y, t, on, seed = 0, n = 5) => { if (on <= 0) return ""; let s = ""; for (let j = 0; j < n; j++) { const u = (t * 0.9 + j / n + seed * 0.37) % 1; s += `<circle cx="${(x + Math.sin(u * 7 + j + seed) * 16).toFixed(1)}" cy="${(y - u * 260).toFixed(1)}" r="${4 + (j % 3) * 3}" fill="none" stroke="#e8f7ff" stroke-width="3" opacity="${((1 - u) * 0.8 * on).toFixed(2)}"/>`; } return s; };
const rim = (x, y, r, o = 1) => `<g opacity="${o.toFixed(2)}"><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r.toFixed(1)}" fill="#e8f7ff" fill-opacity="0.08" stroke="#e8f7ff" stroke-width="5"/><path d="M${(x - r * 0.55).toFixed(1)},${(y - r * 0.35).toFixed(1)} A${(r * 0.7).toFixed(1)},${(r * 0.7).toFixed(1)} 0 0 1 ${(x - r * 0.1).toFixed(1)},${(y - r * 0.68).toFixed(1)}" stroke="#fff" stroke-width="${Math.max(4, r * 0.07).toFixed(1)}" fill="none" stroke-linecap="round" opacity="0.9"/></g>`;
const shell = (x, y, k = 1) => `<g transform="translate(${x.toFixed(1)},${y.toFixed(1)}) scale(${k})"><path d="M-80,30 Q0,-80 80,30 Q60,50 0,52 Q-60,50 -80,30 Z" fill="#ffd2c2" stroke="#e8a08a" stroke-width="6"/><path d="M-40,40 L-20,-30 M0,48 L0,-40 M40,40 L20,-30" stroke="#e8a08a" stroke-width="5"/></g>`;
const stone = (x, y) => `<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="90" ry="60" fill="#7a8494" stroke="#4d5563" stroke-width="6"/><ellipse cx="${(x - 25).toFixed(1)}" cy="${(y - 20).toFixed(1)}" rx="30" ry="14" fill="#9aa3b1" opacity="0.7"/>`;

// 燈泡在 t 的世界位置／大小（試三次：吐氣時浮起一點、之後沉回；全家一起吐：一路升到海面，再飛進燈塔）
const lampAt = (t) => {
  let y = LAMP0, x = 0, k = 1.3, o = 1, bub = 0;
  TRIES.forEach((s) => { const up = ease((t - s - 2) / 3), down = ease((t - s - 5) / 1.2); const lift = up * (1 - down) * 0.75; y += lift; if (t >= s + 2 && t < s + 6.2) bub = Math.max(bub, Math.min(1, (t - s - 2) / 0.4) * (1 - down)); });
  if (t >= 58) { const u = ease((t - 58) / 8); y = lerp(LAMP0, -1.6, u); bub = Math.min(1, (t - 58) / 0.6); k = lerp(1.3, 1.9, ease((t - 58) / 1.5)); }
  if (t >= 66) { const u = ease((t - 66) / 1.5); x = lerp(0, LANTERN.x, u); y = lerp(-1.6, LANTERN.y - 0.2, u); k = lerp(1.9, 0.35, u); bub = 1 - u; o = 1 - ease((t - 67.2) / 0.3); }
  return { x, y, k, o, bub, depth: Math.max(0, Math.round((-1.6 - y) / (-1.6 - LAMP0) * 40)) };
};

// 每個鏡頭的相機（世界座標，畫面中心）
const camAt = (sc, t) => {
  if (sc.set === "home") return { x: 40, y: 0 };
  if (sc.id === "goal") return { x: 0, y: lerp(-5.3, -6.2, ease((t - sc.a) / (sc.b - sc.a))) };
  if (sc.id === "try") return { x: 0, y: -8.6 };
  if (sc.id === "together") return { x: 0, y: lerp(-8.6, -3.2, ease((t - 58) / 9)) };
  return { x: 0, y: lerp(-3.2, -2.6, ease((t - sc.a) / (sc.b - sc.a))) };
};
const toPx = (cam, x, y) => [540 + (x - cam.x) * PX, 960 - (y - cam.y) * PX];

const Cam = ({ x, y }) => { const { camera } = useThree(); camera.position.set(x, y, 30); camera.lookAt(x, y, 0); camera.updateMatrixWorld(); return null; };

const HomeSet = () => (
  <group position={[40, 0, 0]}>
    <Rock p={[-4.6, -6.6, -2]} s={[1.4, 1.0, 1]} c="#2f6b6a" r={0.4} />
    <Rock p={[-3.6, -6.9, -1]} s={[0.8, 0.6, 0.8]} c="#3e7f73" r={1.1} />
    <Rock p={[4.4, -6.5, -2]} s={[1.6, 1.2, 1]} c="#2a5f63" r={0.9} />
    <Rock p={[3.4, -6.95, -0.5]} s={[0.6, 0.45, 0.6]} c="#c98fa8" r={0.2} />
    <Rock p={[-1.5, -7.1, -3]} s={[0.7, 0.4, 0.7]} c="#d9a3b8" r={1.7} />
    <Rock p={[1.8, -7.2, -4]} s={[1.0, 0.5, 0.8]} c="#36706d" r={2.3} />
  </group>
);
const TrenchSet = ({ lit, lamp }) => (
  <group>
    <Lighthouse x={LH.x} y={LH.y} k={LH.k} lit={lit} />
    {[0, 1, 2, 3, 4, 5].map((i) => <Rock key={"l" + i} p={[-4.6 + i * 0.3, -7.0 - i * 1.5, -0.5]} s={[1.6, 1.1, 1.2]} c={i % 2 ? "#1a3149" : "#22405a"} r={i * 0.7} />)}
    {[0, 1, 2, 3, 4, 5].map((i) => <Rock key={"r" + i} p={[4.6 - i * 0.3, -7.4 - i * 1.5, -0.5]} s={[1.6, 1.1, 1.2]} c={i % 2 ? "#22405a" : "#1a3149"} r={i * 0.9 + 0.4} />)}
    <Rock p={[0, -12.85, -0.5]} s={[4, 0.9, 1.5]} c="#132637" r={0.2} />
    {lamp.o > 0.01 && <Lamp x={lamp.x} y={lamp.y} k={lamp.k} glow={lamp.bub > 0.5 ? 1 : 0.35} />}
    {lamp.bub > 0.05 && <Bubble x={lamp.x} y={lamp.y + 0.25 * lamp.k} r={(lamp.k > 1.5 ? 2.2 : 1.0) * lamp.bub} />}
  </group>
);

// 2D 背景：天空（看得到海面時）＋海水漸層＋光柱
const back = (sc, cam, t) => {
  const surf = sc.set === "trench" ? 960 - (0 - cam.y) * PX : -999;
  const dawn = sc.id === "end" ? ease((t - sc.a) / 6) : 0;
  const top = dawn ? mix("#1b1f4a", "#f7c9a4", dawn) : "#1b1f4a", bot = dawn ? mix("#d98bb5", "#ffe6c8", dawn) : "#d98bb5";
  let s = `<defs><linearGradient id="vsea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${sc.set === "home" ? "#3a86a8" : "#3f8fb0"}"/><stop offset="0.5" stop-color="#1d4d6e"/><stop offset="1" stop-color="${sc.set === "home" ? "#173f5c" : "#081a2e"}"/></linearGradient>
  <linearGradient id="vsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${top}"/><stop offset="1" stop-color="${bot}"/></linearGradient>
  <linearGradient id="vray" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e8fbff" stop-opacity="0.22"/><stop offset="1" stop-color="#e8fbff" stop-opacity="0"/></linearGradient></defs>`;
  const y0 = Math.max(0, surf);
  s += `<rect y="${y0.toFixed(1)}" width="${W}" height="${(H - y0).toFixed(1)}" fill="url(#vsea)"/>`;
  if (surf > 0) {
    s += `<rect width="${W}" height="${surf.toFixed(1)}" fill="url(#vsky)"/>`;
    let d = `M0,${surf.toFixed(1)}`; for (let x = 0; x <= W; x += 60) d += ` Q${x + 30},${(surf + ((((x / 60) | 0) % 2) ? 10 : -10) * Math.sin(t * 1.3 + x)).toFixed(1)} ${x + 60},${surf.toFixed(1)}`;
    s += `<path d="${d}" stroke="#e8fbff" stroke-width="4" fill="none" opacity="0.7"/>`;
  }
  [[180, 130], [520, 180], [880, 150]].forEach(([x, w], i) => { const sw = Math.sin(t * 0.3 + i) * 30; s += `<path d="M${x - w / 2 + sw},${y0} L${x + w / 2 + sw},${y0} L${x + w * 1.3 + 80},${H} L${x - w * 0.4 + 80},${H} Z" fill="url(#vray)"/>`; });
  s += Array.from({ length: 12 }, (_, i) => `<circle cx="${(i * 233 + Math.sin(t * 0.5 + i) * 20) % W}" cy="${(y0 + 120 + ((i * 397 - t * 40 * (1 + i % 3)) % (H - y0 - 150) + (H - y0 - 150)) % (H - y0 - 150)).toFixed(1)}" r="${4 + (i % 3) * 3}" fill="none" stroke="#e8f7ff" stroke-width="3" opacity="0.3"/>`).join("");
  return s;
};
const mix = (a, b, u) => { const p = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)); const A = p(a), B = p(b); return "#" + A.map((v, i) => Math.round(lerp(v, B[i], u)).toString(16).padStart(2, "0")).join(""); };
// 左上角的吸／吐數拍（不擋燈泡）
const count = (lang, word, n, col, y = 330, cx = 210) => `<g font-family="Montserrat, PingFang TC, sans-serif" transform="translate(${cx - 210},${y - 330})"><rect x="60" y="330" width="300" height="130" rx="28" fill="#0b1030" opacity="0.6"/><rect x="60" y="330" width="300" height="130" rx="28" fill="none" stroke="${col}" stroke-width="4"/><text x="150" y="418" text-anchor="middle" font-size="${lang === "zh" ? 44 : 40}" font-weight="900" fill="#fff">${word}</text><text x="290" y="425" text-anchor="middle" font-size="76" font-weight="900" fill="${col}">${n}</text></g>`;
// 吸／吐數拍徽章（v2：每一口都標，觀眾才看得出先吸再吐）
const badge = (lang, who, t, y, cx = 210) => { const b = breath(who, t); if (!b.kind) return ""; const bb = BR.find((x) => x.who === who && t + D >= x.a && t + D < x.b), dur = Math.round(bb.b - bb.a); const n = Math.min(dur, Math.floor(b.u * dur) + 1); return count(lang, (b.kind === "in" ? L(lang, "吸", "In") : L(lang, "吐", "Out")), n, b.kind === "in" ? "#7fe3c4" : "#ff9ecf", y, cx); };
const sand = `<path d="M0,1660 C260,1630 560,1690 820,1660 C940,1648 1020,1655 1080,1650 L1080,1920 L0,1920 Z" fill="#d8c393"/>`;

// 2D 前景（角色、泡泡、字卡）
const front = (sc, cam, t, lang) => {
  let s = "", u = (t - sc.a) / (sc.b - sc.a);
  const lamp = lampAt(t), [lx, ly] = toPx(cam, lamp.x, lamp.y + 0.25 * lamp.k);
  if (sc.id === "rule") {
    const b = breath("octo", t), out = b.kind === "out" ? ease(b.u) : t >= 3.9 ? 1 : 0, r = 150 * Math.min(1, Math.max(0, (t - 0.9) / 0.5)), by = lerp(1240, 760, out);
    s += sand + (r > 2 ? rim(560, by, r) + shell(560, by + 30, Math.min(1, r / 150)) : `${shell(560, 1600, 0.8)}`) + stream(560, 1250, t, b.kind === "out" ? 1 : 0);
    s += octo(540, 1380, 0.34, octoFace(t), b.kind === "out" ? "push" : "idle", b.fill);
    s += badge(lang, "octo", t, 480);
    if (t > 0.9) s += `<g opacity="${clamp((t - 0.9) / 0.5)}">${cue(lang, L(lang, "吐多久，托多久", "Longer out, longer lift"), 330, "#fff6a8")}</g>`;
  }
  if (sc.id === "goal") {
    s += halo(lx, ly, 170, 0.6);
    const x = lerp(900, 540, ease((t - 4.5) / 2));
    s += octo(x, 1080, 0.3, t > 6.3 ? (blink(t) ? "out" : "shock") : "ready", "idle", 0.5);
    if (t > 6) s += `<g opacity="${clamp((t - 6) / 0.5)}">${counter(lang, L(lang, "日出", "Sunrise"), "6:00")}</g>`;
  }
  if (sc.id === "compare") {
    s += sand;
    const rb = breath("reef", t), rOut = rb.kind === "out" ? ease(rb.u) : t >= 20 ? 1 : 0, rr = 130 * clamp((t - 12) / 0.5), ry = lerp(1150, 760, rOut);
    s += (rr > 2 ? rim(280, ry, rr) + stone(280, ry + 30) : stone(280, 1610)) + stream(290, 1180, t, rb.kind === "out" ? 1 : 0, 1);
    s += squid("reef", 280, 1300, 0.36, sqFace("reef", t, 1), rb.fill);
    const rsec = rb.kind === "out" ? rb.u * 8 : t >= 20 ? 8 : 0;
    s += timer(lang, 90, 1560, 380, rsec, 8, "Sereno6", COL.reef);
    const ob = breath("octo", t), oOut = ob.kind === "out" ? ease(ob.u) : t >= 20 ? 1 : 0, orr = 60 * clamp((t - 17) / 0.4), oy = lerp(1250, 1050, oOut);
    s += (orr > 2 ? rim(800, oy, orr) + shell(800, oy + 12, 0.35) : shell(800, 1610, 0.4)) + stream(800, 1260, t, ob.kind === "out" ? 1 : 0, 2);
    s += octo(800, 1380, 0.3, t > 20.1 ? "rest" : octoFace(t), ob.kind === "out" ? "push" : "idle", ob.fill);
    const osec = ob.kind === "out" ? ob.u * 3 : t >= 20 ? 3 : 0;
    s += timer(lang, 610, 1560, 380, osec, 8, "Awaluz7", COL.octo);
    s += badge(lang, "reef", t, 330, 280) + badge(lang, "octo", t, 330, 800);
    if (t > 20.1) s += tag(800, 1640, L(lang, "全家最短", "Shortest in the family"), COL.octo);
  }
  if (sc.id === "hint") {
    s += sand;
    const on = clamp((t - 21.9) / 0.5), sb = breath("squid", t), out = sb.kind === "out" ? ease(sb.u) : t >= 27 ? 1 : 0;
    s += `<g opacity="0.92">` + squid("squid", 760, 820, 0.2, sqFace("squid", t, 2), sb.fill) + squid("mini", 940, 830, 0.2, sqFace("mini", t, 3), breath("mini", t).fill) + `<g opacity="${on}">${link(790, 910, 900)}</g>`;
    if (sb.kind === "out" || t >= 27) {
      const merge = ease(out * 1.6), r = lerp(40, 110, ease(out));
      s += merge < 1 ? rim(lerp(770, 850, merge), lerp(700, 560, out), r * 0.6) + rim(lerp(930, 850, merge), lerp(700, 560, out), r * 0.6) : rim(850, lerp(700, 480, out), r);
      s += stream(800, 760, t, 0.8, 3, 3) + stream(920, 760, t, 0.8, 4, 3);
    }
    s += `</g>` + octo(360, 1360, 0.34, blink(t) ? "out" : "rest", "idle", 0.3);
  }
  if (sc.id === "try") {
    s += halo(lx, ly, 170, lamp.bub > 0.5 ? 0.9 : 0.6);
    if (lamp.bub > 0.05) s += rim(lx, ly, 1.0 * lamp.bub * PX * 1.0 + 4, lamp.bub);
    const b = breath("octo", t);
    const sad = t >= 45 && t < 46.5 ? "rest" : null, happy = t >= 48.5;
    s += stream(560, 900, t, b.kind === "out" ? 1 : 0, 5) + octo(540, 980, 0.3, happy ? "happy" : sad || octoFace(t), b.kind === "out" ? "push" : "idle", b.fill);
    s += counter(lang, L(lang, "深度", "Depth"), `${lamp.depth} m`) + badge(lang, "octo", t, 330);
    TRIES.forEach((st) => { const a = t - st - 5; if (a > 0.6 && a < 2.4) s += `<g opacity="${clamp(Math.min(a - 0.6, 2.4 - a) * 3)}">${tag(860, 500, L(lang, "又沉回 40 m", "Sinking back to 40 m"), "#ffd8ee")}</g>`; });
    if (t >= 46.5) { // 回想：上方圓框，Calmar4＋Aire8 勾觸手、泡泡合體
      const o = clamp((t - 46.5) / 0.6);
      s += `<g opacity="${o}"><circle cx="540" cy="560" r="190" fill="#0b1030" opacity="0.55"/><circle cx="540" cy="560" r="190" fill="none" stroke="#fff6a8" stroke-width="6" stroke-dasharray="4 14"/>
        ${squid("squid", 470, 640, 0.16, "out", 0.3)}${squid("mini", 610, 645, 0.16, "out", 0.3)}${link(495, 585, 705)}${rim(540, 470, 70)}</g>`;
    }
  }
  if (sc.id === "together") {
    const enter = ease((t - 50.5) / 2.5), linkOn = clamp((t - 53) / 0.8);
    const X = [180, 380, 600, 860], IDS = ["mini", "squid", "octo", "reef"], from = [-200, -200, 540, 1300];
    const outOn = breath("octo", t).kind === "out" ? 1 : 0;
    s += halo(lx, ly, lerp(170, 320, clamp((t - 58) / 2)), lamp.bub > 0.5 ? 1 : 0.6);
    if (lamp.bub > 0.05) s += rim(lx, ly, (lamp.k > 1.5 ? 2.2 : 1.0) * lamp.bub * PX + 4, lamp.bub);
    IDS.forEach((id, i) => {
      const x = lerp(from[i], X[i], enter), y = id === "octo" ? 1450 : 1450, b = breath(id, t);
      s += stream(x + 10, 1330, t, outOn, i + 6, 4);
      s += id === "octo" ? octo(x - 40, y, 0.26, t < 54 ? (blink(t) ? "out" : "happy") : octoFace(t), outOn ? "push" : "idle", b.fill) : squid(id, x, y, 0.26, sqFace(id, t, i), b.fill);
    });
    s += `<g opacity="${linkOn}">${link(210, 360, 1540)}${link(410, 560, 1540)}${link(640, 840, 1540)}</g>`;
    s += counter(lang, L(lang, "深度", "Depth"), `${lamp.depth} m`, "#fff6a8");
    const ib = breath("octo", t);
    if (ib.kind === "in" && t < 60) s += count(lang, L(lang, "一起吸", "In"), Math.min(4, Math.floor(ib.u * 4) + 1), "#7fe3c4");
    if (ib.kind === "out" && t < 67) s += count(lang, L(lang, "一起吐", "Out"), Math.min(8, Math.floor(ib.u * 8) + 1), "#ff9ecf");
    if (t >= LIGHT) { const a = t - LIGHT; s += Array.from({ length: 8 }, (_, j) => { const ang = j * Math.PI / 4, [px, py] = toPx(cam, LANTERN.x, LANTERN.y), rr = 60 + a * 160; return `<circle cx="${(px + Math.cos(ang) * rr).toFixed(1)}" cy="${(py + Math.sin(ang) * rr).toFixed(1)}" r="7" fill="#fff6a8" opacity="${clamp(1 - a / 1)}"/>`; }).join(""); }
  }
  if (sc.id === "end") {
    const X = [220, 400, 620, 840], IDS = ["mini", "squid", "octo", "reef"], y = lerp(1450, 1250, ease((t - 68.5) / 3));
    const ib = breath("octo", t), outOn = ib.kind === "out" ? 1 : 0;
    IDS.forEach((id, i) => { const b = breath(id, t); s += stream(X[i] + 10, y - 120, t, outOn, i + 9, 4) + (id === "octo" ? octo(X[i] - 30, y, 0.24, t < 73 ? (blink(t) ? "out" : "happy") : octoFace(t), "idle", b.fill) : squid(id, X[i], y, 0.24, sqFace(id, t, i), b.fill)); });
    s += link(250, 380, y + 90) + link(430, 560, y + 90) + link(650, 820, y + 90);
    if (t >= 73) {
      const sec = ib.kind === "in" ? ib.u * 4 : ib.kind === "out" ? ib.u * 8 : t >= 85 ? 8 : 0, total = ib.kind === "in" ? 4 : 8;
      s += timer(lang, 190, 1500, 700, sec, total, ib.kind === "in" || t < 77 ? L(lang, "跟我們一起吸", "Breathe in with us") : L(lang, "跟我們一起吐", "Breathe out with us"), ib.kind === "in" ? "#7fe3c4" : "#ff9ecf");
    }
    if (t >= 85) s += `<g opacity="${clamp((t - 85) / 0.4)}">${cue(lang, L(lang, "留言：你吐了幾秒？", "Comment your seconds!"), 1660, "#fff6a8")}</g>`;
  }
  return s;
};

export const LampStoryVideo: React.FC<{ lang?: "zh" | "en"; at?: number }> = ({ lang = "zh", at }) => {
  const frame = useCurrentFrame(), r = at ?? frame / FPS, t = r - D;
  const scR = SC.find((x) => r >= x.a && r < x.b) || SC[SC.length - 1], sc = { ...scR, a: scR.a - D, b: scR.b - D };
  const cam = camAt(sc, t), lamp = lampAt(t), lit = t >= LIGHT;
  // 換場：前後 0.35 秒淡到深藍
  const edge = Math.min(r - scR.a, scR.b - r), fadeCut = scR.a > 0 && edge < 0.35 ? 1 - edge / 0.35 : 0;
  const fadeEnd = ease((r - TOTAL + 1.2) / 1.2), dark = Math.max(scR.b === TOTAL ? 0 : fadeCut, fadeEnd, 1 - ease(r / 0.6));
  const cap = CAP.find((c) => r >= c.a && r < c.b), co = cap ? Math.min(clamp((r - cap.a) / 0.3), clamp((cap.b - r) / 0.3)) : 0;
  const fg = front(sc, cam, t, lang) + (cap ? `<g opacity="${co.toFixed(2)}">${caption(lang, cap[lang], 1800)}</g>` : "") +
    `<text x="1040" y="60" text-anchor="end" font-family="Montserrat, Arial" font-size="24" font-weight="800" letter-spacing="4" fill="#fff" opacity="0.7">FEELFUL</text>` +
    (dark > 0.001 ? `<rect width="${W}" height="${H}" fill="#0b1030" opacity="${dark.toFixed(3)}"/>` : "");
  return (
    <AbsoluteFill style={{ background: "#0b1030" }}>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute" }} dangerouslySetInnerHTML={{ __html: back(sc, cam, t) }} />
      <ThreeCanvas width={W} height={H} shadows gl={{ antialias: true, alpha: true }} camera={{ fov: 35, position: [0, 0, 30], near: 0.1, far: 200 }}>
        <Cam x={cam.x} y={cam.y} />
        <ambientLight intensity={0.55} />
        <hemisphereLight args={["#cfefff", "#0b2236", 0.9]} />
        <directionalLight position={[cam.x - 5, cam.y + 8, 12]} intensity={2.4} />
        {sc.set === "home" ? <HomeSet /> : <TrenchSet lit={lit} lamp={lamp} />}
      </ThreeCanvas>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", left: 0, top: 0 }} dangerouslySetInnerHTML={{ __html: fg }} />
    </AbsoluteFill>
  );
};
