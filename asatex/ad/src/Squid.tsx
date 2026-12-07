// FeelFul 粉紅小烏賊（照 YouTube 橫幅 public/feelful/banner-squid-參考.png）：可直接用在呼吸影片。
// 跟 OctoV2 同一套畫風：粉紅、透明護目鏡、星空大眼＋睫毛、腮紅、微笑；差別是烏賊造型——
// 高高的尖頂身體（外套膜）＋頂部兩片鰭、6 隻短觸手＋2 隻長觸腕（往兩側張開，像橫幅那樣舉手）。
// props 跟 OctoV2 一樣（fill 吸飽程度、phase in/out/ready、f 影格、lively 觸手活潑度），呼吸影片可直接替換。
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { LOOK_DEFAULT, Look, tentacle } from "./OctoV2";

const INK = "#3b2466";
// kind：squid＝粉紅烏賊（尖頂＋頂部小鰭）；reef＝淺紫軟絲（用戶：同樣風格、淺紫色軟絲——身體較圓、整圈波浪大鰭）
const PALS = {
  // 小烏賊：用戶改成淺藍＋男生眼睛（原粉紅色票留在 squidPink）
  squid: { b0: "#eef8ff", b1: "#c6e4fb", b2: "#a7d2f5", b3: "#82b6e4", l0: "#c0e0f8", l1: "#97c6ee", fin: "#aad3f4", finL: "#e4f3ff", spot: "#6fa3d6", sk: "#eaf6ff", skS: "#5f93c8", skI: "#b7dbf6", sh: "#4f84bd", blush: "#f6a8c4" },
  // 小卷：淡綠、細長身體、尾端菱形小鰭（用戶：同風格淡綠色小卷）
  mini: { b0: "#f2fff4", b1: "#cdeed3", b2: "#b2e2bc", b3: "#8cc99a", l0: "#c6ead0", l1: "#a0d6ad", fin: "#b9e6c3", finL: "#ecfbef", spot: "#6fb27f", sk: "#effbf1", skS: "#5c9e6c", skI: "#bfe6c8", sh: "#4d8f5d", blush: "#f5a3b8" },
  squidPink: { b0: "#ffe8f3", b1: "#f8b8d6", b2: "#ec9cc6", b3: "#d47fb2", l0: "#f6b3d6", l1: "#e48fc0", fin: "#f2a6cd", finL: "#ffd2e8", spot: "#d9789f", sk: "#fde3f0", skS: "#c76aa3", skI: "#e9a3c9", sh: "#b9629d", blush: "#ff86b6" },
  reef: { b0: "#f6efff", b1: "#dccbf7", b2: "#c7b0f0", b3: "#a98ddc", l0: "#d9c8f4", l1: "#bca3e8", fin: "#d2bff3", finL: "#f1e8ff", spot: "#9f84d1", sk: "#f3ecff", skS: "#9a7fd0", skI: "#cdb8f2", sh: "#7f62bd", blush: "#f39cc6" },
};

export const Squid: React.FC<{ fill: number; phase: string; f: number; lively?: number; kind?: "squid" | "reef" | "squidPink" | "mini"; boy?: boolean; look?: Look; jet?: boolean }> = ({ fill, phase, f, lively = 1, kind = "squid", boy = false, look = LOOK_DEFAULT, jet = false }) => {
  // boy＝男生眼睛（用戶：軟絲眼睛換成男的）：拿掉睫毛和星形閃光、上眼線變細、改一大一小圓反光
  const c = PALS[kind], reef = kind === "reef", mini = kind === "mini", id = kind;
  const calm = phase === "out";
  // jet＝像真的頭足類噴射游泳：吸氣上升時腳收攏（spread 小），吐氣放鬆時腳張開（用戶：像物理世界一樣）
  const spread = jet ? 1 - 0.8 * fill : 0.4 + 0.6 * fill;
  // 腳的姿勢（用戶：小卷、小烏賊要換姿勢才看得出跟花枝不同）
  //  reef 軟絲／花枝型：短腳往外捲成一圈、兩隻長觸腕往兩側張開（原本的姿勢）
  //  squid 小烏賊：腳併攏成一束往下直直拖曳（流線型游泳姿），兩隻長觸腕更長、垂在腳束兩側
  //  mini 小卷：短腳直直往下、末端尖，微微散開像流蘇；觸腕收在腳裡一起往下
  // 小烏賊後改成「像章魚的腳」（用戶）：6 隻腳往外捲、沒有長觸腕（章魚沒有觸腕）
  const pose = (reef || kind === "squidPink" ? "curl" : mini ? "tassel" : "octo") as "curl" | "tassel" | "octo" | "trail";
  const legs = (pose === "curl" || pose === "octo" ? [-150, -90, -30, 30, 90, 150] : pose === "trail" ? [-100, -60, -20, 20, 60, 100] : [-120, -72, -24, 24, 72, 120]).map((bx, i) => ({ bx, side: i < 3 ? -1 : 1, k: [2, 1, 0, 0, 1, 2][i] }));
  const finFlap = Math.sin(f / 9) * 6 * lively;
  return (
    <g>
      <defs>
        <radialGradient id={`sqBody-${id}`} cx="0.36" cy="0.3" r="0.9"><stop offset="0" stopColor={c.b0} /><stop offset="0.4" stopColor={c.b1} /><stop offset="0.8" stopColor={c.b2} /><stop offset="1" stopColor={c.b3} /></radialGradient>
        <linearGradient id={`sqLeg-${id}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={c.l0} /><stop offset="1" stopColor={c.l1} /></linearGradient>
        <radialGradient id={`sqEye-${id}`} cx="0.5" cy="0.38" r="0.75"><stop offset="0" stopColor={look.eye[0]} /><stop offset="0.45" stopColor={look.eye[1]} /><stop offset="0.85" stopColor={look.eye[2]} /><stop offset="1" stopColor={look.eye[3]} /></radialGradient>
        <linearGradient id={`sqRim-${id}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={look.rim[0]} /><stop offset="1" stopColor={look.rim[1]} /></linearGradient>
        <linearGradient id="sqGlass" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#ffffff" stopOpacity="0.4" /><stop offset="0.5" stopColor="#f3e8ff" stopOpacity="0.12" /><stop offset="1" stopColor="#ffffff" stopOpacity="0.3" /></linearGradient>
      </defs>

      {/* 兩隻長觸腕（往兩側舉起，吸氣時張更開）*/}
      {pose !== "octo" && [-1, 1].map((d) => {
        const t = pose === "curl"
          ? tentacle(d * 175, d, 70 + 30 * spread, 160, 330, Math.sin(f / 11 + d) * 8 * lively - d * 40 * spread)
          : pose === "trail"
            ? tentacle(d * 130, d, 6 + 10 * spread, 14, 520, Math.sin(f / 11 + d) * 5 * lively)
            : tentacle(d * 70, d, 2 + 6 * spread, 8, 330, Math.sin(f / 11 + d) * 4 * lively);
        return <g key={"arm" + d} transform={pose === "curl" ? "translate(0,-60)" : "translate(0,0)"}>
          <path d={t.d} fill={`url(#sqLeg-${id})`} stroke={INK} strokeWidth={7} strokeLinejoin="round" />
          {t.suckers.map((s, j) => <circle key={j} cx={s.x} cy={s.y} r={s.r * 0.9} fill={c.sk} stroke={c.skS} strokeWidth={2.5} />)}
        </g>;
      })}

      {/* 6 隻短觸手 */}
      {legs.map(({ bx, side, k }, i) => {
        const flex = (lively - 1) * Math.sin(f / 7 + i * 1.1);
        const a0 = pose === "curl" || pose === "octo" ? (4 + k * 14) * spread + 8 * flex : pose === "trail" ? (2 + k * 4) * spread + 3 * flex : (3 + k * 9) * spread + 4 * flex;
        const curl = pose === "curl" || pose === "octo" ? 160 + k * 30 + (lively - 1) * 20 * Math.sin(f / 8 + i * 0.9) : pose === "trail" ? 8 + k * 4 : -6 + k * 3;
        const len = pose === "octo" ? (250 + (2 - k) * 16) * 0.8 : pose === "curl" ? (230 + (2 - k) * 14) * 0.8 : pose === "trail" ? 300 - k * 22 : 210 - k * 16;
        const wig = Math.sin(f / (10 / Math.sqrt(lively)) + i * 1.3) * (calm ? 9 : 5) * lively;
        const t = tentacle(bx, side, a0, curl, len, wig);
        return <g key={i}>
          <path d={t.d} fill={`url(#sqLeg-${id})`} stroke={INK} strokeWidth={7} strokeLinejoin="round" />
          <polyline points={t.hi.map(([a, b]) => `${a},${b}`).join(" ")} fill="none" stroke="#fff" strokeWidth={5} strokeLinecap="round" opacity={0.45} />
          {t.suckers.map((s, j) => <g key={j} transform={`translate(${s.x},${s.y}) rotate(${-s.a})`}><ellipse rx={s.r * 1.15} ry={s.r} fill={c.sk} stroke={c.skS} strokeWidth={2.5} /><ellipse rx={s.r * 0.45} ry={s.r * 0.4} fill={c.skI} /></g>)}
        </g>;
      })}

      {/* 頂部兩片鰭（烏賊）／整圈波浪大鰭（軟絲）*/}
      {reef && [-1, 1].map((d) => {
        // 軟絲的鰭：從頭頂一路包到身體下緣的寬波浪裙邊
        const N = 40, pts = Array.from({ length: N + 1 }, (_, i) => { const t = i / N, y = -350 + t * 460, w = 170 + 175 * Math.sin(Math.PI * Math.min(1, t * 1.15)) + 16 * Math.sin(t * 30 + f / 5) * Math.max(1, lively * 0.6); return [d * w, y]; });
        const path = `M0,-380 C${d * 60},-382 ${d * 120},-370 ${pts[0][0]},${pts[0][1]} L${pts.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(" L")} L${d * 120},120 Z`;
        return <g key={"rf" + d}>
          <path d={path} fill={c.fin} stroke={INK} strokeWidth={7} strokeLinejoin="round" opacity={0.95} />
          {[0.2, 0.38, 0.56, 0.74].map((t) => { const w = 170 + 175 * Math.sin(Math.PI * Math.min(1, t * 1.15)); return <path key={t} d={`M${d * 180},${-350 + t * 460} L${d * (w - 22)},${-350 + t * 460 - 6}`} stroke={c.finL} strokeWidth={6} strokeLinecap="round" opacity={0.85} />; })}
        </g>;
      })}
      {mini && [-1, 1].map((d) => (
        <g key={"mf" + d} transform={`translate(${d * 30},-460) rotate(${d * finFlap * 0.6})`}>
          <path d={`M0,-80 C${d * 60},-50 ${d * 140},-10 ${d * 175},20 C${d * 130},50 ${d * 60},80 0,100 Z`} fill={c.fin} stroke={INK} strokeWidth={7} strokeLinejoin="round" />
          <path d={`M${d * 70},-20 L${d * 145},18`} stroke={c.finL} strokeWidth={7} strokeLinecap="round" />
        </g>
      ))}
      {/* 小卷：尖頭兩側多一組機翼（用戶：跟小烏賊區分）*/}
      {mini && [-1, 1].map((d) => (
        <g key={"mf2" + d} transform={`translate(${d * 70},-330) scale(0.78) rotate(${d * finFlap * 0.6})`}>
          <path d={`M0,-80 C${d * 60},-50 ${d * 140},-10 ${d * 175},20 C${d * 130},50 ${d * 60},80 0,100 Z`} fill={c.fin} stroke={INK} strokeWidth={7} strokeLinejoin="round" />
          <path d={`M${d * 70},-20 L${d * 145},18`} stroke={c.finL} strokeWidth={7} strokeLinecap="round" />
        </g>
      ))}
      {!reef && !mini && [-1, 1].map((d) => (
        <g key={"fin" + d} transform={`translate(${d * 70},-330) rotate(${d * (8 + finFlap)})`}>
          <path d={`M0,40 C${d * 70},10 ${d * 150},-20 ${d * 175},-70 C${d * 120},-80 ${d * 50},-60 0,-20 Z`} fill={c.fin} stroke={INK} strokeWidth={7} strokeLinejoin="round" />
          <path d={`M${d * 20},10 C${d * 70},-10 ${d * 120},-35 ${d * 150},-62`} stroke={c.finL} strokeWidth={7} fill="none" strokeLinecap="round" />
        </g>
      ))}

      {/* 身體（外套膜）：尖頂往下變寬，底部圓 */}
      <path d={mini ? "M0,-560 C40,-552 80,-470 110,-360 C150,-230 200,-100 218,0 C230,60 222,120 200,150 C150,184 70,186 0,186 C-70,186 -150,184 -200,150 C-222,120 -230,60 -218,0 C-200,-100 -150,-230 -110,-360 C-80,-470 -40,-552 0,-560 Z" : reef ? "M0,-400 C110,-398 200,-300 218,-160 C232,-40 232,30 222,80 C212,150 120,182 0,184 C-120,182 -212,150 -222,80 C-232,30 -232,-40 -218,-160 C-200,-300 -110,-398 0,-400 Z" : "M0,-470 C60,-460 130,-360 175,-230 C215,-110 232,10 222,80 C212,150 120,182 0,184 C-120,182 -212,150 -222,80 C-232,10 -215,-110 -175,-230 C-130,-360 -60,-460 0,-470 Z"} fill={`url(#sqBody-${id})`} stroke={INK} strokeWidth={9} />
      <path d="M-70,-380 C-110,-300 -140,-200 -150,-110" stroke="#ffffff" strokeWidth={22} fill="none" strokeLinecap="round" opacity={0.6} />
      <ellipse cx={-30} cy={-400} rx={18} ry={30} fill="#ffffff" opacity={0.65} transform="rotate(20,-30,-400)" />
      {[[110, -220, 14], [140, -170, 10], [96, -140, 8], [130, -290, 9]].map(([x, y, r], i) => <ellipse key={i} cx={x} cy={y} rx={r} ry={r * 1.2} fill={c.spot} opacity={0.4} />)}
      <path d="M-196,110 C-150,160 -70,178 0,180" stroke={c.sh} strokeWidth={14} fill="none" opacity={0.25} strokeLinecap="round" />

      {/* 男生：護目鏡上方一對短粗眉毛 */}
      {boy && [-1, 1].map((d) => <path key={"br" + d} d={`M${d * 50},-112 Q${d * 90},-128 ${d * 128},-114`} stroke={INK} strokeWidth={13} fill="none" strokeLinecap="round" />)}
      {/* 眼睛 */}
      {[-90, 90].map((x) => {
        const o = x > 0 ? 1 : -1;
        return calm
          ? <g key={x}><path d={`M${x - 46},20 Q${x},60 ${x + 46},20`} stroke={INK} strokeWidth={9} fill="none" strokeLinecap="round" />
            {!boy && [0, 1, 2].map((j) => <path key={j} d={`M${x + o * (34 + j * 8)},${28 - j * 6} l${o * (14 + j * 2)},${-6 - j * 4}`} stroke={INK} strokeWidth={5} strokeLinecap="round" />)}</g>
          : <g key={x}>
            <ellipse cx={x} cy={14} rx={62} ry={68} fill={`url(#sqEye-${id})`} />
            {[[-24, 8, 2.8], [20, 22, 2.2], [-6, 40, 2], [30, -6, 1.7], [-34, 30, 1.5], [8, 56, 1.8], [38, 36, 1.5]].map(([sx, sy, r], i) => <circle key={i} cx={x + sx * o} cy={sy} r={r} fill="#fff" opacity={0.9} />)}
            {!boy && <path d={`M${x + 22 * o},-22 l4,13 l13,4 l-13,4 l-4,13 l-4,-13 l-13,-4 l13,-4 Z`} fill="#fff" />}
            <ellipse cx={x - 20 * o} cy={-20} rx={boy ? 24 : 20} ry={boy ? 22 : 18} fill="#fff" />
            <circle cx={x + 18 * o} cy={46} r={7} fill="#fff" opacity={0.85} />
            <ellipse cx={x} cy={14} rx={62} ry={68} fill="none" stroke={INK} strokeWidth={6} />
            <path d={`M${x - 64},-6 Q${x},-76 ${x + 64},-6`} stroke={INK} strokeWidth={boy ? 6 : 9} fill="none" strokeLinecap="round" />
            {!boy && [0, 1, 2].map((j) => <path key={j} d={`M${x + o * (46 + j * 9)},${-36 + j * 14} q${o * 16},-4 ${o * 22},${-16 + j * 3}`} stroke={INK} strokeWidth={6} fill="none" strokeLinecap="round" />)}
          </g>;
      })}

      {/* 透明護目鏡（側扣帶＋白框＋玻璃反光）*/}
      {[-1, 1].map((o) => <g key={"st" + o}><rect x={o > 0 ? 196 : -236} y={-24} width={40} height={88} rx={14} fill={`url(#sqRim-${id})`} stroke={INK} strokeWidth={6} /><rect x={o > 0 ? 207 : -225} y={-8} width={18} height={56} rx={6} fill={look.rim[1]} opacity={0.8} /></g>)}
      {(() => {
        const lens = "M-196,-14 Q-200,-72 -136,-76 Q0,-88 136,-76 Q200,-72 196,-14 L192,50 Q188,98 136,100 L56,100 Q28,100 15,82 Q0,66 -15,82 Q-28,100 -56,100 L-136,100 Q-188,98 -192,50 Z";
        return <>
          <path d={lens} fill="url(#sqGlass)" />
          <path d={lens} fill="none" stroke={INK} strokeWidth={28} strokeLinejoin="round" />
          <path d={lens} fill="none" stroke={`url(#sqRim-${id})`} strokeWidth={18} strokeLinejoin="round" />
        </>;
      })()}
      <path d="M-140,-62 L-100,-64 L-158,86 L-184,82 Z" fill="#fff" opacity={0.25} />
      <path d="M-84,-66 L-70,-66 L-126,88 L-140,88 Z" fill="#fff" opacity={0.2} />

      {/* 腮紅＋嘴 */}
      <ellipse cx={-130} cy={128} rx={28} ry={12} fill={c.blush} opacity={0.5} />
      <ellipse cx={130} cy={128} rx={28} ry={12} fill={c.blush} opacity={0.5} />
      {phase === "in"
        ? <ellipse cx={0} cy={140} rx={10 + 6 * fill} ry={9 + 7 * fill} fill={INK} />
        : <path d="M-24,132 Q0,154 24,132" stroke={INK} strokeWidth={7} fill="none" strokeLinecap="round" />}
    </g>
  );
};

// 角色設定圖：睜眼（吸氣）＋閉眼（吐氣）
export const SquidSheet: React.FC = () => {
  const f = useCurrentFrame() + 30;
  return (
    <AbsoluteFill style={{ background: "linear-gradient(160deg,#e6f4fd 0%,#d5e6f8 55%,#bcd2f0 100%)" }}>
      <svg width={1600} height={1000} viewBox="0 0 1600 1000">
        {[[420, "ready", 0.7], [1180, "out", 0.2]].map(([x, ph, fl]) => (
          <g key={x as number} transform={`translate(${x},${560}) scale(0.82)`}>
            <ellipse cx={0} cy={330} rx={220} ry={26} fill="#6a3fd8" opacity={0.12} />
            <Squid boy fill={fl as number} phase={ph as string} f={f} lively={2.4} />
          </g>
        ))}
      </svg>
    </AbsoluteFill>
  );
};

export const ReefSquidSheet: React.FC = () => {
  const f = useCurrentFrame() + 30;
  return (
    <AbsoluteFill style={{ background: "linear-gradient(160deg,#efe6fb 0%,#ddd0f5 55%,#c6b6ee 100%)" }}>
      <svg width={1600} height={1000} viewBox="0 0 1600 1000">
        {[[420, "ready", 0.7], [1180, "out", 0.2]].map(([x, ph, fl]) => (
          <g key={x as number} transform={`translate(${x},${560}) scale(0.82)`}>
            <ellipse cx={0} cy={470} rx={220} ry={26} fill="#6a3fd8" opacity={0.12} />
            <Squid kind="reef" boy fill={fl as number} phase={ph as string} f={f} lively={2.4} />
          </g>
        ))}
      </svg>
    </AbsoluteFill>
  );
};

export const MiniSquidSheet: React.FC = () => {
  const f = useCurrentFrame() + 30;
  return (
    <AbsoluteFill style={{ background: "linear-gradient(160deg,#eefbf0 0%,#dcf2e2 55%,#c3e6cd 100%)" }}>
      <svg width={1600} height={1000} viewBox="0 0 1600 1000">
        {[[420, "ready", 0.7], [1180, "out", 0.2]].map(([x, ph, fl]) => (
          <g key={x as number} transform={`translate(${x},${540}) scale(0.74)`}>
            <ellipse cx={0} cy={540} rx={220} ry={26} fill="#3f8a55" opacity={0.12} />
            <Squid kind="mini" boy fill={fl as number} phase={ph as string} f={f} lively={2.4} />
          </g>
        ))}
      </svg>
    </AbsoluteFill>
  );
};
