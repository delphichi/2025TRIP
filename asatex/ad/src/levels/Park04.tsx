// @ts-nocheck
// 章魚樂園 EP4 海盜船（生理嘆息 3-1-6）長片 9:06。大綱 park/park04-大綱.md，台詞 levels/park04.json（gen_park04_lines.py）。
// 骨架沿用 Park03.tsx（園區 park01world.ts、2.5D：3D 園區＋2D 標準 Awaluz7 照 3D 位置投影）。
// 本集新東西：
//   海盜船跟著呼吸盪：往後盪上去＝鼻子吸 3、到頂再頂一下＝補一口 1、長長盪下來＝嘴巴吐 6。章魚坐船尾。
//   甲板木箱：每箱寫一件壓力事；每口長吐甩一箱下船（箱數曲線＝park04.json 的 box，音效共用）。船越輕盪得越大越順。
//   反轉：第二趟海鷗丟下 3 箱 → 章魚想一口氣全丟、憋住 → 一箱都沒丟 →「一口氣，只丟一箱」。
//   收尾：最後一箱底下露出寶箱（金色貝殼章）；潮池寄居蟹背太多東西 → 餵牠時慢慢吐氣 → 放下、換小殼睡著。
import React, { useMemo } from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { Caption, EndLogo, FPS, Lang, Line, VoTrack, Ver } from "../kit/BreathKit";
import data from "./park04.json";
import durs from "./park04.durs.json";
// @ts-ignore 純 JS（CommonJS）
import aw from "../kit/awaluz7.gen.js";
import { buildPark } from "./park01world";

let W = 1920, HH = 1080, VERT = false, FOVK = 1;
const INK = "#3b2466";
const SANS = `'PingFang TC','Noto Sans TC',sans-serif`, RND = `Montserrat,'Arial Rounded MT Bold',Arial,sans-serif`;
const COL = { in: "#2fc4ae", in2: "#ffb347", out: "#5b8cff" };
const ZH = { in: "吸", in2: "再一口", out: "吐" }, EN = { in: "INHALE", in2: "+1 SIP", out: "EXHALE" };
const PH = ["in", "in2", "out"] as const;
const DUR = { in: 3, in2: 1, out: 6 }, OFF = { in: 0, in2: 3, out: 4 };
const LINES = data.lines as Line[];
const V = data.versions.long as unknown as Ver;
const DURS = durs as Record<string, number>;
const TR: number[] = V.trips, BL = 10, NB = 8, TOTAL = V.total;
const BOXK: [number, number][] = (V as any).box;
export const park04Dur = () => Math.round(TOTAL * FPS);

const clamp = (x: number) => Math.max(0, Math.min(1, x));
const ease = (x: number) => { const u = clamp(x); return 0.5 - 0.5 * Math.cos(Math.PI * u); };
const lerp = (a: number, b: number, u: number) => a + (b - a) * u;
const v3 = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const UP = v3(0, 1, 0);
const between = (t: number, a: number, b: number) => t >= a && t < b;
const R = (i: number) => TR[Math.floor(i / NB)] + (i % NB) * BL;   // 第 i 口（0..23）起點
const SEAGULL = R(9) + 5.0, PANIC = R(10);                          // 海鷗丟箱、慌的那口

// ── 箱數 ──
const boxesAt = (t: number) => { let n = BOXK[0][1]; for (const [a, b] of BOXK) if (t >= a) n = b; return n; };
const DROPS: number[] = BOXK.filter((k, i) => i > 0 && k[1] < BOXK[i - 1][1]).map((k) => k[0]);   // 每次丟箱的時間

// ── 生理嘆息時鐘（三趟各 8 口，一口 10 秒）──
type B = { phase: typeof PH[number]; k: number; j: number; n: number; idx: number; s0: number; u: number; demo?: boolean };
const phaseOf = (x: number) => (x < 3 ? "in" : x < 4 ? "in2" : "out") as typeof PH[number];
const breathAt = (t: number): B | null => {
  for (let j = 0; j < 3; j++) {
    const w = t - TR[j];
    if (w < 0 || w >= NB * BL) continue;
    const n = Math.floor(w / BL), x = w - n * BL, p = phaseOf(x);
    return { phase: p, k: (x - OFF[p]) / DUR[p], j, n, idx: j * NB + n, s0: TR[j] + n * BL + OFF[p], u: x / BL };
  }
  return null;
};
const DEMO0 = 145;   // 教學示範一口（145–155）
const sighAt = (t: number): B | null => {
  const b = breathAt(t); if (b) return b;
  if (between(t, DEMO0, DEMO0 + BL)) { const x = t - DEMO0, p = phaseOf(x); return { phase: p, k: (x - OFF[p]) / DUR[p], j: -1, n: 0, idx: -1, s0: DEMO0 + OFF[p], u: x / BL, demo: true }; }
  return null;
};

// ── 海盜船：盪的角度（＋＝船尾、章魚那頭升上去）──
const PIV = v3(13.2, 5.4, 3.3);              // 支點（世界座標）
const SEAT = v3(2.05, -3.29, 0);              // 船尾座位（船的座標）
const light = (t: number) => 1 - clamp(boxesAt(t) / 22);   // 0＝滿 → 1＝空
const ampOf = (t: number) => 0.3 + 0.3 * light(t);
const swingBreath = (b: B, t: number) => {
  const A = ampOf(t);
  if (b.phase === "in") return A * ease(b.k);
  if (b.phase === "in2") return A + 0.11 * ease(b.k);
  const a0 = A + 0.11, d = 1 - 0.45 * b.k;   // 長長盪下來，穿過最低點到另一邊再回來
  return a0 * Math.cos(Math.PI * 1.5 * ease(b.k)) * d;
};
const theta = (t: number) => {
  const heavy = 1 - light(t), list = -0.05 * heavy;
  if (t < 86) return 0.12 * Math.sin(t * 0.9) + list;
  if (t < 90) return lerp(0.12 * Math.sin(86 * 0.9), 0, ease((t - 86) / 3)) + list;
  // 亂坐：憋氣 → 船卡卡的、盪不起來
  if (t < 129.6) { const stut = 0.1 * Math.sin(t * 1.4) * (0.6 + 0.4 * Math.sin(t * 5.3)); const k = t < 106.5 ? 1 : 1 - 0.8 * ease((t - 106.5) / 4); return stut * k + list; }
  if (t < 145) { const u = t - 129.6; return 0.5 * Math.sin(u * 1.0) * Math.exp(-u * 0.12) + list; }   // 大吐一口：第一次盪開
  const b = sighAt(t);
  if (b) {
    if (b.idx === 10) {   // 慌：吸吸吸 → 卡在上面發抖 → 一箱都沒丟 → 慢慢放下
      const x = t - PANIC;
      if (x < 3.5) return ampOf(t) * (0.35 * Math.min(3, Math.floor(x / 1.0) + ease((x % 1) / 0.4)) ) + list;
      if (x < 7.4) return ampOf(t) * 1.05 + 0.015 * Math.sin(t * 30);
      return ampOf(t) * 1.05 * (1 - ease((x - 7.4) / 2.6));
    }
    return swingBreath(b, t) + list * 0.5;
  }
  if (t < 165) return 0.08 * Math.sin((t - 155) * 0.9) * (1 - ease((t - 160) / 5));
  if (t < 476) { const tail = between(t, 465, 476) ? 1 - ease((t - 465) / 8) : 1; return 0.13 * Math.sin(t * 0.63) * tail; }   // 休息：輕輕晃
  return 0.06 * Math.sin(t * 0.7);
};
const shipM = (t: number) => new THREE.Matrix4().makeTranslation(PIV.x, PIV.y, PIV.z).multiply(new THREE.Matrix4().makeRotationZ(theta(t)));
const onShip = (t: number, p: THREE.Vector3) => p.clone().applyMatrix4(shipM(t));
const seatW = (t: number) => onShip(t, SEAT);

// ── 木箱：位置、上船／下船時間 ──
const CRATE = 0.4, Y1 = -3.29 + CRATE / 2, Y2 = Y1 + CRATE, ZS = 0.38;
const XS = [1.2, 0.65, 0.1, -0.45, -1.0, -1.55, -2.1];
type Crate = { p: THREE.Vector3; tin: number; tout: number; gull?: boolean; i: number };
const CRATES: Crate[] = (() => {
  const top: THREE.Vector3[] = [], bot: THREE.Vector3[] = [];
  XS.slice(0, 6).forEach((x) => top.push(v3(x, Y2, ZS)));
  XS.forEach((x) => { bot.push(v3(x, Y1, ZS)); bot.push(v3(x, Y1, -ZS)); });
  const init = [...top, ...bot];   // 拿的順序：上層先，再下層靠船尾的
  const gull = [v3(-2.1, Y2, ZS), v3(-2.1, Y2, -ZS), v3(-1.0, Y2, -ZS)];
  const L: Crate[] = init.map((p, i) => ({ p, tin: -1, tout: 1e9, i }));
  const G: Crate[] = gull.map((p, i) => ({ p, tin: SEAGULL, tout: 1e9, gull: true, i: 20 + i }));
  const q = [...L];
  for (const d of DROPS) { const c = d > SEAGULL ? (G.find((g) => g.tout > 1e8) || q.find((x) => x.tout > 1e8)) : q.find((x) => x.tout > 1e8); if (c) c.tout = d; }
  return [...L, ...G];
})();
const LAST = Math.max(...CRATES.map((c) => c.tout));
const CHEST = v3(-2.1, Y1 - 0.04, -ZS);       // 寶箱：在最後一箱底下
const OPEN = 469.5;

// ── 世界 ──
const CRATE_ZH = ["報告", "帳單", "未讀 99+", "明天的會", "房租", "作業", "回覆", "簡報", "截止日", "加班", "待辦", "貸款", "群組訊息", "家事", "預約", "繳費", "寄信", "面試", "健檢", "報稅", "又來了", "急！", "今天要"];
const CRATE_EN = ["REPORT", "BILLS", "99+ UNREAD", "MEETING", "RENT", "HOMEWORK", "REPLY", "SLIDES", "DEADLINE", "OVERTIME", "TO-DO", "LOAN", "GROUP CHAT", "CHORES", "BOOKING", "PAY", "EMAIL", "INTERVIEW", "CHECKUP", "TAXES", "AGAIN", "URGENT!", "TODAY"];
const crateTex = (txt: string, gull: boolean, en: boolean) => {
  const c = document.createElement("canvas"); c.width = c.height = 256; const g = c.getContext("2d");
  g.fillStyle = gull ? "#e0885a" : "#c8925a"; g.fillRect(0, 0, 256, 256);
  g.fillStyle = gull ? "#c86a3e" : "#a8743f"; for (const y of [0, 84, 168]) g.fillRect(0, y + 78, 256, 8);
  g.strokeStyle = "#6b4426"; g.lineWidth = 16; g.strokeRect(8, 8, 240, 240);
  g.fillStyle = "#fff8e8"; g.beginPath(); (g as any).roundRect(22, 82, 212, 92, 18); g.fill();
  const fs = en ? (txt.length > 8 ? 30 : 40) : (txt.length > 4 ? 40 : 56);
  g.fillStyle = gull ? "#d2353f" : "#3b2466"; g.font = `900 ${fs}px ${en ? "Arial Rounded MT Bold, Arial" : "PingFang TC, sans-serif"}`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(txt, 128, 130);
  const t = new THREE.CanvasTexture(c); t.anisotropy = 4; return t;
};
const WORLDS: Record<string, any> = {};
const world = (lang: Lang) => {
  if (WORLDS[lang]) return WORLDS[lang];
  const w = buildPark();
  const mat = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.55, flatShading: true, ...o });
  const en = lang === "en";
  // 木箱（放在船上，跟著盪）
  const crates = CRATES.map((c) => { const m = new THREE.Mesh(new THREE.BoxGeometry(CRATE, CRATE, CRATE), new THREE.MeshStandardMaterial({ map: crateTex((en ? CRATE_EN : CRATE_ZH)[c.i], !!c.gull, en), roughness: 0.7 }));
    m.castShadow = true; m.position.copy(c.p); m.rotation.y = (c.i % 3 - 1) * 0.08; w.pirate.add(m); return m; });
  // 寶箱
  const chest = new THREE.Group(); chest.position.copy(CHEST); w.pirate.add(chest);
  const cb = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.2, 0.26), mat(0x8a4f2a)); cb.position.y = -0.04; chest.add(cb);
  const band = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.05, 0.28), mat(0xffd84a, { metalness: 0.4 })); band.position.y = 0.02; chest.add(band);
  const lid = new THREE.Group(); lid.position.set(0, 0.06, -0.13); chest.add(lid);
  const lm = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.34, 12, 1, false, 0, Math.PI), mat(0x9a5a30)); lm.rotation.z = Math.PI / 2; lm.rotation.y = 0; lm.position.z = 0.13; lid.add(lm);
  const glow = new THREE.Mesh(new THREE.SphereGeometry(0.12, 12, 8), new THREE.MeshBasicMaterial({ color: 0xffe27a, transparent: true, opacity: 0 })); glow.position.y = 0.1; chest.add(glow);
  // 海鷗
  const gull = new THREE.Group(); w.g.add(gull);
  const gb = new THREE.Mesh(new THREE.SphereGeometry(0.22, 12, 8), mat(0xffffff)); gb.scale.set(1.6, 0.8, 0.8); gull.add(gb);
  const gh = new THREE.Mesh(new THREE.SphereGeometry(0.13, 10, 8), mat(0xffffff)); gh.position.set(0.36, 0.1, 0); gull.add(gh);
  const beak = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.16, 6), mat(0xffa53a)); beak.rotation.z = -Math.PI / 2; beak.position.set(0.53, 0.08, 0); gull.add(beak);
  for (const s of [-1, 1]) { const e = new THREE.Mesh(new THREE.SphereGeometry(0.025, 6, 4), mat(0x222222)); e.position.set(0.44, 0.15, s * 0.08); gull.add(e); }
  const wings = [-1, 1].map((s) => { const wg = new THREE.Group(); wg.position.set(0, 0.05, s * 0.12); gull.add(wg);
    const m = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.03, 0.7), mat(0xe8eef5)); m.position.z = s * 0.35; wg.add(m);
    const tip = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.03, 0.2), mat(0x55607a)); tip.position.z = s * 0.72; wg.add(tip); return { wg, s }; });
  gull.scale.setScalar(2.6); gull.visible = false;
  // 月亮
  const moon = new THREE.Mesh(new THREE.SphereGeometry(5, 24, 16), new THREE.MeshBasicMaterial({ color: 0xfff4c8, fog: false })); w.g.add(moon);
  const halo = new THREE.Mesh(new THREE.SphereGeometry(8, 24, 16), new THREE.MeshBasicMaterial({ color: 0xfff4c8, transparent: true, opacity: 0.15, fog: false })); moon.add(halo);
  // 寄居蟹（潮池）：大殼上堆滿東西 → 放下、換小殼
  const crab = new THREE.Group(); w.g.add(crab);
  const shell = new THREE.Group(); crab.add(shell);
  const sm = new THREE.Mesh(new THREE.ConeGeometry(0.42, 0.85, 12), mat(0xf2c38a)); sm.rotation.z = Math.PI / 2 + 0.5; sm.position.set(-0.15, 0.32, 0); shell.add(sm);
  for (let i = 0; i < 4; i++) { const r = new THREE.Mesh(new THREE.TorusGeometry(0.36 - i * 0.08, 0.05, 6, 16), mat(0xd99a5a)); r.rotation.y = Math.PI / 2; r.rotation.x = 0.5; r.position.set(-0.05 - i * 0.16, 0.32 + i * 0.07, 0); shell.add(r); }
  const pile = [0xff8fb1, 0x7ad3c9, 0xffd84a].map((c, i) => { const b = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.2, 0.26), mat(c)); b.position.set(-0.2 + i * 0.05, 0.78 + i * 0.2, (i - 1) * 0.06); b.rotation.y = i * 0.5; shell.add(b); return b; });
  const small = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.48, 12), mat(0xffd6e4)); small.rotation.z = Math.PI / 2 + 0.5; small.position.set(-0.1, 0.22, 0); small.visible = false; crab.add(small);
  const body = new THREE.Mesh(new THREE.SphereGeometry(0.17, 12, 8), mat(0xef5b4b)); body.position.set(0.25, 0.14, 0); crab.add(body);
  const claws = [-1, 1].map((s) => { const c = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 6), mat(0xef5b4b)); c.scale.set(1.4, 0.8, 1); c.position.set(0.45, 0.12, s * 0.15); crab.add(c); return c; });
  for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { const l = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.02, 0.26, 5), mat(0xd94a3b)); l.position.set(0.18 + i * 0.07, 0.06, s * 0.2); l.rotation.x = s * 1.0; crab.add(l); }
  const ceyes = [-1, 1].map((s) => { const st = new THREE.Group(); st.position.set(0.33, 0.24, s * 0.06); crab.add(st);
    const stalk = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.16, 5), mat(0xd94a3b)); stalk.position.y = 0.08; st.add(stalk);
    const e = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 6), mat(0x1d1a2e)); e.position.y = 0.17; st.add(e); return e; });
  crab.scale.setScalar(1.6);
  // 海盜船周圍清成廣場（環繞鏡頭不會卡進樹裡）
  const TREE = [0x8a6a4f, 0xf6b8d0, 0x6fbf5a, 0x4fa36a, 0x3f8f55, 0xb08355, 0x3f9a4a];
  w.g.children.forEach((o) => { if (!o.isMesh || !o.material?.color || !TREE.includes(o.material.color.getHex())) return;
    let p = o.position; if (p.lengthSq() < 1e-6) { o.geometry.computeBoundingSphere(); p = o.geometry.boundingSphere.center; }
    if (Math.hypot(p.x - PIV.x, p.z - PIV.z) < 8.5 && Math.hypot(p.x - 13.2, p.z - 10.6) > 4) o.visible = false; });
  w.g.traverse((o) => { if (o.isMesh && o.position.distanceTo(v3(13.2, 0.1, 10.6)) < 3 && o.material?.color && [0x4fa36a, 0x8fcf6a].includes(o.material.color.getHex())) o.visible = false; });
  WORLDS[lang] = { ...w, crates, chest, lid, cglow: glow, gull, gbody: gb, wings, moon, crab, shell, pile, small, ceyes, claws };
  return WORLDS[lang];
};

// ── 走路路線 ──
type Walk = { pts: [number, number][]; keys: [number, number][] };
const mkWalk = (pts: [number, number][], times: [number, number | "end"][]): Walk => {
  const L = [0]; for (let i = 1; i < pts.length; i++) L.push(L[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  return { pts, keys: times.map(([t, s]) => [t, s === "end" ? L[L.length - 1] : s]) as [number, number][] };
};
const walkAt = (w: Walk, s: number) => {
  const p = w.pts; let acc = 0;
  for (let i = 1; i < p.length; i++) {
    const d = Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]);
    if (s <= acc + d || i === p.length - 1) { const u = Math.min(1, (s - acc) / d); return v3(lerp(p[i - 1][0], p[i][0], u), 0, lerp(p[i - 1][1], p[i][1], u)); }
    acc += d;
  }
  return v3(p[0][0], 0, p[0][1]);
};
const walkS = (w: Walk, t: number) => {
  const k = w.keys; if (t <= k[0][0]) return k[0][1];
  for (let i = 1; i < k.length; i++) if (t < k[i][0]) return lerp(k[i - 1][1], k[i][1], (t - k[i - 1][0]) / (k[i][0] - k[i - 1][0]));
  return k[k.length - 1][1];
};
const moving = (w: Walk, t: number) => Math.abs(walkS(w, t + 0.05) - walkS(w, t - 0.05)) > 0.005;
// 去程：大門 → 噴水池左邊 → 往東到海盜船
const WALK1 = mkWalk([[0, 18.9], [0, 17], [0, 10.4], [3.6, 8.6], [7.4, 7.2], [11.0, 6.6]], [[38, 1.9], [44.5, 5.0], [51, 6.4], [52, 6.6], [58.5, 6.6], [66, 11.5], [72, "end"]]);
const FOOT_FEED = v3(11.6, 0, 13.1);
const WALK2 = mkWalk([[11.0, 6.6], [8.2, 7.6], [7.0, 9.4], [7.6, 10.4], [9.4, 11.6], [11.6, 13.1]], [[476, 0], [492, "end"]]);
const TURN = [[52.2, 58.5]];

// ── 天色：晚霞 → 入夜（月亮升起）→ 深夜 ──
const SKY: [number, string, string, number, number, string, number][] = [
  [0, "#ff9a7a", "#ffd0a0", 1.8, 1.1, "#ffab7a", 14],
  [180, "#ff7f7a", "#ffc890", 1.5, 0.95, "#ff9a6a", 10],
  [255, "#5b4ab8", "#ff9db0", 0.7, 0.62, "#ff8fa8", 6],
  [300, "#1a2257", "#3a3d8a", 0.45, 0.85, "#9fb4ff", 30],
  [400, "#121a46", "#2a2d6e", 0.4, 0.8, "#9fb4ff", 30],
  [999, "#121a46", "#2a2d6e", 0.4, 0.8, "#9fb4ff", 30],
];
const skyAt = (t: number) => {
  let i = 0; while (i < SKY.length - 2 && t >= SKY[i + 1][0]) i++;
  const a = SKY[i], b = SKY[i + 1], u = ease((t - a[0]) / (b[0] - a[0]));
  const c = (x: string, y: string) => "#" + new THREE.Color(x).lerp(new THREE.Color(y), u).getHexString();
  return { top: c(a[1], b[1]), bot: c(a[2], b[2]), sun: lerp(a[3], b[3], u), hemi: lerp(a[4], b[4], u), sunC: c(a[5], b[5]), sunY: lerp(a[6], b[6], u) };
};
const night = (t: number) => ease((t - 230) / 70);
const MOON = (t: number) => v3(50, lerp(-14, 24, ease((t - 300) / 80)), -50);

// ── 海鷗 ──
const gullAt = (t: number) => {
  const a = SEAGULL - 4, b = SEAGULL + 5; if (!between(t, a, b)) return null;
  const u = (t - a) / (b - a), p0 = v3(PIV.x - 12, 7.5, PIV.z + 4), p1 = v3(PIV.x - 0.8, 3.6, PIV.z + 0.6), p2 = v3(PIV.x + 12, 9, PIV.z + 7);
  const k = u < 0.45 ? ease(u / 0.45) : ease((u - 0.45) / 0.55);
  const p = u < 0.45 ? p0.clone().lerp(p1, k) : p1.clone().lerp(p2, k);
  const dir = u < 0.45 ? p1.clone().sub(p0) : p2.clone().sub(p1);
  return { p, yaw: Math.atan2(-dir.z, dir.x), flap: Math.sin(t * 14) };
};

// ── 鏡頭 ──
type Spr = { foot: THREE.Vector3; H: number; o: any } | null;
type Shot = { pos: THREE.Vector3; look: THREE.Vector3; fov: number; spr: Spr; up?: THREE.Vector3; tag?: string };
const PANO = { pos: v3(0, 39, 51), look: v3(0, 0.5, -2.5), fov: 36 };
const pano = (spr: Spr = null): Shot => ({ pos: PANO.pos.clone(), look: PANO.look.clone(), fov: PANO.fov, spr });
const mixShot = (a: Shot, b: Shot, u: number): Shot => ({ pos: a.pos.clone().lerp(b.pos, u), look: a.look.clone().lerp(b.look, u), fov: lerp(a.fov, b.fov, u), spr: u < 0.5 ? a.spr : b.spr, up: a.up && b.up ? a.up.clone().lerp(b.up, u).normalize() : u < 0.5 ? a.up : b.up });

const walkShot = (wk: Walk, t: number, turn: boolean): Shot => {
  const s = walkS(wk, t), foot = walkAt(wk, s), mv = moving(wk, t), T = t;
  let dir = foot.clone().sub(walkAt(wk, Math.max(0, s - 2)));
  if (dir.length() < 0.3) dir = walkAt(wk, 0.5).sub(walkAt(wk, 0));
  dir.y = 0; dir.normalize();
  const back = foot.clone().addScaledVector(dir, -1.7), ahead = foot.clone().addScaledVector(dir, 2.8);
  const bob = mv ? Math.abs(Math.sin(T * Math.PI * 2.2)) * 0.06 : 0;
  const pose = mv ? aw.tween("idle", "crouch", 0.5 + 0.5 * Math.cos(T * Math.PI * 4.4)) : "idle";
  const o = turn ? { state: "rest", pose: "idle", f: T * 30 } : { state: "rest", pose, f: T * 30, lively: 1.5, view: "back" };
  return { pos: back.add(v3(0, 0.6, 0)), look: ahead.add(v3(0, 0.8, 0)), fov: 50, spr: { foot: foot.add(v3(0, bob, 0)), H: 0.75, o } };
};
/** 船上的機位。deck/close 跟著船一起盪（地平線會晃）；side/wide/low/sky 架在地上看整艘船盪 */
type RK = "deck" | "close" | "side" | "wide" | "low" | "sky";
const rideShot = (t: number, kind: RK, o: any, push = 0): Shot => {
  const seat = seatW(t), spr = { foot: seat, H: 0.75, o };
  const M = shipM(t), L = (x: number, y: number, z: number) => v3(x, y, z).applyMatrix4(M), up = UP.clone().applyMatrix4(new THREE.Matrix4().makeRotationZ(theta(t)));
  if (kind === "deck") return { pos: L(2.75 - push * 0.4, -2.2, 1.05 - push * 0.3), look: L(0.5, -3.0, -0.25), fov: 56, spr, up };
  if (kind === "close") return { pos: L(1.0 + push * 0.5, -2.2, 0.75), look: L(2.1, -2.8, -0.1), fov: 46, spr, up };
  if (kind === "side") return { pos: v3(PIV.x + 0.6, 2.6, PIV.z + 8.4 - push), look: v3(PIV.x + 0.4, 2.6, PIV.z), fov: 50, spr };
  if (kind === "wide") return { pos: v3(PIV.x - 4.5, 3.4, PIV.z + 11.5 - push), look: v3(PIV.x, 3.4, PIV.z), fov: 52, spr };
  if (kind === "low") return { pos: v3(PIV.x + 3.0, 0.7, PIV.z + 3.6), look: seat.clone().add(v3(0, 0.9, 0)), fov: 58, spr };
  // sky：船後方低角度往上看，月亮在船的上方
  return { pos: v3(PIV.x - 9, 1.0, PIV.z + 9), look: v3(PIV.x + 2, 6.5, PIV.z - 6), fov: 60, spr };
};
const breathFace = (b: B, t: number) => {
  const f = t * 30;
  if (b.phase === "in") return { state: "in", pose: aw.tween("sit", "stretch", ease(b.k) * 0.6), fill: 0.3 + 0.55 * ease(b.k), f };
  if (b.phase === "in2") return { state: "in", pose: aw.tween("sit", "stretch", 0.6 + 0.2 * ease(b.k)), fill: 0.85 + 0.15 * ease(b.k), f };
  return { state: "out", pose: aw.tween("stretch", "sit", ease(b.k) * 0.8 + 0.2), fill: 1 - 0.8 * ease(b.k), lively: 1.3, f };
};
const shake = (t: number) => (between(t, SEAGULL + 0.5, SEAGULL + 2) ? 0.04 * Math.exp(-(t - SEAGULL - 0.5) * 3) : 0) + (between(t, 104, 113) ? 0.012 : 0);

const shotAt = (t: number): Shot => {
  const f = t * 30;
  // 開場：大門前，通知一直跳，章魚鼓著臉憋氣 → 回頭
  if (t < 22.8) { const foot = v3(0, 0, 15.6), turn = t > 12.8;
    const o = turn ? { state: t < 20.5 ? "hold" : "happy", puff: t < 20.5 ? 1 : 0, pose: t < 20.5 ? "idle" : "wave", f, lively: 1 } : { state: "rest", pose: aw.tween("idle", "crouch", 0.25 + 0.15 * Math.sin(t * 2)), view: "back", f };
    const dn = ease((t - 12.3) / 1.2) * 0.5; return { pos: v3(0.35, 1.05 - dn * 0.2, 17.9 - Math.min(t, 22) * 0.04), look: v3(0, 1.0 - dn, 14.8), fov: 46, spr: { foot, H: 0.75, o } }; }
  if (t < 27) { const u = ease((t - 22.8) / 4), a: Shot = { pos: v3(0.35, 1.05, 17.0), look: v3(0, 1.0, 14.8), fov: 46, spr: null }; return { ...mixShot(a, pano(), u), tag: "labels" }; }
  if (t < 36) return { ...pano(), tag: "labels" };
  if (t < 44.5) { const u = ease((t - 36) / 8), w = walkShot(WALK1, t, false); return { ...mixShot(pano(), w, u), spr: u > 0.6 ? w.spr : null, tag: u < 0.15 ? "labels" : undefined }; }
  if (t < 51) { const w = walkShot(WALK1, t, false); return { ...pano({ ...w.spr, H: 2.6, o: { ...w.spr.o, view: "front", state: "happy" } }), tag: "here" }; }
  if (t < 72) { const w = walkShot(WALK1, t, TURN.some(([a, b]) => t >= a && t < b)); if (between(t, 52, 66)) w.spr.o = { ...w.spr.o, puff: between(t, 52, 66) && !TURN.some(([a, b]) => t >= a && t < b) ? 0 : 0 }; return w; }
  // 抬頭看海盜船（滿滿的箱子）→ 跳上船
  if (t < 86) { const foot = walkAt(WALK1, 99), hop = between(t, 74, 75.2) ? Math.sin(Math.PI * (t - 74) / 1.2) * 0.35 : 0;
    const look = foot.clone().add(v3(1.5, 1.0, -1.5)).lerp(PIV.clone().add(v3(0, -2.6, 0)), ease((t - 75) / 5) * 0.85);
    return { pos: foot.clone().add(v3(-1.4, 0.7, 2.3)), look, fov: 54, spr: { foot: foot.clone().add(v3(0, hop, 0)), H: 0.75, o: { state: t > 80 ? "shock" : "happy", view: t > 80 ? "front" : "back", pose: hop > 0 ? "jump" : "idle", f } } }; }
  if (t < 90) return rideShot(t, "deck", { state: "happy", pose: "sit", f });
  // 第一次亂坐：憋住 → 臉越鼓越大、船盪不起來 → 問觀眾 → 大吐一口
  if (t < 101) return rideShot(t, "deck", { state: "hold", puff: ease((t - 94) / 4), pose: aw.tween("sit", "crouch", 0.5), fill: 1, f, lively: 0.4 }, (t - 90) * 0.03);
  if (t < 106.5) return rideShot(t, "close", { state: "hold", puff: 1, pose: aw.tween("sit", "crouch", 0.6 + 0.1 * Math.sin(t * 9)), fill: 1, f, lively: 0.3 });
  if (t < 113.5) return rideShot(t, "side", { state: "hold", puff: 1, pose: "sit", fill: 1, f }, 2.0);
  if (t < 119.5) return rideShot(t, "close", { state: "hold", puff: 1.25, pose: aw.tween("sit", "crouch", 0.5 + 0.5 * Math.sin(t * 6)), fill: 1, f, lively: 0.2 }, -0.3);
  if (t < 129.6) return rideShot(t, "close", { state: t < 126 ? "hold" : "shock", puff: t < 126 ? 1 : 0, pose: "sit", fill: 0.8, f }, -0.2);
  if (t < 132) return rideShot(t, "deck", { state: "out", pose: aw.tween("stretch", "sit", ease((t - 129.6) / 2.4)), fill: 1 - 0.8 * ease((t - 129.6) / 2.4), lively: 1.5, f });
  if (t < 135) return rideShot(t, "side", { state: "happy", pose: "sit", f }, 1.0);
  // 教學：全景 → 示範一口
  if (t < DEMO0) return rideShot(t, "wide", { state: "happy", pose: "sit", f }, (t - 135) * 0.15);
  const b = sighAt(t);
  if (b && b.demo) return rideShot(t, "side", breathFace(b, t), 1.5);
  if (t < 165) return rideShot(t, "deck", { state: "happy", pose: "sit", f });
  if (!b) {
    if (t < 256) return rideShot(t, "wide", { state: "rest", pose: "sit", f });
    if (t < 275) return rideShot(t, "low", { state: "rest", pose: "sit", f });
    if (t < 361) return rideShot(t, "sky", { state: "rest", pose: "sit", f });
    if (between(t, 361, 372)) return rideShot(t, "close", { state: "happy", pose: "sit", f });
    if (t < 385) return rideShot(t, "sky", { state: "happy", pose: "sit", f });
    if (t < 476) {
      if (t < 476 && t >= 469) return rideShot(t, "deck", { state: "happy", pose: "sit", f }, 0.8);
      const u = ease((t - 470) / 6); return rideShot(t, "close", { state: "rest", pose: "sit", f });
    }
    return endShot(t);
  }
  const o = breathFace(b, t);
  // 反轉：海鷗丟 3 箱 → 想一口氣全丟 → 憋住
  if (between(t, SEAGULL - 3.5, PANIC + BL)) {
    if (t < SEAGULL + 2.5) return rideShot(t, "wide", t > SEAGULL ? { state: "shock", pose: "sit", f, lively: 2 } : o, 2.5);
    if (t < PANIC) return rideShot(t, "close", { state: "shock", pose: "sit", f, lively: 2 });
    const x = t - PANIC;
    if (x < 3.5) return rideShot(t, "close", { state: "in", pose: aw.tween("sit", "stretch", 0.3 * Math.floor(x / 1.0) + 0.2), fill: 0.5 + 0.17 * Math.floor(x), f, lively: 2.2 });
    if (x < 7.4) return rideShot(t, "side", { state: "hold", puff: 1, pose: "stretch", fill: 1, f, lively: 0.3 }, 2.2);
    return rideShot(t, "close", { state: "rest", pose: "sit", f });
  }
  if (between(t, R(20) + 4.4, R(20) + 7)) return rideShot(t, "close", { state: "out", pose: "stretch", fill: 1, f });   // 打哈欠
  // 一般：每口換機位
  const m = (b.idx + b.j) % 4;
  if (m === 0) return rideShot(t, "deck", o, b.u * 0.6);
  if (m === 1) return rideShot(t, "side", o, b.u * 1.5);
  if (m === 2) return rideShot(t, b.phase === "out" ? "low" : "close", o);
  return rideShot(t, b.phase === "out" ? "deck" : "wide", o, b.u);
};
// 收尾：走到潮池 → 餵寄居蟹慢吐 → 拉回全景（海盜船蓋章）→ 推向貝殼咖啡杯（下一集）
const FEED0 = 495, FEED1 = 505;
const feedCam = { pos: v3(13.2, 1.7, 15.2), look: v3(12.3, 0.35, 11.2) };
const CRAB = v3(12.5, 0.08, 11.0);
const endShot = (t: number): Shot => {
  const f = t * 30;
  if (t < 492) return walkShot(WALK2, t, false);
  const foot = FOOT_FEED.clone();
  const feedO = between(t, FEED0, FEED1) ? { ...(((t - FEED0) % 10) < 5 ? { state: "in", fill: 0.3 + 0.7 * ease(((t - FEED0) % 10) / 5) } : { state: "out", fill: 1 - 0.75 * ease((((t - FEED0) % 10) - 5) / 5) }), pose: aw.tween("idle", "push", ease(((t - FEED0) % 5) / 1.2)), f, lively: 1.3 }
    : t < FEED0 ? { state: "shock", pose: "idle", f } : { state: t < 507 ? "happy" : "rest", pose: t < 507 ? "wave" : "sit", f };
  const feed: Shot = { pos: feedCam.pos.clone(), look: feedCam.look.clone(), fov: 50, spr: { foot, H: 0.75, o: feedO } };
  if (t < 516) return feed;
  if (t < 521) { const u = ease((t - 516) / 5), s = mixShot(feed, pano(), u); return { ...s, spr: u < 0.35 ? feed.spr : null }; }
  if (t < 524) return { ...pano(), tag: "stamp" };
  const u = ease((t - 524) / 10); return { pos: PANO.pos.clone().lerp(v3(-11.5, 6.5, 11), u), look: PANO.look.clone().lerp(v3(-16.2, 1.2, 2.2), u), fov: lerp(36, 48, u), spr: null, tag: "next" };
};
const dropK = (t: number) => [FEED0 + 2.0, FEED0 + 5.0, FEED0 + 8.0];   // 寄居蟹放下三樣東西

const makeCam = (s: Shot) => { const c = new THREE.PerspectiveCamera(s.fov * FOVK, W / HH, 0.05, 500); c.position.copy(s.pos); if (s.up) c.up.copy(s.up); c.lookAt(s.look); c.updateMatrixWorld(); return c; };

// ── 3D ──
const World: React.FC<{ t: number; s: Shot; lang: Lang }> = ({ t, s, lang }) => {
  const camera = useThree((x) => x.camera) as THREE.PerspectiveCamera;
  const scene = useThree((x) => x.scene);
  const w = useMemo(() => world(lang), [lang]);
  camera.fov = s.fov * FOVK; camera.near = 0.05; camera.far = 500; camera.updateProjectionMatrix();
  camera.position.copy(s.pos); camera.up.copy(s.up || UP); camera.lookAt(s.look); camera.updateMatrixWorld();
  const sk = skyAt(t), nf = night(t);
  if (!scene.fog) scene.fog = new THREE.Fog(sk.bot, 80, 170); else (scene.fog as THREE.Fog).color.set(sk.bot);
  w.hemi.intensity = sk.hemi; w.hemi.color.set(nf > 0.5 ? "#a9b8ff" : "#ffffff"); w.hemi.groundColor.set(new THREE.Color("#8fb46a").lerp(new THREE.Color("#2a3060"), nf));
  w.sun.intensity = sk.sun; w.sun.color.set(sk.sunC); w.sun.position.set(-30, sk.sunY, 14); w.sun.target.position.set(0, 0, 0); w.sun.target.updateMatrixWorld();
  w.seaMat.color.set(new THREE.Color("#56c3e3").lerp(new THREE.Color("#1d2c66"), nf));
  w.cloudMat.color.set(new THREE.Color("#ffffff").lerp(new THREE.Color(sk.top), 0.25 + 0.4 * nf));
  w.starMat.opacity = ease((t - 280) / 30) * 0.8;
  w.lampMat.emissiveIntensity = 2.2 * ease((t - 220) / 30);
  // 前三集已完成：夜光軌道、摩天輪、旋轉木馬都亮著
  w.glow.forEach((m) => { m.emissiveIntensity = 1.4 * ease((t - 240) / 40); m.color.set("#e8fdff"); });
  w.car.position.set(0, -50, 0);
  w.ferris.rotation.z = t * 0.04; w.ferrisBulbs.emissiveIntensity = 0.3 + 1.6 * ease((t - 220) / 40);
  w.carousel.rotation.y = t * 0.2;
  w.moon.position.copy(MOON(t)); w.moon.visible = t > 290;
  // 海盜船＋木箱
  w.pirate.rotation.z = theta(t);
  w.crates.forEach((m, i) => { const c = CRATES[i];
    if (t < c.tin - 0.6 || t > c.tout + 1.6) { m.visible = false; return; }
    m.visible = true; m.position.copy(c.p); m.rotation.x = 0; m.rotation.z = 0;
    if (c.gull && t < c.tin + 0.6) { const u = clamp((t - c.tin + 0.6) / 1.2); m.position.y = c.p.y + 3.2 * (1 - u * u); m.rotation.z = (1 - u) * 2; }
    if (t > c.tout - 0.2) { const u = clamp((t - c.tout + 0.2) / 1.6), sz = Math.sign(c.p.z) || 1;   // 甩下船：往外飛 → 掉下去
      m.position.z = c.p.z + sz * 3.2 * u; m.position.y = c.p.y + 2.4 * u - 7.5 * u * u; m.rotation.x = sz * u * 4; m.rotation.z = u * 2; }
  });
  w.chest.visible = t > LAST - 0.2;
  const op = ease((t - OPEN) / 1.0); w.lid.rotation.x = -1.8 * op; w.cglow.material.opacity = 0.85 * op * (0.8 + 0.2 * Math.sin(t * 5)); w.cglow.scale.setScalar(1 + 0.5 * op);
  // 海鷗
  const g = gullAt(t); w.gull.visible = !!g;
  if (g) { w.gull.position.copy(g.p); w.gull.rotation.y = g.yaw; w.wings.forEach(({ wg, s }) => { wg.rotation.x = s * 0.6 * g.flap; }); }
  w.drops.forEach((d) => { const { a, i } = d.userData, q = ((i / 9 + t * 0.6) % 1), r = 0.6 + q * 1.3; d.position.set(Math.cos(a) * r, 2.0 + q * 1.6 - q * q * 2.6, 5 + Math.sin(a) * r); });
  w.guests.forEach((gg) => { gg.visible = gg.userData.leave > 0.75 * nf && gg.position.distanceTo(s.pos) > 3.2; });
  // 寄居蟹：背太多走不動（掙扎）→ 一樣一樣放下 → 換小殼 → 睡著
  const strug = t < FEED0 ? 0.04 * Math.sin(t * 13) : 0;
  w.crab.position.copy(CRAB).add(v3(strug, 0, 0)); w.crab.rotation.y = 0.9 + 0.05 * Math.sin(t * 0.6);
  dropK(t).forEach((a, i) => { const pb = w.pile[2 - i], u = clamp((t - a) / 1.0); pb.visible = u < 1; pb.position.z = (1 - i) * 0.06 + (i - 1 || 1) * 0.5 * u; pb.position.y = 0.78 + (2 - i) * 0.2 - 0.7 * u * u; });
  const swap = t > FEED1 + 0.5; w.shell.visible = !swap; w.small.visible = swap;
  w.shell.rotation.z = t < FEED0 ? 0.05 * Math.sin(t * 9) : 0;
  const sleep = ease((t - 507) / 2); w.ceyes.forEach((e) => e.scale.set(1, lerp(1, 0.2, sleep), 1));
  w.claws.forEach((c, i) => { c.rotation.y = (t < FEED0 ? 0.4 : 0.1) * Math.sin(t * (t < FEED0 ? 8 : 2) + i); });
  w.seals.forEach((s2, i) => { s2.hd.rotation.z = -0.45 + 0.05 * Math.sin(t * 0.7 + i); });
  w.fish.forEach((fi) => { const { x, z, ph } = fi.userData; fi.position.set(x + 0.3 * Math.sin(t * 0.8 + ph), 0.15, z + 0.2 * Math.cos(t * 0.8 + ph)); fi.rotation.y = -t * 0.8 - ph; });
  const throwK = [FEED0 + 1.0, FEED0 + 6.0].map((a) => (t - a) / 1.1).find((k) => k >= 0 && k < 1);
  w.feed.visible = throwK !== undefined;
  if (throwK !== undefined) { const a = FOOT_FEED.clone().add(v3(0.3, 0.9, -0.2)), bb = CRAB.clone().add(v3(0.5, 0.3, 0.2)), p = a.clone().lerp(bb, throwK); p.y += Math.sin(Math.PI * throwK) * 0.8; w.feed.position.copy(p); w.feed.rotation.z = t * 9; }
  return <primitive object={w.g} />;
};

// ── 2D：角色 ──
const spriteXf = (s: Shot, cam: THREE.PerspectiveCamera) => {
  if (!s.spr) return null;
  const { foot, H } = s.spr, up = UP.clone().applyQuaternion(cam.quaternion);
  const a = foot.clone().project(cam), b = foot.clone().addScaledVector(up, H).project(cam);
  if (a.z > 1 || a.z < -1) return null;
  return { sx: ((a.x + 1) / 2) * W, sy: ((1 - a.y) / 2) * HH, k: Math.hypot(((b.x - a.x) / 2) * W, ((b.y - a.y) / 2) * HH) / 760 };
};
const spriteSVG = (s: Shot, cam: THREE.PerspectiveCamera, t: number) => {
  const x = spriteXf(s, cam); if (!x) return "";
  const o = s.spr.o;
  return `<g transform="translate(${x.sx.toFixed(1)},${x.sy.toFixed(1)}) scale(${x.k.toFixed(4)}) translate(0,-430)">${aw.awaluz7({ x: 0, y: 0, ...o })}${fxSVG(o, t)}</g>`;
};
const STAR = "M0,-34 L10,-10 L34,0 L10,10 L0,34 L-10,10 L-34,0 L-10,-10 Z";
const fxSVG = (o: any, T: number) => {
  const t = (o.f || 0) / 30;
  let s = "";
  // 憋氣：鼓起來的臉頰＋汗
  if (o.puff) { const p = o.puff, r = 46 * p;
    s += [-1, 1].map((d) => `<ellipse cx="${d * 168}" cy="70" rx="${(r * 1.1).toFixed(1)}" ry="${r.toFixed(1)}" fill="#ff6f9a" opacity="${(0.55 * Math.min(1, p)).toFixed(2)}"/>`).join("");
    s += `<path transform="translate(${190 + 10 * Math.sin(T * 7)},-260) scale(${(0.9 * Math.min(1, p)).toFixed(2)})" d="M0,-40 C14,-14 22,0 22,12 A22,22 0 0 1 -22,12 C-22,0 -14,-14 0,-40 Z" fill="#9fe6ff" stroke="${INK}" stroke-width="5"/>`; }
  if (o.state === "out") s += [0, 1, 2, 3].map((i) => { const u = (t * 1.1 + i * 0.25) % 1; return `<circle cx="${-120 - u * 220}" cy="${-150 - u * 80 + Math.sin(i * 2 + t * 3) * 20}" r="${24 - i * 3}" fill="#fff" stroke="${COL.out}" stroke-width="5" opacity="${(1 - u).toFixed(2)}"/>`; }).join("");
  if (o.state === "in" && o.view !== "back") s += [0, 1, 2].map((i) => { const u = (t * 0.9 + i * 0.33) % 1; return `<path transform="translate(${300 - u * 250 + i * 30},${-380 + u * 200 - i * 40}) scale(${(1 - u * 0.6).toFixed(2)})" d="${STAR}" fill="#ffd84a" stroke="${INK}" stroke-width="5" opacity="${(1 - u * 0.7).toFixed(2)}"/>`; }).join("");
  return s;
};
const proj = (p: THREE.Vector3, cam: THREE.PerspectiveCamera) => { const v = p.clone().project(cam); return [((v.x + 1) / 2) * W, ((1 - v.y) / 2) * HH, v.z] as const; };
/** 開場通知：一直跳出來的小泡泡 */
const NOTI_ZH = ["未讀 99+", "報告呢？", "帳單到期", "明天開會", "急！", "在嗎？"], NOTI_EN = ["99+ UNREAD", "REPORT?", "BILL DUE", "MEETING 9AM", "URGENT!", "U THERE?"];
const notiSVG = (t: number, lang: Lang) => {
  if (t > 14) return "";
  const en = lang === "en", L = en ? NOTI_EN : NOTI_ZH, out: string[] = [];
  for (let i = 0; i < 9; i++) { const a = 0.8 + i * 1.35, u = t - a; if (u < 0 || u > 4.5) continue;
    const pop = ease(u / 0.25), fade = 1 - ease((u - 3.8) / 0.7), x = W * (0.2 + 0.6 * ((i * 0.37) % 1)), y = HH * (0.18 + 0.4 * ((i * 0.61) % 1)) - u * 8;
    const tx = L[i % L.length], wd = (en ? 18 : 30) * tx.length + 90;
    out.push(`<g transform="translate(${x.toFixed(0)},${y.toFixed(0)}) scale(${(0.7 + 0.3 * pop).toFixed(2)})" opacity="${(pop * fade).toFixed(2)}"><rect x="${-wd / 2}" y="-34" width="${wd}" height="68" rx="20" fill="#fff" stroke="${INK}" stroke-width="5"/>
      <circle cx="${-wd / 2 + 34}" cy="0" r="16" fill="#ef5b6b"/><text x="${-wd / 2 + 34}" y="7" text-anchor="middle" font-family="${RND}" font-weight="900" font-size="20" fill="#fff">!</text>
      <text x="${-wd / 2 + 62}" y="10" font-family="${en ? RND : SANS}" font-weight="900" font-size="30" fill="${INK}">${tx}</text></g>`); }
  return out.join("");
};
/** 憋氣暈影：開場、亂坐、慌的那口，邊緣紫紅一縮一縮 */
const vignetteSVG = (t: number) => {
  const k = t < 22 ? ease(t / 3) * (1 - ease((t - 19.5) / 2)) : between(t, 92, 130) ? ease((t - 92) / 3) * (1 - ease((t - 128) / 2)) : between(t, PANIC + 3, PANIC + 8.5) ? ease((t - PANIC - 3) / 1) * (1 - ease((t - PANIC - 7.4) / 1)) : 0;
  if (k < 0.01) return "";
  const p = 0.5 + 0.5 * Math.sin(t * 5);
  return `<defs><radialGradient id="vig" cx=".5" cy=".5" r=".75"><stop offset=".55" stop-color="#b03a8a" stop-opacity="0"/><stop offset="1" stop-color="#b03a8a" stop-opacity="1"/></radialGradient></defs>
    <rect width="${W}" height="${HH}" fill="url(#vig)" opacity="${(k * (0.25 + 0.35 * p)).toFixed(2)}"/>`;
};
/** 海鷗丟箱：「+3」跳出來；甩箱：「-1」 */
const popSVG = (cam: THREE.PerspectiveCamera, t: number) => {
  const out: string[] = [];
  if (between(t, SEAGULL + 0.6, SEAGULL + 3.2)) { const [x, y, z] = proj(onShip(t, v3(-1.6, -1.8, 0)), cam); const u = (t - SEAGULL - 0.6) / 2.6;
    if (z < 1) out.push(`<text x="${x.toFixed(0)}" y="${(y - 60 * u).toFixed(0)}" text-anchor="middle" font-family="${RND}" font-weight="900" font-size="90" fill="#ef5b6b" stroke="#fff" stroke-width="12" paint-order="stroke" opacity="${(1 - ease((u - 0.7) / 0.3)).toFixed(2)}">+3</text>`); }
  for (const c of CRATES) { const u = (t - c.tout - 0.2) / 1.4; if (u < 0 || u > 1) continue;
    const [x, y, z] = proj(onShip(t, c.p), cam); if (z > 1) continue;
    out.push(`<text x="${x.toFixed(0)}" y="${(y - 50 - 70 * u).toFixed(0)}" text-anchor="middle" font-family="${RND}" font-weight="900" font-size="58" fill="#2fc4ae" stroke="#fff" stroke-width="10" paint-order="stroke" opacity="${(1 - u).toFixed(2)}">-1</text>`); }
  // 寶箱打開：金色貝殼章
  if (t > OPEN + 0.3 && t < 476) { const [x, y, z] = proj(onShip(t, CHEST.clone().add(v3(0, 0.2, 0))), cam); const u = ease((t - OPEN - 0.3) / 0.8);
    if (z < 1) out.push(`<g transform="translate(${x.toFixed(0)},${(y - 150 * u).toFixed(0)}) scale(${(0.4 + 0.8 * u).toFixed(2)})">${[0, 1, 2, 3, 4, 5].map((i) => { const a = i * 1.047 + t; return `<path transform="translate(${(Math.cos(a) * 110).toFixed(0)},${(Math.sin(a) * 110).toFixed(0)}) scale(.5)" d="${STAR}" fill="#ffe27a"/>`; }).join("")}
      <circle r="70" fill="#ffd84a" stroke="${INK}" stroke-width="7"/><path d="M-40,22 Q0,-62 40,22 Z" fill="#fff3c0" stroke="${INK}" stroke-width="5"/>${[-24, -8, 8, 24].map((dx) => `<line x1="0" y1="-30" x2="${dx}" y2="20" stroke="${INK}" stroke-width="4"/>`).join("")}</g>`); }
  return out.join("");
};

// ── 2D：介面 ──
const LABELS: [string, string, string, string, string, number[]][] = [
  ["R", "Roller coaster", "雲霄飛車", "4-7-8", "#ef5b6b", [12.6, 10.4, -12.8]],
  ["F", "Ferris wheel", "摩天輪", "5-5", "#7a55d6", [-3, 12.6, -10.5]],
  ["C", "Carousel", "海馬旋轉木馬", "4-4-4-4", "#e0559a", [-9.5, 5.4, 7.6]],
  ["P", "Pirate ship", "海盜船", "SIGH", "#a0663a", [13.2, 6.6, 3.3]],
  ["S", "Shell cups", "貝殼咖啡杯", "", "#3fa9c9", [-16.2, 1.8, 2.2]],
  ["L", "Log flume", "激流泛舟", "", "#2f9d8f", [-15.5, 4.8, -8.2]],
  ["D", "Drop tower", "燈塔自由落體", "", "#ef5b6b", [-19, 14.6, -12.6]],
  ["T", "Tide pool", "潮池餵食區", "", "#4fa36a", [13.2, 1.6, 10.6]],
];
const labelsSVG = (cam: THREE.PerspectiveCamera, lang: Lang, o: number, mode: "intro" | "stamp" | "next", t: number) => LABELS.map(([ch, en, zh, br, c, p], i) => {
  const [x, y, z] = proj(v3(p[0], p[1], p[2]), cam); if (z > 1) return "";
  const u = mode === "intro" ? ease((t - 23.5 - i * 0.3) / 0.5) : 1, tx = lang === "en" ? en : zh, wd = 64 + tx.length * (lang === "en" ? 15 : 24) + (br ? 80 : 0);
  const stampOld = i <= 2 ? 1 : 0, stampNew = i === 3 && mode !== "intro" ? ease((t - 521.3) / 0.4) : 0, stamp = Math.max(stampOld, stampNew);
  const hiIdx = mode === "intro" ? 3 : mode === "next" || t > 523 ? 4 : -1, hi = i === hiIdx ? 1 : 0;
  const sc = 1 + 0.25 * hi * (0.5 + 0.5 * Math.sin(t * 4));
  const tag = mode === "intro" ? (lang === "en" ? "TODAY" : "今天") : (lang === "en" ? "NEXT" : "下一集");
  return `<g transform="translate(${x.toFixed(0)},${y.toFixed(0)}) scale(${sc.toFixed(2)})" opacity="${(o * u).toFixed(2)}">
    <rect x="${-wd / 2}" y="-74" width="${wd}" height="52" rx="16" fill="#fff" stroke="${hi ? "#ffd84a" : "none"}" stroke-width="5"/>
    <circle cx="${-wd / 2 + 28}" cy="-48" r="17" fill="${c}"/><text x="${-wd / 2 + 28}" y="-42" text-anchor="middle" font-family="${RND}" font-weight="900" font-size="18" fill="#fff">${ch}</text>
    <text x="${-wd / 2 + 54}" y="-39" font-family="${lang === "en" ? RND : SANS}" font-weight="900" font-size="24" fill="#2b2150">${tx}</text>
    ${br ? `<rect x="${wd / 2 - 82}" y="-64" width="72" height="32" rx="9" fill="#efe8ff"/><text x="${wd / 2 - 46}" y="-41" text-anchor="middle" font-family="${RND}" font-weight="900" font-size="17" fill="#5a3fc0">${br}</text>` : ""}
    <rect x="-1.5" y="-22" width="3" height="16" fill="#fff"/><circle r="5" fill="#fff" stroke="#2b2150" stroke-width="2"/>
    ${stamp ? `<g transform="translate(${wd / 2 - 10},-90) rotate(-14) scale(${(2.2 - 1.2 * stamp).toFixed(2)})" opacity="${stamp.toFixed(2)}"><rect x="-70" y="-26" width="140" height="52" rx="10" fill="none" stroke="#ef5b6b" stroke-width="6"/><text y="12" text-anchor="middle" font-family="${RND}" font-weight="900" font-size="32" fill="#ef5b6b">CLEAR ✓</text></g>` : ""}
    ${hi ? `<g transform="translate(0,-100)"><rect x="-64" y="-24" width="128" height="40" rx="12" fill="#ffd84a" stroke="${INK}" stroke-width="4"/><text y="4" text-anchor="middle" font-family="${RND}" font-weight="900" font-size="22" fill="${INK}">${tag}</text></g>` : ""}
  </g>`;
}).join("");

/** 甲板計數（左上）：木箱圖示＋剩幾箱＋目標 0 */
const deckSVG = (t: number, lang: Lang) => {
  if (t < 39 || t > 476) return "";
  const o = ease((t - 39) / 0.6) * (1 - ease((t - 474) / 1)), n = boxesAt(t), en = lang === "en";
  const flash = between(t, SEAGULL, SEAGULL + 3) ? 1 - ease((t - SEAGULL) / 3) : 0;
  const last = Math.max(...BOXK.filter(([a]) => a <= t).map(([a]) => a)), bump = t - last < 0.5 ? 1 - (t - last) / 0.5 : 0;
  const pw = 250, done = clamp(1 - n / 20);
  return `<g transform="translate(40,${VERT ? 60 : 38})" opacity="${o.toFixed(2)}"><rect x="-16" y="-14" width="${pw + 196}" height="128" rx="24" fill="#241a4a" opacity=".85" stroke="${flash > 0 ? "#ef5b6b" : "none"}" stroke-width="${(8 * flash).toFixed(1)}"/>
    <g transform="translate(62,52) scale(${(1 + 0.15 * bump + 0.15 * flash).toFixed(2)})"><rect x="-38" y="-38" width="76" height="76" rx="8" fill="#c8925a" stroke="#fff" stroke-width="6"/><line x1="-38" y1="-12" x2="38" y2="-12" stroke="#8a5a3c" stroke-width="5"/><line x1="-38" y1="14" x2="38" y2="14" stroke="#8a5a3c" stroke-width="5"/></g>
    <text x="134" y="66" font-family="${RND}" font-weight="900" font-size="64" fill="${flash > 0.3 ? "#ff9fb8" : "#fff"}">${n}</text>
    <text x="${n >= 10 ? 214 : 178}" y="66" font-family="${en ? RND : SANS}" font-weight="900" font-size="24" fill="#cfc6ff">${en ? "BOXES" : "箱"}</text>
    <text x="${pw + 120}" y="40" text-anchor="middle" font-family="${en ? RND : SANS}" font-weight="900" font-size="20" fill="#cfc6ff">${en ? "GOAL" : "目標"}</text>
    <text x="${pw + 120}" y="78" text-anchor="middle" font-family="${RND}" font-weight="900" font-size="38" fill="${n === 0 ? "#7ff6ff" : "#fff"}">0</text>
    <rect x="134" y="84" width="${pw - 4}" height="16" rx="8" fill="#4d4680"/><rect x="134" y="84" width="${Math.max(16, (pw - 4) * done).toFixed(1)}" height="16" rx="8" fill="#2fc4ae"/></g>`;
};
/** 嘆息線（上方中央）：兩段往上（吸、再一口）＋一長段往下（吐），光點沿線走 */
const SX = [-170, -40, 0, 170], SY = [40, -26, -50, 44];   // 吸：0→1、再一口：1→2、吐：2→3
const sighSVG = (t: number, lang: Lang) => {
  const b = sighAt(t); if (!b) return "";
  const en = lang === "en", c = COL[b.phase], pi = PH.indexOf(b.phase);
  const pop = ease((t - b.s0) / 0.3), sc = 0.9 + 0.1 * pop, k = b.phase === "in2" ? b.k : ease(b.k);
  const dx = lerp(SX[pi], SX[pi + 1], k), dy = b.phase === "out" ? lerp(SY[2], SY[3], k) + Math.sin(Math.PI * k) * 18 : lerp(SY[pi], SY[pi + 1], k);
  const seg = (i: number) => i === 2 ? `M${SX[2]},${SY[2]} Q${(SX[2] + SX[3]) / 2},${(SY[2] + SY[3]) / 2 + 36} ${SX[3]},${SY[3]}` : `M${SX[i]},${SY[i]} L${SX[i + 1]},${SY[i + 1]}`;
  const remain = b.phase === "in2" ? "+1" : String(Math.max(1, Math.ceil(DUR[b.phase] * (1 - b.k) - 1e-6)));
  const panic = b.idx === 10 && t - PANIC > 3.2;
  const round = b.demo ? (en ? "DEMO" : "示範") : en ? `RIDE ${b.j + 1} · ${b.n + 1}/${NB}` : `第 ${b.j + 1} 趟 · ${b.n + 1}/${NB}`;
  return `<g transform="translate(${W / 2},${VERT ? 330 : 150}) scale(${sc.toFixed(3)})" opacity="${panic ? 0.35 : 1}">
    <rect x="-210" y="-92" width="420" height="176" rx="30" fill="#fff" stroke="${INK}" stroke-width="6"/>
    ${PH.map((ph, i) => `<path d="${seg(i)}" fill="none" stroke="${COL[ph]}" stroke-width="${i === pi ? 16 : 10}" stroke-linecap="round" opacity="${i <= pi ? 1 : 0.3}"/>`).join("")}
    <circle cx="${dx.toFixed(1)}" cy="${dy.toFixed(1)}" r="28" fill="${c}" opacity=".3"/><circle cx="${dx.toFixed(1)}" cy="${dy.toFixed(1)}" r="17" fill="#fff" stroke="${c}" stroke-width="8"/>
    <text x="0" y="78" text-anchor="middle" font-family="${RND}" font-weight="900" font-size="30" fill="${c}">${remain}</text>
    <text x="-240" y="20" text-anchor="end" font-family="${en ? RND : SANS}" font-weight="900" font-size="${en ? 46 : 64}" fill="#fff" stroke="${c}" stroke-width="10" paint-order="stroke">${en ? EN[b.phase] : ZH[b.phase]}</text>
    <text x="240" y="14" font-family="${en ? RND : SANS}" font-weight="900" font-size="28" fill="#fff" stroke="${INK}" stroke-width="7" paint-order="stroke">${round}</text></g>`;
};
/** 餵寄居蟹：兩口 5-5 的小條 */
const feedSVG = (t: number, lang: Lang) => {
  if (!between(t, FEED0 - 0.3, FEED1 + 0.6)) return "";
  const x = (t - FEED0) % 10, ph = x < 5 ? "in" : "out", k = clamp((x % 5) / 5), o = ease((t - FEED0 + 0.3) / 0.3) * (1 - ease((t - FEED1) / 0.6)), remain = Math.max(1, Math.ceil(5 * (1 - k)));
  const txt = lang === "en" ? (ph === "in" ? "SLOW INHALE" : "SLOW EXHALE") : (ph === "in" ? "慢慢吸" : "慢慢吐");
  return `<g transform="translate(${W / 2},${VERT ? 300 : 150})" opacity="${o.toFixed(2)}"><rect x="-300" y="-40" width="600" height="80" rx="40" fill="#fff" stroke="${INK}" stroke-width="6"/>
    <rect x="-280" y="-20" width="${(560 * (ph === "in" ? k : 1 - k)).toFixed(1)}" height="40" rx="20" fill="${COL[ph]}"/>
    <text x="0" y="14" text-anchor="middle" font-family="${lang === "en" ? RND : SANS}" font-weight="900" font-size="36" fill="${INK}">${txt} · ${remain}</text></g>`;
};
const hereSVG = (s: Shot, cam: THREE.PerspectiveCamera, t: number, lang: Lang) => {
  if (s.tag !== "here" || !s.spr) return "";
  const [x, y] = proj(s.spr.foot, cam), p = 0.5 + 0.5 * Math.sin(t * 6), o = ease((t - 44.5) / 0.4);
  return `<g opacity="${o.toFixed(2)}"><circle cx="${x}" cy="${y}" r="${30 + 26 * p}" fill="none" stroke="#ffd84a" stroke-width="6" opacity="${(1 - p).toFixed(2)}"/>
    <g transform="translate(${x + 40},${y - 120})"><rect x="0" y="-36" width="${lang === "en" ? 250 : 190}" height="58" rx="18" fill="#ffd84a" stroke="${INK}" stroke-width="5"/>
    <text x="${lang === "en" ? 125 : 95}" y="5" text-anchor="middle" font-family="${lang === "en" ? RND : SANS}" font-weight="900" font-size="30" fill="${INK}">${lang === "en" ? "YOU ARE HERE" : "你在這裡"}</text></g></g>`;
};

// ── 封面 ──
let COVER = { t: R(2) + 9.6, k: "deck" as RK, push: 0.2, H: 0.6, lx: 0, ly: 0 };
const coverSVG = (lang: Lang) => {
  const en = lang === "en", big = en ? ["STRESS PILING UP?", "2 IN, 1 LONG OUT"] : ["壓力快爆炸？", "吸兩口 吐一長口"];
  const fs1 = en ? 92 : 140, cw = en ? fs1 * 0.64 : fs1, w1 = big[1].length * cw + 60;
  const ev = en ? "INHALE 3 → SIP 1 → LONG EXHALE 6" : "鼻子吸 3 → 再一口 1 → 嘴巴吐 6";
  const head = aw.awaluz7({ state: "happy", x: 79, y: 96, s: 0.2, f: 0, pose: "idle" }).replace(/stroke="#3b2466" stroke-width="9"/g, 'stroke="#8a6cc0" stroke-width="3"').replace(/stroke="#3b2466" stroke-width="4"/g, 'stroke="#b9a3e0" stroke-width="2"');
  const cols = ["#ff5fa2", "#ffb347", "#2fc4ae", "#5b8cff", "#a66cff", "#ff7a59", "#ff5fa2"];
  const y0 = en ? 900 : 860, y1 = en ? 1010 : 1030;
  return `<defs><linearGradient id="shade" x1="0" y1="0" x2="0" y2="1"><stop offset=".45" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#140c32" stop-opacity=".8"/></linearGradient>
    <clipPath id="badgeC"><circle cx="79" cy="75" r="60"/></clipPath></defs>
    <rect width="${W}" height="${HH}" fill="url(#shade)"/>
    <g transform="translate(40,30)"><rect width="430" height="150" rx="34" fill="#fff" stroke="${INK}" stroke-width="6"/>
      <circle cx="79" cy="75" r="60" fill="#f3ecff" stroke="${INK}" stroke-width="4"/><g clip-path="url(#badgeC)">${head}</g>
      <text x="160" y="72" font-family="${RND}" font-weight="900" font-size="52" fill="${INK}">FeelFul</text>
      <text x="160" y="118" font-family="${RND}" font-weight="800" font-size="26" fill="${INK}" opacity=".75">BREATHING GAME</text></g>
    <g transform="translate(1235,190)">
      <text x="6" y="6" font-family="${RND}" font-weight="900" font-size="104" letter-spacing="2" fill="${INK}">OCTOPUS</text>
      <text x="0" y="0" font-family="${RND}" font-weight="900" font-size="104" letter-spacing="2" stroke="${INK}" stroke-width="7" paint-order="stroke">${"OCTOPUS".split("").map((ch, i) => `<tspan fill="${cols[i]}">${ch}</tspan>`).join("")}</text>
      <text x="6" y="116" font-family="${RND}" font-weight="900" font-size="104" letter-spacing="2" fill="${INK}">PARK</text>
      <text x="0" y="110" font-family="${RND}" font-weight="900" font-size="104" letter-spacing="2" fill="#ffd84a" stroke="${INK}" stroke-width="7" paint-order="stroke">PARK</text>
      <text x="0" y="172" font-family="${RND}" font-weight="800" font-size="30" letter-spacing="5" fill="#fff" stroke="${INK}" stroke-width="7" paint-order="stroke">PIRATE SHIP · EP4</text></g>
    <g transform="translate(1150,520) rotate(-2)"><rect width="720" height="74" rx="14" fill="#fff" stroke="${INK}" stroke-width="5"/>
      <text x="360" y="50" text-anchor="middle" font-family="${en ? RND : SANS}" font-weight="900" font-size="${en ? 27 : 32}" fill="${INK}">${ev}</text></g>
    <g font-family="${en ? RND : SANS}" font-weight="900">
      <text x="50" y="${y0}" font-size="${fs1}" fill="#fff" stroke="${INK}" stroke-width="18" paint-order="stroke">${big[0]}</text>
      <rect x="50" y="${y1 - fs1 * 0.9}" width="${w1}" height="${fs1 * 1.12}" rx="12" fill="${COL.out}"/>
      <text x="80" y="${y1}" font-size="${fs1}" fill="#fff">${big[1]}</text></g>`;
};

const Pill: React.FC<{ c: string; txt: string; o: number; lang: Lang; size?: number }> = ({ c, txt, o, lang, size = 46 }) => (
  <div style={{ opacity: o, transform: `translateX(${(1 - o) * 60}px)`, marginBottom: 22 }}>
    <span style={{ display: "inline-block", padding: "14px 30px", borderRadius: 20, background: c, border: "5px solid #fff", boxShadow: "0 7px 0 rgba(0,0,0,.2)", fontFamily: lang === "en" ? RND : SANS, fontWeight: 900, fontSize: lang === "en" ? size * 0.8 : size, color: "#fff" }}>{txt}</span>
  </div>
);
const Cards: React.FC<{ t: number; lang: Lang }> = ({ t, lang }) => {
  const en = lang === "en";
  const out: React.ReactNode[] = [];
  if (between(t, 23, 29)) { const u = ease((t - 23) / 0.8) * (1 - ease((t - 28) / 1));
    out.push(<div key="ti" style={{ position: "absolute", top: 60, width: W, textAlign: "center", opacity: u }}>
      <div style={{ fontFamily: RND, fontWeight: 900, fontSize: VERT ? 80 : 110, color: "#fff", WebkitTextStroke: `16px ${INK}`, paintOrder: "stroke fill" }}>OCTOPUS PARK</div>
      <div style={{ fontFamily: en ? RND : SANS, fontWeight: 900, fontSize: VERT ? 36 : 46, color: "#fff", WebkitTextStroke: `10px #a0663a`, paintOrder: "stroke fill", marginTop: 4 }}>{en ? "EP4 Pirate Ship · Physiological Sigh" : "章魚樂園 EP4 海盜船 · 生理嘆息 電玩"}</div>
    </div>); }
  if (between(t, 39, 44.6)) { const u = ease((t - 39) / 0.5) * (1 - ease((t - 44) / 0.5));
    out.push(<div key="q" style={{ position: "absolute", left: W / 2 - 430, top: 300, width: 860, opacity: u, transform: `scale(${0.8 + 0.2 * u})`, background: "#241a4a", border: "6px solid #ffd84a", borderRadius: 30, padding: "26px 36px", boxShadow: "0 12px 0 rgba(0,0,0,.25)" }}>
      <div style={{ fontFamily: RND, fontWeight: 900, fontSize: 30, color: "#ffd84a", letterSpacing: 4 }}>QUEST</div>
      <div style={{ fontFamily: en ? RND : SANS, fontWeight: 900, fontSize: en ? 46 : 54, color: "#fff", marginTop: 6 }}>{en ? "Clear the deck" : "清空甲板"}</div>
      <div style={{ fontFamily: RND, fontWeight: 900, fontSize: 30, color: "#ffd6a0", marginTop: 10 }}>📦 20 → 0</div>
    </div>); }
  if (between(t, 106.5, 113.5)) { const u = ease((t - 106.5) / 0.3) * (1 - ease((t - 113) / 0.5)), blink = 0.7 + 0.3 * Math.sin(t * 10);
    out.push(<div key="hv" style={{ position: "absolute", right: 60, top: VERT ? 620 : 190, opacity: u * blink }}><Pill c="#ef5b6b" txt={en ? "⚠ SHIP TOO HEAVY: CAN'T SWING" : "⚠ 船身過重：盪不起來"} o={1} lang={lang} size={40} /></div>); }
  if (between(t, 135.3, 165)) { const o = (a: number) => ease((t - a) / 0.5) * (1 - ease((t - 164.3) / 0.6));
    out.push(<div key="l" style={{ position: "absolute", left: VERT ? 90 : 50, top: VERT ? 1180 : 230 }}>
      <Pill c={COL.in} txt={en ? "SWING UP → NOSE IN 3" : "往後盪上去 → 鼻子吸 3"} o={o(137)} lang={lang} />
      <Pill c={COL.in2} txt={en ? "TOP → ONE MORE SIP 1" : "到頂再頂一下 → 補一口 1"} o={o(139)} lang={lang} />
      <Pill c={COL.out} txt={en ? "SWING DOWN → MOUTH OUT 6" : "長長盪下來 → 嘴巴吐 6"} o={o(141)} lang={lang} />
      <Pill c="#8a7fb8" txt={en ? "Dizzy? Breathe normally." : "頭暈 → 回到正常呼吸"} o={o(156.5)} lang={lang} size={36} />
    </div>); }
  if (between(t, PANIC + 7.2, PANIC + 13)) { const u = ease((t - PANIC - 7.2) / 0.5) * (1 - ease((t - PANIC - 12.4) / 0.6));
    out.push(<div key="one" style={{ position: "absolute", top: VERT ? 700 : 330, width: W, textAlign: "center", opacity: u, transform: `scale(${0.7 + 0.3 * u})` }}>
      <span style={{ display: "inline-block", padding: "18px 40px", borderRadius: 26, background: "#241a4a", border: "6px solid #ffd84a", fontFamily: en ? RND : SANS, fontWeight: 900, fontSize: en ? 56 : 72, color: "#ffd84a" }}>{en ? "ONE BREATH · ONE BOX" : "一口氣，只丟一箱"}</span></div>); }
  for (const [a, msg] of [[245.3, en ? "RIDE 1 CLEAR · 11 LEFT" : "第一趟完成 · 剩 11 箱"], [355.3, en ? "RIDE 2 CLEAR · 7 LEFT" : "第二趟完成 · 剩 7 箱"], [465.3, en ? "DECK CLEAR · QUEST COMPLETE!" : "甲板清空 · 任務完成！"]] as [number, string][]) {
    if (!between(t, a, a + 4)) continue; const u = ease((t - a) / 0.6) * (1 - ease((t - a - 3.2) / 0.8));
    out.push(<div key={msg} style={{ position: "absolute", top: VERT ? 700 : 380, width: W, textAlign: "center", opacity: u, transform: `scale(${0.7 + 0.3 * u})` }}>
      <span style={{ fontFamily: en ? RND : SANS, fontWeight: 900, fontSize: VERT ? 62 : 92, color: a > 400 ? "#7ff6ff" : "#ffd6a0", WebkitTextStroke: `14px ${INK}`, paintOrder: "stroke fill" }}>{msg}</span></div>);
  }
  if (between(t, 253, 268) || between(t, 358, 365)) { const a = t < 300 ? 253 : 358, e = t < 300 ? 268 : 365, u = ease((t - a) / 0.6) * (1 - ease((t - e + 0.8) / 0.8));
    out.push(<div key="rest" style={{ position: "absolute", left: 60, top: 200, opacity: u }}><Pill c="#8a7fb8" txt={en ? "REST · breathe normally" : "休息 · 正常呼吸"} o={1} lang={lang} size={40} /></div>); }
  if (between(t, 521, 537)) { const u = ease((t - 521) / 0.5);
    out.push(<div key="sv" style={{ position: "absolute", right: 60, top: 60, opacity: u, background: "#fff", border: `6px solid ${INK}`, borderRadius: 24, padding: "16px 28px", fontFamily: en ? RND : SANS, fontWeight: 900, fontSize: 40, color: INK }}>💾 {en ? "CHECKPOINT SAVED" : "存檔完成"}</div>); }
  return <>{out}</>;
};

export const Park04: React.FC<{ lang: Lang; vert?: boolean; noEnd?: boolean; cover?: boolean; cv?: any }> = ({ lang, vert = false, noEnd = false, cover = false, cv }) => {
  VERT = vert; W = vert ? 1080 : 1920; HH = vert ? 1920 : 1080; FOVK = vert ? 1.3 : 1;
  if (cv) COVER = { ...COVER, ...cv };
  const fr = useCurrentFrame(), t = cover ? COVER.t : fr / FPS;
  let s = shotAt(t);
  if (cover) { const c = rideShot(t, COVER.k, { state: "out", pose: "stretch", fill: 0.6, f: 0 }, COVER.push); s = { ...c, look: c.look.clone().add(v3(COVER.lx, COVER.ly, 0)), spr: { ...c.spr, H: COVER.H } }; }
  const sh = cover ? 0 : shake(t);
  if (sh) { s = { ...s, pos: s.pos.clone().add(v3(sh * Math.sin(t * 61), sh * Math.sin(t * 47), 0)) }; }
  const cam = makeCam(s), sk = skyAt(t);
  const labO = s.tag === "labels" ? (t < 27 ? ease((t - 23.3) / 1) : 1 - ease((t - 37) / 1.5)) : s.tag === "stamp" ? ease((t - 521) / 0.6) : s.tag === "next" ? 1 - ease((t - 538) / 1.5) : 0;
  const svg = spriteSVG(s, cam, t) + (cover ? "" : popSVG(cam, t)) + hereSVG(s, cam, t, lang) + (labO > 0.01 ? labelsSVG(cam, lang, labO, s.tag === "labels" ? "intro" : s.tag === "stamp" ? "stamp" : "next", t) : "")
    + (cover ? coverSVG(lang) : vignetteSVG(t) + notiSVG(t, lang) + deckSVG(t, lang) + sighSVG(t, lang) + feedSVG(t, lang));
  const cur = LINES.filter((l) => l.at !== undefined && t >= l.at && t < l.at + (DURS[`${lang}/${l.id}`] || DURS[l.id] || 2) + 0.4).pop();
  return (
    <AbsoluteFill style={{ background: `linear-gradient(${sk.top}, ${sk.bot})` }}>
      <ThreeCanvas width={W} height={HH} shadows gl={{ antialias: true, alpha: true }} camera={{ fov: 50, position: [0, 39, 51], near: 0.05, far: 500 }}>
        <World t={t} s={s} lang={lang} />
      </ThreeCanvas>
      <svg width={W} height={HH} viewBox={`0 0 ${W} ${HH}`} style={{ position: "absolute", left: 0, top: 0 }} dangerouslySetInnerHTML={{ __html: svg }} />
      {cover ? null : <Cards t={t} lang={lang} />}
      {cur && !cover ? <Caption text={(cur as any)[lang]} who={cur.who} x={W / 2} y={VERT ? HH - 520 : HH - 118} w={VERT ? 980 : 1200} o={1} lang={lang} /> : null}
      {t > 540 && !noEnd && !cover ? <EndLogo x={W - 170} y={HH - 300} size={240} o={ease((t - 540) / 1)} /> : null}
      {!cover && Object.keys(DURS).length ? <VoTrack id="park04" ver="long" v={V} lang={lang} lines={LINES} /> : null}
    </AbsoluteFill>
  );
};
