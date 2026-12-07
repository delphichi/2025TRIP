// 《身體裡的魔王》EP1 心跳魔王（企劃：asatex/FeelFul-身體裡的魔王-EP1心跳魔王-企劃分鏡.md）
// 同一份程式出兩支：short＝9:16 59 秒 Shorts、long＝16:9 約 10 分鐘長片（三階段：打下心跳／胡思亂想／小心臟）。
// 節奏、台詞、心跳全部在 boss01.json；畫圖函式在 boss01art.js；Awaluz7 用固定 IP 函式（kit/awaluz7.gen.js 由 make_breath.py 從 品牌/ 複製）。
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import {
  BannerBox, BigText, Caption, Cam, EndLogo, FPS, Hud, Lang, Line, MethodCard, Ver, VoTrack,
  bpmAt, camAt, clamp01, clock, ease, lerp, lineAt, phaseName, playEnd, roundBpm, segStart, totalF,
} from "../kit/BreathKit";
import data from "./boss01.json";
import durs from "./boss01.durs.json";
// @ts-ignore 純 JS（CommonJS）
import art from "./boss01art.js";
// @ts-ignore 純 JS（CommonJS）
import aw from "../kit/awaluz7.gen.js";

type VerName = "short" | "long";
const V = data.versions as unknown as Record<VerName, Ver>;
const LINES = data.lines as Line[];
const DURS = durs as Record<string, number>;
export const boss01Dur = (ver: VerName) => totalF(V[ver]);

// 心跳拍點：每一格累加 bpm/60/FPS，跨過整數就是一拍（make_breath.py 用同一公式放心跳聲）
const BEATS: Record<string, Float32Array> = {};
const beatCum = (ver: VerName) => {
  if (!BEATS[ver]) {
    const v = V[ver], n = totalF(v) + 2, a = new Float32Array(n);
    for (let i = 1; i < n; i++) a[i] = a[i - 1] + bpmAt((i - 1) / FPS, v) / 60 / FPS;
    BEATS[ver] = a;
  }
  return BEATS[ver];
};

const L = (ver: VerName) => ver === "long"
  ? { awa: [0.24, 0.66], boss: [0.63, 0.47], hug: [0.5, 0.45], s: 0.46, hugS: 0.52, bossS: 0.78, big: [0.27, 0.15], bar: [580, 96], banner: [0.5, 0.79], cap: [0.5, 0.88], capW: 1500, hud: [50, 36, 60], disc: 0.965, method: [0.5, 0.36] }
  : { awa: [0.2, 0.655], boss: [0.6, 0.53], hug: [0.5, 0.52], s: 0.42, hugS: 0.62, bossS: 0.86, big: [0.5, 0.225], bar: [160, 320], banner: [0.5, 0.225], cap: [0.5, 0.68], capW: 980, hud: [44, 150, 150], disc: 0.755, method: [0.5, 0.225] };

// 鏡頭：intro 照分鏡表；每輪吸氣三種景別輪流（遠／中／近）、吐氣拉回遠景看光束；長片第三階段極慢推近
const camKeys = (ver: VerName): Cam[] => {
  const v = V[ver], lay = L(ver), [ax, ay] = lay.awa, mid: [number, number] = [(lay.awa[0] + lay.boss[0]) / 2, (lay.awa[1] + lay.boss[1]) / 2];
  const k: Cam[] = ver === "short"
    ? [[0, 1, 0.5, 0.5], [1.5, 1, 0.5, 0.42], [3.0, 1, 0.5, 0.5], [4.48, 1, 0.5, 0.5], [4.5, 1.55, ax, ay - 0.02], [6.48, 1.6, ax, ay - 0.02], [6.5, 1.2, mid[0], mid[1]], [7.98, 1.24, mid[0], mid[1]],
       [8.0, 1.6, ax, ay - 0.02], [10.48, 1.6, ax, ay - 0.02], [10.5, 1.08, 0.5, 0.5], [13, 1, 0.5, 0.5]]
    : [[0, 1.1, 0.6, 0.45], [6.0, 1, 0.5, 0.5], [6.48, 1, 0.5, 0.5], [6.5, 1.5, ax, ay - 0.04], [15.4, 1.6, ax, ay - 0.04], [15.5, 1, 0.5, 0.5], [30, 1.06, 0.55, 0.48], [30.02, 1.25, ax + 0.05, ay - 0.06], [45, 1.25, ax + 0.05, ay - 0.06]];
  const stop = v.transform === "end" ? v.rounds : (v.transform as number);
  for (let n = 0; n < stop; n++) {
    const si = segStart(v, n, "in"), so = segStart(v, n, "out");
    const kind = n % 3;
    if (kind === 0) k.push([si, 1, 0.5, 0.5], [so - 0.02, 1.08, 0.45, 0.52]);
    else if (kind === 1) k.push([si, 1.12, mid[0], mid[1] + 0.03], [so - 0.02, 1.18, mid[0] - 0.03, mid[1] + 0.05]);
    else k.push([si, 1.3, ax + 0.02, ay - 0.03], [so - 0.02, 1.4, ax + 0.02, ay - 0.03]);
    k.push([so, 1.08, 0.48, 0.5], [so + 6 - 0.02, 1, 0.5, 0.5]);
  }
  const pe = playEnd(v);
  if (v.transform === "end") k.push([pe, 1, 0.5, 0.5], [pe + 1.98, 1.2, lay.boss[0] - 0.05, lay.boss[1]], [pe + 2, 1, 0.5, 0.5], [pe + v.end, 1, 0.5, 0.5]);
  else { const s36 = segStart(v, stop, "in"); k.push([s36, 1, 0.5, 0.5], [pe, 1.15, 0.5, 0.5], [pe + 0.02, 1, 0.5, 0.5], [pe + v.end, 1, 0.5, 0.5]); }
  return k;
};
const CAMS: Record<string, Cam[]> = {};

export const Boss01: React.FC<{ ver: VerName; lang: Lang }> = ({ ver, lang }) => {
  const f = useCurrentFrame(), t = f / FPS, v = V[ver], lay = L(ver), W = v.w, H = v.h, land = W > H;
  const c = clock(t, v), bpm = bpmAt(t, v), pe = playEnd(v), en = lang === "en";
  const cum = beatCum(ver), bt = cum[Math.min(f, cum.length - 1)], beat = Math.pow(1 - (bt % 1), 3); // 剛跳完＝1
  const ph = c.phase === "intro" ? "fight" : c.phase === "end" ? (ver === "short" ? "heart" : "heart") : phaseName(v, c.n);
  // 變身（魔王 → 小心臟）：short 在片尾、long 在第 36 輪開始
  const tfStart = v.transform === "end" ? pe : segStart(v, v.transform as number, "in");
  const tf = clamp01((t - tfStart) / 2);
  const calm = clamp01((128 - bpm) / 62) * 0.85 + 0.15 * tf;
  const deep = ver === "long" ? clamp01((t - tfStart) / (pe - tfStart)) * 0.45 + clamp01((t - pe) / 10) * 0.15 : 0;
  if (!CAMS[ver]) CAMS[ver] = camKeys(ver);
  // 命中：每輪吐氣結束後 0.35 秒震動＋藍光
  const lastOut = c.phase === "in" && c.n >= 1 ? segStart(v, c.n - 1, "out") + 6 : c.phase === "end" ? pe : -99;
  const sinceHit = t - lastOut, hitK = ph === "fight" || (c.phase === "end" && ver === "short") ? clamp01(1 - sinceHit / 0.35) : 0;
  const shake = hitK > 0 ? `translate(${Math.sin(f * 2.3) * 7 * hitK},${Math.cos(f * 3.1) * 5 * hitK})` : "";

  // ── Awaluz7 狀態 ──
  let state = "rest", pose: unknown = "idle", fill = 0.3, puff = 1;
  if (c.phase === "intro") {
    if (ver === "short") {
      if (t < 5) { state = "happy"; } else if (t < 6.5) { state = "in"; pose = aw.tween("idle", "stretch", (t - 5) / 1.5); fill = ease((t - 5) / 1.5); }
      else if (t < 8) { state = "shock"; pose = "stretch"; fill = 1; puff = 1.1 + 0.03 * Math.sin(f / 2); }
      else if (t < 10.5) { state = "shock"; pose = "crouch"; fill = 0.3 + 0.1 * Math.sin(f / 3); } else { state = "hold"; fill = 0.4; }
    } else {
      if (t < 6.5) state = "shock"; else if (t < 11) state = "hold"; else if (t < 30) { state = "happy"; pose = t > 22 ? "crouch" : "idle"; }
      else if (t >= 34 && t < 38) { state = "in"; pose = aw.tween("idle", "stretch", (t - 34) / 4); fill = ease((t - 34) / 4); }
      else if (t >= 38 && t < 44) { state = "out"; pose = "push"; fill = 1 - ease((t - 38) / 6); } else state = "rest";
    }
  } else if (c.phase === "in" || c.phase === "out") {
    fill = c.fill;
    if (ph === "heart") { state = "rest"; pose = "sit"; }
    else if (c.phase === "in") { state = "in"; pose = aw.tween("idle", "stretch", c.k); }
    else { state = "out"; pose = ph === "fight" ? "push" : "idle"; }
  } else { state = t < pe + 1.6 ? "shock" : "rest"; pose = t < pe + 1.6 ? "idle" : "sit"; fill = 0.2 + 0.1 * Math.sin(t * 1.2); }
  const hugK = ph === "heart" || (ver === "short" && c.phase === "end") ? ease((t - tfStart - 0.6) / 1.4) : 0;
  const ax = lerp(lay.awa[0] * W, lay.hug[0] * W, hugK), ay = lerp(lay.awa[1] * H, lay.hug[1] * H, hugK), as = lerp(lay.s, lay.hugS, hugK) * puff;

  // ── 魔王 ──
  const bx0 = lay.boss[0] * W, by0 = lay.boss[1] * H;
  let bossSvg = "";
  const rise = ver === "short" ? clamp01((t - 1.5) / 1.3) : 1;
  const bs = lay.bossS * Math.min(1.15, bpm / 120);
  if (tf < 1) {
    const mood = bpm >= 86 ? "angry" : "hurt";
    bossSvg += `<g opacity="${1 - ease((tf - 0.45) / 0.3)}">${art.boss({ x: bx0, y: by0 + (1 - ease(rise)) * H * 0.4, s: bs * (1 - 0.55 * ease(tf)), mood, beat, hit: Math.max(hitK, c.phase === "out" && ph === "fight" ? clamp01((c.k - 0.82) / 0.1) * 0.6 : 0), crown: ease(tf / 0.6) })}</g>`;
  }
  if (tf > 0.45) {
    const hx = lerp(bx0, ax, hugK), hy = lerp(by0, ay + 230 * (as / 0.62), hugK);
    bossSvg += `<g opacity="${ease((tf - 0.45) / 0.3)}">${art.boss({ x: hx, y: hy, s: lerp(bs * 0.45, 0.3 * (as / 0.62), hugK), mood: "scared", beat: beat * 0.5, tear: 1 - clamp01(hugK * 1.2 - 0.2) })}</g>`;
  }
  const flash = tf > 0.35 && tf < 0.75 ? 1 - Math.abs(tf - 0.55) / 0.2 : 0;

  // ── 光束、集氣、泡泡 ──
  let fx = "";
  const mouthX = ax + 40 * (as / 0.36), mouthY = ay + 55 * (as / 0.36);
  if (ph === "fight" && c.phase === "out") fx += art.beam({ x1: mouthX, y1: mouthY, x2: bx0 - 40, y2: by0 + 10, len: ease(clamp01(c.k / 0.85)), power: 0.85 + 0.15 * (c.n / Math.max(1, v.rounds)), f });
  if (ph === "fight" && c.phase === "in") fx += art.charge({ x: mouthX - 20, y: mouthY - 30, k: c.k, f });
  if (c.phase === "intro" && ver === "short" && t >= 6.5 && t < 8) for (let i = 0; i < 6; i++) { const p = ((t - 6.5) * 2.2 + i / 6) % 1; fx += `<path d="M${ax - 260 + p * 240},${ay - 120 + i * 30} q60,-30 ${120 - p * 60},10" stroke="#fff" stroke-width="7" fill="none" opacity="${0.6 * (1 - p)}" stroke-linecap="round"/>`; }
  if (ph === "thoughts" && c.n >= 18) {
    const i = c.n - 18, words = (data.bubbles as Record<string, string[]>)[lang];
    const side = i % 2 ? 1 : -1, tx = bx0 + side * W * 0.08, ty = by0 - H * (land ? 0.2 : 0.3);
    if (c.phase === "in") fx += art.bubble({ x: lerp(bx0, tx, ease(c.k)), y: lerp(by0 - 60, ty, ease(c.k)), s: 0.3 + 0.7 * ease(c.k), o: 1, text: words[i % words.length], lang, wob: Math.sin(f / 12) * 3 });
    else {
      const u = ease(c.k);
      fx += art.bubble({ x: lerp(tx, W * 1.1, u), y: lerp(ty, -H * 0.1, u) + Math.sin(f / 9) * 14, s: 1 - 0.3 * u, o: 1 - clamp01((c.k - 0.6) / 0.4), text: words[i % words.length], lang, wob: Math.sin(f / 10) * 6 + u * 20 });
      for (let j = 0; j < 5; j++) { const p = ((c.k * 2 + j / 5) % 1); fx += `<path d="M${mouthX + p * 300},${mouthY - p * 160 + j * 12} q50,-24 100,-6" stroke="#e8f7ff" stroke-width="5" fill="none" opacity="${0.5 * (1 - p)}" stroke-linecap="round"/>`; }
    }
  }
  const scene = art.arena(W, H, calm, f) + bossSvg + fx
    + aw.awaluz7({ state, x: ax, y: ay, s: as, f, fill, pose, lively: ph === "heart" ? 0.6 : 1 })
    + (hugK > 0 ? art.hugArms({ x: ax, y: ay, sc: as, k: hugK }) : "");

  // ── 介面 ──
  const roundsDone = Math.max(0, Math.min(c.phase === "end" ? v.rounds : c.n, v.transform === "end" ? v.rounds : (v.transform as number)));
  const score = Math.min(roundsDone, 18) * 250 + Math.max(0, Math.min(roundsDone, 36) - 18) * 100 + (c.phase === "out" && ph === "fight" && c.k > 0.85 ? 250 : 0);
  const barLabel = tf >= 1 ? (en ? "Heartbeat Boss → little heart" : "心跳魔王 → 小心臟") : (en ? "HEARTBEAT BOSS" : "心跳魔王");
  const barX = lay.bar[0], barY = lay.bar[1];
  const blackout = ver === "short" ? 1 - clamp01((t - 1.5) / 0.4) : 1 - clamp01((t - 0.3) / 0.6);
  const lastHitDrop = c.phase === "in" && c.n >= 1 && ph === "fight" ? Math.round(roundBpm(v, c.n) - roundBpm(v, c.n - 1) - 2) : 0;
  const pop = lastHitDrop < 0 && sinceHit < 1.2 ? `<text x="${bx0 + 170}" y="${by0 - 230 - sinceHit * 60}" font-family='${art.RND}' font-weight="900" font-size="64" fill="#7fe0ff" stroke="#fff" stroke-width="8" paint-order="stroke" opacity="${1 - sinceHit / 1.2}">${lastHitDrop}</text>` : "";
  const plus = c.phase === "in" && ph !== "heart" ? clamp01(c.k * 3) * (1 - clamp01((c.k - 0.85) / 0.15)) : 0;
  const hudO = 1 - 0.6 * clamp01((t - tfStart) / 30) * (ver === "long" ? 1 : 0);
  const bar = art.bossBar({ x: barX, y: barY, bpm, label: barLabel, scroll: bt * 90 * 60 / Math.max(50, bpm), plus, o: hudO });

  // 大字
  const labels = data.labels as Record<string, { zh: string; en: string }>;
  const key = c.phase === "out" ? (ph === "thoughts" ? "out_thoughts" : ph === "heart" ? "out_heart" : "out") : ph === "heart" ? "in_heart" : "in";
  const bigZh = c.phase === "in" ? `${en ? "IN" : "吸"} ${c.remain}` : `${en ? "OUT" : "吐"} ${c.remain}`;
  const showBig = c.phase === "in" || c.phase === "out";
  const bigC = c.phase === "in" ? "#6a3fd8" : "#28a8d8";
  // 字幕：目前正在說的那句
  const vLines = LINES.filter((l) => l.v === ver);
  const cur = vLines.filter((l) => { const a = lineAt(v, l), d = DURS[`${lang}/${l.id}`] ?? 2.6; return t >= a && t < a + d + 0.5; }).pop();
  const capO = cur ? clamp01((t - lineAt(v, cur)) / 0.15) : 0;
  // 系統橫幅
  const bn = (data.banners as { v: string; at?: number; until?: number; cue?: string; len?: number; c: string; zh: string; en: string }[]).filter((b) => b.v === ver).map((b) => {
    const a = b.at ?? segStart(v, Number(b.cue!.split(":")[1]), b.cue!.split(":")[0]), u = b.until ?? a + (b.len ?? 5);
    return { ...b, a, u, o: clamp01((t - a) / 0.25) * clamp01((u - t) / 0.25) };
  }).filter((b) => b.o > 0).pop();
  // 「吸 ♥↑ 吐 ♥↓」揭曉圖示（short 第 2 輪、long 第 4 輪的吐氣）
  const revealN = ver === "short" ? 1 : 3, reveal = c.phase === "out" && c.n === revealN ? clamp01(c.k * 4) : 0;
  const methodO = ver === "short" ? clamp01((t - 10.8) / 0.3) * clamp01((13 - t) / 0.3) : clamp01((t - 30.2) / 0.4) * clamp01((45 - t) / 0.4);
  // 片尾
  const endO = c.phase === "end" ? clamp01((t - pe - (ver === "short" ? 1.8 : 1)) / 0.6) : 0;
  const endTitle = ver === "short" ? (en ? ["It was never", "your enemy"] : ["它不是敵人", "只是太害怕"]) : (en ? ["Heart racing?", "In 4 · Out 6"] : ["心跳太快時", "吸 4 · 吐 6"]);
  const cta = ver === "short" ? (en ? "Full 10-min boss fight ▶ long video" : "完整 10 分鐘魔王戰 ▶ 長片") : (en ? "Next boss: the Night Ghost" : "下一隻魔王：失眠夜鬼");
  const ctaO = ver === "short" ? clamp01((t - 56.5) / 0.4) : clamp01((t - 578) / 0.8);
  const logoO = ver === "short" ? clamp01((t - 57.3) / 0.5) : clamp01((t - 584) / 0.8);
  const ghost = ver === "long" ? art.nightGhost({ x: W * 0.84, y: H * 0.42, s: 0.9, o: clamp01((t - 578) / 2) * 0.9 }) : "";

  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute" }}>
        <g transform={shake}><g transform={camAt(CAMS[ver], t, W, H)} dangerouslySetInnerHTML={{ __html: scene }} /></g>
        <g dangerouslySetInnerHTML={{ __html: pop + ghost }} />
        {flash > 0 && <rect width={W} height={H} fill="#fff" opacity={flash * 0.85} />}
        {ver === "short" && t >= 6.6 && t < 8 && <rect width={W} height={H} fill="#ff2244" opacity={0.22 * Math.max(0, Math.sin((t - 6.6) * Math.PI * 2 / 0.7))} />}
        {deep > 0 && <rect width={W} height={H} fill="#05061a" opacity={deep} />}
        <rect width={W} height={H} fill="#000" opacity={blackout} />
        <g dangerouslySetInnerHTML={{ __html: bar }} />
      </svg>
      <Hud x={lay.hud[0]} y={lay.hud[1]} right={lay.hud[2]} score={score} tag={en ? "CalmQuest · Bosses Inside You EP1" : "CalmQuest · 身體裡的魔王 EP1"} o={hudO * (1 - blackout)} />
      {showBig && <BigText zh={bigZh} en={(en ? labels[key].en : labels[key].zh)} c={bigC} x={lay.big[0] * W} y={lay.big[1] * H} k={c.phase === "in" ? c.fill : 1 - c.fill} scale={land ? 0.8 : 1} o={1 - 0.4 * deep / 0.6} />}
      {reveal > 0 && <div style={{ position: "absolute", left: lay.big[0] * W - 360, width: 720, top: lay.big[1] * H + (land ? 190 : 230), textAlign: "center", opacity: reveal }}><span style={{ display: "inline-block", padding: "8px 30px", borderRadius: 999, background: "rgba(255,255,255,.95)", boxShadow: "0 6px 0 rgba(0,0,0,.25)", fontFamily: en ? "Montserrat, Arial" : '"PingFang TC", sans-serif', fontWeight: 900, fontSize: 50, color: "#6a3fd8" }}>{en ? "IN ♥↑   OUT ♥↓" : "吸 ♥↑　吐 ♥↓"}</span></div>}
      {bn && <BannerBox text={en ? bn.en : bn.zh} c={bn.c} x={lay.banner[0] * W} y={lay.banner[1] * H} o={bn.o} lang={lang} />}
      {methodO > 0 && <MethodCard v={v} lang={lang} x={lay.method[0] * W} y={lay.method[1] * H + (ver === "short" ? 100 : 0)} o={methodO} minutes={ver === "long" ? 10 : undefined} />}
      {cur && <Caption text={en ? cur.en : cur.zh} who={cur.who} x={lay.cap[0] * W} y={lay.cap[1] * H} w={lay.capW} o={capO} lang={lang} />}
      {endO > 0 && <div style={{ position: "absolute", left: 0, right: 0, top: ver === "short" ? 400 : H * 0.12, textAlign: "center", opacity: endO }}>
        {endTitle.map((s, i) => <div key={i} style={{ fontFamily: en ? "Montserrat, Arial" : '"PingFang TC", sans-serif', fontWeight: 900, fontSize: land ? 76 : 70, lineHeight: 1.3, color: "#fff", WebkitTextStroke: "12px #6a3fd8", paintOrder: "stroke fill" }}>{s}</div>)}
      </div>}
      {ctaO > 0 && <div style={{ position: "absolute", left: 0, right: 0, top: ver === "short" ? 1395 : H * 0.76, textAlign: "center", opacity: ctaO, fontFamily: en ? "Montserrat, Arial" : '"PingFang TC", sans-serif', fontWeight: 900, fontSize: land ? 54 : 48, color: "#fff", WebkitTextStroke: "10px #6a3fd8", paintOrder: "stroke fill" }}>{cta}</div>}
      {logoO > 0 && <EndLogo x={ver === "short" ? 540 : W * 0.17} y={ver === "short" ? 600 : H * 0.36} size={ver === "short" ? 200 : 260} o={logoO} />}
      <div style={{ position: "absolute", left: 0, right: 0, top: lay.disc * H, textAlign: "center", fontFamily: en ? "Montserrat, Arial" : '"PingFang TC", sans-serif', fontSize: 24, color: "#fff", opacity: 0.55 * (1 - blackout) * (ver === "short" && c.phase === "end" ? 0 : 1) }}>
        {en ? "Game numbers, not your real heart rate" : "遊戲數字，不是你的真實心率"}
      </div>
      <VoTrack id="boss01" ver={ver} v={v} lang={lang} lines={LINES} />
    </AbsoluteFill>
  );
};
