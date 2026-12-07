// @ts-nocheck
// 〈你正在吸收什麼，就正在走向什麼〉2.5D 試作（11/13 用戶：那 2.5D 畫面？）
// 想法：A 和 B 是「同一個 3D 房間」。A＝晚上、窗簾拉上、只有螢幕藍光；B＝Awaluz7 自己關掉通知、拉開窗簾，陽光照進來。
// 環境（房間、家具、公園）＝3D；章魚、螢幕上的 UI、字＝2D 疊在上面（用同一台相機投影，對得準）。
import React from "react";
import { AbsoluteFill } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { W, H, INK, SANS, RND, caption } from "./OneBreath";
import { T, octo, shotNo } from "./LampStory";

const PINK = "#ff9ecf";
// 每個鏡頭的相機（位置、看向）
const CAMS = {
  1: [[0.6, 3.0, 11.5], [0.6, 2.2, 0]], // A 停：下單
  2: [[1.0, 2.5, 9.5], [1.1, 2.0, 0]], // 暫停：推近
  3: [[-0.3, 3.4, 14.5], [-0.3, 2.3, 0]], // B 吸：同一個房間，陽光
  4: [[0, 2.2, 12], [0, 1.6, -10]], // 公園
};
const camFor = (shot) => { const [p, l] = CAMS[shot]; const c = new THREE.PerspectiveCamera(35, W / H, 0.1, 200); c.position.set(...p); c.lookAt(...l); c.updateMatrixWorld(); return c; };
const proj = (cam, x, y, z) => { const v = new THREE.Vector3(x, y, z).project(cam); return [(v.x + 1) / 2 * W, (1 - v.y) / 2 * H]; };
const Cam = ({ shot }) => { const { camera } = useThree(); const [p, l] = CAMS[shot]; camera.position.set(...p); camera.lookAt(...l); camera.updateProjectionMatrix(); camera.updateMatrixWorld(); return null; };

const Box = ({ p, s, c, e, ei = 1, r = [0, 0, 0], rough = 0.8, op = 1 }) => (
  <mesh position={p} rotation={r} castShadow receiveShadow>
    <boxGeometry args={s} />
    <meshStandardMaterial color={c} emissive={e || "#000000"} emissiveIntensity={e ? ei : 0} roughness={rough} transparent={op < 1} opacity={op} />
  </mesh>
);

// 房間：day＝false 是 A（晚上），true 是 B（白天）
const Room = ({ day }) => {
  const wall = day ? "#ffe6c8" : "#2c3354", floor = day ? "#d9b48a" : "#1e2236";
  return (
    <group>
      <Box p={[0, -0.05, 0]} s={[9, 0.1, 9]} c={floor} />
      <Box p={[0, 3.75, -3.6]} s={[9, 7.5, 0.1]} c={wall} />
      <Box p={[-4.4, 3.75, 0]} s={[0.1, 7.5, 9]} c={wall} />
      {/* 地毯 */}
      <mesh position={[0.2, 0.02, 1.2]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow><circleGeometry args={[1.7, 48]} /><meshStandardMaterial color={day ? "#ffc4dd" : "#3a2f52"} /></mesh>
      {/* 窗：玻璃（晚上深藍、白天天藍發光）＋窗框＋窗簾 */}
      <Box p={[-1.3, 4.4, -3.52]} s={[2.0, 2.4, 0.05]} c={day ? "#bfe8ff" : "#141a3a"} e={day ? "#bfe8ff" : "#202a5a"} ei={day ? 1.2 : 0.4} />
      <Box p={[-1.3, 4.4, -3.48]} s={[0.1, 2.4, 0.08]} c="#ffffff" />
      <Box p={[-1.3, 3.15, -3.45]} s={[2.3, 0.14, 0.2]} c="#ffffff" />
      {(day ? [[-2.6, 0.45], [0.0, 0.45]] : [[-1.82, 1.1], [-0.78, 1.1]]).map(([x, w], i) => (
        <Box key={i} p={[x, 4.4, -3.35]} s={[w, 3.0, 0.08]} c={day ? "#ffd1e4" : "#4a3f6e"} />
      ))}
      {!day && <mesh position={[-1.2, 5.2, -3.49]}><circleGeometry args={[0.25, 32]} /><meshBasicMaterial color="#e8e6c8" opacity={0.0} transparent /></mesh>}
      {/* 書桌＋螢幕＋手機 */}
      <Box p={[1.6, 1.0, -2.6]} s={[2.8, 0.12, 1.2]} c={day ? "#c08a5a" : "#4a3a3a"} />
      {[[0.35, -2.1], [2.85, -2.1], [0.35, -3.1], [2.85, -3.1]].map(([x, z], i) => <Box key={i} p={[x, 0.5, z]} s={[0.1, 1.0, 0.1]} c="#5a4a3a" />)}
      <Box p={[1.9, 2.0, -2.9]} s={[1.8, 1.15, 0.08]} c="#141a2e" e={day ? null : "#3a6aff"} ei={0.35} />
      <Box p={[1.9, 1.3, -2.9]} s={[0.12, 0.5, 0.12]} c="#333" />
      <Box p={[2.75, 1.08, -2.3]} s={[0.32, 0.03, 0.6]} c="#1c1f2b" e={day ? null : "#ffffff"} ei={0.5} r={[0, 0.3, 0]} />
      {/* 咖啡機（書桌左端） */}
      <Box p={[0.6, 1.41, -2.75]} s={[0.55, 0.7, 0.45]} c={day ? "#c98a5a" : "#4a3f3a"} />
      <mesh position={[0.6, 1.14, -2.42]}><cylinderGeometry args={[0.09, 0.07, 0.16, 20]} /><meshStandardMaterial color="#ffffff" /></mesh>
      {/* 跑步機（窗前，斜放） */}
      <group position={[-2.0, 0, 0.9]} rotation={[0, 0.35, 0]}>
        <Box p={[0, 0.15, 0]} s={[1.1, 0.3, 2.6]} c="#3a3f4c" rough={0.5} />
        <Box p={[0, 0.32, 0]} s={[0.9, 0.04, 2.3]} c="#22252e" />
        <Box p={[0, 1.2, -1.25]} s={[0.1, 1.8, 0.1]} c="#cfd3db" r={[0.2, 0, 0]} />
        <Box p={[0, 2.05, -1.4]} s={[0.8, 0.35, 0.15]} c="#2a2d38" e={day ? "#7fe3c4" : null} ei={0.4} />
      </group>
      {/* 盆栽 */}
      <mesh position={[3.2, 0.4, -1.6]} castShadow><cylinderGeometry args={[0.35, 0.28, 0.8, 24]} /><meshStandardMaterial color="#e8b48a" /></mesh>
      <mesh position={[3.2, 1.3, -1.6]} castShadow><icosahedronGeometry args={[0.65, 0]} /><meshStandardMaterial color={day ? "#5fae6a" : "#2f4a3a"} flatShading /></mesh>
      {/* 燈光 */}
      {day ? (
        <>
          <ambientLight intensity={0.9} color="#fff3e0" />
          <directionalLight position={[-4, 9, -8]} intensity={2.6} color="#fff0c8" castShadow shadow-mapSize={[1024, 1024]} />
          <pointLight position={[-1.3, 4.4, -2.6]} intensity={14} distance={8} color="#fff2b8" />
        </>
      ) : (
        <>
          <ambientLight intensity={0.25} color="#8090ff" />
          <pointLight position={[1.9, 2.2, -2.2]} intensity={16} distance={7} color="#5a8aff" />
          <pointLight position={[0.7, 1.4, -2.0]} intensity={3} distance={3} color="#ffffff" />
        </>
      )}
    </group>
  );
};

// 公園：小路往遠方、樹、花
const Park = () => {
  const trees = [[-3, -4], [3.2, -6], [-3.8, -12], [3.6, -15], [-2.6, -22], [2.8, -26]];
  const fl = Array.from({ length: 70 }, (_, i) => [((i * 37) % 13) / 13 * 5.5 + 1.0, -((i * 53) % 29) - 0.5, i % 2 ? 1 : -1]);
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[60, 80]} /><meshStandardMaterial color="#8cc97a" /></mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, -14]} receiveShadow><planeGeometry args={[1.8, 40]} /><meshStandardMaterial color="#efd9b8" /></mesh>
      {trees.map(([x, z], i) => (
        <group key={i} position={[x, 0, z]}>
          <mesh position={[0, 0.9, 0]} castShadow><cylinderGeometry args={[0.18, 0.24, 1.8, 12]} /><meshStandardMaterial color="#8a5a3a" /></mesh>
          <mesh position={[0, 2.4, 0]} castShadow><icosahedronGeometry args={[1.2, 0]} /><meshStandardMaterial color={i % 2 ? "#4f9a62" : "#5fae6a"} flatShading /></mesh>
        </group>
      ))}
      {fl.map(([d, z, side], i) => (
        <group key={i} position={[side * d, 0, z]}>
          <mesh position={[0, 0.2, 0]}><cylinderGeometry args={[0.02, 0.02, 0.4, 6]} /><meshStandardMaterial color="#3f8a4f" /></mesh>
          <mesh position={[0, 0.42, 0]} castShadow><sphereGeometry args={[0.13, 12, 12]} /><meshStandardMaterial color={i % 3 ? PINK : "#ffd1e4"} roughness={0.6} /></mesh>
          <mesh position={[0, 0.44, 0.1]}><sphereGeometry args={[0.05, 8, 8]} /><meshStandardMaterial color="#ffe28a" /></mesh>
        </group>
      ))}
      <mesh position={[6, 9, -40]}><sphereGeometry args={[2.2, 32, 32]} /><meshBasicMaterial color="#fff2b8" /></mesh>
      <ambientLight intensity={0.9} color="#fff3e0" />
      <directionalLight position={[6, 10, -12]} intensity={2.4} color="#fff0c8" castShadow shadow-mapSize={[1024, 1024]} />
    </group>
  );
};

// 2D：螢幕上的下單畫面（投影到 3D 螢幕四角）
const monitorUI = (cam, lang, gray) => {
  const [x0, y0] = proj(cam, 1.0, 2.57, -2.85), [x1, y1] = proj(cam, 2.8, 1.43, -2.85);
  const w = x1 - x0, h = y1 - y0, k = w / 660;
  const candles = Array.from({ length: 10 }, (_, i) => { const up = [1, 1, 0, 1, 1, 1, 0, 1, 1, 1][i], hh = 40 + ((i * 37) % 70), cy = 200 - i * 14;
    return `<rect x="${40 + i * 56}" y="${cy - hh / 2}" width="32" height="${hh}" rx="4" fill="${up ? "#4fc28a" : "#e0605a"}"/>`; }).join("");
  return `<g transform="translate(${x0},${y0}) scale(${k},${h / 520})" opacity="${gray ? 0.6 : 1}"><rect width="660" height="520" fill="#141a2e"/>${candles}
    <rect x="110" y="370" width="440" height="100" rx="50" fill="#4fc28a"/><text x="330" y="437" text-anchor="middle" font-family="${lang === "zh" ? SANS : RND}" font-size="50" font-weight="900" fill="#fff">${T(lang, "買進", "BUY")}</text>
    <circle cx="470" cy="455" r="40" fill="${PINK}" stroke="${INK}" stroke-width="6"/></g>`;
};
const glow = (x, y, r, col, o) => `<defs><radialGradient id="g${Math.round(x)}${Math.round(y)}"><stop offset="0" stop-color="${col}" stop-opacity="${o}"/><stop offset="1" stop-color="${col}" stop-opacity="0"/></radialGradient></defs><circle cx="${x}" cy="${y}" r="${r}" fill="url(#g${Math.round(x)}${Math.round(y)})"/>`;
const brows = (x, y, k) => `<g transform="translate(${x},${y}) scale(${k})"><path d="M-110,-70 L-30,-40 M110,-70 L30,-40" stroke="${INK}" stroke-width="16" stroke-linecap="round"/></g>`;
const word = (lang, txt, y, col = "#fff", fs = 52) => `<text x="540" y="${y}" text-anchor="middle" font-family="${lang === "zh" ? SANS : RND}" font-size="${lang === "zh" ? fs : fs * 0.85}" font-weight="800" fill="${col}" stroke="${INK}" stroke-width="8" paint-order="stroke">${txt}</text>`;

export const FlowerPath25D: React.FC<{ shot?: number; lang?: "zh" | "en" }> = ({ shot = 1, lang = "zh" }) => {
  const cam = camFor(shot);
  let s = "";
  if (shot === 1 || shot === 2) {
    s += monitorUI(cam, lang, shot === 2);
    const [px, py] = proj(cam, 0.9, 0, 0.8);
    const k = shot === 1 ? 0.42 : 0.62;
    s += octo(px, py - 140 * k / 0.42, k, shot === 1 ? "hold" : "shock", "idle", 0.8) + (shot === 1 ? brows(px, py - 140, k) : "");
    if (shot === 1) s += caption(lang, T(lang, "停住。觸手懸在「買進」上，猶豫、等待", "Hold. A tentacle hovers over BUY, waiting"), 1800);
    else s += `<rect width="${W}" height="${H}" fill="#5a5f6e" opacity="0.35"/>` + word(lang, T(lang, "「等等。」", "“Wait.”"), 420, "#fff6a8", 64) +
      word(lang, T(lang, "我現在聽見的是什麼？我正在看什麼？", "What am I hearing? What am I looking at?"), 1700, "#fff", 44) +
      caption(lang, T(lang, "這些聲音與畫面，正在把我帶向哪裡？", "Where are these sounds and sights taking me?"), 1800);
  }
  if (shot === 3) {
    const [wx, wy] = proj(cam, -1.3, 4.4, -3.5);
    s += glow(wx, wy, 420, "#fff2b8", 0.55);
    const [cx, cy] = proj(cam, 0.6, 1.95, -2.5);
    s += [-14, 0, 14].map((d) => `<path d="M${cx + d},${cy} q14,-30 0,-60" stroke="#fff" stroke-width="7" fill="none" stroke-linecap="round" opacity="0.85"/>`).join("") +
      `<text x="${cx}" y="${cy - 80}" text-anchor="middle" font-family="${lang === "zh" ? SANS : RND}" font-size="40" font-weight="900" fill="#fff" stroke="${INK}" stroke-width="8" paint-order="stroke">${T(lang, "嘶～", "Hiss~")}</text>`;
    const [tx, ty] = proj(cam, -2.4, 2.6, -0.3);
    s += `<text x="${tx}" y="${ty}" text-anchor="middle" font-family="${lang === "zh" ? SANS : RND}" font-size="40" font-weight="900" fill="#fff" stroke="${INK}" stroke-width="8" paint-order="stroke">${T(lang, "嗡嗡", "Whirr")}</text>`;
    const [px, py] = proj(cam, 0.6, 0, 1.4);
    s += octo(px, py - 150, 0.42, "in", "stretch", 0.8) + caption(lang, T(lang, "吸氣。關掉通知、拉開窗簾，陽光進來", "Inhale. Alerts off, curtains open, sunlight in"), 1800);
  }
  if (shot === 4) {
    const [px, py] = proj(cam, 0, 0, 4.5);
    s += octo(px, py - 140, 0.4, "out", "jump", 0.3) + caption(lang, T(lang, "吐氣。穿上運動鞋，走向公園", "Exhale. Running shoes on, out to the park"), 1800);
  }
  s += shotNo(shot, "2.5D");
  const bg = shot === 4 ? "linear-gradient(180deg,#7fc4e8,#ffe6c8)" : shot === 3 ? "#ffe6c8" : "#1b1f33";
  return (
    <AbsoluteFill style={{ background: bg }}>
      <ThreeCanvas width={W} height={H} shadows gl={{ antialias: true, alpha: true }} camera={{ fov: 35, position: CAMS[shot][0], near: 0.1, far: 200 }}>
        <Cam shot={shot} />
        {shot === 4 ? <Park /> : <Room day={shot === 3} />}
      </ThreeCanvas>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", left: 0, top: 0 }} dangerouslySetInnerHTML={{ __html: s }} />
    </AbsoluteFill>
  );
};
