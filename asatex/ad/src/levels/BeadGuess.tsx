// @ts-nocheck
// 〈猜猜我拼什麼〉3D 拼豆呼吸遊戲（11/13 用戶點子：吸氣挑一種顏色豆、吐氣放上拼豆板、觀眾猜最後的圖案）。
// 2.5D：桌面＋釘板＋拼豆是 3D（@remotion/three），色盤／標籤／Awaluz7 是 2D。圖案 beadpattern.json（asatex/beadguess/gen_pattern.py，原創錦鯉）。
// 顏色出場順序故意越晚越好猜：黑（眼睛）→深綠→淺綠（荷葉）→白（斑）→橘（魚身）→水色（全部填滿＝揭曉）。配樂：鋼琴（用戶 11/13）。
import React, { useMemo } from "react";
import { AbsoluteFill } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { W, H, caption, cue, tag } from "./OneBreath";
import { octo } from "./LampStory";
import P from "./beadpattern.json";

export const ORDER = ["K", "D", "G", "H", "O", "W"];
const NAME = { K: ["黑色", "Black"], D: ["深綠", "Dark green"], G: ["草綠", "Leaf green"], H: ["白色", "White"], O: ["橘色", "Orange"], W: ["水色", "Aqua"] };
const clamp = (x) => Math.max(0, Math.min(1, x));
const ease = (x) => { const u = clamp(x); return 0.5 - 0.5 * Math.cos(Math.PI * u); };
const L = (lang, zh, en) => (lang === "zh" ? zh : en);

// 每種顏色的豆子座標（由上往下掃，吐氣時照這順序落下）
const CELLS = (() => { const m = {}; ORDER.forEach((k) => (m[k] = [])); P.grid.forEach((row, r) => [...row].forEach((ch, c) => m[ch].push([c - (P.cols - 1) / 2, (P.rows - 1) / 2 - r]))); return m; })();

const Cam = () => { const { camera } = useThree(); camera.position.set(0, -26, 101); camera.lookAt(0, 0.6, 0); camera.updateMatrixWorld(); return null; };

const beadGeo = (() => { const pts = [[0.27, -0.3], [0.45, -0.3], [0.49, -0.24], [0.49, 0.24], [0.45, 0.3], [0.27, 0.3], [0.27, -0.3]].map(([x, y]) => new THREE.Vector2(x, y)); const g = new THREE.LatheGeometry(pts, 20); g.rotateX(Math.PI / 2); return g; })();
const pegGeo = new THREE.CylinderGeometry(0.16, 0.18, 0.5, 10).rotateX(Math.PI / 2);

// 一種顏色的豆子；prog 0→1＝落下進度（每顆錯開，像從上往下撒）
const Beads = ({ k, prog }) => {
  const cells = CELLS[k], n = cells.length;
  const ref = React.useRef();
  React.useLayoutEffect(() => {
    const m = new THREE.Matrix4(), q = new THREE.Quaternion();
    cells.forEach(([x, y], i) => {
      const s = (i / Math.max(1, n)) * 0.7, u = clamp((prog - s) / 0.3), z = 0.3 + (1 - ease(u)) * 9, sc = u > 0 ? 1 : 0.0001;
      q.setFromEuler(new THREE.Euler((1 - u) * 1.4 * Math.sin(i), (1 - u) * 1.1 * Math.cos(i * 1.7), 0));
      m.compose(new THREE.Vector3(x + (1 - u) * Math.sin(i * 2.3) * 0.8, y + (1 - u) * 2.5, z), q, new THREE.Vector3(sc, sc, sc));
      ref.current.setMatrixAt(i, m);
    });
    ref.current.instanceMatrix.needsUpdate = true;
  });
  return <instancedMesh ref={ref} args={[beadGeo, null, n]} castShadow receiveShadow><meshStandardMaterial color={P.colors[k]} roughness={0.42} metalness={0.02} /></instancedMesh>;
};
const Pegs = () => {
  const ref = React.useRef(), n = P.cols * P.rows;
  React.useLayoutEffect(() => { const m = new THREE.Matrix4(); let i = 0; for (let r = 0; r < P.rows; r++) for (let c = 0; c < P.cols; c++) { m.makeTranslation(c - (P.cols - 1) / 2, (P.rows - 1) / 2 - r, 0.1); ref.current.setMatrixAt(i++, m); } ref.current.instanceMatrix.needsUpdate = true; });
  return <instancedMesh ref={ref} args={[pegGeo, null, n]} receiveShadow><meshStandardMaterial color="#e3e8ee" roughness={0.3} transparent opacity={0.85} /></instancedMesh>;
};

// 2D：上方色盤（六碗豆子）
const palette = (lang, done, cur, lift) => {
  let s = ""; const x0 = 140, gap = 160, y = 190;
  ORDER.forEach((k, i) => {
    const x = x0 + i * gap, used = i < done, on = i === cur;
    s += `<g opacity="${used ? 0.35 : 1}">` + (on ? `<circle cx="${x}" cy="${y}" r="70" fill="none" stroke="#7fe3c4" stroke-width="7"/>` : "") +
      `<ellipse cx="${x}" cy="${y + 22}" rx="58" ry="22" fill="#000" opacity="0.18"/><path d="M${x - 58},${y - 6} Q${x},${y + 66} ${x + 58},${y - 6} Z" fill="#fdfdfb" stroke="#c9c7c0" stroke-width="3"/>` +
      Array.from({ length: 7 }, (_, j) => `<circle cx="${x - 36 + (j % 4) * 24 + (j > 3 ? 12 : 0)}" cy="${y - 4 - (j > 3 ? 12 : 0)}" r="11" fill="${P.colors[k]}" stroke="#0003" stroke-width="2"/><circle cx="${x - 36 + (j % 4) * 24 + (j > 3 ? 12 : 0)}" cy="${y - 4 - (j > 3 ? 12 : 0)}" r="4" fill="#0002"/>`).join("") +
      (used ? `<path d="M${x - 18},${y + 50} l12,12 l24,-26" stroke="#2c8a5a" stroke-width="8" fill="none" stroke-linecap="round"/>` : "") + `</g>`;
    if (on && lift > 0) // 吸氣：豆子從碗裡升起，往下飛向 Awaluz7
      s += Array.from({ length: 9 }, (_, j) => { const u = clamp(lift * 1.2 - j * 0.04), px = x + (200 - x) * ease(u) + Math.sin(j * 2.1) * 30, py = y - 30 + (1560 - y) * ease(u) - Math.sin(Math.PI * u) * 120 + j * 6; return `<circle cx="${px.toFixed(0)}" cy="${py.toFixed(0)}" r="12" fill="${P.colors[k]}" stroke="#0004" stroke-width="2"/>`; }).join("");
  });
  return s;
};
const badge = (lang, kind, n, total) => `<g font-family="Montserrat, PingFang TC, sans-serif"><rect x="60" y="300" width="250" height="110" rx="26" fill="#1f2230" opacity="0.72"/><rect x="60" y="300" width="250" height="110" rx="26" fill="none" stroke="${kind === "in" ? "#7fe3c4" : "#ff9ecf"}" stroke-width="4"/><text x="140" y="373" text-anchor="middle" font-size="44" font-weight="900" fill="#fff">${kind === "in" ? L(lang, "吸", "In") : L(lang, "吐", "Out")}</text><text x="250" y="378" text-anchor="middle" font-size="68" font-weight="900" fill="${kind === "in" ? "#7fe3c4" : "#ff9ecf"}">${n}</text></g>`;
const breathNo = (lang, i) => `<g font-family="Montserrat, PingFang TC, sans-serif"><rect x="770" y="300" width="250" height="110" rx="26" fill="#1f2230" opacity="0.72"/><text x="895" y="345" text-anchor="middle" font-size="28" font-weight="800" fill="#fff" opacity="0.8">${L(lang, "第幾口", "Breath")}</text><text x="895" y="392" text-anchor="middle" font-size="46" font-weight="900" fill="#fff6a8">${i} / 6</text></g>`;

// 分鏡：done＝已放好的顏色數；cur＝這口的顏色；ph＝in/out；u＝進度
const SHOTS = {
  1: { done: 0, cur: -1, ph: null, u: 0, face: "happy", cap: ["猜猜我拼什麼？吸氣挑一種顏色，吐氣放上去", "Guess what I'm making! In: pick a color. Out: place it"], cue: ["猜猜我拼什麼？", "Guess the picture!"] },
  2: { done: 0, cur: 0, ph: "in", u: 0.6, face: "in", cap: ["第 1 口・吸——挑黑色", "Breath 1 · In — pick black"] },
  3: { done: 1, cur: 0, ph: "out", u: 1, face: "out", cap: ["只有兩顆黑豆……你猜是什麼？", "Just two black beads… any guess?"], tag: ["留言你的第一個猜測", "Comment your first guess"] },
  4: { done: 3, cur: 2, ph: "out", u: 1, face: "out", cap: ["一圈一圈綠色……是池塘？", "Green circles… a pond?"] },
  5: { done: 4, cur: 3, ph: "out", u: 1, face: "ready", cap: ["白色碎片，漂在中間", "White pieces, floating in the middle"] },
  6: { done: 4, cur: 4, ph: "out", u: 0.55, face: "out", cap: ["吐——橘色來了，猜到了嗎？", "Out — here comes orange. Got it yet?"] },
  7: { done: 6, cur: 5, ph: "out", u: 1, face: "happy", cap: ["是錦鯉！你第幾口猜到？", "A koi! Which breath gave it away?"], cue: ["錦鯉！", "A koi!"] },
};

export const BeadGuessStill: React.FC<{ shot?: number; lang?: "zh" | "en" }> = ({ shot = 1, lang = "zh" }) => {
  const S = SHOTS[shot];
  const full = ORDER.slice(0, S.ph === "out" && S.u < 1 ? S.done : Math.max(S.done, 0));
  const falling = S.ph === "out" && S.u < 1 ? ORDER[S.cur] : null;
  const i = S.cur + 1, n = S.ph === "in" ? Math.min(4, Math.floor(S.u * 4) + 1) : Math.min(6, Math.floor(S.u * 6) + 1);
  const fg = palette(lang, S.ph === "in" || S.ph === null ? S.done : S.done, S.ph ? S.cur : -1, S.ph === "in" ? S.u : 0) +
    (S.ph ? badge(lang, S.ph, n) + breathNo(lang, i) : "") +
    octo(190, 1640, 0.26, S.face, S.ph === "out" ? "push" : "idle", S.ph === "in" ? 0.2 + 0.7 * S.u : S.ph === "out" ? 0.9 - 0.7 * S.u : 0.4) +
    (S.cue ? cue(lang, L(lang, ...S.cue), S.done === 6 ? 1700 : 1000, "#fff6a8") : "") + (S.tag ? tag(640, 1560, L(lang, ...S.tag), "#fff6a8") : "") +
    caption(lang, L(lang, ...S.cap), 1830) +
    `<text x="1040" y="60" text-anchor="end" font-family="Montserrat, Arial" font-size="24" font-weight="800" letter-spacing="4" fill="#fff" opacity="0.8">FEELFUL</text>` +
    `<text x="40" y="1900" font-family="Montserrat" font-size="22" font-weight="700" fill="#fff" opacity="0.6">${shot} / 7</text>`;
  return (
    <AbsoluteFill style={{ background: "#9d9c97" }}>
      <ThreeCanvas width={W} height={H} shadows gl={{ antialias: true }} camera={{ fov: 35, position: [0, -15, 50], near: 0.1, far: 300 }}>
        <Cam />
        <color attach="background" args={["#a4a39e"]} />
        <ambientLight intensity={0.7} />
        <hemisphereLight args={["#ffffff", "#7c7b76", 0.6]} />
        <directionalLight position={[-14, 18, 30]} intensity={2.2} castShadow shadow-mapSize={[2048, 2048]} shadow-camera-left={-30} shadow-camera-right={30} shadow-camera-top={30} shadow-camera-bottom={-30} />
        <mesh position={[0, 0, -0.35]} receiveShadow><planeGeometry args={[200, 200]} /><meshStandardMaterial color="#a8a7a2" roughness={1} /></mesh>
        <mesh position={[0, 0, -0.2]} receiveShadow castShadow><boxGeometry args={[P.cols + 1.2, P.rows + 1.2, 0.3]} /><meshStandardMaterial color="#cfd6de" roughness={0.25} transparent opacity={0.92} /></mesh>
        <Pegs />
        {full.map((k) => <Beads key={k} k={k} prog={1} />)}
        {falling && <Beads key={"f" + falling} k={falling} prog={S.u} />}
      </ThreeCanvas>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", left: 0, top: 0 }} dangerouslySetInnerHTML={{ __html: fg }} />
    </AbsoluteFill>
  );
};
