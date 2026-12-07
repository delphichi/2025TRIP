// @ts-nocheck
// 章魚樂園預告 Shorts：從長片時間軸挑片段（同一份 Park01，直式版面），開頭鉤子字＋片尾導長片
import React from "react";
import { AbsoluteFill, Sequence, useCurrentFrame } from "remotion";
import { Park01 } from "./Park01";
import { Park02 } from "./Park02";
import { Park03 } from "./Park03";
import { Park04 } from "./Park04";
import { Park05 } from "./Park05";
import { Park06 } from "./Park06";
import { EndLogo, FPS, Lang } from "../kit/BreathKit";

const INK = "#3b2466", SANS = "'Noto Sans TC','PingFang TC',sans-serif", RND = "'Nunito','Arial Rounded MT Bold',sans-serif";
const ease = (x: number) => { const k = Math.max(0, Math.min(1, x)); return k * k * (3 - 2 * k); };

/** 每支：片段＝長片的 [起, 迄] 秒；hook＝開頭大字；片尾最後 END 秒蓋導流卡 */
const END = 4;
export const PARK_SHORTS = {
  A: {
    ep: 1,
    segs: [[14.3, 18.0], [98.5, 110.5], [126.6, 130.8], [165.0, 188.0]],
    hook: { zh: ["腦袋停不下來？", "用雲霄飛車學 4-7-8"], en: ["Mind won't slow down?", "Learn 4-7-8 on a roller coaster"] },
  },
  B: {
    ep: 1,
    segs: [[294.0, 310.6], [453.3, 460.0], [491.0, 504.2]],
    hook: { zh: ["燈暗了……", "吐長一點，燈就回來"], en: ["The lights went out...", "Breathe out longer to bring them back"] },
  },
  // EP2 摩天輪 5-5（11/07）
  A2: {
    ep: 2,
    segs: [[14.3, 18.2], [96.3, 109.5], [119.3, 129.8], [165.0, 189.0]],
    hook: { zh: ["腦袋停不下來？", "越叫它停，轉得越快"], en: ["Can't stop overthinking?", "The more you fight it, the faster it spins"] },
  },
  B2: {
    ep: 2,
    segs: [[294.5, 333.0], [465.0, 472.0], [511.8, 521.0]],
    hook: { zh: ["摩天輪卡在最上面……", "呼吸不用停"], en: ["Stuck at the top...", "Your breathing doesn't have to stop"] },
  },
  // EP3 海馬旋轉木馬 4-4-4-4（11/07）
  A3: {
    ep: 3,
    segs: [[14.2, 17.8], [93.8, 115.8], [119.3, 131.0], [165.0, 181.1]], hookY: 560,
    hook: { zh: ["心跳好快？", "越喊冷靜，越快"], en: ["Heart racing?", "Yelling \"calm down\" makes it worse"] },
  },
  B3: {
    ep: 3,
    segs: [[303.8, 323.2], [343.3, 351.0], [360.8, 371.8], [465.1, 472.6], [511.8, 519.8]], hookY: 560,
    hook: { zh: ["煙火「碰！」心跳衝回 110", "抓住四個角"], en: ["BANG! Heart rate back to 110", "Hold on to the four corners"] },
  },
  // EP4 海盜船 生理嘆息（11/08）
  A4: {
    ep: 4,
    segs: [[14.2, 20.1], [93.8, 108.6], [113.3, 116.0], [119.3, 134.4], [165.0, 180.9]], hookY: 560,
    hook: { zh: ["壓力快爆炸？", "你是不是一直在憋氣"], en: ["Stress piling up?", "You've been holding your breath"] },
  },
  B4: {
    ep: 4,
    segs: [[284.5, 304.3], [305.0, 315.0], [319.4, 323.0], [339.4, 342.0], [465.1, 473.8], [511.8, 518.8]], hookY: 560,
    hook: { zh: ["海鷗又丟三箱！", "一口氣，只丟一箱"], en: ["A seagull dropped 3 more boxes!", "One breath, one box"] },
  },
  // EP5 貝殼咖啡杯 交替鼻孔（11/09）
  A5: {
    ep: 5,
    segs: [[10.5, 24.5], [93.6, 104.5], [106.3, 117.5], [118.8, 129.5], [145.0, 155.0]], hookY: 560,
    hook: { zh: ["吃？不吃？", "腦中兩個聲音吵不停"], en: ["Eat? Don't eat?", "The voices won't stop"] },
  },
  B5: {
    ep: 5,
    segs: [[283.0, 305.0], [305.0, 315.0], [339.3, 342.5], [465.1, 476.0], [511.8, 518.8]], hookY: 560,
    hook: { zh: ["炸雞的味道！？", "先不用決定，換邊就好"], en: ["Is that fried chicken?!", "Don't decide yet. Just switch."] },
  },
  // EP6 激流泛舟 蜂鳴呼吸（11/09，自由發揮版：0 秒動作＋冷知識＋一起哼）
  A6: {
    ep: 6,
    segs: [[0.0, 8.4], [14.3, 23.6], [37.6, 56.0], [107.0, 126.0]], hookY: 560, full: { zh: "完整 6 分鐘版", en: "Full 6-minute ride" },
    hook: { zh: ["腦袋嗡嗡嗡？", "跟小章魚哼一次"], en: ["Brain buzzing?", "Hum it quiet"] },
  },
  B6: {
    ep: 6,
    segs: [[234.6, 245.6], [285.8, 302.0], [304.8, 324.2]], hookY: 560, full: { zh: "完整 6 分鐘版", en: "Full 6-minute ride" },
    hook: { zh: ["前方瀑布……", "一路哼下去"], en: ["Waterfall ahead...", "Hum all the way down"] },
  },
};
const dur = (k: string) => PARK_SHORTS[k].segs.reduce((a, [s, e]) => a + (e - s), 0);
export const parkShortDur = (k: string) => Math.round(dur(k) * FPS);

export const ParkShort: React.FC<{ lang: Lang; k: string }> = ({ lang, k }) => {
  const f = useCurrentFrame(), t = f / FPS, D = dur(k), en = lang === "en", S = PARK_SHORTS[k];
  let at = 0;
  const seqs = S.segs.map(([s, e], i) => {
    const from = Math.round(at * FPS), len = Math.round((e - s) * FPS); at += e - s;
    return (
      <Sequence key={i} from={from} durationInFrames={len}>
        <Sequence from={-Math.round(s * FPS)}>{S.ep === 6 ? <Park06 lang={lang} vert noEnd /> : S.ep === 5 ? <Park05 lang={lang} vert noEnd /> : S.ep === 4 ? <Park04 lang={lang} vert noEnd /> : S.ep === 3 ? <Park03 lang={lang} vert noEnd /> : S.ep === 2 ? <Park02 lang={lang} vert noEnd /> : <Park01 lang={lang} vert noEnd />}</Sequence>
      </Sequence>
    );
  });
  const hk = ease(t / 0.4) * (1 - ease((t - 3.4) / 0.5));
  const ec = ease((t - (D - END)) / 0.6);
  return (
    <AbsoluteFill style={{ background: "#1a2257" }}>
      {seqs}
      {hk > 0.01 ? (
        <div style={{ position: "absolute", top: S.hookY || 1110, width: 1080, textAlign: "center", opacity: hk, transform: `scale(${0.85 + 0.15 * hk})` }}>
          <div style={{ fontFamily: en ? RND : SANS, fontWeight: 900, fontSize: en ? 72 : 96, lineHeight: 1.15, color: "#fff", WebkitTextStroke: `16px ${INK}`, paintOrder: "stroke fill", padding: "0 40px" }}>{S.hook[lang][0]}</div>
          <div style={{ fontFamily: en ? RND : SANS, fontWeight: 900, fontSize: en ? 44 : 56, color: "#ffd84a", WebkitTextStroke: `10px ${INK}`, paintOrder: "stroke fill", marginTop: 14, padding: "0 40px" }}>{S.hook[lang][1]}</div>
        </div>
      ) : null}
      {ec > 0.01 ? (
        <AbsoluteFill style={{ background: `rgba(26,20,60,${(0.78 * ec).toFixed(2)})`, opacity: ec, alignItems: "center", justifyContent: "center" }}>
          <div style={{ position: "relative", width: 1080, height: 1920 }}>
            <EndLogo x={540} y={430} size={360} o={1} />
            <div style={{ position: "absolute", top: 860, width: 1080, textAlign: "center", fontFamily: en ? RND : SANS, fontWeight: 900, color: "#fff" }}>
              <div style={{ fontSize: en ? 60 : 76, WebkitTextStroke: `12px ${INK}`, paintOrder: "stroke fill" }}>{S.full ? S.full[lang] : en ? "Full 9-minute ride" : "完整 9 分鐘版"}</div>
              <div style={{ display: "inline-block", marginTop: 34, padding: "20px 46px", borderRadius: 30, background: "#ef5b6b", border: "6px solid #fff", fontSize: en ? 50 : 60 }}>▶ {en ? "Watch the long video" : "看長片"}</div>
              <div style={{ marginTop: 34, fontSize: en ? 34 : 40, color: "#cfc6ff" }}>{S.ep === 6 ? (en ? "Humming Bee Breath · Octopus Park EP6" : "蜂鳴呼吸 · 章魚樂園 EP6") : S.ep === 5 ? (en ? "Alternate Nostril Breathing · Octopus Park EP5" : "交替鼻孔呼吸 · 章魚樂園 EP5") : S.ep === 4 ? (en ? "Physiological Sigh · Octopus Park EP4" : "生理嘆息 · 章魚樂園 EP4") : S.ep === 3 ? (en ? "Box Breathing 4-4-4-4 · Octopus Park EP3" : "箱式呼吸 4-4-4-4 · 章魚樂園 EP3") : S.ep === 2 ? (en ? "5-5 Resonance Breathing · Octopus Park EP2" : "共振呼吸 5-5 · 章魚樂園 EP2") : (en ? "4-7-8 Breathing for Sleep · Octopus Park EP1" : "睡前 4-7-8 呼吸 · 章魚樂園 EP1")}</div>
            </div>
          </div>
        </AbsoluteFill>
      ) : null}
    </AbsoluteFill>
  );
};
