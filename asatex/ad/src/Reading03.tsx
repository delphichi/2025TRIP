// FeelFul 深夜讀書 S01EP01 v3《人生勝利組的遊戲規則 ①：給予與接收》金字塔版（結論→理由→風險與作法→停下來）
// 稿：asatex/FeelFul-深夜讀書-S01EP01-給予與接收-v3腳本.md。跨書只用 Emerson〈Compensation〉、Grant《給予》（只轉述）。
// 字幕＝正確字；配音稿（scripts/feelful_reading03_vo.sh）用同音字避開多音字。片頭有旁白（N）。
import React from "react";
import { AbsoluteFill, Audio, interpolate, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { DURS } from "./reading03Durs";
import {
  BookCard, BookOcto, BreathFx, buildTimeline, Chip, cl, EndCard, fade, geo, GRN, Header, L, lampAt, LampSeg, ListCard, M, P,
  PrincipleCard, QuoteCard, Scene, Subtitle, TitleCard, UNTIL, VerdictCard,
} from "./ReadingKit";

const SCRIPT = [
  // 段 0 片頭旁白
  P(0, "lampOn"), P(2.0, "title"),
  L("n01", "N", "凌晨一點多，颱風天，窗外下著雨。"),
  L("n02", "N", "臥室裡，雨婷在讀一本一百年前的書。一九二五年，美國作家希恩寫的《人生這場遊戲，怎麼玩》。"),
  P(2.0, "titleOff"),
  // 段 1 委屈
  L("a01", "A", "還沒睡？"),
  L("b01", "B", "睡不著。你在看什麼？"),
  L("a02", "A", "那本一百年前的書啊。"),
  L("b02", "B", "講什麼的？"),
  L("a03", "A", "她說人生是一場遊戲。"),
  L("b03", "B", "人生是遊戲喔。"),
  L("a04", "A", "嗯。作者說人生有遊戲規則，懂規則的人，就玩得好。"),
  L("b04", "B", "那我大概是玩輸了。"),
  L("a05", "A", "怎麼了？"),
  L("b05", "B", "我幫小陳扛了一個月的案子，今天升職名單出來，是他。"),
  L("a06", "A", "……上面沒有你。"),
  L("b06", "B", "沒有。客戶的簡報是我做的，報價是我算的，連他跟客戶吵架，都是我去道歉。"),
  L("b07", "B", "今天主管在會議上恭喜他，他連看都沒看我一眼。"),
  // 段 2 書裡的答案
  P(0.6, "c1"),
  M("q1"),
  L("a07", "A", "書上第一句就說，大部分人把人生當成一場戰鬥。可是它不是戰鬥，是一場遊戲。"),
  P(1.2, "q1off"),
  M("q2"),
  L("a08", "A", "遊戲的第一條規則是：你給出去的，會回到你身上。你給出去的是愛，回來的就是愛。"),
  P(1.4, "q2off"),
  L("b08", "B", "戰鬥跟遊戲，差在哪？"),
  L("a09", "A", "戰鬥是你死我活，所以每一分都要算清楚。遊戲不一樣，是照規則玩，規則對了，大家都能玩下去。"),
  L("b09", "B", "那我給了一個月，回來的是別人升職。這遊戲壞掉了吧。"),
  // 段 3 為什麼會怨
  P(0.4),
  L("a10", "A", "我問你一件事。你幫他的時候，有沒有在記帳？"),
  L("b10", "B", "……記帳喔？"),
  P(2.0),
  L("b11", "B", "有。週一幫他改簡報，記一筆。週三陪他加班到十點，再記一筆。"),
  L("b12", "B", "他每次說「謝啦」，我心裡都在想，這句謝謝不夠，還差得遠。"),
  L("b13", "B", "我心裡有一本帳，每一頁都寫著：他欠我。"),
  L("b14", "B", "所以我不是在幫他，我是在投資。投資沒回本，我才躺在這裡生悶氣。"),
  P(3.0),
  L("a11", "A", "嗯。"),
  // 段 4 理由一：愛默生
  P(0.6, "c2"),
  L("a12", "A", "一百多年前，有個作家叫愛默生，寫過一篇〈補償〉。他也說，給出去的會回來。"),
  M("q3"),
  L("a13", "A", "可是他多講了一句：你收到的好，要還給「某個人」。不一定是還給當初幫你的那個人。"),
  P(1.0),
  L("b15", "B", "還給某個人……"),
  P(0.4, "q3off"),
  L("b16", "B", "我剛進公司的時候，有個學長每天留下來教我寫報價單，教了半年。後來他離職了，我連一頓飯都沒請他。"),
  L("a14", "A", "那你欠他。"),
  L("b17", "B", "欠啊。可是我這一個月教小陳的，就是學長當年教我的那一套。"),
  L("b18", "B", "所以我其實是在還學長的人情。好處會回來，可是不一定從原路回來。"),
  L("b19", "B", "那我一直盯著他還給我的那條路？"),
  L("a15", "A", "路那麼多條，你站在一個路口等。"),
  L("b20", "B", "等到天亮他也不會走過來。他根本不知道自己欠我。那張借據，從頭到尾只有我簽名。"),
  P(2.0),
  L("a42", "A", "那學長呢？他知道你在還他嗎？"),
  L("b53", "B", "不知道。可是我教小陳的時候，心裡是舒服的。是開始記帳以後，才不舒服。"),
  P(1.0),
  // 段 5 理由二：格蘭特
  P(0.4, "c3"),
  M("bk1"),
  L("a16", "A", "還有一本書，作者叫格蘭特，在大學專門研究上班族。"),
  L("a17", "A", "他發現，公司裡表現最差的那群人，很多是愛幫忙的人。可是表現最好的那群，也是愛幫忙的人。"),
  M("bk1off"),
  L("b21", "B", "兩頭都是？那差在哪裡？"),
  L("a18", "A", "差在有沒有顧到自己。最底下那群，是幫到把自己的事都賠進去。"),
  L("b22", "B", "……那我是底下那群。"),
  L("b23", "B", "這個月我自己的提案，延了兩次。主管問我進度，我說快好了。其實我根本沒時間碰。"),
  L("b24", "B", "案子是我扛的，報告上寫的是他的名字，我一句話都沒講。我以為不講，叫做大方。"),
  L("a19", "A", "顧自己，不是自私。是幫完人，自己還站得住。"),
  L("b25", "B", "嗯。我這個月是跪著在幫。"),
  // 段 6 風險
  P(0.6),
  L("a20", "A", "升職這件事，本來就不公平。你做的事，應該被看見。"),
  L("b26", "B", "可是我怕。不記帳的話，我是不是就變成濫好人？誰來找我，我都說好，最後被人當成提款機。"),
  // 段 7 阿健的決定
  P(0.6, "c4"),
  L("b27", "B", "你不是常笑我買股票嗎？買股票的人講兩種成本。"),
  L("b28", "B", "幫之前，先算「機會成本」。就是我為了幫他，放掉了什麼。像這個月，我放掉的是自己的提案，還有好幾個可以早點回家的晚上。"),
  L("a21", "A", "你算過嗎？這個月放掉的。"),
  L("b29", "B", "剛剛躺著的時候算了。二十幾個晚上，一個提案，還有……你生日那天，我也在公司。"),
  L("a22", "A", "……嗯，那筆我有記。"),
  L("b30", "B", "你看，你也在記帳。"),
  L("a23", "A", "我那本是紀念冊。"),
  P(0.4),
  L("b31", "B", "幫完之後，就當「沉沒成本」。就是花掉了、拿不回來的錢。"),
  L("b32", "B", "股票賠了，你一直盯著買進價看，只會更痛。拿不回來，就別一直回頭看。"),
  L("a40", "A", "那你這個月，最常回頭看的是哪一筆？"),
  L("b50", "B", "週三那晚。我十點還在改他的簡報，他十點半傳訊息說：「謝啦，我先去吃宵夜。」"),
  L("b51", "B", "那一筆，我回頭看了二十次。每看一次，就生氣一次。"),
  L("a41", "A", "股票賠了，看二十次，也不會漲回來。"),
  L("b52", "B", "對。看二十次，只是賠二十次。"),
  P(0.6),
  M("cost"), P(3.6), M("costOff"),
  L("a24", "A", "那升職呢？"),
  L("b33", "B", "那筆不跟小陳討。明天我自己去找主管，講清楚這個案子我做了哪些。順便說，我的提案下週交。"),
  L("b34", "B", "這是顧自己，不是討帳。"),
  L("a25", "A", "嗯。這樣聽起來，就不悶了。"),
  M("vG"), P(2.8), M("vGoff"),
  // 段 8 呼吸
  P(0.4, "c5"),
  L("a26", "A", "明天的事明天再說。那本帳，我們先放下。"),
  M("octoIn"), P(0.8, "inhale"),
  L("a27", "A", "吸氣，四秒。"),
  UNTIL("inhale", 4), M("exhale"),
  L("a28", "A", "吐氣，六秒。把那本帳，慢慢放掉。"),
  UNTIL("exhale", 6), M("breathEnd"), P(1.0, "octoOut"), P(0.4),
  L("b35", "B", "……吐的比吸的長。"),
  L("a29", "A", "嗯。放掉的，要比抓進來的多一點。"),
  // 段 9 帶走一個行動
  P(0.6),
  L("b36", "B", "那我給自己一個功課，試一週。"),
  L("b37", "B", "每次幫人之前先問自己：這次的付出，如果一毛都收不回來，變成沉沒成本，我還願意做嗎？"),
  L("a30", "A", "願意的話呢？"),
  L("b38", "B", "就真心去做，當作祝福，做完就不看了。不願意，就把條件講出來，或者說不。"),
  L("b39", "B", "像明天，小陳要是又叫我幫他算報價。我就先問：這次收不回來，我還願意嗎？"),
  L("b40", "B", "願意，我就教他怎麼算，教完不記。不願意，我就跟他說：我今天要交自己的提案，你先自己算，我下午幫你看一遍。"),
  L("a31", "A", "這樣，也算是在幫他。"),
  L("b41", "B", "對，只是我也有算到自己。"),
  L("b42", "B", "每次在手機記一行：願意還是不願意，放掉了什麼。"),
  L("a32", "A", "一個禮拜後，給我看。"),
  L("b43", "B", "給你看幹嘛？"),
  L("a33", "A", "看你記的是帳，還是紀錄。"),
  M("action"), P(5.5), M("actionOff"),
  // 段 10 笑聲結尾
  P(0.4, "c6"),
  L("b44", "B", "好，現在就記第一筆。"),
  L("b45", "B", "「關燈。沉沒成本。願意。」"),
  L("a34", "A", "你看，又在記帳了。"),
  L("b46", "B", "這是紀錄，不是記帳。"),
  L("a35", "A", "嗯哼。"),
  P(0.3, "lampOff"), P(2.0),
  L("b47", "B", "……明天早餐我買。"),
  L("a36", "A", "那這一筆，你要不要記？"),
  L("b48", "B", "……沉沒。"),
  P(0.3),
  L("a37", "A", "（笑）"),
  // 段 11 原則＋下集鋪梗
  P(0.6, "rule"), P(4.4), M("ruleOff"),
  L("a38", "A", "對了，書上說，人的心還分成三層。"),
  L("b49", "B", "三層？"),
  L("a39", "A", "下次再說。睡覺。"),
  M("next"), P(2.8), M("nextOff"),
  P(0.4, "end"), P(6.0),
];

const { lines: LINES, marks: MK, total: TOTAL } = buildTimeline(SCRIPT, DURS, 0.9); // 深夜對話放慢：句間 0.9 秒
export const R3_FPS = 30;
export const R3_DUR = Math.ceil(TOTAL * R3_FPS);
export const R3_MARKS = MK;

const CLOCK: [string, string][] = [["lampOn", "01:12"], ["c1", "01:14"], ["c2", "01:19"], ["c3", "01:24"], ["c4", "01:29"], ["c5", "01:35"], ["c6", "01:40"]];
const LAMP: LampSeg[] = [["vG", "vGoff", GRN, 1.15]];
const SHELF = [
  { name: "Shinn 1925", at: MK.title },
  { name: "Emerson 1841", at: MK.q3 },
  { name: "Grant《給予》", at: MK.bk1 },
];

export const Reading03: React.FC = () => {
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

        <TitleCard t={t} a={MK.title} b={MK.titleOff + 0.4} g={g} kicker="FeelFul 深夜讀書 · S01EP01" title="人生勝利組的遊戲規則" sub="① 給予與接收" book="The Game of Life and How to Play It · Florence Scovel Shinn, 1925" />

        <QuoteCard t={t} a={MK.q1} b={MK.q1off + 0.5} g={g} en="Most people consider life a battle, but it is not a battle, it is a game." src="The Game · Shinn, 1925" />
        <QuoteCard t={t} a={MK.q2} b={MK.q2off + 0.5} g={g} en="…what he gives, he will receive. If he gives hate, he will receive hate; if he gives love, he will receive love…" src="The Game · Shinn, 1925" />
        <QuoteCard t={t} a={MK.q3} b={MK.q3off + 0.5} g={g} en="…the benefit we receive must be rendered again, line for line, deed for deed, cent for cent, to somebody." src="Ralph Waldo Emerson · Compensation, 1841" />
        <BookCard t={t} a={MK.bk1} b={MK.bk1off + 0.4} g={g} zh="給予" en="Give and Take" who="Adam Grant · 2013" />

        <ListCard t={t} a={MK.cost} b={MK.costOff + 0.5} g={g} head="兩種成本" color="#f3c98f"
          rows={[["幫之前", "算機會成本：我放掉了什麼？"], ["幫完後", "當沉沒成本：拿不回來，就別回頭看"]]} />
        <VerdictCard t={t} a={MK.vG} b={MK.vGoff + 0.2} g={g} col={GRN} zh="有條件成立" note="會回來，但不一定從原路；前提是先顧好自己" />

        <Chip t={t} a={MK.octoIn} b={MK.octoOut + 0.4} g={g} text="吸 4 · 吐 6 · 1 輪" />
        {inBreath ? (
          <div style={{ position: "absolute", left: 0, right: 0, top: g.v ? g.H * 0.27 : 230 * g.u, textAlign: "center", fontFamily: '"PingFang TC", sans-serif', color: "#fff" }}>
            <div style={{ fontSize: 54 * g.u, fontWeight: 800 }}>{t < MK.exhale ? "吸氣" : "吐氣"}</div>
            <div style={{ fontSize: 92 * g.u, fontWeight: 200, lineHeight: 1.1 }}>{t < MK.exhale ? Math.max(1, Math.ceil(MK.inhale + 4 - t)) : Math.max(1, Math.ceil(MK.exhale + 6 - t))}</div>
          </div>
        ) : null}

        <ListCard t={t} a={MK.action} b={MK.actionOff + 0.5} g={g} head="本週功課 · 試一週"
          rows={[["時機", "每次幫人之前"], ["先問", "如果收不回來，我還願意嗎？"], ["願意", "真心去做，做完不看"], ["不願意", "說出條件，或說不"], ["記錄", "手機記一行：願不願意＋放掉了什麼"]]} />
        <PrincipleCard t={t} a={MK.rule} b={MK.ruleOff + 0.5} g={g} no="#01" name="幫完就沉沒" body="幫之前算機會成本，幫完當沉沒成本。" not="把自己賠進去的幫忙" />
        <TitleCard t={t} a={MK.next} b={MK.nextOff + 0.4} g={g} kicker="下一集" title="② 三層心智" book="The Game · Shinn, 1925" />
        <EndCard t={t} a={MK.end} g={g} />

        <Subtitle t={t} g={g} lines={LINES} names={{ A: "雨婷", B: "阿健" }} />
      </AbsoluteFill>

      <Audio src={staticFile("feelful/rain/rain.wav")} loop volume={(f) => 0.18 * interpolate(f / fps, [0, 1.5, TOTAL - 3, TOTAL], [0.4, 1, 1, 0], cl)} />
      <Audio src={staticFile("feelful/pad.wav")} loop volume={(f) => 0.06 * interpolate(f / fps, [0, 4, TOTAL - 3, TOTAL], [0, 1, 1, 0], cl)} />
      <Sequence from={Math.round(MK.inhale * fps)} durationInFrames={Math.round(4 * fps)}><Audio src={staticFile("feelful/inhale.wav")} volume={0.4} /></Sequence>
      <Sequence from={Math.round(MK.exhale * fps)} durationInFrames={Math.round(6 * fps)}><Audio src={staticFile("feelful/exhale.wav")} volume={0.4} /></Sequence>
      {LINES.map((l) => (
        <Sequence key={l.id} from={Math.round(l.start * fps)}>
          <Audio src={staticFile(`feelful/reading03/vo/${l.id}.wav`)} volume={1} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
