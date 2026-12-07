// @ts-nocheck
// 纏繞畫呼吸 EP02 長版（16:9，24 口氣）：資料 doodle02L.json ← asatex/doodle/gen_doodle02L.py；播放器 DoodleSteps.tsx（wide）。
import { makeDoodle } from "./DoodleSteps";
import data from "./doodle02L.json";
const D = makeDoodle(data);
export const DoodleFlowerLong = D.Comp;
export const doodleFlowerLongDur = D.dur;
