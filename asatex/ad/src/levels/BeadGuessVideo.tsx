// @ts-nocheck
// 〈猜猜我拼什麼〉系列影片（11/13 用戶「做成影片」＋「這種拼豆可以做一系列」）。
// 時間軸＋圖案 beadguess.json（asatex/beadguess/gen_bead.py N）；聲音 sound_bead.py（招牌吸／吐聲＋鋼琴＋豆子落板聲）。
// 2.5D：桌面／釘板／拼豆 3D，色盤／數拍／Awaluz7／字幕 2D。分鏡版 BeadGuess.tsx。
import React from "react";
import { AbsoluteFill, Img, staticFile, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { W, H, caption, cue, tag } from "./OneBreath";
import { octo } from "./LampStory";
import data from "./beadguess.json";

const FPS = 30, TOTAL = data.total, P = data.pattern, BR = data.breaths, CAP = data.captions, ORDER = data.order, R0 = data.reveal, END = data.end;
export const beadGuessDur = () => Math.round(TOTAL * FPS);
const clamp = (x) => Math.max(0, Math.min(1, x));
const ease = (x) => { const u = clamp(x); return 0.5 - 0.5 * Math.cos(Math.PI * u); };
const lerp = (a, b, u) => a + (b - a) * u;
const L = (lang, zh, en) => (lang === "zh" ? zh : en);

const CELLS = (() => { const m = {}; ORDER.forEach((k) => (m[k] = [])); P.grid.forEach((row, r) => [...row].forEach((ch, c) => m[ch] && m[ch].push([c - (P.cols - 1) / 2, (P.rows - 1) / 2 - r]))); return m; })();
// 揭曉時的波從主角的眼睛那裡擴散出去
const EYE = data.pattern.grid.length === 40 && CELLS.K ? CELLS.K[0] : [0, 0];

const Cam = ({ z }) => { const { camera } = useThree(); camera.position.set(0, -26 * z / 101, z); camera.lookAt(0, 0.6, 0); camera.updateMatrixWorld(); return null; };
const beadGeo = (() => { const pts = [[0.27, -0.3], [0.45, -0.3], [0.49, -0.24], [0.49, 0.24], [0.45, 0.3], [0.27, 0.3], [0.27, -0.3]].map(([x, y]) => new THREE.Vector2(x, y)); const g = new THREE.LatheGeometry(pts, 20); g.rotateX(Math.PI / 2); return g; })();
const pegGeo = new THREE.CylinderGeometry(0.16, 0.18, 0.5, 10).rotateX(Math.PI / 2);

const Beads = ({ k, prog, wave }) => {
  const cells = CELLS[k], n = cells.length, ref = React.useRef();
  React.useLayoutEffect(() => {
    const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), v = new THREE.Vector3(), s3 = new THREE.Vector3();
    cells.forEach(([x, y], i) => {
      const s = (i / Math.max(1, n)) * 0.7, u = clamp((prog - s) / 0.3), sc = u > 0 ? 1 : 0.0001;
      const d = Math.hypot(x - EYE[0], y - EYE[1]), wv = wave > 0 ? 0.7 * Math.exp(-((d - wave * 14) ** 2) / 6) : 0;
      e.set((1 - u) * 1.4 * Math.sin(i), (1 - u) * 1.1 * Math.cos(i * 1.7), 0); q.setFromEuler(e);
      v.set(x + (1 - u) * Math.sin(i * 2.3) * 0.8, y + (1 - u) * 2.5, 0.3 + (1 - ease(u)) * 9 + wv); s3.set(sc, sc, sc);
      m.compose(v, q, s3); ref.current.setMatrixAt(i, m);
    });
    ref.current.instanceMatrix.needsUpdate = true;
  });
  return <instancedMesh ref={ref} args={[beadGeo, null, n]} castShadow receiveShadow><meshStandardMaterial color={P.colors[k]} roughness={0.42} metalness={0.02} /></instancedMesh>;
};
const Pegs = () => {
  const ref = React.useRef(), n = P.cols * P.rows;
  React.useLayoutEffect(() => { const m = new THREE.Matrix4(); let i = 0; for (let r = 0; r < P.rows; r++) for (let c = 0; c < P.cols; c++) { m.makeTranslation(c - (P.cols - 1) / 2, (P.rows - 1) / 2 - r, 0.1); ref.current.setMatrixAt(i++, m); } ref.current.instanceMatrix.needsUpdate = true; });
  return <instancedMesh ref={ref} args={[pegGeo, null, n]} receiveShadow><meshStandardMaterial color={data.peg || "#e3e8ee"} roughness={0.3} transparent opacity={0.85} /></instancedMesh>;
};

// 2D：色盤（六碗），吸氣時這碗亮起、豆子分散成弧線飛向 Awaluz7
const BX = (i) => 540 + (i - (ORDER.length - 1) / 2) * 160, BY = 190, OX = 190, OY = 1640;
const palette = (done, cur, lift) => {
  let s = "";
  ORDER.forEach((k, i) => {
    const x = BX(i), y = BY, used = i < done, on = i === cur;
    s += `<g opacity="${used ? 0.35 : 1}">` + (on ? `<circle cx="${x}" cy="${y}" r="70" fill="none" stroke="#7fe3c4" stroke-width="7"/>` : "") +
      `<ellipse cx="${x}" cy="${y + 22}" rx="58" ry="22" fill="#000" opacity="0.18"/><path d="M${x - 58},${y - 6} Q${x},${y + 66} ${x + 58},${y - 6} Z" fill="#fdfdfb" stroke="#c9c7c0" stroke-width="3"/>` +
      Array.from({ length: 7 }, (_, j) => { const cx = x - 36 + (j % 4) * 24 + (j > 3 ? 12 : 0), cy = y - 4 - (j > 3 ? 12 : 0); return `<circle cx="${cx}" cy="${cy}" r="11" fill="${P.colors[k]}" stroke="#0003" stroke-width="2"/><circle cx="${cx}" cy="${cy}" r="4" fill="#0002"/>`; }).join("") +
      (used ? `<path d="M${x - 18},${y + 50} l12,12 l24,-26" stroke="#2c8a5a" stroke-width="8" fill="none" stroke-linecap="round"/>` : "") + `</g>`;
    if (on && lift > 0 && lift < 1.15)
      s += Array.from({ length: 12 }, (_, j) => {
        const u = clamp((lift - j * 0.05) / 0.55), side = (j % 2 ? 1 : -1) * (18 + (j % 5) * 14), bow = 160 + (j % 4) * 40;
        const px = lerp(x, OX + 40 + (j % 3) * 20, ease(u)) + Math.sin(Math.PI * u) * side, py = lerp(y, OY - 120, ease(u)) - Math.sin(Math.PI * u) * bow * 0.2;
        return u > 0 && u < 1 ? `<circle cx="${px.toFixed(0)}" cy="${py.toFixed(0)}" r="12" fill="${P.colors[k]}" stroke="#0004" stroke-width="2"/>` : "";
      }).join("");
  });
  return s;
};
const badge = (lang, kind, n) => `<g font-family="Montserrat, PingFang TC, sans-serif"><rect x="60" y="300" width="250" height="110" rx="26" fill="#1f2230" opacity="0.72"/><rect x="60" y="300" width="250" height="110" rx="26" fill="none" stroke="${kind === "in" ? "#7fe3c4" : "#ff9ecf"}" stroke-width="4"/><text x="140" y="373" text-anchor="middle" font-size="44" font-weight="900" fill="#fff">${kind === "in" ? L(lang, "吸", "In") : L(lang, "吐", "Out")}</text><text x="250" y="378" text-anchor="middle" font-size="68" font-weight="900" fill="${kind === "in" ? "#7fe3c4" : "#ff9ecf"}">${n}</text></g>`;
const breathNo = (lang, i) => `<g font-family="Montserrat, PingFang TC, sans-serif"><rect x="770" y="300" width="250" height="110" rx="26" fill="#1f2230" opacity="0.72"/><text x="895" y="345" text-anchor="middle" font-size="28" font-weight="800" fill="#fff" opacity="0.8">${L(lang, "第幾口", "Breath")}</text><text x="895" y="392" text-anchor="middle" font-size="46" font-weight="900" fill="#fff6a8">${i} / ${ORDER.length}</text></g>`;

export const BeadGuessVideo: React.FC<{ lang?: "zh" | "en"; at?: number }> = ({ lang = "zh", at }) => {
  const frame = useCurrentFrame(), t = at ?? frame / FPS;
  const cur = BR.find((b) => t >= b.a && t < b.b), ph = cur ? (t < cur.m ? "in" : "out") : null;
  const done = BR.filter((b) => t >= b.b).length;
  const u = cur ? (ph === "in" ? (t - cur.a) / (cur.m - cur.a) : (t - cur.m) / (cur.b - cur.m)) : 0;
  const placed = ORDER.slice(0, done), falling = ph === "out" ? cur.k : null;
  const wave = t >= R0 ? (t - R0) / 3 : 0, camZ = lerp(101, 93, ease((t - R0) / 4));
  const face = t >= R0 ? (Math.floor(t * 2) % 7 === 0 ? "out" : "happy") : ph === "in" ? "in" : ph === "out" ? "out" : t % 3.4 < 0.15 ? "out" : "ready";
  const fill = ph === "in" ? 0.2 + 0.75 * ease(u) : ph === "out" ? 0.95 - 0.75 * ease(u) : 0.4;
  const cnt = ph === "in" ? Math.min(4, Math.floor(u * 4) + 1) : Math.min(6, Math.floor(u * 6) + 1);
  const cap = CAP.find((c) => t >= c.a && t < c.b), co = cap ? Math.min(clamp((t - cap.a) / 0.3), clamp((cap.b - t) / 0.3)) : 0;
  const endO = clamp((t - END) / 0.6);
  let fg = palette(done, cur ? cur.i : -1, ph === "in" ? u * 1.1 : 0);
  if (ph) fg += badge(lang, ph, cnt) + breathNo(lang, cur.i + 1);
  fg += octo(OX, OY, 0.26, face, ph === "out" ? "push" : t >= R0 ? "wave" : "idle", fill);
  if (t < data.intro) fg += `<g opacity="${clamp((t - 0.4) / 0.5)}">${cue(lang, L(lang, "猜猜我拼什麼？", "Guess the picture!"), 1000, "#fff6a8")}</g>`;
  if (BR[0] && t >= BR[0].m + 2 && t < BR[0].b) fg += `<g opacity="${clamp((t - BR[0].m - 2) / 0.4) * clamp((BR[0].b - t) / 0.3)}">${tag(640, 1560, L(lang, "留言你的第一個猜測", "Comment your first guess"), "#fff6a8")}</g>`;
  if (t >= R0 && t < END) fg += `<g opacity="${clamp((t - R0 - 0.5) / 0.5)}">${cue(lang, L(lang, data.answer[0] + "！", data.answer[1] + "!"), 1700, "#fff6a8")}</g>`;
  if (cap && t < END) fg += `<g opacity="${co.toFixed(2)}">${caption(lang, cap[lang], 1830)}</g>`;
  fg += `<text x="1040" y="60" text-anchor="end" font-family="Montserrat, Arial" font-size="24" font-weight="800" letter-spacing="4" fill="#fff" opacity="0.8">FEELFUL</text>`;
  // 片尾卡
  if (endO > 0) fg += `<g opacity="${endO.toFixed(2)}"><rect width="${W}" height="${H}" fill="#1f2230" opacity="0.86"/>` +
    `<text x="540" y="560" text-anchor="middle" font-family="Montserrat, PingFang TC, sans-serif" font-size="${lang === "zh" ? 70 : 60}" font-weight="900" fill="#fff6a8">${L(lang, "猜猜我拼什麼", "Guess the Picture")}</text>` +
    `<text x="540" y="640" text-anchor="middle" font-family="Montserrat, PingFang TC, sans-serif" font-size="40" font-weight="800" fill="#fff" opacity="0.85">EP${data.ep} · ${L(lang, data.answer[0], data.answer[1])}</text>` +
    `<text x="540" y="1180" text-anchor="middle" font-family="Montserrat, PingFang TC, sans-serif" font-size="${lang === "zh" ? 44 : 38}" font-weight="800" fill="#fff">${L(lang, "下一張圖，下次一起猜", "New picture next time — guess with us")}</text>` +
    `<text x="540" y="1640" text-anchor="middle" font-family="Montserrat, PingFang TC, sans-serif" font-size="${lang === "zh" ? 40 : 34}" font-weight="700" fill="#fff" opacity="0.85">Feelful · ${L(lang, "給自己一分鐘，好好呼吸", "Give yourself one minute to breathe")}</text></g>`;
  const dark = Math.max(1 - ease(t / 0.6), ease((t - TOTAL + 1) / 1));
  if (dark > 0.001) fg += `<rect width="${W}" height="${H}" fill="#14151c" opacity="${dark.toFixed(3)}"/>`;
  return (
    <AbsoluteFill style={{ background: data.table || "#9d9c97" }}>
      <ThreeCanvas width={W} height={H} shadows gl={{ antialias: true }} camera={{ fov: 35, position: [0, -26, 101], near: 0.1, far: 300 }}>
        <Cam z={camZ} />
        <color attach="background" args={[data.table || "#a4a39e"]} />
        <ambientLight intensity={0.7} />
        <hemisphereLight args={["#ffffff", "#7c7b76", 0.6]} />
        <directionalLight position={[-14, 18, 30]} intensity={2.2} castShadow shadow-mapSize={[2048, 2048]} shadow-camera-left={-30} shadow-camera-right={30} shadow-camera-top={30} shadow-camera-bottom={-30} />
        <mesh position={[0, 0, -0.35]} receiveShadow><planeGeometry args={[200, 200]} /><meshStandardMaterial color={data.table || "#a8a7a2"} roughness={1} /></mesh>
        <mesh position={[0, 0, -0.2]} receiveShadow castShadow><boxGeometry args={[P.cols + 1.2, P.rows + 1.2, 0.3]} /><meshStandardMaterial color={data.board || "#cfd6de"} roughness={0.25} transparent opacity={0.92} /></mesh>
        <Pegs />
        {placed.map((k) => <Beads key={k} k={k} prog={1} wave={wave} />)}
        {falling && <Beads key={"f" + falling} k={falling} prog={u} wave={0} />}
      </ThreeCanvas>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", left: 0, top: 0 }} dangerouslySetInnerHTML={{ __html: fg }} />
      {endO > 0 && <Img src={staticFile("feelful/kit/logo-whitevisor.svg")} style={{ position: "absolute", left: 390, top: 760, width: 300, opacity: endO }} />}
    </AbsoluteFill>
  );
};
