// FeelFul 呼吸電玩共用骨架（2026-10-28 起，新片一律用）：
// 計時（吸／停／吐、倒數）、心跳數值、鏡頭關鍵格、呼吸大字、系統橫幅、燒入字幕、開頭呼吸法說明卡、HUD、片尾 logo、配音排程。
// 一集＝ src/levels/<id>.json（節奏、台詞、標題用語）＋ src/levels/<Id>.tsx（只畫場景）。
// 時間公式和 asatex/breath/make_breath.py 一模一樣（字幕、音效床都從那邊算），兩邊要一起改。
import React from "react";
import { Audio, Img, Sequence, staticFile } from "remotion";

export const FPS = 30;
export const SANS = '"PingFang TC", "Noto Sans TC", sans-serif';
export const RND = "Montserrat, Arial, sans-serif";
export const INK = "#2a1235";
export type Lang = "zh" | "en";
export type Step = [string, number];
export type Ver = {
  w: number; h: number; intro: number; end: number; steps: Step[]; rounds: number;
  bpm_intro: [number, number][]; bpm_plan: [number, number][]; bpm_end: number;
  transform: "end" | number; phases?: [number, string][];
};
export type Line = { v: string; id: string; who: string; at?: number; cue?: string; zh: string; en: string; es?: string };
export type Banner = { v: string; at?: number; until?: number; cue?: string; len?: number; c: string; zh: string; en: string };

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const ease = (x: number) => { const u = clamp01(x); return 0.5 - 0.5 * Math.cos(Math.PI * u); };
export const lerp = (a: number, b: number, u: number) => a + (b - a) * u;
export const cycleLen = (v: Ver) => v.steps.reduce((s, [, d]) => s + d, 0);
export const playEnd = (v: Ver) => v.intro + v.rounds * cycleLen(v);
export const totalS = (v: Ver) => playEnd(v) + v.end;
export const totalF = (v: Ver) => Math.round(totalS(v) * FPS);

/** 某一輪某一步開始的秒數 */
export const segStart = (v: Ver, n: number, step: string) => {
  let off = 0;
  for (const [p, d] of v.steps) { if (p === step) break; off += d; }
  return v.intro + n * cycleLen(v) + off;
};
export const cueAt = (v: Ver, cue: string) => { const [p, n] = cue.split(":"); return segStart(v, Number(n), p) + 0.15; };

export type Clock = {
  t: number; phase: "intro" | "in" | "hold" | "out" | "end"; n: number; k: number;
  s0: number; len: number; remain: number; fill: number; playEnd: number; total: number;
};
export const clock = (t: number, v: Ver): Clock => {
  const pe = playEnd(v), tot = totalS(v), C = cycleLen(v);
  if (t < v.intro) return { t, phase: "intro", n: -1, k: t / v.intro, s0: 0, len: v.intro, remain: 0, fill: 0, playEnd: pe, total: tot };
  if (t >= pe) return { t, phase: "end", n: v.rounds, k: (t - pe) / v.end, s0: pe, len: v.end, remain: 0, fill: 0, playEnd: pe, total: tot };
  const u = t - v.intro, n = Math.floor(u / C); let w = u - n * C, off = 0, prevFill = 0;
  for (const [p, d] of v.steps) {
    if (w < d) {
      const k = w / d;
      const fill = p === "in" ? ease(k) : p === "out" ? 1 - ease(k) : prevFill;
      return { t, phase: p as Clock["phase"], n, k, s0: v.intro + n * C + off, len: d, remain: Math.ceil(d - w - 0.001), fill, playEnd: pe, total: tot };
    }
    prevFill = p === "in" ? 1 : p === "out" ? 0 : prevFill; w -= d; off += d;
  }
  return { t, phase: "end", n: v.rounds, k: 0, s0: pe, len: v.end, remain: 0, fill: 0, playEnd: pe, total: tot };
};

/** 折線內插（keys 依 x 排序） */
export const pw = (keys: [number, number][], x: number) => {
  if (x <= keys[0][0]) return keys[0][1];
  for (let i = 0; i < keys.length - 1; i++) if (x < keys[i + 1][0]) return lerp(keys[i][1], keys[i + 1][1], (x - keys[i][0]) / (keys[i + 1][0] - keys[i][0]));
  return keys[keys.length - 1][1];
};
/** 遊戲心跳：intro 照 bpm_intro；每輪吸氣 +2（真實的呼吸性竇性心律不整，方向對、數字是遊戲的）、吐氣降到下一輪的值；結尾降到 bpm_end */
export const roundBpm = (v: Ver, n: number) => pw(v.bpm_plan, n);
export const bpmAt = (t: number, v: Ver) => {
  const c = clock(t, v);
  if (c.phase === "intro") return pw(v.bpm_intro, t);
  if (c.phase === "end") return lerp(roundBpm(v, v.rounds), v.bpm_end, ease((t - c.playEnd) / 3));
  const b0 = roundBpm(v, c.n), b1 = roundBpm(v, c.n + 1);
  if (c.phase === "in") return b0 + 2 * ease(c.k);
  if (c.phase === "hold") return b0 + 2;
  return lerp(b0 + 2, b1, ease(c.k));
};
export const phaseName = (v: Ver, n: number) => {
  if (!v.phases) return "fight";
  let name = v.phases[0][1];
  for (const [r, p] of v.phases) if (n >= r) name = p;
  return name;
};
export const lineAt = (v: Ver, l: Line) => (l.at !== undefined ? l.at : cueAt(v, l.cue!));

/** 鏡頭關鍵格：[秒, 放大倍率, 焦點 x 比例, 焦點 y 比例]，用 ease 補間；焦點會被夾住不讓畫面露邊 */
export type Cam = [number, number, number, number];
export const camAt = (keys: Cam[], t: number, W: number, H: number) => {
  let z = keys[0][1], fx = keys[0][2], fy = keys[0][3];
  if (t >= keys[keys.length - 1][0]) [, z, fx, fy] = keys[keys.length - 1];
  else for (let i = 0; i < keys.length - 1; i++) if (t >= keys[i][0] && t < keys[i + 1][0]) {
    const u = ease((t - keys[i][0]) / (keys[i + 1][0] - keys[i][0]));
    z = lerp(keys[i][1], keys[i + 1][1], u); fx = lerp(keys[i][2], keys[i + 1][2], u); fy = lerp(keys[i][3], keys[i + 1][3], u); break;
  }
  const hx = W / (2 * z), hy = H / (2 * z);
  const cx = Math.min(W - hx, Math.max(hx, fx * W)), cy = Math.min(H - hy, Math.max(hy, fy * H));
  return `translate(${W / 2},${H / 2}) scale(${z}) translate(${-cx},${-cy})`;
};

// ── 介面元件 ──
const stroke = (px: number, c: string) => ({ WebkitTextStroke: `${px}px ${c}`, paintOrder: "stroke fill" as const });

export const BigText: React.FC<{ zh: string; en: string; c: string; x: number; y: number; k: number; scale?: number; o?: number }> = ({ zh, en, c, x, y, k, scale = 1, o = 1 }) => (
  <div style={{ position: "absolute", left: x - 500, width: 1000, top: y, textAlign: "center", opacity: o, transform: `scale(${(0.9 + 0.1 * k) * scale})`, transformOrigin: "50% 0" }}>
    <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 150, lineHeight: 1, color: c, ...stroke(16, "#fff") }}>{zh}</div>
    <div style={{ marginTop: 10, fontFamily: RND, fontWeight: 800, fontSize: 36, letterSpacing: 5, color: "#fff", ...stroke(7, c) }}>{en}</div>
  </div>
);
export const BannerBox: React.FC<{ text: string; c: string; x: number; y: number; o: number; lang: Lang }> = ({ text, c, x, y, o, lang }) => (
  <div style={{ position: "absolute", left: x - 360, width: 720, top: y, opacity: o, transform: `translateY(${(1 - o) * -30}px)`, textAlign: "center" }}>
    <div style={{ display: "inline-block", padding: "14px 34px", borderRadius: 18, background: c, border: "5px solid #fff", fontFamily: lang === "en" ? RND : SANS, fontWeight: 900, fontSize: lang === "en" ? 34 : 40, color: "#fff", boxShadow: "0 8px 0 rgba(0,0,0,.25)" }}>{text}</div>
  </div>
);
/** 燒入字幕（Shorts 常被靜音看）：誰在說話用顏色分：系統白底紫字、Awaluz7 粉紅 */
export const Caption: React.FC<{ text: string; who: string; x: number; y: number; w: number; o: number; lang: Lang }> = ({ text, who, x, y, w, o, lang }) => (
  <div style={{ position: "absolute", left: x - w / 2, width: w, top: y, textAlign: "center", opacity: o }}>
    <span style={{ display: "inline-block", padding: "10px 26px", borderRadius: 16, background: who === "awa" ? "rgba(255,134,182,.92)" : "rgba(20,12,40,.78)", color: "#fff",
      fontFamily: lang === "en" ? RND : SANS, fontWeight: 800, fontSize: lang === "en" ? 38 : 44, lineHeight: 1.35 }}>
      {who === "awa" ? "Awaluz7：" : ""}{text}
    </span>
  </div>
);
export const Hud: React.FC<{ x: number; y: number; right: number; score: number; tag: string; o?: number }> = ({ x, y, right, score, tag, o = 1 }) => (
  <div style={{ opacity: o }}>
    <div style={{ position: "absolute", left: x, top: y, fontFamily: RND, fontWeight: 900, fontSize: 58, lineHeight: 1, background: "linear-gradient(180deg,#ffd6f0,#c9a2ff)", WebkitBackgroundClip: "text", color: "transparent", WebkitTextStroke: "3px #6a3fd8" }}>FeelFul</div>
    <div style={{ position: "absolute", left: x, top: y + 64, fontFamily: RND, fontWeight: 800, fontSize: 22, color: "#fff", ...stroke(5, INK) }}>🎮 {tag}</div>
    <div style={{ position: "absolute", right, top: y, textAlign: "right" }}>
      <div style={{ fontFamily: RND, fontWeight: 800, fontSize: 24, letterSpacing: 2, color: "#fff", ...stroke(5, "#3b2466"), marginBottom: 4 }}>Awaluz7</div>
      <div style={{ fontFamily: RND, fontWeight: 900, fontSize: 36, color: "#fff", ...stroke(7, "#3b2466") }}>★ {String(Math.round(score)).padStart(4, "0")}</div>
    </div>
  </div>
);
/** 開頭呼吸法說明卡（10/22 規則：先講等一下要做什麼） */
export const MethodCard: React.FC<{ v: Ver; lang: Lang; x: number; y: number; o: number; minutes?: number }> = ({ v, lang, x, y, o, minutes }) => {
  const zh: Record<string, string> = { in: "吸", hold: "停", out: "吐" }, en: Record<string, string> = { in: "In", hold: "Hold", out: "Out" };
  const parts = v.steps.map(([p, d]) => `${lang === "en" ? en[p] : zh[p]} ${d}`);
  const tail = minutes ? (lang === "en" ? `${minutes} min` : `約 ${minutes} 分鐘`) : (lang === "en" ? `${v.rounds} rounds` : `${v.rounds} 輪`);
  return (
    <div style={{ position: "absolute", left: x - 400, width: 800, top: y, textAlign: "center", opacity: o }}>
      <div style={{ display: "inline-block", padding: "12px 30px", borderRadius: 999, background: "rgba(255,255,255,.95)", color: "#6a3fd8", fontFamily: lang === "en" ? RND : SANS, fontWeight: 900, fontSize: 40, boxShadow: "0 6px 0 rgba(0,0,0,.2)" }}>
        🫁 {[...parts, tail].join(" · ")}
      </div>
    </div>
  );
};
export const EndLogo: React.FC<{ x: number; y: number; size: number; o: number }> = ({ x, y, size, o }) => (
  <Img src={staticFile("feelful/kit/logo-whitevisor.svg")} style={{ position: "absolute", left: x - size / 2, top: y, width: size, height: size, opacity: o }} />
);

/** 配音＋音效床：每句一檔 public/feelful/<id>/<lang>/<line>.wav；音效床 public/feelful/<id>/bed_<ver>.wav（make_breath.py sounds 產生） */
export const VoTrack: React.FC<{ id: string; ver: string; v: Ver; lang: Lang; lines: Line[]; bedVol?: number }> = ({ id, ver, v, lang, lines, bedVol = 1 }) => (
  <>
    <Audio src={staticFile(`feelful/${id}/bed_${ver}.wav`)} volume={bedVol} />
    {lines.filter((l) => l.v === ver).map((l) => (
      <Sequence key={l.id} from={Math.round(lineAt(v, l) * FPS)}>
        <Audio src={staticFile(`feelful/${id}/${lang}/${l.id}.wav`)} volume={1} />
      </Sequence>
    ))}
  </>
);
