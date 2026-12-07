// 台北郵冊共用：畫風濾鏡 DEFS、畫筆小工具、6 張郵票圖 ART、景點 SPOTS（taipei.html 郵冊＋map.html 地圖共用）
const W = 1920, H = 1080, out = [], K = '#241d1d', PAPER = '#f4e8cd', CREAM = '#fbf4e3';
const FONT = 'Hiragino Maru Gothic ProN, PingFang TC, sans-serif';
const DEFS = `
<filter id="grain" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="0.95" numOctaves="1" seed="4" result="n"/>
  <feColorMatrix in="n" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -22 8.2" result="m"/>
  <feFlood flood-color="#f6ecd6" result="pc"/><feComposite in="pc" in2="m" operator="in" result="sp"/><feComposite in="sp" in2="SourceAlpha" operator="in" result="sp2"/>
  <feMerge><feMergeNode in="SourceGraphic"/><feMergeNode in="sp2"/></feMerge></filter>
<filter id="ink" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency="0.04" numOctaves="2" seed="7" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="2.5"/></filter>
<filter id="gray"><feColorMatrix type="saturate" values="0"/><feComponentTransfer><feFuncR type="linear" slope=".45" intercept=".52"/><feFuncG type="linear" slope=".45" intercept=".52"/><feFuncB type="linear" slope=".45" intercept=".5"/></feComponentTransfer></filter>
<filter id="paper" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="0.7" numOctaves="3" seed="2" result="a"/>
  <feColorMatrix in="a" type="matrix" values="0 0 0 0 .35  0 0 0 0 .28  0 0 0 0 .2  -1.2 0 0 0 .62"/></filter>
<filter id="shadow" x="-10%" y="-10%" width="130%" height="130%"><feDropShadow dx="4" dy="8" stdDeviation="6" flood-color="#3a2a18" flood-opacity=".28"/></filter>
<pattern id="dots" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(30)"><circle cx="4" cy="4" r="1.7" fill="${K}"/></pattern>`;
const fillP = (d, c) => `<path d="${d}" fill="${c}" filter="url(#grain)"/>`;
const ln = (d, w = 3) => `<path d="${d}" fill="none" stroke="${K}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" filter="url(#ink)" transform="translate(2,-1)"/>`;
const sh = (d, c, w = 3) => fillP(d, c) + ln(d, w);
const R = (x, y, w, h) => `M${x},${y} H${x + w} V${y + h} H${x} Z`;
const txt = (x, y, s, size, c = K, a = 'middle', wt = 700, extra = '') => `<text x="${x}" y="${y}" font-family="${FONT}" font-size="${size}" font-weight="${wt}" fill="${c}" text-anchor="${a}" ${extra}>${s}</text>`;
// ── 六張郵票圖（座標都在 0..300 × 0..240 的小框裡）──
const ART = [
  // 01 龍山寺・早晨（v3 重畫：燕尾脊高高翹起＋屋脊雙龍搶寶塔＋紅燈籠＋天公爐冒煙；右上角留白給郵戳）
  () => fillP(R(0, 0, 300, 240), '#f7dcb0') + `<circle cx="48" cy="44" r="24" fill="#fff1c4"/>` + fillP(R(0, 207, 300, 33), '#d8c7a6') + ln('M0,207 H300', 2.5) + `<g transform="translate(4,28) scale(.88)">` +
    sh(R(58, 104, 184, 100), '#c23b2c') + sh(R(66, 104, 14, 100), '#8c2a20', 2) + sh(R(220, 104, 14, 100), '#8c2a20', 2) +
    sh(R(118, 150, 64, 54), '#3b2a22') + sh(R(118, 150, 64, 8), '#e8b13a', 2) + ln('M150,158 V204', 2) +
    sh('M70,70 Q150,60 230,70 L258,110 Q150,96 42,110 Z', '#3f6b5e') + ln('M44,108 Q150,94 256,108', 4).replace(K, '#e8b13a') +
    sh('M24,30 Q36,60 72,64 Q150,54 228,64 Q264,60 276,30 L282,36 Q270,74 228,74 Q150,64 72,74 Q30,74 18,36 Z', '#2c4a42') +
    sh('M144,56 L144,44 Q150,30 156,44 L156,56 Z', '#e8b13a', 2) + `<circle cx="150" cy="30" r="5" fill="#e8b13a" stroke="${K}" stroke-width="2"/>` +
    ln('M88,62 q10,-14 22,-6 t22,-6', 5).replace(K, '#3fa596') + ln('M212,62 q-10,-14 -22,-6 t-22,-6', 5).replace(K, '#3fa596') +
    `<circle cx="110" cy="50" r="3" fill="#e8b13a"/><circle cx="190" cy="50" r="3" fill="#e8b13a"/>` +
    sh('M36,140 Q150,128 264,140 L276,126 L272,146 Q150,136 28,146 L24,126 Z', '#3f6b5e', 2.5) +
    [96, 204].map(x => ln(`M${x},144 v6`, 2) + `<ellipse cx="${x}" cy="164" rx="13" ry="16" fill="#e8402f" stroke="${K}" stroke-width="2.5"/><path d="M${x - 13},164 h26" stroke="#e8b13a" stroke-width="2"/>` + ln(`M${x},180 v8`, 2).replace(K, '#e8b13a')).join('') +
    fillP(R(0, 204, 300, 36), '#d8c7a6') + ln('M0,204 H300', 2.5) +
    `<path d="M142,182 q-10,-18 4,-36 q12,-16 2,-36 M156,182 q-8,-18 6,-36 q12,-16 4,-38" stroke="#fff" stroke-width="5" opacity=".7" fill="none" stroke-linecap="round"/>` +
    sh('M116,186 Q150,178 184,186 L178,218 Q150,226 122,218 Z', '#8a5a2a') + sh(R(110, 182, 80, 8), '#e8b13a', 2.5) +
    ln('M128,218 l-6,16 M150,224 v12 M172,218 l6,16', 4) + `</g>`,
  // 02 西門紅樓・上午（八角樓、紅磚、拱窗；吐氣鴿子飛）
  () => fillP(R(0, 0, 300, 240), '#a9d1e6') + sh(R(40, 110, 220, 130), '#b8452f') + sh(R(40, 104, 220, 12), '#f1e4c8') +
    sh('M95,104 L95,60 L205,60 L205,104 Z', '#b8452f') + sh('M88,60 L150,26 L212,60 Z', '#7a3a2a') + sh(R(88, 56, 124, 8), '#f1e4c8') +
    [0, 1, 2, 3, 4].map(i => sh(`M${56 + i * 40},200 v-46 q12,-16 24,0 v46 Z`, '#f1e4c8', 2.5)).join('') + [0, 1, 2].map(i => sh(`M${112 + i * 30},96 v-22 q8,-10 16,0 v22 Z`, '#f1e4c8', 2)).join('') +
    sh(R(130, 204, 40, 36), '#3b2a22') + [[60, 40], [100, 24], [34, 70]].map(([x, y]) => ln(`M${x - 10},${y} q5,-8 10,0 q5,-8 10,0`, 3)).join(''),
  // 03 中正紀念堂・中午（藍色八角屋頂、白牆、長長的階梯：吸4步吐6步爬上去）
  () => fillP(R(0, 0, 300, 240), '#9cc9ec') + sh('M70,96 L150,44 L230,96 Z', '#2f5fae') + sh('M86,110 L150,74 L214,110 Z', '#2f5fae') + `<circle cx="150" cy="40" r="7" fill="#e8b13a"/>` +
    sh(R(92, 108, 116, 70), '#f6f2ea') + sh('M136,178 v-40 q14,-18 28,0 v40 Z', '#3b2a22') +
    [...Array(7)].map((_, i) => sh(R(70 - i * 12, 178 + i * 9, 160 + i * 24, 9), i % 2 ? '#e9e2d4' : '#f6f2ea', 1.5)).join(''),
  // 04 貓空纜車・下午（茶園斜坡＋纜車）
  () => fillP(R(0, 0, 300, 240), '#f3d79a') + sh('M0,240 L0,120 Q120,70 300,110 L300,240 Z', '#6c8f3a') +
    [0, 1, 2, 3, 4, 5].map(i => `<path d="M0,${140 + i * 18} Q130,${100 + i * 18} 300,${130 + i * 18}" stroke="#4a6a28" stroke-width="5" fill="none"/>`).join('') +
    ln('M0,40 L300,92', 3) + [[70, 52, '#e8402f'], [210, 76, '#3fa596']].map(([x, y, c]) => ln(`M${x},${y} v14`, 2) + sh(R(x - 22, y + 14, 44, 34), c, 3) + sh(R(x - 14, y + 20, 28, 12), '#cfe6ef', 2)).join(''),
  // 05 淡水情人橋・夕陽（斜張橋單塔）
  () => fillP(R(0, 0, 300, 240), '#f19a6a') + fillP(R(0, 0, 300, 70), '#e9718a') + `<circle cx="80" cy="130" r="30" fill="#ffd77a"/>` + fillP(R(0, 150, 300, 90), '#3f6f9a') +
    `<path d="M40,170 h80 M60,192 h60" stroke="#ffd77a" stroke-width="5" opacity=".8"/>` + sh('M20,150 Q150,128 290,150 L290,158 Q150,136 20,158 Z', '#f1e4c8') +
    sh('M200,152 L230,40 L238,42 L210,152 Z', '#f1e4c8') + [0, 1, 2, 3, 4, 5].map(i => ln(`M${226 - i * 2},${50 + i * 8} L${100 + i * 16},${140 - i * 1}`, 1.5)).join(''),
  // 06 台北 101・夜景（從象山看，每吐一口亮一層）
  () => fillP(R(0, 0, 300, 240), '#1d2050') + [...Array(40)].map((_, k) => `<circle cx="${(k * 73) % 300}" cy="${(k * 37) % 90}" r="1.5" fill="#fff6d0" opacity=".7"/>`).join('') +
    sh('M150,30 L162,70 L158,70 L170,120 L164,120 L176,180 L124,180 L136,120 L130,120 L142,70 L138,70 Z', '#3a5f8a') +
    [80, 100, 140, 160].map(y => `<path d="M${150 - (y - 30) * .17},${y} h${(y - 30) * .34}" stroke="#ffd77a" stroke-width="3"/>`).join('') +
    fillP(R(0, 176, 300, 64), '#15183a') + [...Array(30)].map((_, k) => `<rect x="${(k * 41) % 290}" y="${186 + (k * 13) % 40}" width="5" height="5" fill="#ffd77a" opacity=".8"/>`).join('') +
    sh('M0,240 L0,200 Q40,182 90,210 L110,240 Z', '#2c3a28'),
];
const SPOTS = ['龍山寺・早晨', '西門紅樓・上午', '中正紀念堂・中午', '貓空纜車・下午', '淡水情人橋・夕陽', '台北 101・夜景'];
