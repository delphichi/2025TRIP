// FeelFul 深夜讀書 S01EP01 時間軸：台詞＋停頓＋記號（mark），秒數由配音長度自動推算。
import { DURS } from "./reading01Durs";

export type Spk = "A" | "B";
export type Line = { id: string; spk: Spk; text: string; start: number; end: number };

type Beat =
  | { k: "line"; id: string; spk: Spk; text: string }
  | { k: "pause"; s: number; mark?: string };

const L = (id: string, spk: Spk, text: string): Beat => ({ k: "line", id, spk, text });
const P = (s: number, mark?: string): Beat => ({ k: "pause", s, mark });
const M = (mark: string): Beat => ({ k: "pause", s: 0, mark });

const GAP = 0.4; // 換句之間的停頓

const SCRIPT: Beat[] = [
  P(1.8, "lampOn"),
  L("b01", "B", "還沒睡？"),
  L("a01", "A", "嗯，在讀一本一百年前的書。"),
  L("b02", "B", "一百年前？講什麼的？"),
  L("a02", "A", "它說，人生勝利組，有一套遊戲規則。"),
  P(0.2, "title"), P(3.2), M("titleOff"),
  // 作者
  P(0.3, "t1"),
  L("a03", "A", "作者叫 Florence Scovel Shinn，是紐約的插畫家。1925 年，她自己出版了這本書。第一頁就寫——"),
  M("q1"), P(2.0),
  L("a04", "A", "大多數人以為，人生是一場戰鬥。其實不是，它是一場遊戲。"),
  M("q1off"),
  L("b03", "B", "遊戲總要有規則吧？"),
  M("q2"),
  L("a05", "A", "她說，這場遊戲像回力鏢。你想的、說的、做的，遲早都會回到你身上。"),
  P(0.4, "q2off"),
  // 反問
  P(0.5, "t2"),
  L("b04", "B", "等一下。這聽起來很美。可是我認識很努力、很善良的人，日子並不好過。"),
  M("dim"),
  L("a06", "A", "嗯……"),
  L("b05", "B", "照這套說法，是他們想錯了？說錯話了？"),
  L("a07", "A", "這是這本書最危險的地方。如果把它當成保證，沒成功的人，就會被說成：是你不夠相信。"),
  L("b06", "B", "那它還值得讀嗎？"),
  L("a08", "A", "值得，但要換個讀法。不是「說了就會發生」，而是：你說的話，會先改變你自己。"),
  L("b07", "B", "改變你會注意到什麼。"),
  L("a09", "A", "對。一直說「我好倒楣」，你就會一直找到倒楣的證據。"),
  M("vY"), P(2.2), M("vYoff"),
  // 現代案例
  P(0.3, "t3"), M("phone"), P(1.3),
  L("a10", "A", "比如，主管半夜傳來一句：「明天來我辦公室一下。」"),
  L("b08", "B", "完了，那晚不用睡了。"),
  L("a11", "A", "你開始在腦子裡排練。怎麼被罵、怎麼解釋、怎麼反擊。"),
  L("b09", "B", "結果隔天，他只是要問下週的會。"),
  M("phoneOff"),
  L("a12", "A", "Shinn 有一章，叫做「不抵抗」。她寫——"),
  M("q3"), P(2.0),
  L("a13", "A", "世上沒有東西，能抵擋一個完全不抵抗的人。她說，水就是這樣。"),
  M("q3off"),
  L("b10", "B", "可是不抵抗，不就是被欺負也不吭聲？"),
  L("a14", "A", "我不這樣讀。我的理解是：先不要在腦子裡開戰。等事情真的發生了，再回應真的那件事。"),
  M("vG"), P(2.2), M("vGoff"),
  // 帶走一個行動
  P(0.3, "t4"),
  L("b11", "B", "那今晚，可以怎麼試？"),
  L("a15", "A", "下次你發現自己又在腦子裡吵架，先做一件事。"),
  M("chip"),
  L("a16", "A", "吸氣，四秒。吐氣，六秒。吐氣比吸氣長一點。做三次，再決定要不要回話。"),
  L("a16b", "A", "我們現在一起試一次。"),
  P(0.2, "breath"), P(10), M("breathEnd"), P(0.5, "chipOff"),
  L("b12", "B", "做完三次之後呢？"),
  M("action"),
  L("a17", "A", "觀察一件事：你開口的第一句話，有沒有比平常柔軟一點。"),
  L("b13", "B", "一週，記下來。"),
  L("a18", "A", "對。不用相信它，去測試它。"),
  P(1.0, "actionOff"),
  // 收尾
  P(0.3, "t5"),
  L("b14", "B", "所以，人生勝利組的遊戲規則，到底是什麼？"),
  P(0.8),
  L("a19", "A", "……多呼吸一口氣？"),
  L("b15", "B", "一百年前的書，讀到最後就這樣？"),
  L("a20", "A", "她寫了整本書，其實都在講同一件事：在你想開戰之前，留一口氣的空隙。"),
  L("b16", "B", "一口氣。"),
  M("lastBreath"),
  L("a21", "A", "嗯，一口氣。"),
  P(0.6, "lampOff"),
  L("b17", "B", "晚安。"),
  L("a22", "A", "晚安。"),
  P(0.6, "end"), P(4.4),
];

export const LINES: Line[] = [];
export const MARKS: Record<string, number> = {};
let t = 0;
for (const b of SCRIPT) {
  if (b.k === "pause") {
    if (b.mark) MARKS[b.mark] = t;
    t += b.s;
  } else {
    const d = DURS[b.id] ?? 2;
    LINES.push({ id: b.id, spk: b.spk, text: b.text, start: t, end: t + d });
    t += d + GAP;
  }
}
export const TOTAL = t;

// 凌晨時鐘：每段開頭換一次
export const CLOCK: [string, string][] = [
  ["lampOn", "00:47"], ["t1", "00:52"], ["t2", "01:03"], ["t3", "01:15"], ["t4", "01:24"], ["t5", "01:31"],
];
