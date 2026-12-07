// FeelFul 深夜讀書 S01EP01《人生勝利組的遊戲規則 ①：給予與接收》8 分鐘版（ReadingKit 模板第一集）
// 書：Shinn, The Game of Life (1925)；跨書：Emerson〈Compensation〉(1841)、Cialdini《影響力》、Grant《給予》。
// 字幕＝正確字；配音稿（scripts/feelful_reading02_vo.sh）用同音字避開多音字。
import React from "react";
import { AbsoluteFill, Audio, interpolate, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { DURS } from "./reading02Durs";
import {
  BookCard, BookOcto, BreathFx, buildTimeline, Chip, cl, DIM, EndCard, fade, geo, GRN, Header, L, lampAt, LampSeg, ListCard, M, P,
  PrincipleCard, QuoteCard, Scene, Subtitle, TitleCard, UNTIL, VerdictCard, YEL,
} from "./ReadingKit";

const SCRIPT = [
  // 一、開頭：人生勝利組的遊戲規則
  P(1.8, "lampOn"),
  L("b01", "B", "還沒睡？"),
  L("a01", "A", "嗯。在讀一本一百年前的書，在講人生的遊戲規則。"),
  L("b02", "B", "……人生勝利組的那種規則？"),
  L("a02", "A", "差不多。你呢？"),
  L("b03", "B", "在生悶氣。我幫同事扛了一整個月的案子，加班、改稿、半夜回訊息。結果升職的是他。"),
  L("a03", "A", "嗯……"),
  L("b04", "B", "我覺得人生根本是一場戰爭。你不搶，就被搶。"),
  L("a04", "A", "那你跟這位作者剛好相反。她第一頁就寫——"),
  M("q1"), P(2.4),
  L("a05", "A", "大多數人以為，人生是一場戰鬥。其實不是，它是一場遊戲。"),
  M("q1off"),
  L("b05", "B", "遊戲總要有規則吧。那人生勝利組的規則是什麼？"),
  L("a06", "A", "她說，第一條，叫做「給予與接收」。"),
  P(0.2, "title"), P(3.4), M("titleOff"),
  // 二、書中觀念
  P(0.3, "c1"),
  M("q2"),
  L("a07", "A", "作者叫希恩，是一百年前紐約的插畫家。她說，你送出去的每一句話、每一個行為，都會回到你身上。"),
  M("q2off"),
  L("a08", "A", "然後她舉了很直接的例子——"),
  M("q3"), P(2.6),
  L("a09", "A", "給出恨，收到恨；給出愛，收到愛；給出批評，收到批評。"),
  M("q3off"),
  L("b06", "B", "聽起來很公平。可是我給了一個月，收到的是同事升職。"),
  L("a10", "A", "她還有一句，你可能會更不爽。她說，要先出手的，是你。"),
  M("q4"), P(1.6),
  L("b07", "B", "我已經先出手了啊！我出手了一整個月！"),
  M("q4off"),
  L("a11", "A", "好，先記住你這句話，等一下我們回來看。"),
  // 三、玫瑰樹
  P(0.5, "c2"),
  L("a12", "A", "她在第一章，講了一個自己的故事。有一年復活節，她走過花店，看到櫥窗裡的玫瑰樹，心裡想：好想收到一棵。"),
  L("b08", "B", "然後就收到了？"),
  L("a13", "A", "然後就收到了。隔天她跟朋友道謝，朋友說——"),
  M("q5"), P(2.0),
  L("a14", "A", "「我送你的不是玫瑰，是百合！」花店送錯了。"),
  M("q5off"),
  L("b09", "B", "等一下，這不就是花店出包嗎？"),
  L("a15", "A", "她說，是因為她心裡先想要了，所以才會送錯。"),
  L("b10", "B", "那每天被送錯的包裹，是因為有人很想要別人的包裹嗎？"),
  L("a16", "A", "好，這個故事，我也沒辦法幫她辯護。"),
  M("vD"), P(2.2), M("vDoff"),
  L("b11", "B", "那這本書，還能讀嗎？"),
  L("a17", "A", "能。只是要分清楚，哪些是故事，哪些是可以拿來測試的東西。我們繼續往下找。"),
  // 四、愛默生
  P(0.5, "c3"),
  L("a18", "A", "比希恩早八十年，美國的愛默生，寫過一篇文章，叫〈補償〉。他也說，給出去的會回來，但多了一個轉折——"),
  M("q6"), P(2.8),
  L("a19", "A", "我們收到的好處，要一筆一筆還出去。但他說的是：還給「某個人」。"),
  M("q6off"),
  L("b12", "B", "某個人？不是還給當初給我的那個人？"),
  L("a20", "A", "他說，大部分時候，我們根本沒辦法回報當初幫我們的人。所以只能往前傳。"),
  L("b13", "B", "所以我幫同事一個月，回來的，不一定是他。"),
  L("a21", "A", "對。希恩說，會回到你身上；愛默生說，會回來，但不一定從原路回來。這就是他們不一樣的地方。"),
  // 五、西奧迪尼
  P(0.5, "c4"),
  M("bk1"),
  L("a22", "A", "還有一位社會心理學家，叫西奧迪尼，他寫過一本《影響力》。書裡有一個很有名的實驗。"),
  M("bk1off"),
  L("b14", "B", "什麼實驗？"),
  L("a23", "A", "實驗裡，有一位假扮成受試者的研究助理。休息時間，他出去一下，順便幫旁邊的人帶了一罐可樂回來。後來他請對方買抽獎券。收過可樂的人，買的張數，大約是沒收過的兩倍。"),
  L("b15", "B", "一罐可樂，換兩倍？"),
  L("a24", "A", "而且，就算他們不太喜歡這個人，也一樣會買。西奧迪尼說，這叫「互惠」：人收到了，就會覺得欠了什麼。"),
  L("b16", "B", "所以真正在還我的，不是宇宙，是人。"),
  L("a25", "A", "嗯。我覺得，這是整本書最值得改寫的地方。"),
  M("vY"), P(2.4), M("vYoff"),
  // 六、格蘭特
  P(0.3, "c5"),
  L("b17", "B", "可是照互惠的說法，我幫了他一個月，他應該要還我啊。"),
  M("bk2"),
  L("a26", "A", "這就是第三本書要講的。華頓商學院的格蘭特，寫了一本《給予》。他研究發現，在最失敗的那群人裡，給予者特別多。"),
  M("bk2off"),
  L("b18", "B", "……你是在說我嗎？"),
  L("a27", "A", "先聽完。最成功的那群人裡，給予者也特別多。"),
  L("b19", "B", "同樣是給，怎麼差這麼多？"),
  L("a28", "A", "差在有沒有顧到自己。一直給，給到把自己掏空、被別人一直拿的，通常在最底下。會給，但也知道保護自己的，才會爬到最上面。"),
  // 七、深夜追問
  P(0.5, "c6"),
  L("b20", "B", "那我到底是哪一種？"),
  L("a29", "A", "我問你，你幫他的時候，心裡有沒有在記帳？"),
  L("b21", "B", "……有。我記得很清楚，哪天幾點，幫了什麼。"),
  L("a30", "A", "那就是了。你一記帳，給予就變成投資。投資沒有回本，就會變成你現在這種悶氣。"),
  L("b22", "B", "可是不記帳，不就是讓人白拿？"),
  L("a31", "A", "不是。格蘭特那條線就在這裡：可以給，但要給在不會掏空你的地方。愛默生那條線是：不要只盯著原路。"),
  L("b23", "B", "所以希恩那句「給出什麼就收到什麼」，要怎麼改？"),
  L("a32", "A", "我會改成：給出去的，會被回應，但不一定從原路回來。而且，只有在你沒有把自己掏空的時候，才算數。"),
  M("vG"), P(2.6), M("vGoff"),
  // 八、呼吸＋行動
  P(0.3, "c7"),
  L("b24", "B", "那明天，可以怎麼試？"),
  L("a33", "A", "等一下再說明天。先陪我做一件事，現在就做。你整晚都在記帳，先把帳本放下。"),
  M("octoIn"), P(0.6),
  L("a34", "A", "吸氣四秒，吐氣六秒，跟著小章魚就好。吸氣的時候，想起一個幫過你，你卻一直沒機會回報的人。吐氣的時候，在心裡跟他說聲謝謝。"),
  P(0.4, "inhale"),
  L("a35", "A", "吸氣……"),
  UNTIL("inhale", 4), M("exhale"),
  L("a36", "A", "吐氣……謝謝他。把帳本放下。"),
  UNTIL("exhale", 6), M("breathEnd"), P(1.0, "octoOut"), P(0.4),
  L("b25", "B", "……我想到我大學的學長。他幫我改了整份履歷，我連一頓飯都沒請過他。"),
  L("a37", "A", "愛默生說的就是這個。你還不了他，所以傳下去。"),
  L("b26", "B", "傳給那個同事？"),
  L("a38", "A", "也可以傳給比較值得的人。"),
  L("a39", "A", "好，現在說明天。這一週，每天把一句順口的批評，換成一句具體的感謝。該說的問題照說，只換掉順口的那句。"),
  M("action"),
  L("b27", "B", "然後呢？"),
  L("a40", "A", "記兩件事：對方怎麼回應你，還有你自己的心情，一到十分。"),
  L("b28", "B", "不用相信它？"),
  L("a41", "A", "去測試它。"),
  P(1.6, "actionOff"),
  M("rule"), P(4.2), M("ruleOff"),
  // 九、鋪梗
  P(0.3, "c8"),
  L("b29", "B", "可是……我心裡還是會一直想：「他欠我」。"),
  L("a42", "A", "那就是第一章的另一半了。希恩說，你心裡反覆想像的畫面，遲早會出現在你的生活裡。她把人的心，分成三層。"),
  L("b30", "B", "三層？"),
  L("a43", "A", "下一集再說。"),
  M("next"), P(2.6), M("nextOff"),
  // 十、笑聲結尾
  L("b31", "B", "好。那我明天，先給老闆一句感謝。"),
  L("a44", "A", "嗯。"),
  L("b32", "B", "然後等他還我一個加薪。"),
  L("a45", "A", "……你看，又開始記帳了。"),
  L("b33", "B", "哈，好啦好啦。"),
  L("a46", "A", "快去睡吧，晚安。"),
  P(0.3, "lampOff"),
  L("b34", "B", "晚安。明天先給，不記帳。"),
  P(0.6, "end"), P(5.0),
];

const { lines: LINES, marks: MK, total: TOTAL } = buildTimeline(SCRIPT, DURS);
export const R2_FPS = 30;
export const R2_DUR = Math.ceil(TOTAL * R2_FPS);
export const R2_MARKS = MK;

const CLOCK: [string, string][] = [["lampOn", "01:12"], ["c1", "01:15"], ["c2", "01:19"], ["c3", "01:24"], ["c4", "01:29"], ["c5", "01:33"], ["c6", "01:37"], ["c7", "01:41"], ["c8", "01:45"]];
const LAMP: LampSeg[] = [["vD", "vDoff", DIM, 0.4], ["vY", "vYoff", YEL, 1.15], ["vG", "vGoff", GRN, 1.15]];
const SHELF = [
  { name: "Shinn 1925", at: MK.q1 },
  { name: "Emerson 1841", at: MK.q6 },
  { name: "Cialdini《影響力》", at: MK.bk1 },
  { name: "Grant《給予》", at: MK.bk2 },
];

export const Reading02: React.FC = () => {
  const frame = useCurrentFrame();
  const { width: W, height: H, fps } = useVideoConfig();
  const t = frame / fps;
  const g = geo(W, H);
  const { col, pow } = lampAt(t, MK, LAMP);
  const clock = [...CLOCK].reverse().find(([m]) => t >= MK[m])?.[1] ?? "01:12";
  const headO = interpolate(t, [0.5, 1.5], [0, 1], cl) * interpolate(t, [MK.end, MK.end + 1], [1, 0], cl);

  // 章魚：呼吸段探出、片尾揮手
  const inK = interpolate(t, [MK.inhale, MK.inhale + 4], [0, 1], cl);
  const outK = interpolate(t, [MK.exhale, MK.exhale + 6], [0, 1], cl);
  const ease = (x: number) => 0.5 - 0.5 * Math.cos(Math.PI * x);
  const inBreath = t >= MK.inhale && t < MK.breathEnd;
  const fill = t < MK.inhale ? 0.3 : t < MK.exhale ? 0.3 + 0.7 * ease(inK) : t < MK.breathEnd ? 1 - 0.7 * ease(outK) : 0.3;
  const phase = !inBreath ? "ready" : t < MK.exhale ? "in" : "out";
  const showBreath = fade(t, MK.octoIn, MK.octoOut + 0.8, 0.8);
  const showEnd = interpolate(t, [MK.end - 0.2, MK.end + 0.8], [0, 1], cl);
  const show = Math.max(showBreath, showEnd);
  const fadeOut = interpolate(t, [TOTAL - 1.2, TOTAL], [1, 0], cl);

  return (
    <AbsoluteFill style={{ background: "#050914" }}>
      <AbsoluteFill style={{ opacity: fadeOut }}>
        <Scene t={t} g={g} col={col} pow={pow}>
          <BookOcto g={g} t={t} f={frame} show={show} fill={fill} phase={phase} wave={showEnd} />
        </Scene>
        {inBreath ? <BreathFx g={g} inK={t < MK.exhale ? inK : 0} outK={t >= MK.exhale ? outK : 0} /> : null}

        <Header t={t} g={g} clock={clock} o={headO} series="深夜讀書｜人生勝利組的遊戲規則 ①" shelf={SHELF} />

        <TitleCard t={t} a={MK.title} b={MK.titleOff + 0.3} g={g} kicker="FeelFul 深夜讀書 · S01EP01" title="人生勝利組的遊戲規則" sub="① 給予與接收" book="The Game of Life and How to Play It · Florence Scovel Shinn, 1925" />

        <QuoteCard t={t} a={MK.q1} b={MK.q1off + 0.5} g={g} en="Most people consider life a battle, but it is not a battle, it is a game." src="The Game · Shinn, 1925" />
        <QuoteCard t={t} a={MK.q2} b={MK.q2off + 0.4} g={g} en="…whatever man sends out in word or deed, will return to him; what he gives, he will receive." src="The Game · Shinn, 1925" />
        <QuoteCard t={t} a={MK.q3} b={MK.q3off + 0.5} g={g} en="If he gives hate, he will receive hate; if he gives love, he will receive love; if he gives criticism, he will receive criticism." src="The Game · Shinn, 1925" />
        <QuoteCard t={t} a={MK.q4} b={MK.q4off + 0.4} g={g} en="…man must make the first move." src="The Game · Shinn, 1925" />
        <QuoteCard t={t} a={MK.q5} b={MK.q5off + 0.5} g={g} en="I didn’t send you a rose-tree, I sent you lilies!" src="The Game · Shinn, 1925" />
        <QuoteCard t={t} a={MK.q6} b={MK.q6off + 0.5} g={g} en="The benefit we receive must be rendered again, line for line, deed for deed, cent for cent, to somebody." src="Ralph Waldo Emerson · Compensation, 1841" />
        <BookCard t={t} a={MK.bk1} b={MK.bk1off + 0.4} g={g} zh="影響力" en="Influence" who="Robert Cialdini · 1984" />
        <BookCard t={t} a={MK.bk2} b={MK.bk2off + 0.4} g={g} zh="給予" en="Give and Take" who="Adam Grant · 2013" />

        <VerdictCard t={t} a={MK.vD} b={MK.vDoff + 0.2} g={g} col="#555b6e" zh="無法驗證" note="一個巧合，證明不了一條規則" />
        <VerdictCard t={t} a={MK.vY} b={MK.vYoff + 0.2} g={g} col={YEL} zh="改寫後成立" note="不是宇宙會還你，是人會回應你" />
        <VerdictCard t={t} a={MK.vG} b={MK.vGoff + 0.2} g={g} col={GRN} zh="有條件成立" note="給出去的會被回應，但不一定從原路回來" />

        <Chip t={t} a={MK.octoIn} b={MK.octoOut + 0.4} g={g} text="吸 4 · 吐 6 · 1 輪" />
        {inBreath ? (
          <div style={{ position: "absolute", left: 0, right: 0, top: g.v ? g.H * 0.27 : 230 * g.u, textAlign: "center", fontFamily: '"PingFang TC", sans-serif', color: "#fff" }}>
            <div style={{ fontSize: 54 * g.u, fontWeight: 800 }}>{t < MK.exhale ? "吸氣" : "吐氣"}</div>
            <div style={{ fontSize: 92 * g.u, fontWeight: 200, lineHeight: 1.1 }}>{t < MK.exhale ? Math.max(1, Math.ceil(MK.inhale + 4 - t)) : Math.max(1, Math.ceil(MK.exhale + 6 - t))}</div>
          </div>
        ) : null}

        <ListCard t={t} a={MK.action} b={MK.actionOff + 0.5} g={g} head="今晚帶走一個測試" rows={[["條件", "想順口批評的時候"], ["動作", "吸一口氣 → 換成一句具體的感謝"], ["觀察", "對方的回應＋自己的心情（1–10）"], ["期限", "一週"]]} />
        <PrincipleCard t={t} a={MK.rule} b={MK.ruleOff + 0.5} g={g} no="#01" name="先給，不記帳" body="給出去的會被回應，但不一定從原路回來。" not="把自己掏空的給" />
        <TitleCard t={t} a={MK.next} b={MK.nextOff + 0.4} g={g} kicker="下一集" title="② 三層心智" book="The Game · Shinn, 1925" />
        <EndCard t={t} a={MK.end} g={g} />

        <Subtitle t={t} g={g} lines={LINES} names={{ A: "雨婷", B: "阿健" }} />
      </AbsoluteFill>

      <Audio src={staticFile("feelful/rain/rain.wav")} loop volume={(f) => 0.3 * interpolate(f / fps, [0, 2, TOTAL - 3, TOTAL], [0, 1, 1, 0], cl)} />
      <Audio src={staticFile("feelful/pad.wav")} loop volume={(f) => 0.06 * interpolate(f / fps, [0, 4, TOTAL - 3, TOTAL], [0, 1, 1, 0], cl)} />
      <Sequence from={Math.round(MK.inhale * fps)} durationInFrames={Math.round(4 * fps)}><Audio src={staticFile("feelful/inhale.wav")} volume={0.4} /></Sequence>
      <Sequence from={Math.round(MK.exhale * fps)} durationInFrames={Math.round(6 * fps)}><Audio src={staticFile("feelful/exhale.wav")} volume={0.4} /></Sequence>
      {LINES.map((l) => (
        <Sequence key={l.id} from={Math.round(l.start * fps)}>
          <Audio src={staticFile(`feelful/reading02/vo/${l.id}.wav`)} volume={1} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
