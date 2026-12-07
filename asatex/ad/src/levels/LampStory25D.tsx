// @ts-nocheck
// 2.5D 試作（11/13 用戶：頻道風格可以 2.5D？燈塔用 3D，章魚維持 2D）。
// 環境（燈塔、小島、深溝岩石、燈泡、大泡泡）＝真 3D（@remotion/three，跟呼吸滑板同做法）；章魚家族、小泡泡、字＝2D SVG 疊在上面。
import React from "react";
import { AbsoluteFill } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import * as THREE from "three";
import { W, H, COL, caption, bubbles, squid } from "./OneBreath";
import { T, octo, counter, link, shotNo } from "./LampStory";

const PX = 101.6; // 相機 z=30、fov 35 → 每單位約 101.6 px
const wy = (py) => (960 - py) / PX, wx = (px) => (px - 540) / PX;
const PINK = "#ff9ecf", INKC = "#3b2466";

const Rock = ({ p, s = 1, c = "#1f3a52", r = 0 }) => (
  <mesh position={p} scale={s} rotation={[r, r * 1.7, r * 0.6]} castShadow receiveShadow>
    <icosahedronGeometry args={[1, 0]} /><meshStandardMaterial color={c} flatShading roughness={0.95} />
  </mesh>
);
const Lighthouse = ({ x, y, k = 1, lit }) => {
  const bands = [0, 1, 2, 3, 4, 5];
  return (
    <group position={[x, y, 0]} scale={k}>
      {bands.map((i) => (
        <mesh key={i} position={[0, 0.25 + i * 0.5, 0]} castShadow>
          <cylinderGeometry args={[0.62 - (i + 1) * 0.05, 0.62 - i * 0.05, 0.5, 32]} />
          <meshStandardMaterial color={i % 2 ? PINK : "#ffffff"} roughness={0.6} />
        </mesh>
      ))}
      <mesh position={[0, 3.05, 0]}><cylinderGeometry args={[0.52, 0.52, 0.1, 32]} /><meshStandardMaterial color={INKC} /></mesh>
      <mesh position={[0, 3.4, 0]}>
        <cylinderGeometry args={[0.3, 0.3, 0.6, 24]} />
        <meshStandardMaterial color={lit ? "#fff2a8" : "#33405e"} emissive={lit ? "#ffd75a" : "#000000"} emissiveIntensity={lit ? 2.2 : 0} transparent opacity={0.9} />
      </mesh>
      <mesh position={[0, 3.95, 0]} castShadow><coneGeometry args={[0.42, 0.5, 32]} /><meshStandardMaterial color={PINK} roughness={0.5} /></mesh>
      <mesh position={[0, 0.5, 0.56]}><boxGeometry args={[0.2, 0.36, 0.05]} /><meshStandardMaterial color={INKC} /></mesh>
      {lit && <pointLight position={[0, 3.4, 0.6]} color="#ffd75a" intensity={25} distance={9} />}
      {lit && [1, -1].map((d) => (
        <mesh key={d} position={[d * 3.2, 3.4, -0.5]} rotation={[0, 0, d * Math.PI / 2]}>
          <coneGeometry args={[0.9, 6, 32, 1, true]} />
          <meshBasicMaterial color="#fff2a8" transparent opacity={0.16} side={THREE.DoubleSide} depthWrite={false} blending={THREE.AdditiveBlending} />
        </mesh>
      ))}
      {/* 小島 */}
      <Rock p={[-0.5, -0.15, 0]} s={[1.1, 0.45, 0.8]} c="#6b5848" r={0.3} />
      <Rock p={[0.6, -0.2, 0.2]} s={[0.9, 0.4, 0.7]} c="#5a4a3e" r={0.8} />
    </group>
  );
};
// 燈泡：透明玻璃＋裡面發光的燈絲（3D 管子）＋銅座；黃色光暈用 2D 疊（halo）
const FIL = new THREE.CatmullRomCurve3([[-0.12, -0.18, 0], [-0.1, 0.12, 0], [-0.16, 0.34, 0], [0, 0.42, 0], [0.16, 0.34, 0], [0.1, 0.12, 0], [0.12, -0.18, 0]].map((v) => new THREE.Vector3(...v)));
const Lamp = ({ x, y, k = 1, glow = 0.3 }) => (
  <group position={[x, y, 0.5]} scale={k}>
    <mesh position={[0, 0.25, 0]}>
      <sphereGeometry args={[0.45, 32, 24]} />
      <meshPhysicalMaterial color="#fff1b0" emissive="#ffcf3a" emissiveIntensity={0.08 + glow * 0.25} transparent opacity={0.28} roughness={0.05} clearcoat={1} depthWrite={false} />
    </mesh>
    <mesh position={[0, 0.25, 0]}>
      <tubeGeometry args={[FIL, 48, 0.03, 8, false]} />
      <meshStandardMaterial color="#ffc23a" emissive="#ffa000" emissiveIntensity={0.8 + glow * 1.2} toneMapped={false} />
    </mesh>
    {[-0.12, 0.12].map((dx) => <mesh key={dx} position={[dx, -0.08, 0]}><cylinderGeometry args={[0.012, 0.012, 0.28, 6]} /><meshStandardMaterial color="#c9954a" /></mesh>)}
    {[0, 1, 2].map((i) => (
      <mesh key={i} position={[0, -0.28 - i * 0.14, 0]}><cylinderGeometry args={[0.24 - i * 0.02, 0.24 - i * 0.02, 0.12, 24]} /><meshStandardMaterial color={i % 2 ? "#b07c35" : "#d9a556"} metalness={0.7} roughness={0.35} /></mesh>
    ))}
    <pointLight position={[0, 0.3, 0.6]} color="#ffd75a" intensity={4 + glow * 30} distance={6 + glow * 6} />
  </group>
);
// 2D 黃色光暈（畫在 3D 前面、角色後面）：px,py＝燈泡玻璃中心
const halo = (px, py, r, glow) => `<defs><radialGradient id="hl${px}${py}"><stop offset="0" stop-color="#ffe04a" stop-opacity="${0.9 * glow}"/><stop offset="0.25" stop-color="#ffc828" stop-opacity="${0.75 * glow}"/><stop offset="0.6" stop-color="#ffb81e" stop-opacity="${0.3 * glow}"/><stop offset="1" stop-color="#ffa000" stop-opacity="0"/></radialGradient></defs><circle cx="${px}" cy="${py}" r="${r}" fill="url(#hl${px}${py})" />`;
const Bubble = ({ x, y, r }) => (
  <mesh position={[x, y, 0.5]}>
    <sphereGeometry args={[r, 48, 32]} />
    <meshPhysicalMaterial color="#e8f7ff" transparent opacity={0.06} roughness={0.05} clearcoat={1} clearcoatRoughness={0} depthWrite={false} side={THREE.DoubleSide} />
  </mesh>
);
const Surface = ({ y }) => (
  <mesh position={[0, y, -2]}><boxGeometry args={[40, 0.18, 20]} /><meshStandardMaterial color="#9fe0f0" transparent opacity={0.7} /></mesh>
);
// 深溝：左右兩排岩石
const Trench = ({ top }) => (
  <group>
    {[0, 1, 2, 3, 4].map((i) => <Rock key={"l" + i} p={[-4.6 + i * 0.35, top - i * 1.6, -0.5]} s={[1.6, 1.1, 1.2]} c={i % 2 ? "#1a3149" : "#22405a"} r={i * 0.7} />)}
    {[0, 1, 2, 3, 4].map((i) => <Rock key={"r" + i} p={[4.6 - i * 0.35, top - 0.4 - i * 1.6, -0.5]} s={[1.6, 1.1, 1.2]} c={i % 2 ? "#22405a" : "#1a3149"} r={i * 0.9 + 0.4} />)}
    <Rock p={[0, -9.6, -0.5]} s={[4, 0.8, 1.5]} c="#132637" r={0.2} />
  </group>
);

const Scene = ({ shot }) => (
  <>
    <ambientLight intensity={0.55} />
    <hemisphereLight args={["#cfefff", "#0b2236", 0.9]} />
    <directionalLight position={[-5, 8, 12]} intensity={2.4} castShadow />
    {shot === 2 && <>
      <Lighthouse x={wx(470)} y={wy(420) + 0.1} k={0.85} lit={false} />
      <Trench top={wy(1150)} />
      <Lamp x={0} y={wy(1560)} k={0.9} glow={0.3} />
    </>}
    {shot === 6 && <>
      <Lighthouse x={0} y={wy(360) + 0.1} k={0.75} lit />
      <Bubble x={0} y={wy(790)} r={2.2} />
      <Lamp x={0} y={wy(790)} k={1.9} glow={1} />
    </>}
  </>
);

const BG = { 2: 420, 6: 360 };
export const LampStory25D: React.FC<{ shot?: number; lang?: "zh" | "en" }> = ({ shot = 6, lang = "zh" }) => {
  const surf = BG[shot];
  let s = "";
  if (shot === 2) s = halo(540, Math.round(1560 - 0.25 * 0.9 * PX), 170, 0.6) + octo(540, 1080, 0.3, "shock", "idle", 0.5) + counter(lang, T(lang, "日出", "Sunrise"), "6:00") +
    caption(lang, T(lang, "燈塔的燈泡掉進深溝了。天亮前要送回去！", "The lamp fell into the trench. Lift it before dawn!"), 1800);
  if (shot === 6) s = halo(540, Math.round(790 - 0.25 * 1.9 * PX), 300, 1) + `<circle cx="540" cy="790" r="224" fill="none" stroke="#e8f7ff" stroke-width="5" opacity="0.9"/><path d="M380,690 A170,170 0 0 1 470,610" stroke="#fff" stroke-width="16" fill="none" stroke-linecap="round" opacity="0.9"/>` + Array.from({ length: 4 }, (_, i) => bubbles(240 + i * 200, 1260, 5)).join("") +
    [["mini", 180], ["squid", 380], ["octo", 620], ["reef", 860]].map(([id, x]) => id === "octo" ? octo(x - 40, 1450, 0.26, "out", "push", 0.3) : squid(id, x, 1450, 0.26, "out", 0.3)).join("") +
    link(210, 360, 1540) + link(410, 560, 1540) + link(640, 840, 1540) + counter(lang, T(lang, "全家一起", "Together"), "8 s", "#fff6a8") +
    caption(lang, T(lang, "勾起觸手，全家一起吐一口長長的氣", "Tentacles linked — all breathe out together"), 1800);
  s += shotNo(shot, "2.5D");
  const sky = shot === 6 ? "#1b1f4a, #d98bb5" : "#1b1f4a, #d98bb5";
  return (
    <AbsoluteFill style={{ background: `linear-gradient(180deg, #1b1f4a 0px, #d98bb5 ${surf}px, #3f8fb0 ${surf}px, #1d4d6e ${surf + 700}px, ${shot === 2 ? "#081a2e" : "#10304a"} 1920px)` }}>
      <svg width={W} height={H} style={{ position: "absolute" }} dangerouslySetInnerHTML={{ __html: `<defs><linearGradient id="r25" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e8fbff" stop-opacity="0.2"/><stop offset="1" stop-color="#e8fbff" stop-opacity="0"/></linearGradient></defs>` + [[180, 130], [520, 180], [880, 150]].map(([x, w]) => `<path d="M${x - w / 2},${surf + 20} L${x + w / 2},${surf + 20} L${x + w * 1.3 + 80},${H} L${x - w * 0.4 + 80},${H} Z" fill="url(#r25)"/>`).join("") }} />
      <ThreeCanvas width={W} height={H} shadows gl={{ antialias: true, alpha: true }} camera={{ fov: 35, position: [0, 0, 30], near: 0.1, far: 200 }}>
        <Scene shot={shot} />
      </ThreeCanvas>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", left: 0, top: 0 }} dangerouslySetInnerHTML={{ __html: s }} />
    </AbsoluteFill>
  );
};
export { Rock, Lighthouse, Lamp, Bubble, halo, PX };
