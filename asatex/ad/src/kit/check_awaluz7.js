// 面罩回歸檢查（11/10）：Awaluz7 面罩外框永遠白、框線跟著縮放。make_breath.py check 會先跑這支，不過就停。
const aw = require("./awaluz7.gen.js");
const svg = aw.awaluz7({ state: "rest", pose: "sit", s: 0.3 }) + aw.awaluz7({ state: "in" });
const bad = [];
if (/non-scaling-stroke/.test(svg)) bad.push("面罩框線用了 non-scaling-stroke（外層縮放時會變粗）");
if (!/<path d="M-150,0[^"]*" transform="translate\(0,12\) scale\(1.6,1.42\)" fill="#ffffff"\/>/.test(svg)) bad.push("面罩外框不是白色 #ffffff");
if (/fill="#000|fill="black|stroke="#000"/.test(svg)) bad.push("出現純黑（面罩黑框分支）");
if (bad.length) { console.error("⛔ Awaluz7 面罩檢查失敗：\n - " + bad.join("\n - ")); process.exit(1); }
console.log("✅ Awaluz7 面罩：白框、框線等比例");
