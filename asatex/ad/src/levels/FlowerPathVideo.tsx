// @ts-nocheck
// 〈你正在吸收什麼，就正在走向什麼〉2.5D 成片（11/13 用戶：做成影片）。時間軸＝flowerpath.json（gen_flower.py 產生）。
// A 和 B 是同一個 3D 房間：day 0＝晚上、窗簾拉上、螢幕藍光；day 1＝通知關掉、窗簾拉開、陽光。之後一鏡走進 3D 公園。
// 章魚、螢幕 UI、聲音字、字幕＝2D，用同一台相機投影對齊。
import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig, Img, staticFile } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import data from "./flowerpath.json";
import { W, H, INK, SANS, RND, caption } from "./OneBreath";
import { T, octo } from "./LampStory";
import { phases, steps, notifOff, book, brows, aware, PINK, GRAY } from "./FlowerPath";

const EV = data.ev;
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const sm = (u) => { u = cl(u); return u * u * (3 - 2 * u); };
const ramp = (t, a, b) => sm((t - a) / (b - a));
const lerp = (a, b, u) => a + (b - a) * u;
const lv = (A, B, u) => A.map((v, i) => lerp(v, B[i], u));
const mixC = (a, b, u) => "#" + new THREE.Color(a).lerp(new THREE.Color(b), u).getHexString();
const sceneAt = (t) => data.scenes.find((s) => t >= s.a && t < s.b)?.id || "end";
const breathAt = (t) => data.breaths.find((b) => t >= b.a && t < b.b);

// 呼吸量 0.3–0.9（給章魚身體鼓起）
const fillAt = (t) => { const b = breathAt(t); if (!b) return 0.5; const u = (t - b.a) / (b.b - b.a);
  return b.kind === "in" ? lerp(0.3, 0.9, sm(u)) : b.kind === "hold" ? 0.9 : lerp(0.9, 0.3, sm(u)); };

// ── 相機 ──
const PK = (t) => lerp(12, 3, ramp(t, 40.8, 62)); // 公園相機 z
const camAt = (t) => {
  if (t >= 40.8) { const z = PK(t); return [[0, 2.2, z], [0, 1.5, z - 22]]; }
  const P0 = [0.3, 3.2, 13], L0 = [0.3, 2.2, 0], P1 = [1.3, 2.4, 8], L1 = [1.6, 1.9, -2], P2 = [0.9, 1.7, 6.2], L2 = [0.9, 1.0, 0.8], P3 = [-0.3, 3.4, 14.5], L3 = [-0.3, 2.3, 0];
  if (t < 3) return [P0, L0];
  if (t < 27) { const u = ramp(t, 3, 27); return [lv(P0, P1, u), lv(L0, L1, u)]; }
  if (t < 33.5) { const u = ramp(t, 27, 32); return [lv(P1, P2, u), lv(L1, L2, u)]; }
  const u = ramp(t, 33.6, 38.5); return [lv(P2, P3, u), lv(L2, L3, u)];
};
const camObj = (t) => { const [p, l] = camAt(t); const c = new THREE.PerspectiveCamera(35, W / H, 0.1, 200); c.position.set(...p); c.lookAt(...l); c.updateMatrixWorld(); return c; };
const proj = (cam, x, y, z) => { const v = new THREE.Vector3(x, y, z).project(cam); return [(v.x + 1) / 2 * W, (1 - v.y) / 2 * H]; };
const Cam = ({ p, l }) => { const { camera } = useThree(); camera.position.set(...p); camera.lookAt(...l); camera.updateProjectionMatrix(); camera.updateMatrixWorld(); return null; };

// ── 3D 房間 ──
const Box = ({ p, s, c, e, ei = 0, r = [0, 0, 0], rough = 0.8 }) => (
  <mesh position={p} rotation={r} castShadow receiveShadow>
    <boxGeometry args={s} />
    <meshStandardMaterial color={c} emissive={e || "#000000"} emissiveIntensity={e ? ei : 0} roughness={rough} />
  </mesh>
);
const Room = ({ day, curtain, screen, phone, coffee, tread }) => {
  const wall = mixC("#2c3354", "#ffe6c8", day), floor = mixC("#1e2236", "#d9b48a", day);
  const cur = [[lerp(-1.82, -2.6, curtain), lerp(1.1, 0.45, curtain)], [lerp(-0.78, 0.0, curtain), lerp(1.1, 0.45, curtain)]];
  return (
    <group>
      <Box p={[0, -0.05, 0]} s={[9, 0.1, 10]} c={floor} />
      <Box p={[0, 3.75, -3.6]} s={[9, 7.5, 0.1]} c={wall} />
      <Box p={[-4.4, 3.75, 0]} s={[0.1, 7.5, 10]} c={wall} />
      <mesh position={[0.6, 0.02, 1.0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow><circleGeometry args={[1.7, 48]} /><meshStandardMaterial color={mixC("#3a2f52", "#ffc4dd", day)} /></mesh>
      {/* 窗 */}
      <Box p={[-1.3, 4.4, -3.52]} s={[2.0, 2.4, 0.05]} c={mixC("#141a3a", "#bfe8ff", day)} e={mixC("#141a3a", "#bfe8ff", day)} ei={lerp(0.3, 1.2, day)} />
      <Box p={[-1.3, 4.4, -3.48]} s={[0.1, 2.4, 0.08]} c="#ffffff" />
      <Box p={[-1.3, 5.65, -3.48]} s={[2.2, 0.1, 0.08]} c="#ffffff" />
      <Box p={[-1.3, 3.15, -3.45]} s={[2.3, 0.14, 0.2]} c="#ffffff" />
      {cur.map(([x, w], i) => <Box key={i} p={[x, 4.4, -3.35]} s={[w, 3.0, 0.08]} c={mixC("#4a3f6e", "#ffd1e4", day)} />)}
      {/* 書桌＋螢幕＋手機 */}
      <Box p={[1.6, 1.0, -2.6]} s={[2.8, 0.12, 1.2]} c={mixC("#4a3a3a", "#c08a5a", day)} />
      {[[0.35, -2.1], [2.85, -2.1], [0.35, -3.1], [2.85, -3.1]].map(([x, z], i) => <Box key={i} p={[x, 0.5, z]} s={[0.1, 1.0, 0.1]} c="#5a4a3a" />)}
      <Box p={[1.9, 2.0, -2.9]} s={[1.8, 1.15, 0.08]} c="#141a2e" e="#3a6aff" ei={0.35 * screen} />
      <Box p={[1.9, 1.3, -2.9]} s={[0.12, 0.5, 0.12]} c="#333333" />
      <Box p={[2.75, 1.08, -2.3]} s={[0.32, 0.03, 0.6]} c="#1c1f2b" e="#ffffff" ei={phone} r={[0, 0.3, 0]} />
      {/* 咖啡機 */}
      <Box p={[0.6, 1.41, -2.75]} s={[0.55, 0.7, 0.45]} c={mixC("#4a3f3a", "#c98a5a", day)} e="#ffb84d" ei={0.25 * coffee} />
      <mesh position={[0.6, 1.14, -2.42]}><cylinderGeometry args={[0.09, 0.07, 0.16, 20]} /><meshStandardMaterial color="#ffffff" /></mesh>
      {/* 跑步機 */}
      <group position={[-2.0, 0, 0.9]} rotation={[0, 0.35, 0]}>
        <Box p={[0, 0.15, 0]} s={[1.1, 0.3, 2.6]} c="#3a3f4c" rough={0.5} />
        <Box p={[0, 0.32, 0]} s={[0.9, 0.04, 2.3]} c="#22252e" />
        <Box p={[0, 1.2, -1.25]} s={[0.1, 1.8, 0.1]} c="#cfd3db" r={[0.2, 0, 0]} />
        <Box p={[0, 2.05, -1.4]} s={[0.8, 0.35, 0.15]} c="#2a2d38" e="#7fe3c4" ei={0.5 * tread} />
      </group>
      {/* 盆栽 */}
      <mesh position={[3.2, 0.4, -1.6]} castShadow><cylinderGeometry args={[0.35, 0.28, 0.8, 24]} /><meshStandardMaterial color="#e8b48a" /></mesh>
      <mesh position={[3.2, 1.3, -1.6]} castShadow><icosahedronGeometry args={[0.65, 0]} /><meshStandardMaterial color={mixC("#2f4a3a", "#5fae6a", day)} flatShading /></mesh>
      {/* 燈光：晚上→白天 */}
      <ambientLight intensity={lerp(0.4, 0.9, day)} color={mixC("#8090ff", "#fff3e0", day)} />
      <directionalLight position={[-4, 9, -8]} intensity={2.6 * day} color="#fff0c8" castShadow shadow-mapSize={[1024, 1024]} />
      <pointLight position={[-1.3, 4.4, -2.6]} intensity={14 * day} distance={8} color="#fff2b8" />
      <pointLight position={[1.9, 2.2, -2.2]} intensity={16 * screen} distance={7} color="#5a8aff" />
      <pointLight position={[2.75, 1.4, -2.0]} intensity={4 * phone} distance={3} color="#ffffff" />
    </group>
  );
};

// ── 3D 公園 ──
const TREES = [[-3, -2], [3.2, -5], [-3.8, -11], [3.6, -14], [-2.6, -21], [2.8, -25], [-3.4, 4], [3.4, 1]];
const FL = Array.from({ length: 110 }, (_, i) => { const side = i % 2 ? 1 : -1, d = 1.05 + ((i * 37) % 17) / 17 * 4.5, z = 9 - ((i * 53) % 41) * 0.95; return [side * d, z, i]; });
const bloomAt = (t, z) => ramp(t, 40.5 + (9 - z) * 0.28, 41.7 + (9 - z) * 0.28);
const Park = ({ t }) => (
  <group>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -10]} receiveShadow><planeGeometry args={[80, 90]} /><meshStandardMaterial color="#8cc97a" /></mesh>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, -10]} receiveShadow><planeGeometry args={[1.8, 50]} /><meshStandardMaterial color="#efd9b8" /></mesh>
    {TREES.map(([x, z], i) => (
      <group key={i} position={[x, 0, z]} rotation={[0, 0, Math.sin(t * 1.3 + i) * 0.015]}>
        <mesh position={[0, 0.9, 0]} castShadow><cylinderGeometry args={[0.18, 0.24, 1.8, 12]} /><meshStandardMaterial color="#8a5a3a" /></mesh>
        <mesh position={[0, 2.4, 0]} castShadow><icosahedronGeometry args={[1.2, 0]} /><meshStandardMaterial color={i % 2 ? "#4f9a62" : "#5fae6a"} flatShading /></mesh>
      </group>
    ))}
    {FL.map(([x, z, i]) => { const b = bloomAt(t, z); return (
      <group key={i} position={[x, 0, z]}>
        <mesh position={[0, 0.2, 0]}><cylinderGeometry args={[0.02, 0.02, 0.4, 6]} /><meshStandardMaterial color="#3f8a4f" /></mesh>
        <mesh position={[0, 0.42, 0]} scale={lerp(0.45, 1, b)} castShadow><sphereGeometry args={[0.13, 12, 12]} /><meshStandardMaterial color={mixC("#6fae5a", i % 3 ? PINK : "#ffd1e4", b)} roughness={0.6} /></mesh>
        <mesh position={[0, 0.44, 0.1]} scale={b}><sphereGeometry args={[0.05, 8, 8]} /><meshStandardMaterial color="#ffe28a" /></mesh>
      </group>); })}
    <mesh position={[6, 9, -45]}><sphereGeometry args={[2.2, 32, 32]} /><meshBasicMaterial color="#fff2b8" /></mesh>
    <ambientLight intensity={0.9} color="#fff3e0" />
    <directionalLight position={[6, 10, -12]} intensity={2.4} color="#fff0c8" castShadow shadow-mapSize={[1024, 1024]} />
  </group>
);

// ── 2D 疊圖 ──
const DEFS = `<defs><radialGradient id="fp-glow"><stop offset="0" stop-color="#fff6c8" stop-opacity="0.95"/><stop offset="1" stop-color="#fff6c8" stop-opacity="0"/></radialGradient>
  <radialGradient id="fv-sun"><stop offset="0" stop-color="#fff2b8" stop-opacity="0.6"/><stop offset="1" stop-color="#fff2b8" stop-opacity="0"/></radialGradient></defs>`;
const txt = (lang, x, y, s, size = 40, col = "#fff", op = 1) => `<text x="${x}" y="${y}" text-anchor="middle" font-family="${lang === "zh" ? SANS : RND}" font-size="${size}" font-weight="900" fill="${col}" stroke="${INK}" stroke-width="8" paint-order="stroke" opacity="${op}">${s}</text>`;
// 螢幕內容：mode news / buy / drop
const screenUI = (cam, lang, t, mode, u, gray) => {
  const [x0, y0] = proj(cam, 1.0, 2.57, -2.85), [x1, y1] = proj(cam, 2.8, 1.43, -2.85);
  const k = (x1 - x0) / 660, ky = (y1 - y0) / 520;
  const candles = Array.from({ length: 10 }, (_, i) => { const up = [1, 1, 0, 1, 1, 1, 0, 1, 1, 1][i], hh = 40 + ((i * 37) % 70), cy = 220 - i * 14;
    return `<rect x="${40 + i * 56}" y="${cy - hh / 2}" width="32" height="${hh}" rx="4" fill="${up ? "#4fc28a" : "#e0605a"}"/>`; }).join("");
  let s = `<rect width="660" height="520" fill="#141a2e"/>`;
  if (mode === "news") { const off = -((t * 220) % 900);
    s += candles + `<rect y="400" width="660" height="90" fill="#d9443b"/><g clip-path="url(#fv-clip)"><text x="${off + 20}" y="460" font-family="${lang === "zh" ? SANS : RND}" font-size="46" font-weight="900" fill="#fff">${T(lang, "快訊 ▸ 市場震盪 ▸ 專家警告 ▸ 最新消息 ▸ 快訊 ▸ 市場震盪 ▸ 專家警告 ▸", "BREAKING ▸ markets swing ▸ experts warn ▸ BREAKING ▸ markets swing ▸")}</text></g>`; }
  if (mode === "buy") s += candles + `<rect x="110" y="370" width="440" height="100" rx="50" fill="#4fc28a"/><text x="330" y="437" text-anchor="middle" font-family="${lang === "zh" ? SANS : RND}" font-size="50" font-weight="900" fill="#fff">${T(lang, "買進", "BUY")}</text>
    <circle cx="${470 + Math.sin(t * 5) * 8}" cy="${445 + Math.cos(t * 4) * 6}" r="40" fill="${PINK}" stroke="${INK}" stroke-width="6"/>`;
  if (mode === "drop") { const L = 900;
    s += `<path d="M40,120 L120,100 L190,170 L260,150 L340,250 L410,230 L490,350 L620,440" stroke="#e0605a" stroke-width="14" fill="none" stroke-linejoin="round" stroke-linecap="round" stroke-dasharray="${L}" stroke-dashoffset="${L * (1 - u)}"/>
      <text x="600" y="90" text-anchor="end" font-family="${RND}" font-size="80" font-weight="900" fill="${mixC("#9aa0ad", "#e0605a", u)}" opacity="${cl(u * 1.5)}">${t < 21 ? "−3.2%" : "−5.1%"}</text>`; }
  return `<defs><clipPath id="fv-clip"><rect width="660" height="520"/></clipPath></defs><g transform="translate(${x0},${y0}) scale(${k},${ky})" opacity="${gray ? 0.55 : 1}">${s}</g>`;
};
const dingBubble = (cam, lang, t) => {
  const d = EV.dings.filter((x) => t >= x).length, last = EV.dings.filter((x) => t >= x).pop();
  if (!last || t - last > 1.6) return "";
  const [x, y] = proj(cam, 2.75, 1.2, -2.3), age = t - last, pop = age < 0.2 ? sm(age / 0.2) * 1.15 : 1 - 0.15 * sm((age - 0.2) / 0.2);
  return `<g transform="translate(${x},${y - 120}) scale(${pop})" opacity="${1 - ramp(age, 1.2, 1.6)}"><rect x="-90" y="-46" width="180" height="80" rx="40" fill="#fff" stroke="${INK}" stroke-width="5"/>
    <text x="0" y="12" text-anchor="middle" font-family="${lang === "zh" ? SANS : RND}" font-size="40" font-weight="900" fill="${INK}">${T(lang, "叮！", "Ding!")}</text>
    <circle cx="80" cy="-40" r="26" fill="#ff5f5f" stroke="#fff" stroke-width="4"/><text x="80" y="-30" text-anchor="middle" font-family="${RND}" font-size="28" font-weight="900" fill="#fff">${d + (t > 15 ? 3 : 0)}</text></g>`;
};
const phaseBar = (lang, t) => {
  const b = breathAt(t); if (!b) return "";
  const i = b.kind === "in" ? 0 : b.kind === "hold" ? 1 : 2, u = (t - b.a) / (b.b - b.a), sec = Math.min(Math.ceil((b.b - b.a) * u + 0.001), b.b - b.a);
  const col = ["#9fe0ff", "#fff6a8", PINK][i];
  return phases(lang, i) + `<rect x="${90 + i * 310}" y="240" width="${280 * u}" height="10" rx="5" fill="${col}"/><text x="${230 + i * 310}" y="290" text-anchor="middle" font-family="${RND}" font-size="34" font-weight="900" fill="${col}" stroke="${INK}" stroke-width="6" paint-order="stroke">${sec}</text>`;
};
const leaves = (t) => Array.from({ length: 7 }, (_, i) => { const ph = (t * 0.12 + i / 7) % 1, x = 1150 - ph * 1300 + Math.sin(t * 2 + i) * 30, y = 500 + i * 140 + ph * 260 + Math.sin(t * 3 + i * 2) * 25;
  return `<ellipse cx="${x}" cy="${y}" rx="20" ry="10" transform="rotate(${t * 90 + i * 40} ${x} ${y})" fill="${i % 2 ? "#5fae6a" : "#8cc97a"}" stroke="${INK}" stroke-width="3" opacity="0.9"/>`; }).join("");
const birdAt = (cam, t) => {
  const [x, y] = proj(cam, 1.3, 2.9 + Math.sin(t * 2) * 0.12, PK(t) - 13), sing = EV.chirps.some((c) => t >= c && t < c + 0.8);
  if (y < 0 || x > W + 60) return "";
  const k = 0.9;
  return `<g transform="translate(${x},${y}) scale(${k})"><ellipse rx="34" ry="26" fill="#ffd86a" stroke="${INK}" stroke-width="5"/><circle cx="20" cy="-14" r="5" fill="${INK}"/>
    <path d="M32,${sing ? -12 : -6} L52,0 L32,${sing ? 12 : 6} Z" fill="#ff9a4a" stroke="${INK}" stroke-width="2"/><path d="M-10,-6 Q-30,-40 -44,-10" fill="#ffc94a" stroke="${INK}" stroke-width="4"/><path d="M-10,22 l-6,18 M6,22 l4,18" stroke="${INK}" stroke-width="4"/></g>
    ${sing ? `<text x="${x + 60 * k}" y="${y - 40 * k}" font-family="${RND}" font-size="${44 * k}" fill="#fff" stroke="${INK}" stroke-width="5" paint-order="stroke">♪</text>` : ""}`;
};

export const FlowerPathFrame: React.FC<{ t: number; lang: "zh" | "en" }> = ({ t, lang }) => {
  const sc = sceneAt(t), cam = camObj(t), [p, l] = camAt(t);
  const day = ramp(t, EV.curtain[0], EV.curtain[1] + 0.4), curtain = ramp(t, EV.curtain[0], EV.curtain[1]);
  const screen = t < EV.tap + 0.3 ? 1 : 1 - ramp(t, EV.tap + 0.3, EV.tap + 0.8);
  const phone = EV.dings.reduce((m, d) => Math.max(m, t >= d ? Math.exp(-(t - d) / 0.8) : 0), t < 27 ? 0.15 : 0);
  const coffee = ramp(t, EV.coffee[0], EV.coffee[0] + 0.5), tread = ramp(t, EV.treadmill[0], EV.treadmill[0] + 0.5);
  const inPark = t >= 40.8, b = breathAt(t), fill = fillAt(t), kind = b?.kind;
  let s = DEFS;
  // 房間疊圖
  if (!inPark) {
    if (t < EV.tap + 0.6) {
      const inA = (x) => (t >= x[0] && t < x[1]);
      const mode = EV.news.some(inA) ? "news" : (t >= 7 && t < 9) || (t >= 19 && t < 21) ? "buy" : (t >= 9 && t < 15) || (t >= 21 && t < 34.5) ? "drop" : t < 3 ? "news" : "buy";
      const du = t >= 21 ? ramp(t, 21, 26) : ramp(t, 9, 14);
      s += `<g opacity="${screen}">${screenUI(cam, lang, t, mode, mode === "drop" ? du : 0, t >= 27)}</g>` + dingBubble(cam, lang, t);
    }
    if (day > 0) { const [wx, wy] = proj(cam, -1.3, 4.4, -3.5); s += `<circle cx="${wx}" cy="${wy}" r="${520}" fill="url(#fv-sun)" opacity="${day}"/>`; }
    if (t >= EV.coffee[0] && t < 41) { const [cx, cy] = proj(cam, 0.6, 1.85, -2.45), o = ramp(t, EV.coffee[0], EV.coffee[0] + 0.4);
      s += `<g opacity="${o}">` + [-16, 0, 16].map((d, i) => `<path d="M${cx + d},${cy} q${16 * Math.sin(t * 3 + i)},-30 0,-60 q${-16 * Math.sin(t * 3 + i)},-30 0,-60" stroke="#fff" stroke-width="7" fill="none" stroke-linecap="round" opacity="${0.5 + 0.3 * Math.sin(t * 4 + i)}"/>`).join("") + `</g>` +
        (t < EV.coffee[1] ? txt(lang, cx, cy - 150, T(lang, "嘶～", "Hiss~"), 42, "#fff", o) : ""); }
    if (t >= EV.treadmill[0] && t < 41) { const [tx, ty] = proj(cam, -2.4, 2.7, -0.3), o = ramp(t, EV.treadmill[0], EV.treadmill[0] + 0.4);
      const [b0x, b0y] = proj(cam, -2.25, 0.35, 1.8), [b1x, b1y] = proj(cam, -1.75, 0.35, -0.2);
      s += `<line x1="${b0x}" y1="${b0y}" x2="${b1x}" y2="${b1y}" stroke="#9fe0ff" stroke-width="8" stroke-dasharray="20 26" stroke-dashoffset="${-t * 160}" opacity="${o * 0.8}"/>` +
        (t < EV.treadmill[1] ? txt(lang, tx, ty, T(lang, "嗡嗡", "Whirr"), 40, "#fff", o) : ""); }
    // 章魚
    const [ox, oy0] = proj(cam, 0.9, 0, 0.8), [, oy1] = proj(cam, 0.9, 1, 0.8), k = cl((oy0 - oy1) * 0.0015, 0.2, 1.1), oy = oy0 - 333 * k;
    let state = "in", pose = "idle";
    if (sc === "open") state = "in";
    else if (t < 27) { state = kind === "in" ? "in" : kind === "hold" ? "hold" : "in"; pose = kind === "in" ? "stretch" : "idle"; }
    else if (t < 33.5) { state = t < 27.6 ? "hold" : "shock"; }
    else { state = kind === "in" ? "in" : kind === "hold" ? "hold" : "out"; pose = kind === "in" ? (t < EV.tap + 0.5 ? "push" : "stretch") : kind === "hold" ? "sit" : t >= EV.shoes ? "jump" : "idle"; }
    s += octo(ox, oy, k, state, pose, fill);
    if ((t >= 7 && t < 27) && kind !== "in") s += brows(ox, oy, k);
    if (t >= 27 && t < 27.6) s += brows(ox, oy, k);
    if (t >= 29) s += aware(ox, oy - 420 * k, t >= 30);
    if (t >= 37.5 && t < 39.8) { const pg = ramp(t, EV.page, EV.page + 0.6), o = ramp(t, 37.5, 37.9) * (1 - ramp(t, 39.5, 39.8));
      s += `<g opacity="${o}">` + book(ox, oy + 120 * k / 0.42 * 0.8, k * 1.0).replace('Q90,-140 200,-110 L190,60 Q90,40 0,170', `Q${lerp(90, -90, pg)},-140 ${lerp(200, -200, pg)},-110 L${lerp(190, -190, pg)},60 Q${lerp(90, -90, pg)},40 0,170`) + `</g>`; }
    if (t >= EV.tap - 0.3 && t < 37.2) { const sw = ramp(t, EV.tap, EV.tap + 0.4), o = ramp(t, EV.tap - 0.3, EV.tap) * (1 - ramp(t, 36.8, 37.2));
      s += `<g opacity="${o}" transform="translate(800,620) scale(0.62)">` + notifOff(0, 0, lang).replace('<circle cx="-26" cy="93" r="27"', `<rect x="-60" y="60" width="120" height="66" rx="33" fill="#4fc28a" opacity="${1 - sw}"/><circle cx="${lerp(26, -26, sw)}" cy="93" r="27"`) + `</g>`; }
    // 暫停：灰＋暫停符號＋靜音
    if (t >= 27 && t < 33.6) { const o = ramp(t, 27, 27.3) * (1 - ramp(t, 33.2, 33.6));
      s += `<g opacity="${o}"><rect width="${W}" height="${H}" fill="#5a5f6e" opacity="0.4"/><g transform="translate(960,150)"><rect x="-40" y="-40" width="26" height="80" rx="6" fill="#fff"/><rect x="14" y="-40" width="26" height="80" rx="6" fill="#fff"/></g></g>`; }
  } else {
    // 公園
    s += birdAt(cam, t) + leaves(t);
    const z = PK(t) - 10.5, [ox, oy0] = proj(cam, 0, 0, z), [, oy1] = proj(cam, 0, 1, z), k = cl((oy0 - oy1) * 0.0015, 0.2, 1.1);
    const walking = t < 50 || t >= 62, bob = walking ? Math.abs(Math.sin(t * 4)) * 26 * k / 0.42 : 0, oy = oy0 - 333 * k - bob;
    let state = "out", pose = walking ? (Math.sin(t * 4) > 0 ? "jump" : "idle") : "idle";
    if (t >= 45.5 && t < 50) state = "happy";
    if (sc === "viewer") { state = kind === "in" ? "in" : kind === "hold" ? "hold" : "out"; pose = kind === "in" ? "stretch" : "idle"; }
    if (sc === "end") { state = "happy"; pose = "wave"; }
    s += `<g opacity="${1 - ramp(t, 62, 62.6)}">` + octo(ox, oy, k, state, pose, fill) + aware(ox, oy - 420 * k, true) + `</g>`;
    if (t >= 45.5 && t < 62) { const o = ramp(t, 45.5, 46.2) * (1 - ramp(t, 61.5, 62));
      s += `<g opacity="${o}"><rect x="60" y="${sc === "viewer" ? 330 : 360}" width="960" height="190" rx="40" fill="#0b1030" opacity="0.45"/>` +
        txt(lang, 540, sc === "viewer" ? 410 : 440, T(lang, "如果你的人生是一座花園，", "If your life were a garden,"), lang === "zh" ? 50 : 44, "#fff6a8") +
        txt(lang, 540, sc === "viewer" ? 480 : 510, T(lang, "你今天正在讓什麼進入這座花園？", "what are you letting in today?"), lang === "zh" ? 50 : 44, "#fff6a8") + `</g>`; }
    if (sc === "viewer") s += `<g font-family="${lang === "zh" ? SANS : RND}"><rect x="200" y="540" width="680" height="64" rx="32" fill="#0b1030" opacity="0.55"/><text x="540" y="583" text-anchor="middle" font-size="32" font-weight="800" fill="${PINK}">${T(lang, "留言：你的花園想種什麼？", "Comment: what will you plant?")}</text></g>`;
    if (sc === "end") { const o = ramp(t, 62, 62.8), L = (zh, en, y, col = "#fff", size) => txt(lang, 540, y, T(lang, zh, en), size || (lang === "zh" ? 48 : 40), col, ramp(t, 62 + (y - 520) / 180, 62.8 + (y - 520) / 180));
      s += `<rect width="${W}" height="${H}" fill="#0b1030" opacity="${0.35 * o}"/><rect x="60" y="380" width="960" height="900" rx="48" fill="#0b1030" opacity="${0.6 * o}"/>` +
        L("走上人生的花路", "Walk your flower path", 500, PINK, lang === "zh" ? 64 : 54) + L("你每天看見什麼，聽見什麼，", "What you see and hear each day", 640) + L("都可能成為下一個選擇的起點。", "can start your next choice.", 710) +
        L("察覺，然後選擇。", "Notice, then choose.", 840, "#fff6a8") + L("讓好的聲音與畫面，", "Let good sounds and sights", 940) + L("帶你走上人生的花路。", "lead you down the flower path.", 1010) +
        L("給自己一分鐘，好好呼吸", "Give yourself one minute to breathe", 1210, "#fff", lang === "zh" ? 40 : 34); }
  }
  // 白光轉場（房間 → 公園）
  if (t >= EV.fade[0] && t < EV.fade[1]) { const u = (t - EV.fade[0]) / (EV.fade[1] - EV.fade[0]); s += `<rect width="${W}" height="${H}" fill="#fffaf0" opacity="${Math.sin(Math.PI * u)}"/>`; }
  // 三拍與四步驟
  if (sc !== "open" && sc !== "freeze" && sc !== "end") s += phaseBar(lang, t);
  if (sc === "freeze") s += steps(lang, t >= 29 ? [0, 1] : [0]);
  if (t >= 33.5 && t < 40.3) s += `<g transform="translate(0,90)">${steps(lang, kind === "in" ? [2] : [3])}</g>`;
  // 開場
  if (sc === "open") s += `<line x1="540" y1="0" x2="540" y2="${H}" stroke="#fff" stroke-width="6" opacity="0.8"/>` +
    txt(lang, 540, 1000, T(lang, "你正在吸收什麼", "What you take in"), lang === "zh" ? 72 : 60, "#fff", ramp(t, 0.1, 0.6)) + txt(lang, 540, 1100, T(lang, "就正在走向什麼", "is where you're heading"), lang === "zh" ? 72 : 60, "#fff", ramp(t, 0.5, 1.0));
  // 字幕
  const c = data.captions.find((c) => t >= c.a && t < c.b && c.a !== 45.5);
  if (c && sc !== "end" && sc !== "open") s += caption(lang, c[lang], 1800);
  s += `<text x="1040" y="60" text-anchor="end" font-family="${RND}" font-size="24" font-weight="800" letter-spacing="4" fill="#fff" opacity="0.7">FEELFUL</text>`;

  const bg = inPark ? "linear-gradient(180deg,#7fc4e8,#ffe6c8)" : mixC("#1b1f33", "#ffe6c8", day);
  const canvas = (pp, ll, dd, cc, ss, ph) => (
    <ThreeCanvas width={W} height={H} shadows gl={{ antialias: true, alpha: true }} camera={{ fov: 35, position: pp, near: 0.1, far: 200 }}>
      <Cam p={pp} l={ll} />
      {inPark ? <Park t={t} /> : <Room day={dd} curtain={cc} screen={ss} phone={ph} coffee={coffee} tread={tread} />}
    </ThreeCanvas>
  );
  return (
    <AbsoluteFill style={{ background: bg }}>
      {sc === "open" ? (
        <>
          <AbsoluteFill style={{ clipPath: "inset(0 540px 0 0)", background: "#1b1f33" }}>{canvas(p, l, 0, 0, 1, 0.15)}</AbsoluteFill>
          <AbsoluteFill style={{ clipPath: "inset(0 0 0 540px)", background: "#ffe6c8" }}>{canvas(p, l, 1, 1, 0, 0)}</AbsoluteFill>
        </>
      ) : canvas(p, l, day, curtain, screen, phone)}
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", left: 0, top: 0 }} dangerouslySetInnerHTML={{ __html: s }} />
      {sc === "end" && <Img src={staticFile("feelful/kit/logo-whitevisor.svg")} style={{ position: "absolute", left: 390, top: 1290, width: 300, opacity: ramp(t, 63.5, 64.3) }} />}
    </AbsoluteFill>
  );
};

export const flowerPathDur = Math.round(data.total * 30);
export const FlowerPathVideo: React.FC<{ lang?: "zh" | "en" }> = ({ lang = "zh" }) => {
  const f = useCurrentFrame(), { fps } = useVideoConfig();
  return <FlowerPathFrame t={f / fps} lang={lang} />;
};
export const FlowerPathAt: React.FC<{ at?: number; lang?: "zh" | "en" }> = ({ at = 10, lang = "zh" }) => <FlowerPathFrame t={at} lang={lang} />;
