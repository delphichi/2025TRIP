// @ts-nocheck
// 纏繞畫呼吸 EP04 章魚觸手（11/14）：資料 doodle04.json ← asatex/doodle/gen_doodle04.js；播放器 DoodleSteps.tsx。
import { makeDoodle } from "./DoodleSteps";
import data from "./doodle04.json";
const D = makeDoodle(data);
export const DoodleTentacle = D.Comp;
export const doodleTentacleDur = D.dur;
