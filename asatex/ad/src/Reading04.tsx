// FeelFul 深夜讀書 S01EP02《人生勝利組的遊戲規則 ②：心智的剪刀》（用戶改寫版 v2，星期六早上、颱風天）
// 稿：asatex/FeelFul-深夜讀書-S01EP02-三層心智-腳本.md。跨書：Oettingen（只轉述）、IKEA 罵植物廣告（黃燈）。
// 字幕＝正確字；配音稿（scripts/feelful_reading04_vo.sh）用同音字避開多音字。片頭有旁白（N）。
import React from "react";
import { AbsoluteFill, Audio, interpolate, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { DURS } from "./reading04Durs";
import {
  BookCard, BookOcto, BreathFx, buildTimeline, Chip, cl, DIM, EndCard, fade, geo, GRN, Header, L, lampAt, LampSeg, ListCard, M, P,
  PrincipleCard, QuoteCard, Scene, Subtitle, TitleCard, UNTIL, VerdictCard, YEL,
} from "./ReadingKit";

const SCRIPT = [
  // 段 0 片頭旁白
  P(0, "lampOn"), P(2.0, "title"),
  L("n01", "N", "星期六早上，颱風天，窗外還在下雨。"),
  L("n02", "N", "雨婷還在讀那本一百年前的書，《人生這場遊戲，怎麼玩》。"),
  P(2.0, "titleOff"),
  // 段 1 突發奇想
  L("b01", "B", "昨天你說的給予與接收，我想了一整天。我覺得，跟莊子說的「天地與我並生，而萬物與我為一」很像。還有聖經說的「愛人如己」。"),
  L("a01", "A", "怎麼說？"),
  L("b02", "B", "如果萬物同源，別人跟我本來就是一體的。那愛別人，就像愛自己。付出去的，其實也是送給自己的，就沒必要生悶氣啦。"),
  L("a02", "A", "你真的很厲害。不用看書，也能想通這麼深的道理？"),
  L("b03", "B", "欸，昨天你說，懂規則的人就玩得好。那書上到底怎麼教？人生勝利組，要怎麼玩？"),
  // 段 2 四方形
  P(0.6, "c1"),
  M("q1"),
  L("a03", "A", "書裡說，人生這場遊戲最重要的有四件事：健康、財富、愛，還有把自己喜歡的事做好。這叫人生的四方形。"),
  L("b04", "B", "人生的四方形？"),
  P(1.0, "q1off"),
  M("q2"),
  L("a04", "A", "書上給了兩件工具。第一件，是想像力。作者說，想像力是「心智的剪刀」。"),
  P(1.0, "q2off"),
  L("a05", "A", "第二件，是言語的力量，就是你說出口的話。"),
  L("b05", "B", "這兩件工具，怎麼用？"),
  L("a06", "A", "那要先說，人的心分三層。"),
  L("b06", "B", "你昨天說的，心有分三層？"),
  L("a07", "A", "對。書上說，用想像力跟說出口的話，去影響這三層心，就會心想事成，變成人生勝利組。"),
  // 段 3 三層心智
  P(0.4, "c2"),
  M("q3"),
  L("b07", "B", "是哪三層？"),
  P(1.2, "q3off"),
  L("a08", "A", "最底下一層，叫潛意識。像車子的引擎，力氣很大，可是不會自己選方向。"),
  L("a09", "A", "中間一層是意識，像看路的眼睛。眼睛看到什麼，就告訴引擎往哪開。"),
  L("a10", "A", "最上面一層，書上叫超意識。像導航裡早就設好的目的地，是你本來可以長成的樣子。"),
  M("mind3"),
  L("b08", "B", "所以我的眼睛，這一整個月都在報同一個路況：小陳領獎、小陳領獎。"),
  L("b09", "B", "引擎就乖乖往那裡開。開到最後一排。"),
  L("a11", "A", "導航上那個目的地，你一次都沒看。"),
  M("mind3off"),
  // 段 4 行李箱
  P(0.6, "c3"),
  L("b10", "B", "那想像力跟說出口的話，怎麼影響這三層？"),
  L("a12", "A", "書裡有個故事。有位太太常抱怨家事太累，說：「我真受不了，不如住到行李箱裡算了。」"),
  L("a13", "A", "後來她家道中落，跟作者說：我現在，真的住在那個行李箱裡了。"),
  L("b11", "B", "這也太準了吧。"),
  M("q4"),
  L("a14", "A", "作者說，潛意識沒有幽默感。人常常開玩笑，把自己開進不好的日子裡。"),
  P(1.2, "q4off"),
  L("b12", "B", "那我完了。我上個月天天說：我就是做牛做馬的命。"),
  L("a15", "A", "書裡還有兩個故事，我讀了不舒服。一個人一直怕某種病，後來就得了那個病。一個女孩小時候愛扮寡婦，長大後，丈夫真的走了。"),
  L("b13", "B", "那太過分了吧。生病、失去家人，怎麼會是自己想出來的。"),
  L("a16", "A", "嗯。這兩個，我不信。"),
  M("vD"), P(2.6), M("vDoff"),
  // 段 5 心理學家
  P(0.4, "c4"),
  L("a17", "A", "不過，想像這件事，一百年後，有心理學家真的拿來做實驗。"),
  M("bk1"),
  L("a18", "A", "她在紐約的大學，研究人怎麼達成目標。她發現，只想像美好結局的人，真的做到的，反而比較少。"),
  M("bk1off"),
  L("b14", "B", "為什麼？想得越美，不是越有動力嗎？"),
  L("a19", "A", "她說，腦子會以為自己已經到了，力氣就先鬆掉了。"),
  L("a20", "A", "所以她的方法多一步：想完美好的畫面，接著想，路上最可能擋住你的是什麼。再告訴自己，如果遇到它，我就怎麼做。"),
  L("b15", "B", "所以想像力這把心智的剪刀，不能只剪終點的照片。還要剪路上的坑，跟繞過去的那條路。"),
  P(1.0),
  // 段 6 植物
  P(0.4, "c5"),
  L("b16", "B", "那言語的力量呢？"),
  L("a21", "A", "有個很紅的影片。IKEA 在杜拜的一間學校，放了兩盆一模一樣的植物。水、陽光、肥料，全部一樣。"),
  L("a22", "A", "一盆，每天聽學生說讚美的話。另一盆，每天聽罵人的話。三十天後，聽讚美的那盆，長得又綠又好；聽罵人話的那盆，葉子垂下來，還發黃。"),
  L("b17", "B", "植物聽得懂？"),
  L("a23", "A", "那其實是一支反霸凌的廣告。每邊只有一盆，不算科學實驗。"),
  L("b18", "B", "植物不一定聽得懂。可是那些罵人的話，是學生說的，人聽得懂。"),
  L("b19", "B", "我天天說自己做牛做馬，聽得最清楚的，是我自己。"),
  M("vY"), P(2.6), M("vYoff"),
  M("q5"),
  L("a24", "A", "書上也說，好東西一直都在路上，可是要靠渴望、信心，或說出口的話，才會出現。"),
  P(1.2, "q5off"),
  // 段 7 一起念
  P(0.4, "c6"),
  L("a25", "A", "書上說，潛意識像唱片，你說的每一句話，都會刻上去。所以要把舊唱片砸掉，錄新的。"),
  L("a26", "A", "書裡有一段話，要人大聲念。你跟我念。"),
  M("q6"),
  L("a27", "A", "我現在，用我說出口的話，砸碎潛意識裡，所有不真實的紀錄。"),
  L("b20", "B", "我現在，用我說出口的話，砸碎潛意識裡，所有不真實的紀錄。"),
  L("a28", "A", "它們會回到原本的虛無，因為那是我自己亂想出來的。"),
  L("b21", "B", "它們會回到原本的虛無，因為那是我自己亂想出來的。"),
  L("a29", "A", "我現在從心裡，錄下完美的紀錄：健康、財富、愛，和完美的自我表達。"),
  L("b22", "B", "我現在從心裡，錄下完美的紀錄：健康、財富、愛，和完美的自我表達。"),
  P(1.0, "q6off"),
  // 段 8 新唱片
  L("a30", "A", "好，舊唱片砸掉了。新唱片，你自己錄。"),
  M("square"),
  L("b23", "B", "新唱片，健康的部分：每天睡滿七個小時。所以我晚上十點，就把手機放客廳。"),
  L("b24", "B", "財富的部分：每個月定期定額。所以我先設好自動扣款，不看財經新聞。"),
  L("b25", "B", "愛的部分：每天跟你吃早餐。所以我設鬧鐘，早點起來準備。"),
  L("b26", "B", "做自己的部分：我喜歡教學。所以我每週寫腳本、拍影片，上傳到網路。"),
  P(1.0, "squareOff"),
  L("a31", "A", "這張新唱片，聽起來不像宣告，比較像行程表。"),
  L("b27", "B", "人生四方形的宣告，就長這樣。"),
  M("vG"), P(2.8), M("vGoff"),
  // 段 9 呼吸
  P(0.4, "c7"),
  L("a32", "A", "好，先錄進去。我們呼吸一次。"),
  M("octoIn"), P(0.8, "inhale"),
  L("a33", "A", "好，吸氣，四秒。想一個你剛剛說的畫面。"),
  UNTIL("inhale", 4), M("exhale"),
  L("a34", "A", "再來，吐氣，六秒。把舊唱片，慢慢放掉。"),
  UNTIL("exhale", 6), M("breathEnd"), P(1.0, "octoOut"), P(0.4),
  L("b28", "B", "萬物同源，愛人如己。"),
  L("a35", "A", "嗯。言出必行，心想事成。"),
  P(1.0),
  // 段 10 行動
  L("a36", "A", "那這禮拜的功課呢？"),
  L("b29", "B", "每天睡前，在手機寫一行。人生四方形挑一個角，寫三件事：想看到的畫面、可能擋路的坑、遇到坑我就怎麼做。"),
  L("b30", "B", "寫完，小聲念一遍。"),
  L("a37", "A", "為什麼要念？"),
  L("b31", "B", "書上說要說出來。我試試看，念出來跟只寫，有沒有差。"),
  L("a38", "A", "念出來，不會覺得怪嗎？"),
  L("b32", "B", "嗯，會怪。所以，才小聲念。"),
  L("a39", "A", "一個禮拜後，給我看。"),
  M("action"), P(5.0), M("actionOff"),
  // 段 11 笑聲
  P(0.4, "c8"),
  L("b33", "B", "好，先來一句。我宣告：等一下的早餐，由人生勝利組的雨婷去買。"),
  L("a40", "A", "怎麼是我？"),
  L("b34", "B", "……那擁有你的我，才是人生勝利組。我去買。"),
  L("a41", "A", "所以你宣告了半天，還是你買。"),
  L("b35", "B", "嗯。這筆，沉沒成本。"),
  P(0.3, "lampOff"), P(2.0),
  L("a42", "A", "……願意嗎？"),
  L("b36", "B", "……願意。"),
  P(0.3),
  L("a43", "A", "（笑）"),
  // 段 12 原則＋下集
  P(0.6, "rule"), P(4.4), M("ruleOff"),
  L("a44", "A", "對了，下一章，書上說，你會有很多錢。"),
  L("b37", "B", "錢？"),
  L("a45", "A", "下次再說。我們再睡一下。"),
  M("next"), P(4.2), M("nextOff"),
  P(0.4, "end"), P(6.0),
];

const { lines: LINES, marks: MK, total: TOTAL } = buildTimeline(SCRIPT, DURS, 0.9); // 句間 0.9 秒
export const R4_FPS = 30;
export const R4_DUR = Math.ceil(TOTAL * R4_FPS);
export const R4_MARKS = MK;

const CLOCK: [string, string][] = [["lampOn", "07:12"], ["c1", "07:14"], ["c2", "07:17"], ["c3", "07:20"], ["c4", "07:23"], ["c5", "07:26"], ["c6", "07:29"], ["c7", "07:33"], ["c8", "07:37"]];
const LAMP: LampSeg[] = [["vD", "vDoff", DIM, 0.4], ["vY", "vYoff", YEL, 1.15], ["vG", "vGoff", GRN, 1.15]];
const SHELF = [
  { name: "Shinn 1925", at: MK.title },
  { name: "Oettingen 2014", at: MK.bk1 },
  { name: "IKEA 2018", at: MK.c5 },
];

export const Reading04: React.FC = () => {
  const frame = useCurrentFrame();
  const { width: W, height: H, fps } = useVideoConfig();
  const t = frame / fps;
  const g = geo(W, H);
  const { col, pow } = lampAt(t, MK, LAMP);
  const clock = [...CLOCK].reverse().find(([m]) => t >= MK[m])?.[1] ?? "07:12";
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

  return (
    <AbsoluteFill style={{ background: "#050914" }}>
      <AbsoluteFill style={{ opacity: fadeOut }}>
        <Scene t={t} g={g} col={col} pow={pow}>
          <BookOcto g={g} t={t} f={frame} show={show} fill={fill} phase={phase} wave={showEnd} />
        </Scene>
        {/* 颱風天的早上：窗外帶一點灰藍天光 */}
        <AbsoluteFill style={{ background: "radial-gradient(ellipse 60% 40% at 50% 25%, rgba(150,175,210,0.14), transparent 70%)", pointerEvents: "none" }} />
        {inBreath ? <BreathFx g={g} inK={t < MK.exhale ? inK : 0} outK={t >= MK.exhale ? outK : 0} /> : null}

        <Header t={t} g={g} clock={clock} o={headO} when="早上" series="深夜讀書｜人生勝利組的遊戲規則 ②" shelf={SHELF} />

        <TitleCard t={t} a={MK.title} b={MK.titleOff + 0.4} g={g} kicker="FeelFul 深夜讀書 · S01EP02" title="人生勝利組的遊戲規則" sub="② 心智的剪刀" book="The Game of Life and How to Play It · Florence Scovel Shinn, 1925" />

        <QuoteCard t={t} a={MK.q1} b={MK.q1off + 0.5} g={g} en="…The records of Health, Wealth, Love and perfect self-Expression. This is the square of life, The Game completed." src="The Game · Shinn, 1925" />
        <QuoteCard t={t} a={MK.q2} b={MK.q2off + 0.5} g={g} en="The imagination has been called, “The Scissors of The Mind,” and it is ever cutting, cutting, day by day, the pictures man sees there…" src="The Game · Shinn, 1925" />
        <QuoteCard t={t} a={MK.q3} b={MK.q3off + 0.5} g={g} en="There are three departments of the mind, the subconscious, conscious and superconscious." src="The Game · Shinn, 1925" />
        <ListCard t={t} a={MK.mind3} b={MK.mind3off + 0.4} g={g} head="心分三層" color="#bcd3ff"
          rows={[["超意識", "導航：設好的目的地"], ["意識", "眼睛：看路、報路況"], ["潛意識", "引擎：有力，不選方向"]]} />
        <QuoteCard t={t} a={MK.q4} b={MK.q4off + 0.5} g={g} en="The subconscious mind has no sense of humor and people often joke themselves into unhappy experiences." src="The Game · Shinn, 1925" />
        <BookCard t={t} a={MK.bk1} b={MK.bk1off + 0.4} g={g} zh="Rethinking Positive Thinking" en="英文原書 · 只轉述" who="Gabriele Oettingen · 2014" />
        <QuoteCard t={t} a={MK.q5} b={MK.q5off + 0.5} g={g} en="There is always plenty on man’s pathway; but it can only be brought into manifestation through desire, faith or the spoken word." src="The Game · Shinn, 1925" />
        <QuoteCard t={t} a={MK.q6} b={MK.q6off + 0.5} g={g} en="I now smash and demolish (by my spoken word) every untrue record in my subconscious mind… I now make my perfect records… The records of Health, Wealth, Love and perfect self-Expression." src="The Game · Shinn, 1925" />
        <ListCard t={t} a={MK.square} b={MK.squareOff + 0.5} g={g} head="人生的四方形 · 新唱片" color="#f3c98f"
          rows={[["健康", "睡滿七小時 → 十點手機放客廳"], ["財富", "定期定額 → 自動扣款"], ["愛", "每天一起吃早餐 → 設鬧鐘"], ["做自己", "喜歡教學 → 每週拍一支影片"]]} />

        <VerdictCard t={t} a={MK.vD} b={MK.vDoff + 0.2} g={g} col="#555b6e" zh="無法驗證" note="生病和失去，不是誰想像出來的" />
        <VerdictCard t={t} a={MK.vY} b={MK.vYoff + 0.2} g={g} col={YEL} zh="改寫後成立" note="話不一定能讓植物枯萎，但會改變說話的人" />
        <VerdictCard t={t} a={MK.vG} b={MK.vGoff + 0.2} g={g} col={GRN} zh="有條件成立" note="想像美好有力量，前提是說出口，也排進行程去做" />

        <Chip t={t} a={MK.octoIn} b={MK.octoOut + 0.4} g={g} text="吸 4 · 吐 6 · 1 輪" />
        {inBreath ? (
          <div style={{ position: "absolute", left: 0, right: 0, top: g.v ? g.H * 0.27 : 230 * g.u, textAlign: "center", fontFamily: '"PingFang TC", sans-serif', color: "#fff" }}>
            <div style={{ fontSize: 54 * g.u, fontWeight: 800 }}>{t < MK.exhale ? "吸氣" : "吐氣"}</div>
            <div style={{ fontSize: 92 * g.u, fontWeight: 200, lineHeight: 1.1 }}>{t < MK.exhale ? Math.max(1, Math.ceil(MK.inhale + 4 - t)) : Math.max(1, Math.ceil(MK.exhale + 6 - t))}</div>
          </div>
        ) : null}

        <ListCard t={t} a={MK.action} b={MK.actionOff + 0.5} g={g} head="本週功課 · 試一週"
          rows={[["時機", "每天睡前"], ["寫一行", "四方形挑一個角"], ["畫面", "想看到的樣子"], ["坑", "可能擋路的是什麼"], ["遇到就", "我會怎麼做"], ["最後", "小聲念一遍"]]} />
        <PrincipleCard t={t} a={MK.rule} b={MK.ruleOff + 0.5} g={g} no="#02" name="言出必行" body="說出口的畫面，也要排進行程去做。" not="把生病、失去怪到自己的想像頭上" />
        <TitleCard t={t} a={MK.next} b={MK.nextOff + 0.4} g={g} kicker="下一集 · ③ 繁榮的法則" title="你會有很多錢？" sub="“…thou shalt have plenty of silver.”" book="The Law of Prosperity · Shinn, 1925" />
        <EndCard t={t} a={MK.end} g={g} />

        <Subtitle t={t} g={g} lines={LINES} names={{ A: "雨婷", B: "阿健" }} />
      </AbsoluteFill>

      <Audio src={staticFile("feelful/rain/rain.wav")} loop volume={(f) => 0.12 * interpolate(f / fps, [0, 1.5, TOTAL - 3, TOTAL], [0.4, 1, 1, 0], cl)} />
      <Audio src={staticFile("feelful/pad.wav")} loop volume={(f) => 0.06 * interpolate(f / fps, [0, 4, TOTAL - 3, TOTAL], [0, 1, 1, 0], cl)} />
      <Sequence from={Math.round(MK.inhale * fps)} durationInFrames={Math.round(4 * fps)}><Audio src={staticFile("feelful/inhale.wav")} volume={0.4} /></Sequence>
      <Sequence from={Math.round(MK.exhale * fps)} durationInFrames={Math.round(6 * fps)}><Audio src={staticFile("feelful/exhale.wav")} volume={0.4} /></Sequence>
      {LINES.map((l) => (
        <Sequence key={l.id} from={Math.round(l.start * fps)}>
          <Audio src={staticFile(`feelful/reading04/vo/${l.id}.wav`)} volume={1} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
