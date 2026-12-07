// @ts-nocheck
// 纏繞畫呼吸 EP01 長版（16:9，24 口氣）：資料 doodle01L.json ← asatex/doodle/gen_doodle01L.py；播放器 DoodleSteps.tsx（wide）。
import { makeDoodle } from "./DoodleSteps";
import data from "./doodle01L.json";
const D = makeDoodle(data);
export const DoodleHeartLong = D.Comp;
export const doodleHeartLongDur = D.dur;
