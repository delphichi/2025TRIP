// @ts-nocheck
// 纏繞畫呼吸「通用步驟播放器」（11/14，EP04 起用）：一口氣＝一個 step，資料全在 json（asatex/doodle/gen_doodleNN.js 產生）。
// step = { paths: [{ id, walk|pts, edges?, band?, closed?, fill?, z, clipOnly? }]（clipOnly＝只定義裁切區，放在 paths 最後）, els: [{ u, s, d, clip?, z }] }
//   吸氣：這口的線＋紋路以虛線浮出；吐氣：章魚依序走過每條 path（中間跳一下），走到哪、紋路長到哪（u 0..1）。
// 新的一集＝寫 gen_doodleNN.js ＋ 一個三行的元件檔（makeDoodle(data)）＋ Root 註冊。
import React from "react";
import { AbsoluteFill, Img, staticFile, useCurrentFrame } from "remotion";
import aw from "../kit/awaluz7.gen.js";
import { W, H, caption, cue } from "./OneBreath";

const FPS = 30;
const clamp = (x) => Math.max(0, Math.min(1, x));
const ease = (x) => { const u = clamp(x); return 0.5 - 0.5 * Math.cos(Math.PI * u); };
const lerp = (a, b, u) => a + (b - a) * u;
const L = (lang, zh, en) => (lang === "zh" ? zh : en);
const SANS = "'PingFang TC','Noto Sans TC',sans-serif", RND = "Montserrat,'Arial Rounded MT Bold',Arial,sans-serif";
const poly = (p) => "M" + p.map(([x, y]) => `${x},${y}`).join(" L");
const lenOf = (pts) => { const c = [0]; for (let i = 1; i < pts.length; i++) c.push(c[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1])); return c; };
const partial = (pts, cum, f) => {
  const need = cum[cum.length - 1] * clamp(f); let i = 1; while (i < pts.length - 1 && cum[i] < need) i++;
  const r = (need - cum[i - 1]) / Math.max(1e-6, cum[i] - cum[i - 1]), q = [lerp(pts[i - 1][0], pts[i][0], clamp(r)), lerp(pts[i - 1][1], pts[i][1], clamp(r))];
  return { d: poly([...pts.slice(0, i), q]), at: q, dx: pts[i][0] - pts[i - 1][0] };
};

export const makeDoodle = (data) => {
  const TOTAL = data.total, BR = data.breaths, ST = data.steps, CAP = data.captions, R0 = data.reveal, END = data.end, TH = data.theme;
  const INK = TH.ink, DASH = TH.dash, PAPER = TH.paper, EP = data.ep;
  // 預算長度
  ST.forEach((s) => s.paths.forEach((p) => { p.walk = p.walk || p.pts || [[0, 0], [0, 0]]; p.cum = lenOf(p.walk); if (p.edges) p.ecum = p.edges.map(lenOf); }));
  const allPaths = ST.flatMap((s, si) => s.paths.map((p, pi) => ({ ...p, si, pi })));
  const zs = [...new Set([...allPaths.map((p) => p.z), ...ST.flatMap((s) => s.els.map((e) => e.z ?? 0))])].sort((a, b) => a - b);
  const solid = (d, w) => `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const dashed = (d, o, w = 4) => `<g opacity="${o.toFixed(3)}"><path d="${d}" fill="none" stroke="${DASH}" stroke-width="14" opacity="0.2" stroke-linecap="round" filter="url(#ds-soft)"/><path d="${d}" fill="none" stroke="${DASH}" stroke-width="${w}" stroke-dasharray="11 13" opacity="0.85" stroke-linecap="round"/></g>`;
  const clipPoly = (p) => p.band || p.pts;
  const defs = `<defs>${allPaths.filter((p) => clipPoly(p)).map((p) => `<clipPath id="ds${EP}-${p.id}"><path d="${poly(clipPoly(p))} Z"/></clipPath>`).join("")}
    <filter id="ds-soft" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="12"/></filter>
    <linearGradient id="ds-bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${TH.bg0}"/><stop offset="1" stop-color="${TH.bg1}"/></linearGradient></defs>`;
  const SKY = [[80, 200], [990, 150], [60, 1650], [1010, 1560], [150, 1820], [940, 1840], [520, 120], [300, 90], [780, 1880]];
  const SKYW = [[60, 80], [1860, 60], [1500, 1000], [1880, 900], [700, 1040], [1200, 40], [980, 1010], [1700, 500], [1100, 700]];
  const bgSvg = (t, wide) => `<rect width="${wide ? 1920 : W}" height="${wide ? 1080 : H}" fill="url(#ds-bg)"/>` + (wide ? SKYW : SKY).map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="${2 + (i % 3)}" fill="#fff" opacity="${(0.25 + 0.2 * Math.sin(t * 1.3 + i * 1.7)).toFixed(2)}"/>`).join("");
  const desk = () => `<rect x="96" y="414" width="888" height="1100" rx="40" fill="#000" opacity="0.35" filter="url(#ds-soft)"/><rect x="90" y="400" width="900" height="1100" rx="40" fill="${PAPER}"/>`;
  const OS = 0.1;
  const octoAt = (p, state, pose, fill, flip, t, walk, s = OS) => aw.awaluz7({ x: p[0], y: p[1] - 360 * s * 0.92 - (walk ? 4 * Math.abs(Math.sin(t * 7)) : 0), s, state, pose, fill, f: Math.round(t * 30), flip });
  const bubbles = (x, y, t) => [0, 1, 2].map((j) => { const u = (t * 0.6 + j / 3) % 1; return `<circle cx="${(x + 26 + Math.sin(u * 6 + j) * 7).toFixed(1)}" cy="${(y - 50 - u * 80).toFixed(1)}" r="${(3.5 + j * 1.8) * (1 - u * 0.4)}" fill="none" stroke="#7fb8e8" stroke-width="2.5" opacity="${(1 - u).toFixed(2)}"/>`; }).join("");
  const big = (lang, zh, en, col, sub) => `<text x="540" y="230" text-anchor="middle" font-family="${lang === "zh" ? SANS : RND}" font-weight="900" font-size="${lang === "zh" ? 84 : 70}" fill="#fff" stroke="${col}" stroke-width="14" paint-order="stroke">${L(lang, zh, en)}</text>` +
    (sub ? `<text x="540" y="302" text-anchor="middle" font-family="${RND}" font-weight="800" font-size="32" letter-spacing="4" fill="${TH.soft}">${sub}</text>` : "");
  // 吐氣時，第 k 條 path 的進度（多條就平分，後面的先跳 12%）
  const pathProg = (n, k, w) => { const loc = clamp((w - k / n) * n); return k === 0 ? loc : clamp((loc - 0.12) / 0.88); };
  const hopPos = (from, to, h, ht) => [lerp(from[0], to[0], ease(h)), lerp(from[1], to[1], ease(h)) - Math.sin(Math.PI * clamp(h)) * ht];
  const endOf = (si) => { const ps = ST[si].paths.filter((q) => !q.clipOnly), p = ps[ps.length - 1]; return p.walk[p.walk.length - 1]; };

  const Comp: React.FC<{ lang?: "zh" | "en"; at?: number; wide?: boolean }> = ({ lang = "zh", at, wide = false }) => {
    const frame = useCurrentFrame(), t = at ?? frame / FPS;
    const cur = BR.find((b) => t >= b.a && t < b.b), ph = cur ? (t < cur.m ? "in" : "out") : null;
    const u = cur ? (ph === "in" ? (t - cur.a) / (cur.m - cur.a) : (t - cur.m) / (cur.b - cur.m)) : 0;
    const wg = ph === "out" ? ease(u) * 0.15 + u * 0.85 : 0;
    const stState = (si) => (t >= BR[si].b ? "done" : cur && cur.i === si ? ph : null);
    let g = desk(), octo = null;
    for (const z of zs) {
      let fills = "", strokes = "", els = "";
      for (const p of allPaths.filter((q) => q.z === z)) {
        const st = stState(p.si); if (!st || p.clipOnly) continue;
        const n = ST[p.si].paths.filter((q) => !q.clipOnly).length, pr = st === "done" ? 1 : st === "in" ? 0 : pathProg(n, p.pi, wg), ap = st === "in" ? ease(u * 1.6) : 0;
        const outline = p.edges ? null : p.pts ? poly(p.pts) + (p.closed ? " Z" : "") : null;
        if (p.fill && (st === "done" || (st === "out" && pr > 0))) fills += `<path d="${poly(clipPoly(p))} Z" fill="${PAPER}" opacity="${st === "done" ? 1 : ease(pr * 1.5).toFixed(3)}"/>`;
        if (st === "done") { if (p.edges) strokes += solid(poly(p.band) + " Z", 4.5); else if (outline) strokes += solid(outline, 6); continue; }
        if (st === "in") { if (p.edges) strokes += dashed(poly(p.band) + " Z", ap, 3.5); else if (outline) strokes += dashed(outline, ap, 5); continue; }
        // 吐氣中
        if (p.edges) { strokes += dashed(poly(p.band) + " Z", 1 - pr * 0.7, 3.5); p.edges.forEach((e, j) => (strokes += solid(partial(e, p.ecum[j], pr).d, 4.5))); }
        else if (outline) { strokes += dashed(outline, 1 - pr * 0.6, 5); strokes += solid(partial(p.walk, p.cum, pr).d, 6); }
        const loc = clamp((wg - p.pi / n) * n);
        if (loc > 0 && loc < 1 || (p.pi === n - 1 && loc >= 1)) {
          if (p.pi > 0 && loc < 0.12) { const prev = ST[p.si].paths[p.pi - 1]; octo = { p: hopPos(prev.walk[prev.walk.length - 1], p.walk[0], loc / 0.12, 90), flip: false, hop: true }; }
          else { const pp = partial(p.walk, p.cum, pr); octo = { p: pp.at, flip: pp.dx < 0 }; }
        }
      }
      ST.forEach((s, si) => {
        const st = stState(si); if (!st) return;
        const list = s.els.filter((e) => (e.z ?? 0) === z); if (!list.length) return;
        const dashO = st === "in" ? ease(u * 1.6) * 0.75 : st === "out" ? 0.75 * (1 - ease(u) * 0.3) : 0, w = st === "done" ? 2 : st === "in" ? 0 : wg;
        const byClip = {}; list.forEach((e) => (byClip[e.clip || ""] = byClip[e.clip || ""] || []).push(e));
        for (const [c, es] of Object.entries(byClip)) els += `<g${c ? ` clip-path="url(#ds${EP}-${c})"` : ""}>${es.map((e) => { const f = clamp((w - e.u) / 0.04); return (f < 1 && dashO > 0 && e.d ? `<g opacity="${(dashO * (1 - f)).toFixed(3)}">${e.d}</g>` : "") + (f > 0 ? (f < 1 ? `<g opacity="${f.toFixed(3)}">${e.s}</g>` : e.s) : ""); }).join("")}</g>`;
      });
      g += fills + els + strokes;
    }
    // 陰影（揭曉時，疊在紙色底之上，用 multiply 讓線條還看得見）
    const shade = ease((t - R0) / 3);
    if (shade > 0) g += `<g opacity="${shade.toFixed(3)}" style="mix-blend-mode:multiply">${data.shade.map((s) => `<g${s.clip ? ` clip-path="url(#ds${EP}-${s.clip})"` : ""}><path d="${s.d}" fill="none" stroke="#8d877f" stroke-width="${s.w}" opacity="${s.o}" filter="url(#ds-soft)"/></g>`).join("")}</g>`;
    // 章魚
    const start0 = ST[0].paths[0].walk[0], park = [start0[0] + 260, start0[1] - 120];
    let state = "ready", pose = "wave", fill = 0.4, flip = false, walking = false, pos = park, os = OS;
    if (cur && ph === "in") {
      const from = cur.i > 0 ? endOf(cur.i - 1) : park, to = ST[cur.i].paths[0].walk[0];
      pos = hopPos(from, to, u / 0.35, 110); state = "in"; pose = u < 0.35 ? "jump" : "stretch"; fill = 0.2 + 0.75 * ease(u);
    } else if (cur && octo) { pos = octo.p; flip = octo.flip; state = "out"; pose = octo.hop ? "jump" : "idle"; walking = !octo.hop; fill = 0.95 - 0.75 * ease(u); }
    else if (t < BR[0].a) state = t % 3.4 < 0.15 ? "out" : "ready";
    if (t >= R0) {
      const ru = ease((t - R0) / 0.8), from = endOf(ST.length - 1);
      pos = hopPos(from, data.final.octo, (t - R0) / 0.8, 140); os = lerp(OS, 0.16, ru);
      state = Math.floor(t * 2) % 7 === 0 ? "out" : "happy"; pose = ru < 1 ? "jump" : "wave";
      g += `<text x="${data.final.sign[0]}" y="${data.final.sign[1]}" font-family="Snell Roundhand,cursive" font-size="34" fill="${INK}" opacity="${clamp((t - R0 - 0.6) / 0.6)}" transform="rotate(-10 ${data.final.sign[0]} ${data.final.sign[1]})">A7</text>`;
    }
    const art = g + octoAt(pos, state, pose, fill, flip, t, walking, os) + (walking ? bubbles(pos[0], pos[1], t) : "");
    let top = "", mid = "", capS = "", endS = "";
    const [IN, OUT] = data.inout;
    if (cur) {
      const cnt = ph === "in" ? Math.min(IN, Math.floor(u * IN) + 1) : Math.min(OUT, Math.floor(u * OUT) + 1);
      top += ph === "in" ? big(lang, `吸 ${cnt}`, `In ${cnt}`, TH.inCol, L(lang, "INHALE · 虛線浮出來", "SEE THE NEXT LINE")) : big(lang, `吐 ${cnt}`, `Out ${cnt}`, TH.outCol, L(lang, "EXHALE · 慢慢走過去", "WALK IT INTO INK"));
      mid += `<text x="540" y="1600" text-anchor="middle" font-family="${lang === "zh" ? SANS : RND}" font-size="40" font-weight="800" fill="${TH.soft}">${L(lang, `第 ${cur.i + 1} / ${BR.length} 口`, `Breath ${cur.i + 1} / ${BR.length}`)}</text>`;
    } else if (t < data.intro) { const it = data.intro_txt[lang] || data.intro_txt.en;
      top += `<g opacity="${clamp((t - 0.8) / 0.8)}">${big(lang, it[0], it[0], TH.inCol, it[1])}</g>`; mid += `<g opacity="${clamp((t - 4) / 0.8)}"><text x="540" y="1600" text-anchor="middle" font-family="${lang === "zh" ? SANS : RND}" font-size="38" font-weight="700" fill="${TH.sub}">${it[2]}</text></g>`; }
    else if (t >= R0 && t < END) top += `<g opacity="${clamp((t - R0 - 0.3) / 0.5)}">${cue(lang, L(lang, "畫好了！", "Done!"), 300, "#fff6a8")}</g>`;
    const cap = CAP.find((c) => t >= c.a && t < c.b), co = cap ? Math.min(clamp((t - cap.a) / 0.3), clamp((cap.b - t) / 0.3)) : 0;
    if (cap && t < END) capS += `<g opacity="${co.toFixed(2)}">${caption(lang, cap[lang], 1720)}</g>`;
    const brand = `<text x="1040" y="60" text-anchor="end" font-family="Montserrat, Arial" font-size="24" font-weight="800" letter-spacing="4" fill="${TH.soft}" opacity="0.7">FEELFUL</text>`;
    const endO = clamp((t - END) / 0.6), NM = data.name;
    if (endO > 0) endS += `<g opacity="${endO.toFixed(2)}">` +
      `<text x="540" y="560" text-anchor="middle" font-family="${SANS}" font-size="${lang === "zh" ? 70 : 60}" font-weight="900" fill="#fff6a8">${L(lang, "吐一口氣，畫一筆", "Doodle Breath")}</text>` +
      `<text x="540" y="640" text-anchor="middle" font-family="${SANS}" font-size="40" font-weight="800" fill="#fff" opacity="0.85">EP${EP} · ${L(lang, NM[0], NM[1])}</text>` +
      `<text x="540" y="1180" text-anchor="middle" font-family="${SANS}" font-size="${lang === "zh" ? 44 : 38}" font-weight="800" fill="#fff">${L(lang, "下次換一個圖案，一起畫", "New pattern next time. Draw with us")}</text>` +
      `<text x="540" y="1640" text-anchor="middle" font-family="${SANS}" font-size="${lang === "zh" ? 40 : 34}" font-weight="700" fill="#fff" opacity="0.85">Feelful · ${(data.long ? L(lang, "給自己幾分鐘，好好呼吸", "Give yourself a few minutes to breathe") : L(lang, "給自己一分鐘，好好呼吸", "Give yourself one minute to breathe"))}</text></g>`;
    const dark = Math.max(1 - ease(t / 0.8), ease((t - TOTAL + 1.2) / 1.2));
    const VW = wide ? 1920 : W, VH = wide ? 1080 : H;
    const tr = (x, y, k) => (wide ? ` transform="translate(${x},${y}) scale(${k})"` : "");
    let fg = defs + bgSvg(t, wide) + `<g${tr(60, -315, 0.9)}>${art}</g><g${tr(944, 93, 0.9)}>${top}</g><g${tr(944, -880, 0.9)}>${mid}</g><g${tr(971, -642, 0.85)}>${capS}</g><g${tr(840, 0, 1)}>${brand}</g>`;
    if (endO > 0) fg += `<rect width="${VW}" height="${VH}" fill="${TH.bg1}" opacity="${(0.9 * endO).toFixed(3)}"/><g${tr(636, -102, 0.6)}>${endS}</g>`;
    if (dark > 0.001) fg += `<rect width="${VW}" height="${VH}" fill="#0a1418" opacity="${dark.toFixed(3)}"/>`;
    return (
      <AbsoluteFill style={{ background: TH.bg1 }}>
        <svg width={wide ? 1920 : W} height={wide ? 1080 : H} viewBox={`0 0 ${wide ? 1920 : W} ${wide ? 1080 : H}`} dangerouslySetInnerHTML={{ __html: fg }} />
        {endO > 0 && <Img src={staticFile("feelful/kit/logo-whitevisor.svg")} style={wide ? { position: "absolute", left: 870, top: 354, width: 180, opacity: endO } : { position: "absolute", left: 390, top: 760, width: 300, opacity: endO }} />}
      </AbsoluteFill>
    );
  };
  return { Comp, dur: () => Math.round(TOTAL * FPS) };
};
