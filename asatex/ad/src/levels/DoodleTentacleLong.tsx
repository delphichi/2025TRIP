// @ts-nocheck
// 纏繞畫呼吸 EP04 長版（16:9，24 口氣）：資料 doodle04L.json ← asatex/doodle/gen_doodle04L.js；播放器 DoodleSteps.tsx（wide）。
import { makeDoodle } from "./DoodleSteps";
import data from "./doodle04L.json";
const D = makeDoodle(data);
export const DoodleTentacleLong = D.Comp;
export const doodleTentacleLongDur = D.dur;
