// FeelFul《CalmQuest》LV.14 漢堡店經營 Burger Shop（2026-10-20 用戶提案，參考等角俯視經營遊戲）。
// ★v2（用戶改）：店裡 2 桌客人。吸 4＝端漢堡從廚房走到客人桌送餐；停 4＝站著領錢；吐 6＝走回廚房放錢、拿下一個漢堡；
//   下一輪吸氣換送另一桌。（下面 v1「錢變餐桌」的說明已停用）
//   吸 4：章魚走到地上有錢的那一格
//   停 4：章魚不動，錢變成一張餐桌＋兩張椅子
//   吐 6：章魚左右張望找下一筆錢；客人走進來坐到新餐桌吃漢堡
// 吸4停4吐6，3 輪蓋 3 張桌子，開場 3＋3×14＝45 秒。
// BurgerSheet＝三格確認圖；BurgerShop（BurgerShop／BurgerShopEN）＝正式版 53.5 秒。
import React from "react";
import { AbsoluteFill, Audio, interpolate, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { clamp } from "./Nochebuena";
import { OctoV2 } from "./OctoV2";
import { BigText, FPS, RND, SANS, sec } from "./FeelFul";
import { Fireworks } from "./Halloween";

const INK = "#3b2466";
const C = "#e8762a";
// 等角座標：格子 (gx,gy) → 畫面
export const ISO_W = 105, ISO_H = 60, ISO_X = 540, ISO_Y = 640;
export const iso = (gx: number, gy: number, z = 0) => ({ x: ISO_X + (gx - gy) * ISO_W, y: ISO_Y + (gx + gy) * ISO_H - z });
const poly = (pts: { x: number; y: number }[]) => pts.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(" ");
const cell = (gx: number, gy: number, s = 1) => [iso(gx, gy), iso(gx + s, gy), iso(gx + s, gy + s), iso(gx, gy + s)];
export const N = 8; // 地板 8×8 格
// 三張桌子的位置（也是錢出現的位置）
// ★畫面放大 1.5 倍（ZOOM），角色要在 y≤1480：格子 gx+gy 不超過約 7
export const SPOTS: [number, number][] = [[4.2, 2.4], [1.6, 4.6], [2.9, 3.5]];
export const OCTO_HOME: [number, number] = [2.4, 2.2];
export const ZOOM = "translate(540,1000) scale(1.5) translate(-540,-800)";

// 店面：牆＋廚房磁磚＋木地板＋烤爐＋漢堡架＋櫃檯
export const Shop: React.FC<{ f: number }> = ({ f }) => (
  <g>
    <rect width={1080} height={1920} fill="#bfe6f5" />
    {/* 後面兩道牆 */}
    <polygon points={poly([iso(0, 0), iso(N, 0), iso(N, 0, 120), iso(0, 0, 120)])} fill="#ffd9d2" stroke="#e8a99a" strokeWidth={5} />
    <polygon points={poly([iso(0, 0), iso(0, N), iso(0, N, 120), iso(0, 0, 120)])} fill="#ffe6df" stroke="#e8a99a" strokeWidth={5} />
    {Array.from({ length: N * N }, (_, i) => {
      const gx = i % N, gy = Math.floor(i / N), kitchen = gy < 2;
      return <polygon key={i} points={poly(cell(gx, gy))} fill={kitchen ? ((gx + gy) % 2 ? "#eef2f6" : "#e2e8ef") : (gx % 2 ? "#e9a86a" : "#e29d5d")} stroke={kitchen ? "#cfd8e2" : "#c9824a"} strokeWidth={2} />;
    })}
    {/* 烤爐 */}
    <g transform={`translate(${iso(1, 0.7).x},${iso(1, 0.7).y})`}>
      <polygon points="-60,0 0,-34 60,0 0,34" fill="#5a5f6e" transform="translate(0,-70)" />
      <rect x={-60} y={-70} width={120} height={70} fill="#7a8090" />
      {[-24, 0, 24].map((x, i) => <ellipse key={i} cx={x} cy={-72} rx={14} ry={8} fill="#e0453a" opacity={0.7 + 0.3 * Math.sin(f / 6 + i)} />)}
    </g>
    {/* 漢堡架 */}
    <g transform={`translate(${iso(2.6, 0.6).x},${iso(2.6, 0.6).y})`}>
      <polygon points="-56,0 0,-30 56,0 0,30" fill="#c9ced8" />
      {[[-18, -10], [16, -18], [0, 8]].map(([x, y], i) => <g key={i} transform={`translate(${x},${y - 10})`}><ellipse rx={18} ry={9} fill="#e8a040" /><rect x={-17} y={-2} width={34} height={6} fill="#6b3a1a" /><ellipse cy={-8} rx={18} ry={10} fill="#f2b04a" /></g>)}
    </g>
    {/* 櫃檯 */}
    <g>
      <polygon points={poly([iso(0.3, 1.6, 50), iso(2.2, 1.6, 50), iso(2.2, 2.1, 50), iso(0.3, 2.1, 50)])} fill="#a0643a" />
      <polygon points={poly([iso(0.3, 2.1, 50), iso(2.2, 2.1, 50), iso(2.2, 2.1), iso(0.3, 2.1)])} fill="#86502c" />
      <polygon points={poly([iso(2.2, 1.6, 50), iso(2.2, 2.1, 50), iso(2.2, 2.1), iso(2.2, 1.6)])} fill="#6f4122" />
    </g>
  </g>
);

// 地上的錢（白框菱形＋鈔票＋金額）
export const MoneySpot: React.FC<{ g: [number, number]; f: number; k?: number }> = ({ g, f, k = 1 }) => {
  const p = iso(g[0], g[1]);
  return (
    <g transform={`translate(${p.x},${p.y}) scale(${k})`} opacity={k}>
      <polygon points="-110,0 0,-62 110,0 0,62" fill="#7a4a2a" stroke="#fff" strokeWidth={10} strokeLinejoin="round" />
      <g transform={`translate(0,${-6 + Math.sin(f / 8) * 4}) rotate(-20)`}>
        <rect x={-38} y={-20} width={76} height={40} rx={6} fill="#7fd36a" stroke="#2f8a3a" strokeWidth={4} />
        <circle r={11} fill="#2f8a3a" /><text x={0} y={6} textAnchor="middle" fontFamily={RND} fontWeight={900} fontSize={16} fill="#bff0a8">$</text>
      </g>
      <text x={34} y={42} fontFamily={RND} fontWeight={900} fontSize={34} fill="#fff">10</text>
    </g>
  );
};

// 椅子（等角：座位菱形＋四腳＋椅背），原點在地上；back＝椅背在左(-1)或右(1)
const Chair: React.FC<{ back: number }> = ({ back }) => (
  <g>
    {[[-22, 0], [22, 0], [0, -12], [0, 12]].map(([x, y], i) => <rect key={i} x={x - 3} y={y - 40} width={6} height={40} fill="#3f7a3a" />)}
    <polygon points="-34,-40 0,-59 34,-40 0,-21" fill="#5fb85a" stroke="#3f7a3a" strokeWidth={4} strokeLinejoin="round" />
    <polygon points={back < 0 ? "-34,-40 0,-59 0,-109 -34,-90" : "0,-21 34,-40 34,-90 0,-71"} fill="#4ea84a" stroke="#3f7a3a" strokeWidth={4} strokeLinejoin="round" />
  </g>
);

// 餐桌＋兩張椅子（k＝蓋到哪裡 0..1，從地上長出來）；guest＝後面那張椅子坐著客人
export const Table: React.FC<{ g: [number, number]; k?: number; burger?: boolean; guest?: boolean; f?: number }> = ({ g, k = 1, burger = false, guest = false, f = 0 }) => {
  const p = iso(g[0], g[1]);
  const h = 70 * k;
  return (
    <g transform={`translate(${p.x},${p.y})`} opacity={Math.min(1, k * 2)}>
      <g transform={`translate(-88,-28) scale(${k})`}><Chair back={-1} /></g>
      {guest && <g transform="translate(-88,-68)"><Guest f={f} sit /></g>}
      <rect x={-6} y={-h} width={12} height={h} fill="#6f4122" />
      <polygon points={`-70,${-h} 0,${-h - 40} 70,${-h} 0,${-h + 40}`} fill="#b07446" stroke="#86502c" strokeWidth={5} />
      {burger && <g transform={`translate(0,${-h - 14})`}><ellipse rx={20} ry={10} fill="#e8a040" /><rect x={-19} y={-2} width={38} height={6} fill="#6b3a1a" /><ellipse cy={-8} rx={20} ry={11} fill="#f2b04a" /></g>}
      <g transform={`translate(88,40) scale(${k})`}><Chair back={1} /></g>
    </g>
  );
};

// 客人（藍色圓圓小人），原點在腳底；walk＝走路擺動
export const Guest: React.FC<{ f: number; walk?: boolean; sit?: boolean; c?: string }> = ({ f, walk = false, sit = false, c = "#6fa8e8" }) => {
  const sw = walk ? Math.sin(f / 4) * 14 : 0;
  return (
    <g transform={`translate(0,${sit ? 36 : 0})`}>
      {!sit && <ellipse cx={0} cy={0} rx={30} ry={10} fill="#000" opacity={0.15} />}
      {sit ? null : <><rect x={-14 + sw / 3} y={-46} width={12} height={46} rx={6} fill={c} /><rect x={2 - sw / 3} y={-46} width={12} height={46} rx={6} fill={c} /></>}
      <rect x={-24} y={-100} width={48} height={64} rx={22} fill={c} stroke="#3f74b8" strokeWidth={4} />
      <rect x={-36} y={-92} width={12} height={40} rx={6} fill={c} transform={`rotate(${sw},-30,-92)`} />
      <rect x={24} y={-92} width={12} height={40} rx={6} fill={c} transform={`rotate(${-sw},30,-92)`} />
      <circle cx={0} cy={-124} r={28} fill={c} stroke="#3f74b8" strokeWidth={4} />
      <circle cx={-9} cy={-128} r={4} fill={INK} /><circle cx={9} cy={-128} r={4} fill={INK} />
      <path d="M-8,-114 Q0,-108 8,-114" stroke={INK} strokeWidth={3} fill="none" strokeLinecap="round" />
    </g>
  );
};

// 章魚店長（OctoV2 縮小＋小廚師帽）；look＝左右張望 -1..1
export const ShopOcto: React.FC<{ f: number; fill: number; phase: string; look?: number }> = ({ f, fill, phase, look = 0 }) => (
  <g transform={`translate(${look * 14},0) rotate(${look * 12})`}>
    <ellipse cx={0} cy={0} rx={58} ry={18} fill="#000" opacity={0.15} />
    <g transform={`translate(0,-${70}) scale(${0.2 + 0.03 * fill})`}>
      <OctoV2 fill={fill} phase={phase} f={f} lively={phase === "in" ? 2.6 : 1} />
      {/* 小廚師帽 */}
      <g transform="translate(0,-280)">
        <rect x={-90} y={-30} width={180} height={50} rx={10} fill="#fff" stroke={INK} strokeWidth={9} />
        <path d="M-100,-30 Q-140,-120 -50,-130 Q0,-200 50,-130 Q140,-120 100,-30 Z" fill="#fff" stroke={INK} strokeWidth={9} />
      </g>
    </g>
  </g>
);

const Hud: React.FC<{ score: number }> = ({ score }) => (
  <>
    <div style={{ position: "absolute", top: 212, left: 44, fontFamily: RND, fontWeight: 900, fontSize: 64, lineHeight: 1, background: "linear-gradient(180deg,#ffd6f0,#c9a2ff)", WebkitBackgroundClip: "text", color: "transparent", WebkitTextStroke: "3px #6a3fd8" }}>FeelFul</div>
    <div style={{ position: "absolute", top: 284, left: 44, fontFamily: RND, fontWeight: 800, fontSize: 24, color: "#fff", WebkitTextStroke: `5px ${INK}`, paintOrder: "stroke fill" }}>🎮 CalmQuest · LV.14 Burger Shop</div>
    <div style={{ position: "absolute", top: 212, right: 150, textAlign: "right" }}>
      <div style={{ fontFamily: RND, fontWeight: 800, fontSize: 26, color: "#fff", letterSpacing: 2, WebkitTextStroke: "5px #3b2466", paintOrder: "stroke fill", marginBottom: 6 }}>Awaluz7</div>
      <div style={{ fontFamily: RND, fontWeight: 900, fontSize: 40, color: "#fff", WebkitTextStroke: "7px #3b2466", paintOrder: "stroke fill" }}>$ {String(score).padStart(4, "0")}</div>
    </div>
  </>
);

// ★10/20 用戶改玩法（2 桌客人送餐收錢）→ 這版「錢變餐桌」停用保留，不註冊
// ── 舊確認圖 v1：三格 吸（走去錢那格）／停（錢變餐桌）／吐（左右找錢、客人來吃）──
export const BurgerSheetV1: React.FC = () => {
  const f = useCurrentFrame() + 40;
  const s0 = SPOTS[0];
  const panels = [
    { mode: "in", big: "吸 2", en: "INHALE · 走去撿錢", label: "吸 4 秒：章魚走到有錢的那一格" },
    { mode: "hold", big: "停 3", en: "HOLD · 錢變餐桌", label: "停 4 秒：章魚不動，錢變成餐桌" },
    { mode: "out", big: "吐 3", en: "EXHALE · 找下一筆錢", label: "吐 6 秒：左右張望找錢，客人來吃漢堡" },
  ];
  return (
    <AbsoluteFill style={{ background: "#fff", flexDirection: "row" }}>
      {panels.map((p, i) => {
        const ff = p.mode === "hold" ? 40 : f;
        const at = p.mode === "in" ? { x: OCTO_HOME[0] + (s0[0] - OCTO_HOME[0]) * 0.55, y: OCTO_HOME[1] + (s0[1] - OCTO_HOME[1]) * 0.55 } : { x: s0[0] + 0.15, y: s0[1] + 1.15 }; // 停／吐：站在餐桌前面
        const op = iso(at.x, at.y);
                const g2 = iso(4.9, 3.0); // 下一位客人走進來
        return (
          <div key={i} style={{ position: "relative", width: 1080, height: 1920, overflow: "hidden" }}>
            <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute" }}>
              <g transform={ZOOM}>
              <Shop f={ff} />
              {p.mode === "in" && <MoneySpot g={s0} f={ff} />}
              {p.mode === "hold" && <><MoneySpot g={s0} f={ff} k={0.35} /><Table g={s0} k={0.7} />{[[-60, -90], [70, -120], [10, -150]].map(([x, y], s) => { const q = iso(s0[0], s0[1]); return <path key={s} d={`M${q.x + x},${q.y + y - 22} l6,16 16,6 -16,6 -6,16 -6,-16 -16,-6 16,-6 Z`} fill="#fff" stroke="#ffd84a" strokeWidth={4} />; })}</>}
              {p.mode === "out" && <>
                <Table g={s0} burger guest f={ff} />
                <g transform={`translate(${g2.x},${g2.y})`}><Guest f={ff} walk c="#f2a0c0" /></g>
                <MoneySpot g={SPOTS[1]} f={ff} k={0.85} />
              </>}
              <g transform={`translate(${op.x},${op.y})`}><ShopOcto f={ff} fill={p.mode === "in" ? 0.6 : p.mode === "hold" ? 1 : 0.4} phase={p.mode === "in" ? "in" : p.mode === "out" ? "out" : "ready"} look={p.mode === "out" ? -0.8 : 0} /></g>
              {p.mode === "out" && <g transform={`translate(${op.x - 40},${op.y - 210})`}><rect x={-46} y={-34} width={92} height={60} rx={22} fill="#fff" stroke="#d8dce8" strokeWidth={4} /><text x={0} y={10} textAnchor="middle" fontFamily={RND} fontWeight={900} fontSize={34} fill="#2f8a3a">$ ?</text></g>}
              </g>
            </svg>
            <Hud score={p.mode === "in" ? 0 : 10} />
            <BigText zh={p.big} en={p.en} top={330} k={1} c={C} />
            <div style={{ position: "absolute", left: 0, right: 0, bottom: 120, textAlign: "center", fontFamily: '"PingFang TC", sans-serif', fontWeight: 900, fontSize: 38, color: "#fff", WebkitTextStroke: `9px ${INK}`, paintOrder: "stroke fill" }}>{p.label}</div>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

// ── v2：兩桌客人送餐收錢 ──
export const TABLE_A: [number, number] = [4.2, 2.4];
export const TABLE_B: [number, number] = [2.4, 3.9];
export const AT_A: [number, number] = [3.9, 3.4];
export const AT_B: [number, number] = [3.3, 4.1];
export const AT_KITCHEN: [number, number] = [1.4, 2.6]; // 櫃檯前（放錢、拿漢堡）

export const BurgerIcon: React.FC<{ k?: number }> = ({ k = 1 }) => (
  <g transform={`scale(${k})`}><ellipse rx={22} ry={11} fill="#e8a040" stroke="#a8641a" strokeWidth={3} /><rect x={-21} y={-3} width={42} height={7} fill="#6b3a1a" /><rect x={-22} y={-7} width={44} height={4} fill="#5fb85a" /><ellipse cy={-12} rx={22} ry={13} fill="#f2b04a" stroke="#a8641a" strokeWidth={3} />{[-8, 2, 10].map((x, i) => <ellipse key={i} cx={x} cy={-17} rx={2} ry={1.4} fill="#fff6d6" />)}</g>
);
export const Bill: React.FC = () => (
  <g><rect x={-30} y={-16} width={60} height={32} rx={5} fill="#7fd36a" stroke="#2f8a3a" strokeWidth={3} /><circle r={9} fill="#2f8a3a" /><text y={5} textAnchor="middle" fontFamily={RND} fontWeight={900} fontSize={13} fill="#bff0a8">$</text></g>
);
const Bubble: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <g><rect x={-40} y={-34} width={80} height={58} rx={22} fill="#fff" stroke="#d8dce8" strokeWidth={4} /><path d="M-8,24 L0,38 L8,24 Z" fill="#fff" stroke="#d8dce8" strokeWidth={4} strokeLinejoin="round" />{children}</g>
);
// 收銀機（放在櫃檯右端）
const Register: React.FC = () => { const q = iso(1.9, 1.85, 50); return <g transform={`translate(${q.x},${q.y})`}><rect x={-26} y={-40} width={52} height={36} rx={5} fill="#3a7a9a" stroke="#1f3a4a" strokeWidth={4} /><rect x={-18} y={-34} width={36} height={14} rx={3} fill="#bff0ff" /></g>; };

// 端著東西的章魚（item：漢堡或錢，抱在身體旁邊）
const Waiter: React.FC<{ f: number; fill: number; phase: string; item?: "burger" | "bill" }> = ({ f, fill, phase, item }) => (
  <g>
    <ShopOcto f={f} fill={fill} phase={phase} />
    {item === "burger" && <g transform="translate(62,-40)"><ellipse rx={34} ry={14} fill="#e3e8f0" stroke="#b8c2d0" strokeWidth={3} /><g transform="translate(0,-4)"><BurgerIcon /></g></g>}
    {item === "bill" && <g transform="translate(62,-46) rotate(-12)"><Bill /></g>}
  </g>
);

export const BurgerSheet: React.FC = () => {
  const f = useCurrentFrame() + 40;
  const lerp = (a: [number, number], b: [number, number], k: number): [number, number] => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
  const panels = [
    { mode: "in", pos: lerp(AT_KITCHEN, AT_A, 0.6), item: "burger" as const, aFed: false, big: "吸 2", en: "INHALE · 送餐", label: "吸 4 秒：端漢堡走到客人桌", score: 0 },
    { mode: "hold", pos: AT_A, item: undefined, aFed: true, big: "停 3", en: "HOLD · 領錢", label: "停 4 秒：站著不動，客人付錢", score: 0 },
    { mode: "out", pos: lerp(AT_A, AT_KITCHEN, 0.65), item: "bill" as const, aFed: true, big: "吐 3", en: "EXHALE · 回廚房", label: "吐 6 秒：走回廚房放錢、拿下一個漢堡", score: 10 },
  ];
  return (
    <AbsoluteFill style={{ background: "#fff", flexDirection: "row" }}>
      {panels.map((p, i) => {
        const ff = p.mode === "hold" ? 40 : f;
        const op = iso(p.pos[0], p.pos[1]);
        const a = iso(TABLE_A[0], TABLE_A[1]), b = iso(TABLE_B[0], TABLE_B[1]);
        const trayQ = iso(1.1, 1.85, 50);
        return (
          <div key={i} style={{ position: "relative", width: 1080, height: 1920, overflow: "hidden" }}>
            <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute" }}>
              <g transform={ZOOM}>
                <Shop f={ff} />
                <Register />
                {/* 櫃檯上等著被拿的漢堡 */}
                <g transform={`translate(${trayQ.x},${trayQ.y - 12})`}><BurgerIcon /></g>
                <Table g={TABLE_B} guest f={ff} />
                <Table g={TABLE_A} guest f={ff} burger={p.aFed} />
                {/* 客人等餐的泡泡 */}
                <g transform={`translate(${b.x - 88},${b.y - 230})`}><Bubble><g transform="translate(0,4)"><BurgerIcon k={0.8} /></g><text x={22} y={-8} fontFamily={RND} fontWeight={900} fontSize={22} fill="#e0452f">?</text></Bubble></g>
                {!p.aFed && <g transform={`translate(${a.x - 88},${a.y - 230})`}><Bubble><g transform="translate(0,4)"><BurgerIcon k={0.8} /></g><text x={22} y={-8} fontFamily={RND} fontWeight={900} fontSize={22} fill="#e0452f">?</text></Bubble></g>}
                {/* 停：鈔票從客人飛到章魚＋「+$10」*/}
                {p.mode === "hold" && <>
                  <g transform={`translate(${op.x + 70},${op.y - 70}) rotate(-15)`}><Bill /></g>
                  <text x={op.x - 60} y={op.y - 215} fontFamily={RND} fontWeight={900} fontSize={34} fill="#2f8a3a" stroke="#fff" strokeWidth={8} paintOrder="stroke">+$10</text>
                </>}
                <g transform={`translate(${op.x},${op.y})`}><Waiter f={ff} fill={p.mode === "in" ? 0.6 : p.mode === "hold" ? 1 : 0.4} phase={p.mode === "in" ? "in" : p.mode === "out" ? "out" : "ready"} item={p.item} /></g>
              </g>
            </svg>
            <Hud score={p.score} />
            <BigText zh={p.big} en={p.en} top={330} k={1} c={C} />
            <div style={{ position: "absolute", left: 0, right: 0, bottom: 120, textAlign: "center", fontFamily: '"PingFang TC", sans-serif', fontWeight: 900, fontSize: 38, color: "#fff", WebkitTextStroke: `9px ${INK}`, paintOrder: "stroke fill" }}>{p.label}</div>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

// ── 正式版（53.5 秒）：開場 6.5＋3 輪（吸 4 送餐／停 4 收錢／吐 6 回廚房）＋結尾 5 ──
// 送 A 桌 → B 桌 → A 桌（A 桌客人第 2 輪吐氣時吃完，再點一個）。停的時候整個畫面凍結。
export const B_IN = 4, B_HOLD = 4, B_OUT = 6, B_START = 6.5, B_N = 3, B_END = 5;
export const B_CYC = B_IN + B_HOLD + B_OUT;
export const B_DUR_S = B_START + B_N * B_CYC + B_END;
export const B_DUR = Math.round(B_DUR_S * 30);
const BSEG = (n: number, s: number) => B_START + n * B_CYC + [0, B_IN, B_IN + B_HOLD][s];
const ROUTE = [AT_A, AT_B, AT_A];
const WALK_BACK = 4.5; // 吐氣前 4.5 秒走回廚房，最後 1.5 秒放錢拿漢堡
const easeIO = (x: number) => (1 - Math.cos(Math.PI * Math.max(0, Math.min(1, x)))) / 2;
const lerp2 = (a: [number, number], b: [number, number], k: number): [number, number] => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
const EN_LINES = ["Breathe in. Serve the burger.", "Hold. Get paid.", "Breathe out. Back to the kitchen.", "Breathe in. The next table.", "Hold.", "Breathe out, slowly.",
  "Last one. Breathe in.", "Hold gently.", "Breathe out, all the way."];
const WaitBubble: React.FC<{ g: [number, number]; o?: number }> = ({ g, o = 1 }) => {
  const q = iso(g[0], g[1]);
  return <g transform={`translate(${q.x - 88},${q.y - 230})`} opacity={o}><Bubble><g transform="translate(0,4)"><BurgerIcon k={0.8} /></g><text x={22} y={-8} fontFamily={RND} fontWeight={900} fontSize={22} fill="#e0452f">?</text></Bubble></g>;
};

export const BurgerShop: React.FC<{ lang?: "zh" | "en" }> = ({ lang = "zh" }) => {
  const en = lang === "en";
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = f / FPS;
  const ready = t < B_START;
  const playEnd = B_START + B_N * B_CYC;
  const done = t >= playEnd;
  const n = ready ? 0 : Math.min(B_N - 1, Math.floor((t - B_START) / B_CYC));
  const w = ready ? 0 : t - BSEG(n, 0);
  const seg = ready ? -1 : done ? 3 : w < B_IN ? 0 : w < B_IN + B_HOLD ? 1 : 2;
  const hold = seg === 1;
  const af = hold ? Math.round(BSEG(n, 1) * 30) : f; // 停：整個畫面凍結
  const wo = w - B_IN - B_HOLD;
  // 章魚位置與手上的東西
  let pos: [number, number] = AT_KITCHEN, item: "burger" | "bill" | undefined = "burger", walking = false;
  if (seg === 0) { pos = lerp2(AT_KITCHEN, ROUTE[n], easeIO(w / B_IN)); walking = w < B_IN - 0.2; }
  else if (seg === 1) { pos = ROUTE[n]; item = "bill"; }
  else if (seg === 2) { pos = lerp2(ROUTE[n], AT_KITCHEN, easeIO(wo / WALK_BACK)); walking = wo < WALK_BACK - 0.2; item = wo < WALK_BACK + 0.4 ? "bill" : wo < WALK_BACK + 0.9 ? undefined : n < B_N - 1 ? "burger" : undefined; }
  else if (seg === 3) item = undefined;
  const op = iso(pos[0], pos[1]);
  const bob = walking ? -Math.abs(Math.sin(af / 4)) * 10 : 0;
  // 桌上的漢堡：A 桌第 1 輪停時送到、第 2 輪吐氣時吃完；第 3 輪停時再送到。B 桌第 2 輪停時送到
  const fedA1 = BSEG(0, 1), eatA0 = BSEG(1, 2), eatA1 = eatA0 + 3, fedA2 = BSEG(2, 1), fedB = BSEG(1, 1);
  const aBurger = (t >= fedA1 && t < eatA1) || t >= fedA2 ? (t >= eatA0 && t < eatA1 ? 1 - easeIO((t - eatA0) / 3) : 1) : 0;
  const aWait = t < fedA1 || (t >= eatA1 && t < fedA2);
  const bWait = t < fedB;
  const paid = [0, 1, 2].filter((i) => t >= BSEG(i, 1)).length;
  const score = paid * 10 + (done ? 50 : 0);
  const fill = seg === 0 ? easeIO(w / B_IN) : seg === 1 ? 1 : seg === 2 ? 1 - easeIO(wo / B_OUT) : 0;
  const phase = seg === 0 ? "in" : seg === 2 ? "out" : "ready";
  const remain = seg === 0 ? Math.ceil(B_IN - w - 0.001) : seg === 1 ? Math.ceil(B_IN + B_HOLD - w - 0.001) : Math.ceil(B_CYC - w - 0.001);
  const pulse = spring({ frame: f % sec(1), fps, config: { damping: 12 } });
  const hook = interpolate(t, [0, 0.2, B_START - 0.3, B_START + 0.1], [0, 1, 1, 0], clamp);
  const te = t - playEnd;
  const endMsg = interpolate(te, [0.5, 1, B_END - 0.4, B_END], [0, 1, 1, 0], clamp);
  const sgi = Math.max(0, Math.min(2, seg));
  const lineIdx = n * 3 + sgi;
  const trayQ = iso(1.1, 1.85, 50);
  // 櫃檯上等著的下一個漢堡（最後一輪沒有下一個）；吐氣回到廚房後被拿起
  const counterBurger = seg >= 0 && seg <= 2 && n < B_N - 1 && !(seg === 2 && wo >= WALK_BACK + 0.9);
  return (
    <AbsoluteFill style={{ background: "#f6efe6" }}>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute" }}>
        <g transform={ZOOM}>
          <Shop f={af} />
          <Register />
          {counterBurger && <g transform={`translate(${trayQ.x},${trayQ.y - 12})`}><BurgerIcon /></g>}
          <Table g={TABLE_B} guest f={af} burger={!bWait} />
          <Table g={TABLE_A} guest f={af} burger={false} />
          {aBurger > 0 && (() => { const q = iso(TABLE_A[0], TABLE_A[1]); return <g transform={`translate(${q.x},${q.y - 84}) scale(${aBurger})`}><BurgerIcon /></g>; })()}
          {bWait && <WaitBubble g={TABLE_B} />}
          {aWait && <WaitBubble g={TABLE_A} o={t >= eatA1 ? Math.min(1, (t - eatA1) / 0.4) : 1} />}
          {/* 停：客人付錢＋「+$10」*/}
          {hold && <text x={op.x - 60} y={op.y - 215} fontFamily={RND} fontWeight={900} fontSize={34} fill="#2f8a3a" stroke="#fff" strokeWidth={8} paintOrder="stroke">+$10</text>}
          {/* 回到廚房放錢：小錢幣往收銀機飛 */}
          {seg === 2 && wo >= WALK_BACK && wo < WALK_BACK + 0.6 && (() => { const r = iso(1.9, 1.85, 90), k = (wo - WALK_BACK) / 0.6; return <g transform={`translate(${op.x + 62 + (r.x - op.x - 62) * k},${op.y - 46 + (r.y - op.y + 46) * k - 60 * Math.sin(Math.PI * k)}) scale(${1 - 0.5 * k})`}><Bill /></g>; })()}
          <g transform={`translate(${op.x},${op.y + bob})`}><Waiter f={af} fill={fill} phase={phase} item={item} /></g>
        </g>
        {done && <Fireworks t={te} />}
      </svg>
      <Hud score={score} />
      {seg >= 0 && seg < 3 && <BigText c={C} top={330} k={hold ? 1 : pulse}
        zh={`${en ? ["IN", "HOLD", "OUT"][sgi] : ["吸", "停", "吐"][sgi]} ${remain}`}
        en={en ? EN_LINES[lineIdx].toUpperCase() : ["INHALE · 送漢堡", "HOLD · 收錢", "EXHALE · 走回廚房"][sgi]} />}
      <div style={{ position: "absolute", left: 0, right: 0, top: 330, textAlign: "center", opacity: hook, fontFamily: en ? RND : SANS, fontWeight: 900, fontSize: en ? 68 : 76, lineHeight: 1.3, color: "#fff", WebkitTextStroke: `12px ${C}`, paintOrder: "stroke fill" }}>
        {en ? <>Burger Shop<br />Breathing Game</> : <>漢堡店<br />呼吸經營</>}
        <div style={{ marginTop: 18, fontSize: en ? 36 : 44, WebkitTextStroke: `9px ${INK}` }}>{en ? "In = serve · Hold = paid · Out = back" : "吸氣送餐・停住收錢・吐氣回廚房"}</div>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 340, textAlign: "center", opacity: endMsg }}>
        <div style={{ fontFamily: en ? RND : SANS, fontWeight: 900, fontSize: 64, lineHeight: 1.35, color: C, WebkitTextStroke: "12px #ffffff", paintOrder: "stroke fill" }}>{en ? <>Great job!<br />Thanks for coming 🍔</> : <>生意真好<br />謝謝光臨 🍔</>}</div>
        <div style={{ marginTop: 16, fontFamily: RND, fontWeight: 900, fontSize: 36, color: "#fff", WebkitTextStroke: `6px ${C}`, paintOrder: "stroke fill" }}>FeelFul · Healthy breathing Game</div>
      </div>
      <Audio src={staticFile("feelful/pad.wav")} volume={0.2} />
      <Audio src={staticFile("feelful/burger/bgm.wav")} volume={0.2} />
      {Array.from({ length: B_N }, (_, m) => (
        <React.Fragment key={m}>
          <Sequence from={sec(BSEG(m, 0))} durationInFrames={sec(B_IN)}><Audio src={staticFile("feelful/inhale.wav")} volume={0.4} /></Sequence>
          <Sequence from={sec(BSEG(m, 1))}><Audio src={staticFile("feelful/park/bowl.wav")} volume={0.15} /></Sequence>
          <Sequence from={sec(BSEG(m, 1))}><Audio src={staticFile("feelful/coin.wav")} volume={0.25} /></Sequence>
          <Sequence from={sec(BSEG(m, 2))} durationInFrames={sec(B_OUT)}><Audio src={staticFile("feelful/exhale.wav")} volume={0.4} /></Sequence>
          <Sequence from={sec(BSEG(m, 2) + WALK_BACK + 0.5)}><Audio src={staticFile("feelful/burger/kaching.wav")} volume={0.25} /></Sequence>
        </React.Fragment>
      ))}
      {[0, 0.7, 1.4, 2.1].map((d, i) => <Sequence key={"fw" + i} from={sec(playEnd + d)}><Audio src={staticFile("feelful/halloween/firework.wav")} volume={0.18} /></Sequence>)}
      {!en && <>
        <Audio src={staticFile("feelful/burger/zh/hook.wav")} volume={0.9} />
        {[0, 1, 2].map((i) => <Sequence key={"z" + i} from={sec(BSEG(0, i) + 0.15)}><Audio src={staticFile(`feelful/burger/zh/s${i}.wav`)} volume={0.9} /></Sequence>)}
        <Sequence from={sec(playEnd + 0.6)}><Audio src={staticFile("feelful/burger/zh/end.wav")} volume={0.9} /></Sequence>
      </>}
      {en && <>
        <Audio src={staticFile("feelful/burger/en/hook.wav")} volume={1} />
        {EN_LINES.map((_, i) => <Sequence key={"e" + i} from={sec(BSEG(Math.floor(i / 3), i % 3) + 0.15)}><Audio src={staticFile(`feelful/burger/en/s${i}.wav`)} volume={1} /></Sequence>)}
        <Sequence from={sec(playEnd + 0.6)}><Audio src={staticFile("feelful/burger/en/end.wav")} volume={1} /></Sequence>
      </>}
    </AbsoluteFill>
  );
};
