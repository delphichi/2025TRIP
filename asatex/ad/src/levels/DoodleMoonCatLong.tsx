// @ts-nocheck
// 纏繞畫呼吸 EP03 長版（16:9，20 口氣 吸4吐8）：資料 doodle03L.json ← asatex/doodle/gen_doodle03L.js；播放器 DoodleSteps.tsx（wide）。
import { makeDoodle } from "./DoodleSteps";
import data from "./doodle03L.json";
const D = makeDoodle(data);
export const DoodleMoonCatLong = D.Comp;
export const doodleMoonCatLongDur = D.dur;
