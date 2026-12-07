// FeelFul 書情對談 S01EP03《人生勝利組的遊戲規則 ③：繁榮法則》（v1.1，星期天深夜）
// 稿：asatex/FeelFul-深夜讀書-S01EP03-繁榮法則-腳本.md；分鏡：…-分鏡與製作.md。
// 台詞（SCRIPT 中段）由 scripts/gen_reading05_tsx.py 從 lines.json 產生，別手改；鏡頭記號改那支的 BEFORE／AFTER。
// 新增：A 反應鏡頭（ReactionShot）、B 白板（Whiteboard＋MapReveal，資料在 public/feelful/reading05/whiteboard.json）。
import React from "react";
import { AbsoluteFill, Audio, interpolate, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { DURS } from "./reading05Durs";
import WBJSON from "../public/feelful/reading05/whiteboard.json";
import {
  BookCard, BookOcto, BreathFx, buildTimeline, Chip, cl, DIM, EndCard, fade, geo, GRN, Header, L, lampAt, LampSeg, ListCard, M, P,
  PrincipleCard, QuoteCard, Scene, Subtitle, TitleCard, UNTIL, VerdictCard, YEL,
} from "./ReadingKit";
import { boardOpacity, makeResolver, MapReveal, ReactionShot, WBData, Whiteboard } from "./ReadingBoard";

const WB = WBJSON as unknown as WBData;

const SCRIPT = [
  // <SCRIPT>
  // 段 0
  P(0, "lampOn"), P(2.0, "title"),
  L("n01", "N", "星期天深夜，雨還沒停。明天要上班。"),
  L("n02", "N", "公司群組裡，有人說要縮編。阿健的手機，亮了一整晚。"),
  P(0.8, "titleOff"),
  L("n03", "N", "先跟他們一起，嘆一口氣。"),
  M("sigh"), P(6.0, "sighEnd"), P(0.4),
  // 段 1
  P(0.6, "c1"),
  L("b01", "B", "你昨天說，這一章會讓我有很多錢。"),
  L("a01", "A", "我是說，書上說。"),
  M("A1"),
  L("b02", "B", "那它來得剛好。我在算，如果明年公司縮編，房貸還能撐幾個月。"),
  L("a02", "A", "算出來了嗎？"),
  L("b03", "B", "算了三次。每次都一樣，七個月。"),
  L("b04", "B", "然後我就開始想，被叫進會議室那天，我要說什麼。主管會怎麼講，同事會怎麼看我。"),
  L("a03", "A", "你今天上班八個小時，回家又在腦子裡，被裁員了三個小時。"),
  L("b05", "B", "那不然呢？假裝沒事？"),
  L("a04", "A", "不是。我只是想問你一件事。"),
  L("a05", "A", "你是在解決問題，還是一直在重看同一場災難？"),
  P(1.6, "freeze"), M("A1off"),
  // 段 2
  P(0.4, "c2"), M("q1"),
  L("a06", "A", "書裡先講結論：準備你想要的，不要準備你怕的。"),
  P(0.6, "q1off"),
  L("a07", "A", "作者講了一個人。他請作者幫忙，希望一筆欠款能解決。"),
  L("a08", "A", "結果作者發現，他每天都在排練，如果還不出錢，要怎麼跟債主解釋。"),
  L("b06", "B", "……那個人是我。"),
  L("a09", "A", "作者說，他應該看見的，是自己把錢還清的畫面。"),
  L("b07", "B", "可是我的帳單是真的。房貸是真的，縮編的消息也是真的。"),
  L("a10", "A", "對。所以我們先講清楚：會不會被裁員，不是你想出來的。"),
  P(3.0),
  M("q3"),
  L("a11", "A", "書裡還有一句，我很喜歡。以色列人走到應許之地的門口，不敢進去。他們說，裡面住著巨人，我們看自己，就像蚱蜢一樣。"),
  P(0.8, "q3off"),
  L("b08", "B", "我現在就是那隻蚱蜢。公司是巨人。"),
  L("a12", "A", "作者說，幾乎每個人都有過這種時候。而且常常是在快要成功之前。"),
  M("vY"), P(2.6), M("vYoff"),
  // 段 3
  P(0.4, "c3"),
  L("b09", "B", "那書上，到底叫人怎麼做？"),
  L("a13", "A", "書裡有位太太，十五號要被告，欠三千美元。作者叫她相信，錢會在對的時間來。"),
  L("a14", "A", "十五號到了，錢沒來。作者約她吃午餐，還說：現在不是省錢的時候，點一份很貴的，表現得像錢已經到了。"),
  M("q4"), P(4.2), M("q4off"),
  L("b10", "B", "然後呢？"),
  L("a15", "A", "隔天，她留著白色長鬍子的表哥來家裡坐。聊了一個小時，要走的時候問她：最近錢夠用嗎？然後說，下個月一號，給你三千。"),
  M("A2"), P(1.2),
  L("b11", "B", "……所以只要點很貴的午餐，表哥就會出現？"),
  L("a16", "A", "這段我不信。她是剛好有個願意幫忙的表哥。沒有表哥的人，點了午餐，只會多一張帳單。"),
  M("A2off"), M("vD"), P(2.6), M("vDoff"),
  L("b12", "B", "那這本書，是在亂講嗎？"),
  L("a17", "A", "有一段沒有。我覺得是這一章最好的。"),
  // 段 4
  P(0.4, "c4"),
  L("a18", "A", "書裡引了聖經的故事。三個國王的軍隊困在沙漠，人跟馬都沒水。先知跟他們說：你們看不到風，也看不到雨，可是，先把這個山谷挖滿溝。"),
  L("b13", "B", "還沒下雨，就先挖溝？"),
  L("a19", "A", "對。書上說，要為你想要的東西做準備，就算連一點跡象都還沒有。"),
  P(1.6),
  L("a20", "A", "還有一位小姐，那年紐約很難租到房子。她想買新毯子，心裡有個聲音說：別買，說不定租不到。她說：買毯子，就是我在挖溝。"),
  M("q6"), P(3.0), M("q6off"),
  L("b14", "B", "最後呢？"),
  L("a21", "A", "兩百多個人搶，房子給了她。"),
  L("b15", "B", "這聽起來又像運氣。"),
  L("a22", "A", "所以我想拿另一本講習慣的書來對照。"),
  M("bk1"), P(2.8), M("bk1off"),
  L("a23", "A", "一樣的地方：兩本都說，先準備，不要等。"),
  L("a24", "A", "不一樣的地方：這本一百年前的書說，挖溝是在證明你有信心。講習慣的那本說，不用先相信。你每做一次，就像替你想成為的人，投下一票。"),
  L("b16", "B", "所以不用先說服自己會沒事。先去挖。"),
  L("a25", "A", "挖著挖著，你就變成會挖溝的人。"),
  L("b17", "B", "可是，如果她買了毯子，最後沒租到呢？"),
  L("a26", "A", "毯子還是能蓋。這就是我選溝的標準：好的溝，就算最後沒下雨，也不會白挖。"),
  L("b18", "B", "像履歷。就算公司沒縮編，更新好的履歷，也還是我的。"),
  L("a27", "A", "對。聯絡舊客戶也是。就算沒生意，也多了一個人記得你。"),
  P(4.6), M("vG"), P(2.8), M("vGoff"),
  // 段 5
  P(0.4, "c5"),
  L("b19", "B", "那我要不要，先去報那堂很貴的課？表現一下我的信心。"),
  M("A3"), P(1.4),
  L("a28", "A", "這裡，我要拿第三本書。一本講錢的書。"),
  M("A3off"), M("bk2"), P(2.8), M("bk2off"),
  L("a29", "A", "它說，理財最重要的不是賺最多，而是不管發生什麼，你都還留在場上。所以要留一點，犯錯的空間。"),
  L("a30", "A", "一樣的地方：兩本都對未來樂觀。"),
  L("a31", "A", "不一樣的地方：一百年前的書說，現在不是省錢的時候。講錢的書說，正因為你樂觀，才要先把預備金留好。"),
  L("b20", "B", "等一下。存預備金，不就是在準備失敗？"),
  L("a32", "A", "不一樣。整晚排練被裁員的台詞，才是準備失敗。預備金是先挖好一條溝，雨來的時候，水有地方流。"),
  P(1.0),
  L("b21", "B", "《詩經》裡好像有一句，趁天還沒下雨，先把門窗綁好。"),
  L("a33", "A", "後來變成一個成語，未雨綢繆。"),
  M("idiom"), P(4.0), M("idiomOff"),
  // 段 6
  L("a34", "A", "好。今晚先不挖了。我們呼吸一次。"),
  P(0.4, "c6"), M("octoIn"), P(0.8, "inhale"),
  L("a35", "A", "吸氣，四秒。想像明天早上，你坐下來，打開履歷的那一刻。"),
  UNTIL("inhale", 4), M("exhale"),
  L("a36", "A", "再來，吐氣，六秒。把會議室那個畫面，先放下。"),
  UNTIL("exhale", 6), M("breathEnd"), P(1.0, "octoOut"), P(0.4),
  L("b22", "B", "未雨綢繆。"),
  L("a37", "A", "嗯。挖溝，不預演。"),
  P(1.0),
  // 段 7
  P(0.4, "c7"),
  L("b23", "B", "那明天，我先做什麼？"),
  L("a38", "A", "先不要解決整個人生。畫兩欄就好。"),
  L("b24", "B", "公司要不要縮編，我管不了。可是履歷，我管得了。"),
  L("a39", "A", "客戶下不下單，你也管不了。可是你聯絡幾個人，你管得了。"),
  L("b25", "B", "兩個舊客戶……老王，還有去年那個做烘焙的陳小姐。她上次還說，有案子再找我。"),
  L("a40", "A", "那就從她開始。明天先傳一則訊息就好，不用談生意，問她最近好不好。"),
  L("b26", "B", "那如果我做了，還是沒用呢？"),
  L("a41", "A", "那就看結果，換方法。不是每條溝都會有水。可是不挖，就一定沒有。"),
  L("b27", "B", "所以，我還是可以擔心？"),
  L("a42", "A", "當然。不用先把害怕清乾淨，才有資格動手。"),
  P(2.0),
  L("a43", "A", "這禮拜每天一行。一個禮拜後，給我看。"),
  M("hw"), P(5.0), M("hwOff"),
  // 段 8
  P(0.4, "c8"),
  L("b28", "B", "欸，你剛剛一直很篤定，好像知道我會沒事。"),
  L("a44", "A", "書上最後說，一個人只要有人看見他成功，他就不會失敗。"),
  M("q7"), P(3.2), M("q7off"),
  M("A4"),
  L("a45", "A", "書上說，人太靠近自己的事，就會懷疑、害怕。所以，我先幫你看。"),
  L("b29", "B", "那你看到什麼？"),
  P(1.0), M("A4off"),
  L("a46", "A", "我先看到上個月。你幫小陳扛了一整個月的案子。"),
  L("b30", "B", "那個不是沉沒成本嗎？"),
  L("a47", "A", "是沉沒成本。可是整個部門都看到了，誰會做事。那也是一條溝，只是你當時不知道自己在挖。"),
  L("b31", "B", "……那下一條呢？"),
  L("a48", "A", "我看到，你明天七點起床，泡咖啡，打開履歷。"),
  L("b32", "B", "……這個畫面，有點小。"),
  L("a49", "A", "溝本來就是一條一條挖的。"),
  L("b33", "B", "好。那我宣告，明天中午，為了表現我的富足，我要點一份很貴的……"),
  L("a50", "A", "預備金。"),
  L("b34", "B", "……便當。"),
  L("a51", "A", "（笑）"),
  P(0.3, "lampOff"), P(2.0),
  L("b35", "B", "……你也看見我加薪了嗎？"),
  L("a52", "A", "那是下一條溝。去睡吧。"),
  P(0.6),
  // 段 9
  P(0.6, "rule"), P(4.4), M("ruleOff"), M("map"), P(7.5), M("mapOff"), P(0.4),
  L("a53", "A", "對了，下一章，講你說出口的話。"),
  L("b36", "B", "那我這一個月說的「我完了」……"),
  L("a54", "A", "下次再說。"),
  M("next"), P(4.6), M("nextOff"), P(0.4, "end"), P(6.0),
  // </SCRIPT>
];

const { lines: LINES, marks: MK, total: TOTAL } = buildTimeline(SCRIPT, DURS, 0.9);
export const R5_FPS = 30;
export const R5_DUR = Math.ceil(TOTAL * R5_FPS);
export const R5_MARKS = MK;
export const R5_LINES = LINES;
const LS = Object.fromEntries(LINES.map((l) => [l.id, l.start]));
const R = makeResolver(LS, MK);

const CLOCK: [string, string][] = [["lampOn", "23:47"], ["c1", "23:49"], ["c2", "23:53"], ["c3", "23:57"], ["c4", "00:01"], ["c5", "00:05"], ["c6", "00:08"], ["c7", "00:10"], ["c8", "00:13"]];
const LAMP: LampSeg[] = [["vY", "vYoff", YEL, 1.15], ["vD", "vDoff", DIM, 0.4], ["vG", "vGoff", GRN, 1.15]];
const SHELF = [
  { name: "Shinn 1925", at: MK.title },
  { name: "Clear 2018", at: MK.bk1 },
  { name: "Housel 2020", at: MK.bk2 },
];

export const Reading05: React.FC = () => {
  const frame = useCurrentFrame();
  const { width: W, height: H, fps } = useVideoConfig();
  const t = frame / fps;
  const g = geo(W, H);
  const { col, pow } = lampAt(t, MK, LAMP);
  const clock = [...CLOCK].reverse().find(([m]) => t >= MK[m])?.[1] ?? "23:47";
  const when = clock.startsWith("23") ? "深夜" : "凌晨";
  const headO = interpolate(t, [0.5, 1.5], [0, 1], cl) * interpolate(t, [MK.end, MK.end + 1], [1, 0], cl);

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
  // 片頭一起嘆一口氣：整個畫面隨呼吸亮起再暗下
  const sighK = t >= MK.sigh && t < MK.sighEnd ? Math.sin(Math.PI * ((t - MK.sigh) / (MK.sighEnd - MK.sigh))) : 0;
  const boardO = boardOpacity(t, WB, R);
  const reactO = [["A1", "A1off"], ["A2", "A2off"], ["A3", "A3off"], ["A4", "A4off"]].reduce((m, [a, b]) => Math.max(m, fade(t, MK[a], MK[b], 0.35)), 0);

  return (
    <AbsoluteFill style={{ background: "#050914" }}>
      <AbsoluteFill style={{ opacity: fadeOut }}>
        <Scene t={t} g={g} col={col} pow={pow * (1 + 0.35 * sighK)}>
          <BookOcto g={g} t={t} f={frame} show={show} fill={fill} phase={phase} wave={showEnd} />
        </Scene>
        {inBreath ? <BreathFx g={g} inK={t < MK.exhale ? inK : 0} outK={t >= MK.exhale ? outK : 0} /> : null}

        {/* A 反應鏡頭 */}
        <ReactionShot t={t} g={g} a={MK.A1} b={MK.A1off} kind="phone" freeze={[MK.freeze, MK.A1off]} push={0.07} />
        <ReactionShot t={t} g={g} a={MK.A2} b={MK.A2off} kind="chair" push={0.05} />
        <ReactionShot t={t} g={g} a={MK.A3} b={MK.A3off} kind="hands" push={0.04} />
        <ReactionShot t={t} g={g} a={MK.A4} b={MK.A4off} kind="window" push={0.14} />

        {/* B 白板（工作區）＋片尾本章地圖 */}
        <Whiteboard t={t} g={g} wb={WB} R={R} />
        <MapReveal t={t} g={g} wb={WB} R={R} />

        <Header t={t} g={g} clock={clock} o={headO * (1 - boardO) * (1 - reactO)} when={when} series="書情對談｜人生勝利組的遊戲規則 ③" shelf={SHELF} />
        <Chip t={t} a={MK.sigh} b={MK.sighEnd} g={g} text="先一起嘆一口氣" />

        <TitleCard t={t} a={MK.title} b={MK.titleOff + 0.4} g={g} kicker="FeelFul 書情對談 · S01EP03" title="人生勝利組的遊戲規則" sub="③ 繁榮法則" book="The Game of Life and How to Play It · Florence Scovel Shinn, 1925" />
        <QuoteCard t={t} a={MK.q1} b={MK.q1off + 0.5} g={g} en="If one asks for success and prepares for failure, he will get the situation he has prepared for." src="The Law of Prosperity · Shinn, 1925" />
        <QuoteCard t={t} a={MK.q3} b={MK.q3off + 0.5} g={g} en="And there we saw the giants and we were in our own sight as grasshoppers." src="The Law of Prosperity · Shinn, 1925" />
        <QuoteCard t={t} a={MK.q4} b={MK.q4off + 0.5} g={g} en="This is no time to economize. Order an expensive luncheon, act as if you have already received the three thousand dollars." src="The Law of Prosperity · Shinn, 1925" />
        <QuoteCard t={t} a={MK.q6} b={MK.q6off + 0.5} g={g} en="I’ll dig my ditches by buying the blankets!" src="The Law of Prosperity · Shinn, 1925" />
        <QuoteCard t={t} a={MK.q7} b={MK.q7off + 0.5} g={g} en="…no man can fail, if some one person sees him successful." src="The Law of Prosperity · Shinn, 1925" />
        <BookCard t={t} a={MK.bk1} b={MK.bk1off + 0.4} g={g} zh="原子習慣" en="Atomic Habits · 只轉述" who="James Clear · 2018" />
        <BookCard t={t} a={MK.bk2} b={MK.bk2off + 0.4} g={g} zh="致富心態" en="The Psychology of Money · 只轉述" who="Morgan Housel · 2020" />
        <TitleCard t={t} a={MK.idiom} b={MK.idiomOff + 0.4} g={g} kicker="成語" title="未雨綢繆" book="《詩經·豳風·鴟鴞》迨天之未陰雨，徹彼桑土，綢繆牖戶" />

        <VerdictCard t={t} a={MK.vY} b={MK.vYoff + 0.2} g={g} col={YEL} zh="改寫後成立" note="預演災難不等於做準備；但被裁員不是你想出來的" />
        <VerdictCard t={t} a={MK.vD} b={MK.vDoff + 0.2} g={g} col="#555b6e" zh="不信" note="錢不會因為你表現得像有錢，就準時出現" />
        <VerdictCard t={t} a={MK.vG} b={MK.vGoff + 0.2} g={g} col={GRN} zh="有條件成立" note="在看到跡象前先準備：今天做得到，而且沒下雨也不白挖" />

        <Chip t={t} a={MK.octoIn} b={MK.octoOut + 0.4} g={g} text="吸 4 · 吐 6 · 1 輪" />
        {inBreath ? (
          <div style={{ position: "absolute", left: 0, right: 0, top: g.v ? g.H * 0.27 : 230 * g.u, textAlign: "center", fontFamily: '"PingFang TC", sans-serif', color: "#fff" }}>
            <div style={{ fontSize: 54 * g.u, fontWeight: 800 }}>{t < MK.exhale ? "吸氣" : "吐氣"}</div>
            <div style={{ fontSize: 92 * g.u, fontWeight: 200, lineHeight: 1.1 }}>{t < MK.exhale ? Math.max(1, Math.ceil(MK.inhale + 4 - t)) : Math.max(1, Math.ceil(MK.exhale + 6 - t))}</div>
          </div>
        ) : null}

        <ListCard t={t} a={MK.hw} b={MK.hwOff + 0.5} g={g} head="本週功課 · 試一週"
          rows={[["如果", "睡前又開始想會議室"], ["我就", "寫下一件明天能做的事"], ["然後", "關燈"]]} />
        <PrincipleCard t={t} a={MK.rule} b={MK.ruleOff + 0.5} g={g} no="#03" name="挖溝，不預演" body="準備你要的，不排練你怕的。" not="預備金和備案——那是挖溝，不是預演" />
        <TitleCard t={t} a={MK.next} b={MK.nextOff + 0.4} g={g} kicker="下一集 · ④ 話語的力量" title="說出口的話，會回來找你？" sub="“By thy words thou shalt be justified…”" book="The Power of the Word · Shinn, 1925" />
        <EndCard t={t} a={MK.end} g={g} />
        <Chip t={t} a={MK.end + 2.5} b={TOTAL} g={g} text="現在把手機放下，吐一口氣。" />

        {/* 白板是淺色紙，字幕底下墊一條深色帶 */}
        {(() => {
          // 白板／反應鏡頭時字幕底下墊深色帶；帶子高度跟著字幕行數走（直式一行約 21 字、橫式約 33 字）
          const cur = LINES.find((l) => t >= l.start - 0.05 && t < l.end + 0.35);
          const k = Math.max(boardO, reactO * 0.8);
          if (!cur || k <= 0) return null;
          const n = Math.ceil(cur.text.length / (g.v ? 21 : 33));
          const h = (n * 62 + 40) * g.u;
          return <div style={{ position: "absolute", left: 0, right: 0, top: g.subY - h / 2, height: h, background: `rgba(10,16,36,${0.86 * k})` }} />;
        })()}
        <Subtitle t={t} g={g} lines={LINES} names={{ A: "雨婷", B: "阿健" }} />
      </AbsoluteFill>

      <Audio src={staticFile("feelful/rain/rain.wav")} loop volume={(f) => 0.12 * interpolate(f / fps, [0, 1.5, TOTAL - 3, TOTAL], [0.4, 1, 1, 0], cl) * (f / fps >= MK.freeze && f / fps < MK.A1off ? 1.8 : 1)} />
      <Audio src={staticFile("feelful/pad.wav")} loop volume={(f) => 0.06 * interpolate(f / fps, [0, 4, TOTAL - 3, TOTAL], [0, 1, 1, 0], cl)} />
      <Sequence from={Math.round(MK.sigh * fps)} durationInFrames={Math.round(2.5 * fps)}><Audio src={staticFile("feelful/inhale.wav")} volume={0.35} /></Sequence>
      <Sequence from={Math.round((MK.sigh + 2.5) * fps)} durationInFrames={Math.round(3.5 * fps)}><Audio src={staticFile("feelful/exhale.wav")} volume={0.35} /></Sequence>
      <Sequence from={Math.round(MK.q4 * fps)} durationInFrames={Math.round(2 * fps)}><Audio src={staticFile("feelful/coin.wav")} volume={0.25} /></Sequence>
      <Sequence from={Math.round(MK.inhale * fps)} durationInFrames={Math.round(4 * fps)}><Audio src={staticFile("feelful/inhale.wav")} volume={0.4} /></Sequence>
      <Sequence from={Math.round(MK.exhale * fps)} durationInFrames={Math.round(6 * fps)}><Audio src={staticFile("feelful/exhale.wav")} volume={0.4} /></Sequence>
      {LINES.map((l) => (
        <Sequence key={l.id} from={Math.round(l.start * fps)}>
          <Audio src={staticFile(`feelful/reading05/vo/${l.id}.wav`)} volume={1} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
