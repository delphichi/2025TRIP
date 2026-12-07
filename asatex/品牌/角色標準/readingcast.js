/* 書情對談 雨婷／阿健 標準造型（固定角色，2026-10-27 用戶定案）— 跟 awaluz7.js 一樣：所有影片共用這支，不准各畫各的。
   規則：不動嘴；畫面只做慢慢推近／拉遠。說話靠字幕＋名字條分辨。
   用法（瀏覽器或 node）：
     castFigure({ who, view, mood, x, y, s })   → 一個人的 <g> SVG（原點＝頭的中心；頭高約 340）
       who：'yuting' 雨婷｜'ajian' 阿健
       view：'q' 四分之三側臉（看畫面左邊鏡頭外）｜'f' 正面（看鏡頭）
       mood：'listen' 聽｜'think' 想（眼睛往下）｜'worried' 擔心｜'smile' 微笑｜'calm' 閉眼吐氣
     castShot({ who, shot, mood, name, W, H })  → 整張 SVG（含夜景、檯燈、失焦光點、名字條、暗角）
       shot：'S1' 中近景｜'S2' 中景｜'S3' 大特寫｜'S4' 正面遠景（桌、書、雨窗）｜'T1' 雙人中景｜'O1' 過雨婷肩看阿健｜'O2' 過阿健肩看雨婷
     ★10/27 定案：阿健側臉＝精修版（hdFigureQ）、雨婷＝扁平版；阿健在右臉朝左、雨婷在左臉朝右（面對面），燈在兩人中間
*/
(function (root) {
  const CAST = {
    yuting: { name: '雨婷', en: 'YU-TING', skin: '#f2cdb2', sh: '#b58670', hair: '#2a1e22', hairHi: '#7a5a52', cloth: '#d9c4a3', clothSh: '#9e8766',
      inner: '#3a4159', glasses: true, hairStyle: 'bob', brow: '#2b2027', lip: '#c4847a', blush: '#e9a08f' },
    ajian: { name: '阿健', en: 'A-JIAN', skin: '#e6b591', sh: '#a3735a', hair: '#151315', hairHi: '#3a3336', cloth: '#2a3c63', clothSh: '#172340',
      inner: '#2a3c63', glasses: false, hairStyle: 'short', stubble: true, brow: '#1d1719', lip: '#a97462', blush: '#d99377' },
  };
  const MOODS = {
    listen:  { lid: 0.12, look: [-7, 0], brow: 0, browIn: 0, mouth: 'flat', tilt: -2 },
    think:   { lid: 0.5, look: [-8, 7], brow: -3, browIn: 3, mouth: 'flat', tilt: 3 },
    worried: { lid: 0.22, look: [-6, 3], brow: -4, browIn: 9, mouth: 'down', tilt: 0 },
    smile:   { lid: 0.32, look: [-7, 0], brow: 2, browIn: -2, mouth: 'smile', tilt: -4 },
    calm:    { lid: 1, look: [0, 0], brow: 1, browIn: 0, mouth: 'soft', tilt: -3 },
  };
  let uid = 0;

  /* 眼睛：cx,cy 中心；rx,ry 大小；lid 0 睜開…1 閉上；look 瞳孔偏移；閉眼＝一條往下彎的線 */
  function eye(cx, cy, rx, ry, m, ink, id) {
    if (m.lid >= 0.95) return `<path d="M${cx - rx},${cy} Q${cx},${cy + ry * 0.9} ${cx + rx},${cy}" fill="none" stroke="${ink}" stroke-width="4.5" stroke-linecap="round"/>`;
    const top = cy - ry * 2 * (1 - m.lid * 0.85);
    const lx = Math.max(-rx * 0.45, Math.min(rx * 0.45, m.look[0] * rx / 22)), ly = m.look[1] * ry / 12;
    return `<clipPath id="ec${id}"><path d="M${cx - rx},${cy} Q${cx},${top} ${cx + rx},${cy} Q${cx},${cy + ry * 1.3} ${cx - rx},${cy} Z"/></clipPath>
      <path d="M${cx - rx},${cy} Q${cx},${top} ${cx + rx},${cy} Q${cx},${cy + ry * 1.3} ${cx - rx},${cy} Z" fill="#f6eee8"/>
      <g clip-path="url(#ec${id})"><circle cx="${cx + lx}" cy="${cy + ly}" r="${ry * 0.95}" fill="#3a2a22"/><circle cx="${cx + lx}" cy="${cy + ly}" r="${ry * 0.5}" fill="#120c0a"/>
      <circle cx="${cx + lx - ry * 0.3}" cy="${cy + ly - ry * 0.35}" r="${ry * 0.22}" fill="#fff" opacity=".9"/></g>
      <path d="M${cx - rx - 2},${cy + 1} Q${cx},${top - 2} ${cx + rx + 2},${cy - 1}" fill="none" stroke="${ink}" stroke-width="5" stroke-linecap="round"/>`;
  }
  function mouth(x, y, w, kind, c) {
    const d = { flat: `M${x - w / 2},${y} Q${x},${y + 2} ${x + w / 2},${y - 1}`, down: `M${x - w / 2},${y + 3} Q${x},${y - 4} ${x + w / 2},${y + 2}`,
      smile: `M${x - w / 2},${y - 3} Q${x},${y + 9} ${x + w / 2},${y - 4}`, soft: `M${x - w / 2},${y} Q${x},${y + 5} ${x + w / 2},${y - 1}` }[kind];
    return `<path d="${d}" fill="none" stroke="${c}" stroke-width="4" stroke-linecap="round"/>`;
  }

  /* ── 四分之三側臉（臉朝畫面左）── */
  function headQ(C, m, id) {
    const FACE = 'M-96,-150 C-122,-110 -126,-62 -119,-28 C-124,-6 -122,22 -112,52 C-100,98 -70,140 -28,156 C8,168 52,148 84,108 C108,76 120,34 122,-12 C126,-96 78,-168 -2,-172 C-46,-174 -76,-166 -96,-150 Z';
    let s = `<defs><clipPath id="fc${id}"><path d="${FACE}"/></clipPath>
      <filter id="sf${id}" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="14"/></filter><linearGradient id="sk${id}" x1="0" x2="1"><stop offset="0" stop-color="${C.skin}"/><stop offset=".55" stop-color="${C.skin}"/><stop offset="1" stop-color="${C.sh}"/></linearGradient></defs>`;
    // 後髮（在臉後面）
    if (C.hairStyle === 'bob') s += `<path d="M-100,-150 C-70,-226 140,-236 190,-110 C222,-30 210,60 226,140 C238,200 220,250 236,300 C200,330 130,322 90,300 C70,250 96,200 82,150 C70,100 100,40 100,-30 Z" fill="#2a1e22"/>
      <g fill="none" stroke-linecap="round"><path d="M-60,-196 C20,-236 130,-220 186,-120 C214,-50 204,40 220,130 C232,190 214,240 230,292" stroke="#7a5a52" stroke-width="7" opacity=".75"/>
      <path d="M150,-80 C176,0 166,80 184,160 C196,220 180,260 192,300" stroke="#4a3840" stroke-width="10"/><path d="M110,40 C100,110 126,170 112,250" stroke="#3a2c32" stroke-width="8"/></g>`;
    // 脖子
    s += C.glasses ? `<path d="M-14,120 L-18,226 C6,240 44,238 60,226 L66,100 Z" fill="${C.sh}"/>` : `<path d="M-30,120 L-34,232 C0,250 52,246 76,230 L80,96 Z" fill="${C.sh}"/>`;
    // 耳朵
    s += `<ellipse cx="104" cy="-6" rx="17" ry="31" fill="${C.sh}"/><path d="M100,-24 Q112,-6 102,14" fill="none" stroke="#8d5f4b" stroke-width="3"/>`;
    // 臉＋光影（燈在左：左邊亮、右後方暗）
    s += `<path d="${FACE}" fill="url(#sk${id})"/>
      <g clip-path="url(#fc${id})"><path d="M70,-180 C44,-90 52,40 26,180 L220,180 L220,-180 Z" fill="${C.sh}" opacity=".6" filter="url(#sf${id})"/>
      <ellipse cx="-110" cy="-30" rx="90" ry="170" fill="#ffc98a" opacity=".18" filter="url(#sf${id})"/></g><!-- 10/27 用戶：側臉腮紅移除 -->
      <path d="M-96,-150 C-122,-110 -126,-62 -119,-28 C-124,-6 -122,22 -112,52 C-100,98 -70,140 -28,156" fill="none" stroke="#ffe2b8" stroke-width="5" opacity=".75"/>`;
    if (C.stubble) s += `<g clip-path="url(#fc${id})"><path d="M-112,70 C-96,120 -60,152 -20,160 C30,160 70,128 96,88 C70,100 40,104 10,100 C-40,96 -80,86 -112,70 Z" fill="#3b2a24" opacity=".16" filter="url(#sf${id})"/></g>`;
    // 眉、眼、鼻、嘴（臉朝左，所以五官偏左；遠的眼睛窄）
    const b = m.brow, bi = m.browIn;
    s += `<path d="M-96,${-58 + b - bi * 0.3} Q-84,${-66 + b} -64,${-62 + b + bi * 0.2}" fill="none" stroke="${C.brow}" stroke-width="${C.hairStyle === 'short' ? 9 : 7}" stroke-linecap="round"/>
      <path d="M-30,${-62 + b - bi} Q-2,${-72 + b} 32,${-62 + b + bi * 0.3}" fill="none" stroke="${C.brow}" stroke-width="${C.hairStyle === 'short' ? 10 : 7.5}" stroke-linecap="round"/>`;
    s += eye(-80, -24, 16, 12, m, '#2a1c18', id + 'a') + eye(2, -24, 27, 14, m, '#2a1c18', id + 'b');
    s += `<path d="M-39,-30 C-46,0 -60,28 -63,40 C-58,47 -49,47 -43,43" fill="none" stroke="${C.sh}" stroke-width="4.5" stroke-linecap="round"/>`; // 10/27 用戶：鼻子移到兩眼中間
    s += mouth(-52, 92, 40, m.mouth, C.lip); // 10/27 用戶：嘴往左，右嘴角對齊右鏡片中間
    if (C.glasses) s += `<g fill="none" stroke="#7a5b3e" stroke-width="4"><ellipse cx="-80" cy="-24" rx="24" ry="27"/><ellipse cx="4" cy="-24" rx="38" ry="32"/>
      <path d="M-56,-30 Q-46,-38 -34,-30"/><path d="M42,-30 L104,-34"/></g><ellipse cx="-6" cy="-36" rx="22" ry="8" fill="#fff" opacity=".12"/>`;
    // 前髮
    if (C.hairStyle === 'bob') s += `<path d="M-108,-142 C-90,-206 70,-214 132,-128 C110,-120 70,-128 30,-116 C-10,-104 -40,-92 -70,-96 C-92,-100 -104,-116 -108,-142 Z" fill="${C.hair}"/>
      <!-- 10/27 用戶：臉前面那撮頭髮移除 -->
      <path d="M-40,-196 C10,-206 70,-190 110,-150" fill="none" stroke="${C.hairHi}" stroke-width="8" stroke-linecap="round" opacity=".8"/>
      <path d="M-20,-150 C10,-170 50,-168 90,-140 M30,-190 C40,-160 30,-130 10,-110" fill="none" stroke="${C.hairHi}" stroke-width="3" opacity=".5"/>`;
    else s += `<path d="M-106,-140 C-112,-196 -20,-222 60,-206 C120,-192 146,-140 132,-60 L118,-44 C116,-88 104,-118 76,-128 C40,-136 0,-124 -40,-126 C-70,-128 -92,-122 -106,-140 Z" fill="${C.hair}"/>
      <path d="M-106,-140 L-122,-150 L-98,-160 L-112,-176 L-84,-178 L-90,-198 L-56,-196" fill="${C.hair}"/>
      <path d="M-30,-204 C20,-210 80,-196 116,-160" fill="none" stroke="${C.hairHi}" stroke-width="7" stroke-linecap="round" opacity=".8"/>`;
    return s;
  }

  /* ── 正面 ── */
  function headF(C, m, id) {
    const FACE = 'M-118,-40 C-124,-130 -70,-172 0,-172 C70,-172 124,-130 118,-40 C116,40 92,120 50,152 C24,170 -24,170 -50,152 C-92,120 -116,40 -118,-40 Z';
    const mf = { ...m, look: [0, m.look[1]] };
    let s = `<defs><clipPath id="fc${id}"><path d="${FACE}"/></clipPath><filter id="sf${id}" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="14"/></filter></defs>`;
    if (C.hairStyle === 'bob') s += `<path d="M-160,-60 C-186,-250 186,-250 160,-60 C172,40 166,120 186,200 C196,250 176,290 150,300 C120,306 100,290 96,260 L-96,260 C-100,290 -120,306 -150,300 C-176,290 -196,250 -186,200 C-166,120 -172,40 -160,-60 Z" fill="#2a1e22"/>
      <path d="M-150,-120 C-180,0 -160,120 -184,220 M150,-120 C180,0 160,120 184,220" fill="none" stroke="#7a5a52" stroke-width="6" opacity=".6"/>`;
    s += `<path d="M-40,120 L-44,236 C-10,252 10,252 44,236 L40,120 Z" fill="${C.sh}"/>
      <ellipse cx="-118" cy="-10" rx="15" ry="28" fill="${C.sh}"/><ellipse cx="118" cy="-10" rx="15" ry="28" fill="${C.sh}"/>
      <path d="${FACE}" fill="${C.skin}"/><g clip-path="url(#fc${id})"><path d="M50,-180 C80,-40 70,80 40,200 L200,200 L200,-180 Z" fill="${C.sh}" opacity=".5" filter="url(#sf${id})"/>
      <ellipse cx="-60" cy="44" rx="24" ry="13" fill="${C.blush}" opacity=".3"/><ellipse cx="60" cy="44" rx="24" ry="13" fill="${C.blush}" opacity=".22"/></g>`;
    if (C.stubble) s += `<g clip-path="url(#fc${id})"><path d="M-112,50 C-90,130 -40,168 0,168 C40,168 90,130 112,50 C80,90 40,100 0,100 C-40,100 -80,90 -112,50 Z" fill="#3b2a24" opacity=".15" filter="url(#sf${id})"/></g>`;
    const b = m.brow, bi = m.browIn, sw = C.hairStyle === 'short' ? 10 : 7.5;
    s += `<path d="M-82,${-62 + b} Q-56,${-72 + b} -26,${-62 + b - bi}" fill="none" stroke="${C.brow}" stroke-width="${sw}" stroke-linecap="round"/>
      <path d="M26,${-62 + b - bi} Q56,${-72 + b} 82,${-62 + b}" fill="none" stroke="${C.brow}" stroke-width="${sw}" stroke-linecap="round"/>`;
    s += eye(-52, -24, 23, 13, mf, '#2a1c18', id + 'a') + eye(52, -24, 23, 13, mf, '#2a1c18', id + 'b');
    s += `<path d="M-4,-10 C-8,18 -14,36 -6,42 C0,46 8,44 12,40" fill="none" stroke="${C.sh}" stroke-width="4.5" stroke-linecap="round"/>`;
    s += mouth(0, 92, 46, m.mouth, C.lip);
    if (C.glasses) s += `<g fill="none" stroke="#7a5b3e" stroke-width="4"><circle cx="-52" cy="-24" r="34"/><circle cx="52" cy="-24" r="34"/><path d="M-18,-30 Q0,-40 18,-30"/></g>`;
    if (C.hairStyle === 'bob') s += `<path d="M-132,-80 C-134,-246 134,-246 132,-80 C100,-110 40,-124 10,-104 C-20,-126 -90,-118 -130,-80 Z" fill="${C.hair}"/>
      <path d="M-60,-176 C0,-190 60,-180 100,-150" fill="none" stroke="${C.hairHi}" stroke-width="8" stroke-linecap="round" opacity=".8"/>`;
    else s += `<path d="M-126,-60 C-140,-252 140,-252 126,-60 L112,-64 C108,-110 80,-130 40,-128 C0,-126 -40,-130 -80,-126 C-104,-122 -112,-100 -112,-64 Z" fill="${C.hair}"/>
      <path d="M-40,-190 C10,-196 70,-184 104,-156" fill="none" stroke="${C.hairHi}" stroke-width="7" stroke-linecap="round" opacity=".8"/>`;
    return s;
  }

  /* 上半身：肩膀約 ±250；臉朝左時衣襟中線偏左 */
  function bust(C, view) {
    const cx = view === 'q' ? -18 : 0;
    let s = `<path d="M-70,210 C-170,224 -250,260 -270,360 L-330,1400 L350,1400 L300,360 C284,260 210,222 110,210 C80,236 -40,240 -70,210 Z" fill="${C.cloth}"/>
      <path d="M150,230 C230,260 280,320 300,420 L350,1400 L200,1400 C210,700 190,330 150,230 Z" fill="${C.clothSh}" opacity=".85"/>`;
    if (C.glasses) s += `<path d="M${cx - 64},214 C${cx - 40},300 ${cx - 30},420 ${cx - 20},1400 L${cx + 70},1400 C${cx + 70},420 ${cx + 70},300 ${cx + 86},214 C${cx + 40},246 ${cx - 20},244 ${cx - 64},214 Z" fill="${C.inner}"/>`;
    else s += `<path d="M${cx - 56},210 L${cx - 10},300 L${cx + 34},214 Z" fill="${C.sh}"/><path d="M${cx - 70},204 L${cx - 22},300 L${cx - 92},262 Z M${cx + 100},204 L${cx + 2},300 L${cx + 112},256 Z" fill="#3a5384"/>
      <path d="M${cx - 10},300 L${cx - 10},1400" stroke="#1b2848" stroke-width="5"/>`;
    return s;
  }

  function castFigure(o) {
    const C = CAST[o.who], m = MOODS[o.mood || 'listen'], view = o.view || 'q', id = 'c' + (uid++);
    const s = o.s == null ? 1 : o.s;
    return `<g transform="translate(${o.x || 0},${o.y || 0}) scale(${s})">${bust(C, view)}<g transform="rotate(${m.tilt})">${view === 'q' ? headQ(C, m, id) : headF(C, m, id)}</g></g>`;
  }


  /* ══ 精修版四分之三側臉（10/27 用戶確認：阿健中近景、大特寫用這套；燈在左、臉朝左）══ */
  const HD_T = {
    ajian: { skin: '#e2ab86', hi: '#f3c6a0', hi2: '#fbdcbc', mid: '#cf9672', sh: '#a86f52', sh2: '#7f4f3a', refl: '#9a7a78',
      lipU: '#9e6152', lipL: '#bb7c69', hair: '#171211', hairM: '#2c211d', hairH: '#5e4635', brow: '#241a16', stub: '#3a2a22',
      shirt: '#2b416c', shirtH: '#3d5a8f', shirtS: '#1a2847', shirtD: '#121c34', male: true },
    yuting: { skin: '#efc6a8', hi: '#f9d9bf', hi2: '#fde8d4', mid: '#dfae8d', sh: '#b98065', sh2: '#8a5844', refl: '#a48686',
      lipU: '#b56f64', lipL: '#cf8a7d', hair: '#191419', hairM: '#2d232c', hairH: '#5a4552', brow: '#2a1f24', stub: null,
      shirt: '#6f86a6', shirtH: '#8da2c0', shirtS: '#4f6585', shirtD: '#3a4d6a', male: false, glasses: false },
  };
  const HD_MOOD = {
    listen: { lid: 0.18, look: -0.45, brow: 0, browIn: 0, mouth: 0 },
    think: { lid: 0.5, look: -0.35, lookY: 0.4, brow: -2, browIn: 4, mouth: -0.2 },
    worried: { lid: 0.25, look: -0.4, brow: -3, browIn: 10, mouth: -1 },
    smile: { lid: 0.35, look: -0.45, brow: 2, browIn: -2, mouth: 1 },
    calm: { lid: 1, look: 0, brow: 1, browIn: 0, mouth: 0.3 },
  };
  let hdn = 0;
  
  function hdEyeQ(cx, cy, w, h, m, c, id, far) {
    // w：眼寬；內眼角在右（靠鼻子那側＝右？臉朝左時，近眼的內眼角在左、靠鼻樑）
    const inX = far ? cx + w * 0.5 : cx - w * 0.5, outX = far ? cx - w * 0.5 : cx + w * 0.5;
    const L = Math.min(inX, outX), R = Math.max(inX, outX);
    if (m.lid >= 0.95) {
      return `<path d="M${L},${cy} Q${cx},${cy + h * 0.55} ${R},${cy - 2}" fill="none" stroke="${c.sh2}" stroke-width="${far ? 3.5 : 5}" stroke-linecap="round"/>
        <path d="M${L + 4},${cy - h * 0.7} Q${cx},${cy - h * 1.1} ${R - 2},${cy - h * 0.8}" fill="none" stroke="${c.sh}" stroke-width="3" opacity=".6"/>`;
    }
    const peakX = cx + (far ? 2 : -w * 0.08), topY = cy - h * (1 - m.lid * 0.8), botY = cy + h * 0.55;
    const shape = `M${L},${cy + (far ? -1 : 2)} C${L + w * 0.2},${topY} ${R - w * 0.25},${topY - 2} ${R},${cy - 2} C${R - w * 0.2},${botY} ${L + w * 0.25},${botY} ${L},${cy + (far ? -1 : 2)} Z`;
    const ir = h * 0.78, ix = cx + m.look * w * 0.28, iy = cy + (m.lookY || 0) * h * 0.4 - h * 0.05;
    return `<clipPath id="e${id}"><path d="${shape}"/></clipPath>
      <path d="M${L - 6},${cy - h * 0.4} C${L + w * 0.2},${topY - h * 0.9} ${R - w * 0.2},${topY - h * 0.9} ${R + 6},${cy - h * 0.5} L${R + 4},${cy + h * 0.2} L${L - 4},${cy + h * 0.2} Z" fill="${c.sh}" opacity=".45"/>
      <path d="${shape}" fill="#efe4dc"/>
      <g clip-path="url(#e${id})">
        <path d="M${L},${cy - h} L${R},${cy - h} L${R},${cy - h * 0.2} C${cx},${cy - h * 0.6} ${cx},${cy - h * 0.6} ${L},${cy - h * 0.2} Z" fill="#b8a79e" opacity=".7"/>
        <circle cx="${ix}" cy="${iy}" r="${ir}" fill="#4a3226"/><circle cx="${ix}" cy="${iy}" r="${ir * 0.82}" fill="#5d3f2e"/>
        <circle cx="${ix}" cy="${iy}" r="${ir * 0.45}" fill="#140c08"/>
        <path d="M${ix - ir},${iy - ir * 0.2} A${ir},${ir} 0 0 1 ${ix + ir},${iy - ir * 0.2}" fill="none" stroke="#1d120c" stroke-width="${ir * 0.35}" opacity=".6"/>
        <circle cx="${ix - ir * 0.38}" cy="${iy - ir * 0.32}" r="${ir * 0.2}" fill="#fff"/>
      </g>
      <path d="M${L - 2},${cy + (far ? -1 : 2)} C${L + w * 0.2},${topY - 1} ${R - w * 0.25},${topY - 3} ${R + 2},${cy - 2}" fill="none" stroke="#1e1410" stroke-width="${far ? 4 : 5.5}" stroke-linecap="round"/>
      <path d="M${L + w * 0.15},${cy + h * 0.45} C${L + w * 0.35},${botY + 1} ${R - w * 0.3},${botY + 1} ${R - 2},${cy + 1}" fill="none" stroke="${c.sh2}" stroke-width="2.2" opacity=".55"/>
      <path d="M${L + w * 0.1},${topY - h * 0.55} C${L + w * 0.35},${topY - h * 0.95} ${R - w * 0.3},${topY - h * 0.95} ${R - w * 0.05},${topY - h * 0.5}" fill="none" stroke="${c.sh2}" stroke-width="2.5" opacity=".5"/>`;
  }
  
  function hdHeadQ(who, mood) {
    const c = HD_T[who], m = HD_MOOD[mood], id = 'h' + (hdn++);
    const FACE = c.male
      ? 'M-112,-150 C-124,-118 -131,-84 -129,-52 C-122,-38 -121,-28 -121,-18 C-126,-2 -127,12 -123,26 C-118,52 -114,72 -108,92 C-103,118 -98,140 -92,160 C-88,178 -86,192 -78,202 C-62,214 -36,216 -10,212 C24,206 50,190 70,170 C88,152 98,128 104,104 C110,74 112,44 114,16 C118,-20 122,-56 120,-92 C110,-160 70,-204 10,-210 C-40,-214 -86,-190 -112,-150 Z'
      : 'M-108,-150 C-120,-118 -126,-84 -124,-52 C-118,-38 -117,-28 -117,-18 C-121,-2 -121,12 -117,26 C-112,52 -106,74 -99,96 C-92,120 -86,140 -78,158 C-72,172 -64,184 -50,192 C-32,200 -10,200 10,194 C36,184 58,166 76,142 C92,120 102,90 106,60 C110,30 114,-10 116,-50 C116,-150 70,-204 10,-210 C-40,-214 -84,-190 -108,-150 Z';
    const mo = m.mouth, bi = m.browIn, b = m.brow;
    let s = `<defs><clipPath id="f${id}"><path d="${FACE}"/></clipPath>
      <filter id="s${id}" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="9"/></filter>
      <filter id="t${id}" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="3"/></filter>
      <filter id="st${id}"><feTurbulence type="fractalNoise" baseFrequency="1.6" numOctaves="1" seed="4"/><feColorMatrix values="0 0 0 0 .16  0 0 0 0 .11  0 0 0 0 .09  2.6 0 0 0 -1.25"/></filter>
      <filter id="sk${id}"><feTurbulence type="fractalNoise" baseFrequency=".55" numOctaves="3" seed="9"/><feColorMatrix values="0 0 0 0 .5  0 0 0 0 .3  0 0 0 0 .25  0 0 0 .1 0"/></filter></defs>`;
    // 後髮（女）
    if (!c.male) s += `<path d="M-100,-160 C-60,-240 140,-250 190,-130 C222,-60 206,10 222,70 C236,130 214,190 226,230 C200,262 150,256 120,240 C100,200 112,150 100,100 C92,50 104,0 104,-40 Z" fill="${c.hair}"/>
       <g fill="none" stroke-linecap="round"><path d="M150,-140 C190,-70 178,0 196,60 C210,120 190,180 204,226" stroke="${c.hairM}" stroke-width="12" opacity=".9"/>
       <path d="M170,-110 C200,-40 196,30 210,90" stroke="${c.hairH}" stroke-width="4" opacity=".45"/><path d="M130,40 C120,100 140,160 132,226" stroke="${c.hairM}" stroke-width="8"/></g>`;
    // 後腦頭髮（在耳朵後）
    if (c.male) s += `<path d="M90,-170 C160,-176 196,-100 188,-20 C184,30 168,70 140,96 L112,70 L104,-40 Z" fill="${c.hair}"/>
       <path d="M120,-150 C170,-120 182,-40 172,30" fill="none" stroke="${c.hairM}" stroke-width="6"/>`;
    // 耳朵
    s += `<path d="M104,-34 C126,-50 150,-30 148,0 C147,30 140,58 124,76 C114,86 104,82 102,70 Z" fill="${c.sh}"/>
      <path d="M110,-22 C126,-30 138,-14 136,6 C134,30 128,50 116,60" fill="none" stroke="${c.sh2}" stroke-width="6" stroke-linecap="round"/>
      <path d="M114,0 C120,-6 126,4 122,18 C120,28 114,30 112,24" fill="${c.sh2}" opacity=".7"/>
      <path d="M138,-24 C146,-6 146,20 140,40" fill="none" stroke="${c.mid}" stroke-width="3" opacity=".8"/>`;
    // 臉：底色 → 亮面 → 暗面 → 反光
    s += `<path d="${FACE}" fill="${c.skin}"/><g clip-path="url(#f${id})">
      <path d="M44,-220 C30,-150 46,-80 62,-20 C74,30 60,90 40,140 C24,180 14,206 0,230 L240,230 L240,-220 Z" fill="${c.sh}" filter="url(#t${id})"/>
      <path d="M44,-220 C30,-150 46,-80 62,-20 C74,30 60,90 40,140 C24,180 14,206 0,230" fill="none" stroke="${c.sh2}" stroke-width="26" opacity=".45" filter="url(#s${id})"/>
      <path d="M100,-60 C112,0 110,60 94,120 C86,150 72,172 58,186" fill="none" stroke="${c.refl}" stroke-width="10" opacity=".55" filter="url(#t${id})"/>
      <path d="M-110,-150 C-60,-196 10,-200 40,-176 C20,-150 -20,-120 -70,-112 C-96,-108 -112,-120 -110,-150 Z" fill="${c.hi}" opacity=".9"/>
      <path d="M-60,-150 C-30,-180 10,-180 26,-166" fill="none" stroke="${c.hi2}" stroke-width="18" opacity=".7" filter="url(#t${id})"/>
      <path d="M-126,-10 C-110,-14 -84,0 -62,22 C-70,40 -96,50 -120,44 Z" fill="${c.hi}" filter="url(#t${id})" opacity=".8"/>
      <path d="M-30,6 C-8,0 20,6 40,22 C30,44 0,52 -24,44 Z" fill="${c.hi}" filter="url(#t${id})" opacity=".55"/>
      <path d="M-104,150 C-90,176 -70,196 -46,200 C-58,184 -66,168 -70,150 Z" fill="${c.hi}" filter="url(#t${id})" opacity=".75"/>
      <path d="M-36,-44 C-20,-48 10,-48 30,-40 C20,-30 -10,-28 -34,-32 Z" fill="${c.sh}" opacity=".35" filter="url(#t${id})"/>
      <path d="M-24,56 C-10,90 -14,120 -30,140" fill="none" stroke="${c.sh}" stroke-width="10" opacity=".45" filter="url(#t${id})"/>
      <path d="M-100,150 C-80,160 -50,162 -30,156" fill="none" stroke="${c.sh}" stroke-width="12" opacity=".45" filter="url(#t${id})"/>
      <path d="M-130,${c.male ? -124 : -100} C-60,${c.male ? -136 : -70} 40,${c.male ? -140 : -110} 140,${c.male ? -116 : -140}" fill="none" stroke="${c.sh2}" stroke-width="26" opacity=".35" filter="url(#s${id})"/>
      <rect x="-200" y="-240" width="400" height="480" filter="url(#sk${id})"/>
    </g>`;
    // 鬍渣
    if (c.stub) s += `<g clip-path="url(#f${id})"><path d="M-118,52 C-110,92 -100,140 -90,170 C-80,200 -40,214 0,210 C50,200 86,162 102,110 C104,90 106,70 108,52 C92,84 70,104 40,108 C10,112 -6,98 -20,96 C-40,104 -70,106 -92,98 C-104,92 -112,76 -118,52 Z" fill="${c.stub}" opacity=".18" filter="url(#s${id})"/>
      <mask id="b${id}"><path d="M-118,52 C-110,92 -100,140 -90,170 C-80,200 -40,214 0,210 C50,200 86,162 102,110 C104,90 106,70 108,52 C92,84 70,104 40,108 C10,112 -6,98 -20,96 C-40,104 -70,106 -92,98 C-104,92 -112,76 -118,52 Z" fill="#fff" filter="url(#s${id})"/></mask>
      <rect x="-140" y="30" width="270" height="200" filter="url(#st${id})" mask="url(#b${id})" opacity=".6"/></g>`;
    // 眉
    s += `<path d="M-38,${-60 + b - bi * 0.6} C-20,${-74 + b - bi * 0.4} 10,${-76 + b} 36,${-64 + b + bi * 0.2} C14,${-66 + b} -14,${-64 + b - bi * 0.3} -36,${-52 + b - bi * 0.4} Z" fill="${c.brow}"/>
      <path d="M-92,${-58 + b - bi * 0.5} C-104,${-66 + b} -118,${-64 + b} -127,${-56 + b} C-116,${-58 + b} -104,${-54 + b} -94,${-50 + b} Z" fill="${c.brow}"/>`;
    if (c.male) s += `<path d="M-30,${-60 + b - bi * 0.5} L-24,${-66 + b - bi * 0.4} M-14,${-63 + b} L-8,${-70 + b} M4,${-64 + b} L10,${-71 + b}" stroke="${c.brow}" stroke-width="3"/>`;
    // 眼
    s += hdEyeQ(-6, -22, 58, 16, m, c, id + 'n', false) + hdEyeQ(-102, -22, 30, 13, m, c, id + 'f', true);
    // 鼻
    s += `<g transform="translate(-66,-30) scale(${c.male ? 0.86 : 0.74}) translate(66,30)"><path d="M-70,-36 C-76,-6 -86,30 -98,56 C-92,64 -80,66 -70,62 C-66,30 -62,0 -60,-30 Z" fill="${c.hi}" opacity=".85"/>
      <path d="M-58,-30 C-52,0 -44,30 -40,56 C-46,66 -56,70 -64,68 C-62,36 -62,6 -60,-26 Z" fill="${c.mid}" opacity=".9"/>
      <path d="M-102,64 C-100,78 -90,86 -76,86 C-68,86 -62,84 -56,84 C-66,94 -94,94 -104,78 Z" fill="${c.sh}" opacity=".7" filter="url(#t${id})"/>
      <path d="M-52,58 C-42,64 -42,76 -50,82" fill="none" stroke="${c.sh2}" stroke-width="3" stroke-linecap="round" opacity=".6"/>
      <path d="M-80,84 C-74,81 -67,81 -63,86 C-69,89 -76,89 -80,84 Z" fill="${c.sh2}" opacity=".8"/>
      <path d="M-96,62 C-94,56 -86,54 -82,60" fill="none" stroke="${c.hi2}" stroke-width="5" stroke-linecap="round"/>
      <path d="M-84,88 C-60,98 -30,96 -14,88 C-30,104 -66,106 -84,96 Z" fill="${c.sh}" opacity=".5" filter="url(#t${id})"/></g>`;
    // 嘴（mo：-1 下垂…1 微笑）
    const yL = 124 - mo * 4, yR = 124 - mo * 6;
    s += `<path d="M-84,${yL} C-74,${112} -66,${110} -60,${114} C-54,${110} -42,${110} -26,${yR} C-46,${126 + mo} -68,${126 + mo} -84,${yL} Z" fill="${c.lipU}"/>
      <path d="M-82,${yL + 1} C-70,${144 + mo * 2} -42,${146 + mo * 2} -28,${yR + 1} C-46,${130} -68,${130} -82,${yL + 1} Z" fill="${c.lipL}"/>
      <path d="M-66,${136 + mo} C-58,${139 + mo} -48,${139 + mo} -42,${135 + mo}" fill="none" stroke="${c.hi2}" stroke-width="4" opacity=".55" stroke-linecap="round"/>
      <path d="M-86,${yL - 1} C-68,${127 + mo * 1.5} -46,${127 + mo * 1.5} -24,${yR - 1}" fill="none" stroke="${c.sh2}" stroke-width="3.2" stroke-linecap="round"/>
      <path d="M-24,${yR - 2} C-20,${yR - 4 - mo * 3} -18,${yR - 6 - mo * 4} -18,${yR - 6 - mo * 5}" fill="none" stroke="${c.sh}" stroke-width="3" opacity=".6"/>`;
    // 頭髮
    if (c.male) s += `<g transform="translate(0,26)"><path d="M-122,-140 C-130,-196 -60,-250 20,-252 C100,-254 168,-206 172,-120 C174,-70 160,-26 146,0 L128,-6 C124,-44 118,-80 104,-104 C84,-136 40,-150 -10,-152 C-54,-154 -96,-148 -122,-140 Z" fill="${c.hair}"/>
       <path d="M-122,-140 C-118,-168 -104,-180 -90,-182 C-100,-170 -104,-160 -100,-150 C-90,-176 -70,-190 -50,-192 C-62,-180 -66,-168 -62,-158 C-40,-190 0,-200 30,-196" fill="${c.hair}"/>
       <g fill="none" stroke-linecap="round">
         <path d="M-96,-176 C-60,-222 10,-236 70,-222" stroke="${c.hairH}" stroke-width="7" opacity=".9"/>
         <path d="M-70,-196 C-30,-230 30,-238 90,-214" stroke="${c.hairH}" stroke-width="4" opacity=".7"/>
         <path d="M-50,-168 C-10,-206 50,-214 110,-180" stroke="${c.hairM}" stroke-width="5"/>
         <path d="M-20,-160 C20,-190 80,-190 130,-150" stroke="${c.hairM}" stroke-width="4"/>
         <path d="M60,-170 C100,-160 130,-120 140,-60" stroke="${c.hairM}" stroke-width="4"/>
         <path d="M-110,-150 C-90,-190 -40,-214 0,-216" stroke="${c.hairH}" stroke-width="3" opacity=".8"/>
         <path d="M120,-40 C126,-24 128,-10 128,-4" stroke="${c.hairM}" stroke-width="5"/>
       </g>
       <path d="M-104,-146 C-96,-132 -90,-120 -96,-104 C-80,-118 -74,-134 -76,-150 Z M-60,-152 C-50,-136 -50,-120 -58,-106 C-40,-118 -34,-136 -38,-154 Z M-12,-154 C0,-140 2,-126 -4,-114 C14,-126 18,-142 14,-156 Z" fill="${c.hair}"/>
       <path d="M-118,-142 C-90,-150 -50,-154 -10,-152" fill="none" stroke="${c.hairM}" stroke-width="5" opacity=".7" filter="url(#t${id})"/></g>`;
    else s += `<path d="M-124,-108 C-122,-226 84,-254 160,-136 C124,-140 74,-128 34,-98 C4,-76 -28,-64 -60,-70 C-92,-76 -114,-88 -124,-108 Z" fill="${c.hair}"/>
       <path d="M-112,-100 C-152,-62 -128,-22 -148,20 C-162,60 -132,92 -150,132 C-162,172 -128,204 -94,216 C-112,182 -98,150 -116,120 C-128,90 -106,58 -118,20 C-128,-20 -104,-58 -98,-88 Z" fill="${c.hair}"/>
       <g fill="none" stroke-linecap="round">
         <path d="M-100,-170 C-40,-226 70,-226 140,-150" stroke="${c.hairH}" stroke-width="9" opacity=".9"/><path d="M-90,-96 C-40,-90 10,-110 60,-128" stroke="${c.hairM}" stroke-width="5"/>
         <path d="M-70,-130 C-30,-156 30,-166 100,-150" stroke="${c.hairM}" stroke-width="5"/>
         <path d="M-30,-118 C10,-142 60,-150 120,-140" stroke="${c.hairH}" stroke-width="3" opacity=".6"/>
         <path d="M-126,-60 C-146,-20 -126,10 -140,50 C-150,90 -126,120 -140,160 C-146,186 -124,204 -108,210" stroke="${c.hairH}" stroke-width="5" opacity=".8"/>
         <path d="M-116,-20 C-126,30 -112,70 -120,120" stroke="${c.hairM}" stroke-width="4"/>
       </g>`;
    // 眼鏡（女）
    if (c.glasses) s += `<g fill="none" stroke="#7d5c3c" stroke-width="4.5"><ellipse cx="-102" cy="-22" rx="24" ry="30"/><ellipse cx="-6" cy="-22" rx="44" ry="36"/>
       <path d="M-78,-30 Q-64,-40 -50,-30"/><path d="M38,-28 L110,-34"/></g>
       <path d="M-36,-46 C-20,-54 6,-54 20,-48" stroke="#fff" stroke-width="6" opacity=".18" fill="none"/>`;
    return s;
  }
  
  function hdNeckQ(c) {
    return `<path d="M-52,150 C-54,230 -58,290 -66,360 L110,360 C102,280 98,200 100,110 Z" fill="${c.mid}"/>
      <path d="M14,150 C40,170 80,150 100,110 C98,200 102,280 110,360 L50,360 C46,290 34,220 14,150 Z" fill="${c.sh}"/>
      <path d="M-52,190 C-20,222 40,220 92,176 C86,226 20,250 -50,240 Z" fill="${c.sh2}" opacity=".5"/>
      ${c.male ? `<path d="M-30,262 C-24,276 -24,290 -30,302" fill="none" stroke="${c.sh}" stroke-width="6" opacity=".5"/>` : `<path d="M-60,330 C-20,318 40,318 90,330" fill="none" stroke="${c.sh}" stroke-width="4" opacity=".5"/>`}`;
  }
  function hdBustQ(who) {
    const c = HD_T[who];
    if (c.male) return hdNeckQ(c) + `<path d="M-90,270 C-200,284 -300,330 -330,440 L-360,900 L380,900 L350,440 C330,330 240,280 120,262 Z" fill="${c.shirt}"/>
      <path d="M140,280 C240,310 320,370 340,480 L370,900 L220,900 C236,700 220,420 140,280 Z" fill="${c.shirtS}"/>
      <path d="M-300,380 C-260,330 -180,300 -110,292 C-160,330 -210,370 -240,430 Z" fill="${c.shirtH}" opacity=".6"/>
      <path d="M-60,268 L-8,400 L60,276 Z" fill="${c.skin}"/><path d="M10,282 L-8,400 L60,276 Z" fill="${c.sh}"/>
      <path d="M-92,258 L-8,402 L-128,330 Z" fill="${c.shirtH}"/><path d="M-92,258 L-8,402 L-60,300 Z" fill="${c.shirt}" opacity=".5"/>
      <path d="M124,250 L-6,404 L150,322 Z" fill="${c.shirt}"/><path d="M124,250 L40,350 L150,322 Z" fill="${c.shirtS}" opacity=".6"/>
      <path d="M-8,402 L-14,900" stroke="${c.shirtD}" stroke-width="6"/><circle cx="-10" cy="470" r="7" fill="#c9cfdb"/><circle cx="-12" cy="600" r="7" fill="#c9cfdb"/>
      <g fill="none" stroke="${c.shirtD}" stroke-width="6" stroke-linecap="round" opacity=".6"><path d="M-200,520 C-150,560 -100,580 -40,590"/><path d="M180,480 C150,540 120,600 60,640"/><path d="M-260,700 C-200,720 -150,760 -120,820"/></g>`;
    return hdNeckQ(c) + `<path d="M-80,280 C-190,294 -290,340 -320,450 L-350,900 L370,900 L340,450 C320,340 230,292 110,276 Z" fill="${c.shirt}"/>
      <path d="M130,292 C230,320 310,380 330,490 L360,900 L210,900 C226,700 210,440 130,292 Z" fill="${c.shirtS}"/>
      <path d="M-290,390 C-250,342 -170,314 -100,306 C-150,344 -200,384 -230,444 Z" fill="${c.shirtH}" opacity=".7"/>
      <path d="M-50,300 L2,430 L70,300 Z" fill="${c.skin}"/><path d="M14,312 L2,430 L70,300 Z" fill="${c.sh}" opacity=".8"/>
      <path d="M-86,270 L2,432 L-124,350 Z" fill="${c.shirtH}"/><path d="M118,262 L4,434 L150,340 Z" fill="${c.shirt}"/><path d="M118,262 L50,380 L150,340 Z" fill="${c.shirtS}" opacity=".6"/>
      <path d="M2,432 L-4,900" stroke="${c.shirtD}" stroke-width="5"/><circle cx="0" cy="500" r="6" fill="#e6ebf2"/><circle cx="-2" cy="620" r="6" fill="#e6ebf2"/>
      <g fill="none" stroke="${c.shirtD}" stroke-width="6" stroke-linecap="round" opacity=".55"><path d="M-200,540 C-160,580 -110,610 -60,620"/><path d="M190,520 C170,580 140,630 110,660"/></g>`;
  }
  function hdFigureQ(o) {
    return `<g transform="translate(${o.x},${o.y}) scale(${o.s})">${hdBustQ(o.who)}<g transform="rotate(${o.tilt || 0}) scale(1.08,1)">${hdHeadQ(o.who, o.mood)}</g></g>`;
  }
  

  /* ══ 精修版正面（阿健 S4；燈在左）══ */
  function hdHeadF(who, mood) {
    const c = HD_T[who], m0 = HD_MOOD[mood], m = { ...m0, look: 0, lookY: m0.lookY || 0 }, id = 'hf' + (hdn++);
    const FACE = 'M-120,-60 C-124,-150 -70,-206 0,-208 C70,-206 124,-150 120,-60 C120,10 116,70 104,110 C90,160 50,200 0,210 C-50,200 -90,160 -104,110 C-116,70 -120,10 -120,-60 Z';
    const BEARD = 'M-118,40 C-110,120 -60,206 0,212 C60,206 110,120 118,40 C90,90 50,104 0,100 C-50,104 -90,90 -118,40 Z';
    const mo = m.mouth, b = m.brow, bi = m.browIn;
    let s = `<defs><clipPath id="f${id}"><path d="${FACE}"/></clipPath>
      <filter id="s${id}" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="9"/></filter>
      <filter id="t${id}" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="3"/></filter>
      <filter id="st${id}"><feTurbulence type="fractalNoise" baseFrequency="1.6" numOctaves="1" seed="4"/><feColorMatrix values="0 0 0 0 .16  0 0 0 0 .11  0 0 0 0 .09  2.6 0 0 0 -1.25"/></filter>
      <mask id="b${id}"><path d="${BEARD}" fill="#fff" filter="url(#s${id})"/></mask></defs>`;
    s += `<path d="M-124,-10 C-146,-24 -150,20 -140,44 C-134,60 -124,62 -118,52 Z" fill="${c.mid}"/><path d="M124,-10 C146,-24 150,20 140,44 C134,60 124,62 118,52 Z" fill="${c.sh}"/>`;
    s += `<path d="${FACE}" fill="${c.skin}"/><g clip-path="url(#f${id})">
      <path d="M26,-230 C44,-120 50,0 40,100 C34,160 22,200 10,240 L200,240 L200,-230 Z" fill="${c.sh}" filter="url(#t${id})"/>
      <path d="M26,-230 C44,-120 50,0 40,100 C34,160 22,200 10,240" fill="none" stroke="${c.sh2}" stroke-width="22" opacity=".35" filter="url(#s${id})"/>
      <path d="M110,-40 C116,30 110,100 80,160" fill="none" stroke="${c.refl}" stroke-width="10" opacity=".5" filter="url(#t${id})"/>
      <path d="M-90,-150 C-50,-190 20,-190 30,-160 C10,-140 -40,-124 -90,-126 Z" fill="${c.hi}" opacity=".85" filter="url(#t${id})"/>
      <path d="M-112,-4 C-90,-8 -64,4 -46,24 C-60,42 -90,46 -112,40 Z" fill="${c.hi}" opacity=".7" filter="url(#t${id})"/>
      <path d="M-40,160 C-20,184 10,190 20,180 C10,168 -20,160 -40,160 Z" fill="${c.hi}" opacity=".6" filter="url(#t${id})"/>
      <path d="M-130,-124 C-60,-140 40,-140 130,-124" fill="none" stroke="${c.sh2}" stroke-width="26" opacity=".35" filter="url(#s${id})"/>
      <path d="M-40,58 C-30,96 -40,124 -48,140 M40,58 C30,96 40,124 48,140" fill="none" stroke="${c.sh}" stroke-width="9" opacity=".4" filter="url(#t${id})"/>
      ${c.stub ? `<path d="${BEARD}" fill="${c.stub}" opacity=".16" filter="url(#s${id})"/><rect x="-140" y="20" width="280" height="210" filter="url(#st${id})" mask="url(#b${id})" opacity=".6"/>` : ''}
    </g>`;
    s += `<path d="M-90,${-60 + b - bi * 0.2} C-70,${-72 + b} -40,${-72 + b} -14,${-62 + b - bi} C-38,${-62 + b} -64,${-60 + b} -88,${-50 + b} Z" fill="${c.brow}"/>
      <path d="M90,${-60 + b - bi * 0.2} C70,${-72 + b} 40,${-72 + b} 14,${-62 + b - bi} C38,${-62 + b} 64,${-60 + b} 88,${-50 + b} Z" fill="${c.brow}"/>`;
    s += hdEyeQ(-50, -22, 50, 15, m, c, id + 'l', true) + hdEyeQ(50, -22, 50, 15, m, c, id + 'r', false);
    s += `<path d="M-10,-36 C-14,0 -18,30 -20,54 C-12,60 -6,60 -2,58 C-4,30 -4,0 -4,-34 Z" fill="${c.hi}" opacity=".85"/>
      <path d="M8,-34 C12,0 18,30 22,52 C16,60 8,62 4,60 C4,30 4,0 4,-32 Z" fill="${c.mid}" opacity=".9"/>
      <path d="M-30,64 C-30,80 -10,88 0,86 C10,88 30,80 30,64 C24,84 -24,84 -30,64 Z" fill="${c.sh}" opacity=".7" filter="url(#t${id})"/>
      <ellipse cx="-12" cy="76" rx="7" ry="4" fill="${c.sh2}" opacity=".8"/><ellipse cx="12" cy="76" rx="7" ry="4" fill="${c.sh2}" opacity=".8"/>
      <path d="M-28,58 C-36,64 -34,76 -26,80 M28,58 C36,64 34,76 26,80" fill="none" stroke="${c.sh2}" stroke-width="3" opacity=".55"/>
      <path d="M-6,62 C-2,58 6,58 8,62" fill="none" stroke="${c.hi2}" stroke-width="5" stroke-linecap="round"/>`;
    const yc = 122 - mo * 5;
    s += `<path d="M-34,${yc} C-18,110 -8,108 0,112 C8,108 18,110 34,${yc} C14,${126 + mo} -14,${126 + mo} -34,${yc} Z" fill="${c.lipU}"/>
      <path d="M-32,${yc + 1} C-16,${142 + mo * 2} 16,${142 + mo * 2} 32,${yc + 1} C14,128 -14,128 -32,${yc + 1} Z" fill="${c.lipL}"/>
      <path d="M-12,${134 + mo} C-4,${137 + mo} 6,${137 + mo} 12,${134 + mo}" fill="none" stroke="${c.hi2}" stroke-width="4" opacity=".55" stroke-linecap="round"/>
      <path d="M-36,${yc - 1} C-14,${127 + mo * 1.5} 14,${127 + mo * 1.5} 36,${yc - 1}" fill="none" stroke="${c.sh2}" stroke-width="3.2" stroke-linecap="round"/>`;
    s += `<path d="M-130,-56 C-146,-246 146,-256 130,-56 L116,-66 C112,-118 84,-140 40,-144 C0,-148 -40,-144 -80,-140 C-108,-134 -118,-110 -118,-66 Z" fill="${c.hair}"/>
      <path d="M-84,-142 C-78,-126 -76,-112 -84,-98 C-66,-110 -60,-128 -62,-146 Z M-34,-146 C-24,-128 -24,-114 -30,-100 C-12,-112 -8,-130 -12,-148 Z M14,-146 C24,-130 26,-116 20,-104 C38,-116 42,-132 36,-148 Z" fill="${c.hair}"/>
      <g fill="none" stroke-linecap="round"><path d="M-100,-150 C-50,-196 50,-198 104,-152" stroke="${c.hairH}" stroke-width="7" opacity=".9"/>
      <path d="M-80,-172 C-30,-200 40,-202 90,-176" stroke="${c.hairH}" stroke-width="4" opacity=".7"/><path d="M-40,-160 C0,-190 60,-190 110,-150" stroke="${c.hairM}" stroke-width="5"/></g>`;
    return s;
  }
  function hdFigureF(o) {
    return `<g transform="translate(${o.x},${o.y}) scale(${o.s})">${hdBustQ(o.who)}<g transform="scale(1.06,1)">${hdHeadF(o.who, o.mood)}</g></g>`;
  }

  /* ── 場景預設（每集換）：castShot({ …, set: 'rain' | 'morning' | 'city' | { window, props, lamp } }) ──
     window：窗外（rain 雨夜／morning 晴天早上／city 城市夜景）；lamp：warm 暖黃／cool 偏冷／dim 半熄／off 關；props：桌上道具（雙人鏡頭）
     道具：mug 馬克杯｜books 書｜phone 手機｜calc 計算機｜bill 帳單｜recorder 錄音筆｜note 便條｜plant 盆栽 */
  const SETS = {
    rain:    { bg: ['#171a24', '#0a0e18'], glow: '#ffcf8a', glowOp: 0.5, key: '#ffb866', keyOp: 0.22, warm: 0.7, warmC: '#ffc27a', coolC: '#7fa6d6', window: 'rain', props: ['mug', 'books', 'phone', 'mug'] },
    morning: { bg: ['#4b505d', '#2f333e'], glow: '#fff1d8', glowOp: 0.12, key: '#e8f0ff', keyOp: 0.2, warm: 0.35, warmC: '#fff0d0', coolC: '#cfe0f5', window: 'morning', lamp: 'off', props: ['mug', 'books', 'plant', 'mug'] },
    city:    { bg: ['#16152b', '#0a0a18'], glow: '#ffc07a', glowOp: 0.45, key: '#ffae70', keyOp: 0.2, warm: 0.45, warmC: '#ffd27a', coolC: '#ff8fb8', window: 'city', props: ['mug', 'note', 'recorder', 'mug'] },
  };
  const LAMPS = { warm: ['#ffcf8a', 1], cool: ['#cfe2ff', 0.8], dim: ['#ffb070', 0.45], off: ['#fff1d8', 0.15] };
  let CUR = SETS.rain;
  function useSet(set) {
    const o = typeof set === 'string' ? { window: set } : (set || {});
    const base = SETS[o.window || 'rain'] || SETS.rain;
    const lampKey = o.lamp || base.lamp || 'warm', L = LAMPS[lampKey];
    CUR = { ...base, ...o, lamp: lampKey, glow: L[0], glowOp: (lampKey === 'warm' ? base.glowOp : 0.5 * L[1]), props: o.props || base.props };
    return CUR;
  }

  /* ── 場景元件 ── */
  function lamp(x, y, s, glow) {
    return `<g transform="translate(${x},${y}) scale(${s})">
      ${glow ? `<ellipse cx="0" cy="40" rx="420" ry="360" fill="url(#lampGlow)"/>` : ''}${CUR.lamp === 'off' ? '<g opacity=".55">' : '<g>'}
      <rect x="-7" y="70" width="14" height="980" fill="#b8925a"/><rect x="-7" y="70" width="5" height="980" fill="#e6c98e"/>
      <path d="M-150,70 L-110,-120 L110,-120 L150,70 Z" fill="#f7ead2"/>
      <path d="M-150,70 L-110,-120 L-60,-120 L-90,70 Z" fill="#fff6e6" opacity=".6"/>
      ${Array.from({ length: 14 }, (_, i) => { const t = i / 13; return `<path d="M${-110 + 220 * t},-120 L${-150 + 300 * t},70" stroke="#d9c6a6" stroke-width="2" opacity=".7"/>`; }).join('')}
      <path d="M40,70 L40,150" stroke="#c9a96a" stroke-width="2.5"/><circle cx="40" cy="156" r="5" fill="#c9a96a"/></g></g>`;
  }
  function bokeh(W, H, n, seed, warm) {
    let r = seed, out = '';
    const rnd = () => (r = (r * 9301 + 49297) % 233280) / 233280;
    for (let i = 0; i < n; i++) {
      const x = rnd() * W, y = rnd() * H * 0.7, rad = 14 + rnd() * 38, c = rnd() < (CUR.warm != null ? CUR.warm : warm) ? CUR.warmC : CUR.coolC;
      out += `<circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="${rad.toFixed(0)}" fill="${c}" opacity="${(0.12 + rnd() * 0.25).toFixed(2)}"/>`;
    }
    return out;
  }
  function rainWindow(x, y, w, h) {
    const frame = `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="none" stroke="#2a2f3f" stroke-width="18"/><line x1="${x + w / 2}" y1="${y}" x2="${x + w / 2}" y2="${y + h}" stroke="#2a2f3f" stroke-width="12"/>`;
    if (CUR.window === 'morning') {
      let b = '';
      for (let i = 0; i < 7; i++) { const bw = 60 + (i * 37) % 70, bh = 90 + (i * 53) % 160, bx = x + 20 + i * (w / 7); b += `<rect x="${bx}" y="${y + h - bh}" width="${bw}" height="${bh}" fill="#a9b8cc" opacity=".55"/>`; }
      return `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#skyM)"/><circle cx="${x + w * 0.72}" cy="${y + h * 0.3}" r="70" fill="#fff6dc" opacity=".8"/><circle cx="${x + w * 0.72}" cy="${y + h * 0.3}" r="150" fill="#fff1d0" opacity=".25"/>${b}` + frame;
    }
    if (CUR.window === 'city') {
      let b = '';
      for (let i = 0; i < 9; i++) {
        const bw = 50 + (i * 31) % 60, bh = 140 + (i * 71) % 220, bx = x + 10 + i * (w / 9), by = y + h - bh;
        b += `<rect x="${bx}" y="${by}" width="${bw}" height="${bh}" fill="#1c2142"/>`;
        for (let k = 0; k < 10; k++) b += `<rect x="${bx + 8 + (k % 3) * 14}" y="${by + 12 + Math.floor(k / 3) * 26}" width="7" height="10" fill="${(i + k) % 4 ? '#ffd27a' : '#7ad7ff'}" opacity="${(i * k) % 3 ? 0.85 : 0.3}"/>`;
      }
      return `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#skyC)"/>${b}<circle cx="${x + w * 0.2}" cy="${y + h * 0.25}" r="10" fill="#ff5a6a" opacity=".9"/>` + frame;
    }
    let s = `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#0f1d36"/>`;
    for (let i = 0; i < 40; i++) s += `<line x1="${x + (i * 97) % w}" y1="${y + (i * 53) % h}" x2="${x + (i * 97) % w - 6}" y2="${y + (i * 53) % h + 40}" stroke="#9cc0e8" stroke-width="2" opacity=".35"/>`;
    s += `<circle cx="${x + w * 0.7}" cy="${y + h * 0.35}" r="18" fill="#ffd28a" opacity=".5"/>`;
    return s + `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="none" stroke="#2a2f3f" stroke-width="18"/><line x1="${x + w / 2}" y1="${y}" x2="${x + w / 2}" y2="${y + h}" stroke="#2a2f3f" stroke-width="12"/>`;
  }
  function table(x, y, s) {
    return `<g transform="translate(${x},${y}) scale(${s})"><rect x="-210" y="20" width="420" height="300" fill="#3a2619"/><rect x="-210" y="20" width="420" height="8" fill="#22160e" opacity=".6"/><rect x="-220" y="0" width="440" height="26" rx="6" fill="#5b3b28"/><rect x="-220" y="0" width="440" height="5" rx="3" fill="#8a6244"/>
      <rect x="-180" y="-34" width="150" height="16" fill="#8a3b3b"/><rect x="-170" y="-18" width="140" height="18" fill="#2f5d73"/>
      <path d="M40,-70 L90,-70 L86,0 L44,0 Z" fill="#e9dccb"/><path d="M90,-56 C112,-56 112,-24 88,-24" fill="none" stroke="#e9dccb" stroke-width="7"/>
      <path d="M150,0 L136,-40 L196,-40 L182,0 Z" fill="#7b5236"/><ellipse cx="160" cy="-70" rx="18" ry="34" fill="#3f7a4e"/><ellipse cx="180" cy="-62" rx="16" ry="30" fill="#4f8f5c"/></g>`;
  }
  function nameSuper(x, y, C) {
    return `<g font-family="'PingFang TC','Helvetica Neue',sans-serif" fill="#f1ece4"><text x="${x}" y="${y}" font-size="46" font-weight="300" letter-spacing="10">${C.name}</text>
      <text x="${x + 2}" y="${y + 44}" font-size="22" font-weight="300" letter-spacing="9" opacity=".75">${C.en}</text></g>`;
  }

  /* 一個人：阿健側臉＝精修版、雨婷＝扁平版；flip＝臉朝右（雨婷固定朝右，跟阿健面對面）*/
  function person(who, mood, x, y, s, flip) {
    const inner = who === 'ajian' ? hdFigureQ({ who, mood, x: 0, y: 0, s: 1 }) : castFigure({ who, view: 'q', mood, x: 0, y: 0, s: 1 });
    return `<g transform="translate(${x},${y}) scale(${flip ? -s : s},${s})">${inner}</g>`;
  }
  /* 背影（過肩鏡頭的前景）*/
  function backOf(who, x, y, s) {
    if (who === 'yuting') return `<g transform="translate(${x},${y}) scale(${s})"><path d="M-340,1400 L-310,380 C-290,270 -180,226 -70,218 L130,218 C240,228 310,270 330,380 L360,1400 Z" fill="#c9b391"/>
      <path d="M-50,170 L-50,240 L90,240 L90,170 Z" fill="#b58670"/>
      <path d="M-170,30 C-190,-170 -80,-232 10,-232 C110,-232 200,-170 180,30 C190,150 168,236 132,262 C60,280 -60,280 -130,262 C-164,236 -182,150 -170,30 Z" fill="#1c1720"/>
      <path d="M-120,-150 C-60,-210 60,-214 130,-160" fill="none" stroke="#4a3a4c" stroke-width="10" opacity=".7"/></g>`;
    return `<g transform="translate(${x},${y}) scale(${s})"><path d="M-360,1400 L-330,370 C-310,262 -190,220 -70,212 L140,212 C260,222 330,262 350,370 L380,1400 Z" fill="#2a3c63"/>
      <path d="M-70,212 C-40,236 100,236 140,212 L120,200 L-50,200 Z" fill="#3a5384"/>
      <path d="M-60,110 L-62,214 L100,214 L96,110 Z" fill="#a3735a"/>
      <ellipse cx="-118" cy="40" rx="22" ry="40" fill="#a3735a"/><ellipse cx="150" cy="40" rx="22" ry="40" fill="#a3735a"/>
      <path d="M-130,40 C-150,-150 -60,-216 16,-216 C100,-216 176,-150 160,40 C150,110 120,140 90,150 L-60,150 C-100,140 -124,110 -130,40 Z" fill="#151315"/>
      <path d="M-90,-150 C-30,-196 60,-198 120,-150" fill="none" stroke="#3a3336" stroke-width="9"/></g>`;
  }
  const PROP = {
    mug: (x, y, r) => `<path d="M${x},${y - 82} L${x + 56},${y - 82} L${x + 52},${y} L${x + 4},${y} Z" fill="#e9dccb"/><path d="M${r ? x : x + 56},${y - 66} C${r ? x - 24 : x + 80},${y - 66} ${r ? x - 24 : x + 80},${y - 30} ${r ? x + 2 : x + 54},${y - 30}" fill="none" stroke="#e9dccb" stroke-width="7"/>`,
    books: (x, y) => `<rect x="${x}" y="${y - 38}" width="190" height="20" fill="#8a3b3b"/><rect x="${x + 10}" y="${y - 18}" width="180" height="18" fill="#2f5d73"/>`,
    phone: (x, y) => `<rect x="${x}" y="${y - 16}" width="110" height="16" rx="4" fill="#1b2030"/><rect x="${x + 6}" y="${y - 13}" width="98" height="10" rx="2" fill="#5d7fb8" opacity=".7"/>`,
    calc: (x, y) => `<rect x="${x}" y="${y - 70}" width="80" height="70" rx="6" fill="#3b3f4a"/><rect x="${x + 8}" y="${y - 62}" width="64" height="16" fill="#b9d39a"/>${[0, 1, 2, 3, 4, 5].map(k => `<rect x="${x + 10 + (k % 3) * 22}" y="${y - 38 + Math.floor(k / 3) * 16}" width="16" height="11" rx="2" fill="#cfd3dc"/>`).join('')}`,
    bill: (x, y) => `<path d="M${x},${y} L${x + 20},${y - 14} L${x + 150},${y - 14} L${x + 130},${y} Z" fill="#f2efe6"/><path d="M${x + 40},${y - 8} L${x + 110},${y - 8}" stroke="#c0392b" stroke-width="2"/>`,
    recorder: (x, y) => `<rect x="${x}" y="${y - 84}" width="36" height="84" rx="8" fill="#2b2e36"/><circle cx="${x + 18}" cy="${y - 64}" r="9" fill="#4a4f5c"/><circle cx="${x + 18}" cy="${y - 34}" r="5" fill="#e74c3c"/>`,
    note: (x, y) => `<g transform="rotate(-8 ${x + 35} ${y - 35})"><rect x="${x}" y="${y - 70}" width="70" height="70" fill="#ffe07a"/><path d="M${x + 10},${y - 50} L${x + 58},${y - 50} M${x + 10},${y - 34} L${x + 50},${y - 34}" stroke="#7a6a3a" stroke-width="3"/></g>`,
    plant: (x, y) => `<path d="M${x},${y} L${x - 12},${y - 40} L${x + 52},${y - 40} L${x + 40},${y} Z" fill="#7b5236"/><ellipse cx="${x + 10}" cy="${y - 72}" rx="18" ry="34" fill="#3f7a4e"/><ellipse cx="${x + 30}" cy="${y - 64}" rx="16" ry="30" fill="#4f8f5c"/>`,
  };
  function deskWide(W, y) {
    const slots = [380, 760, 1180, 1500], props = CUR.props || [];
    return `<rect x="0" y="${y}" width="${W}" height="${1080 - y}" fill="#3a2619"/><rect x="0" y="${y - 14}" width="${W}" height="20" fill="#5b3b28"/><rect x="0" y="${y - 14}" width="${W}" height="4" fill="#8a6244"/>
      ${props.slice(0, 4).map((k, i) => (PROP[k] ? PROP[k](slots[i], y - 14, i === 3) : '')).join('')}`;
  }

  function castShot(o) {
    const W = o.W || 1920, H = o.H || 1080, C = CAST[o.who] || CAST.ajian, mood = o.mood || 'listen';
    const flip = o.who === 'yuting', X = v => (flip ? W - v : v), Z = useSet(o.set);
    const defs = `<defs><radialGradient id="lampGlow"><stop offset="0" stop-color="${Z.glow}" stop-opacity="${Z.glowOp}"/><stop offset="1" stop-color="${Z.glow}" stop-opacity="0"/></radialGradient>
      <linearGradient id="skyM" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b9d3ee"/><stop offset="1" stop-color="#f4e3c8"/></linearGradient>
      <linearGradient id="skyC" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0b0f2a"/><stop offset="1" stop-color="#2a1d40"/></linearGradient>
      <radialGradient id="vig" cx=".5" cy=".5" r=".75"><stop offset=".55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".7"/></radialGradient>
      <linearGradient id="bgG" x1="0" x2="1"><stop offset="0" stop-color="${Z.bg[0]}"/><stop offset="1" stop-color="${Z.bg[1]}"/></linearGradient>
      <linearGradient id="keyL" x1="${flip ? 1 : 0}" x2="${flip ? 0 : 1}"><stop offset="0" stop-color="${Z.key}" stop-opacity="${Z.keyOp}"/><stop offset=".6" stop-color="${Z.key}" stop-opacity="0"/></linearGradient>
      <radialGradient id="keyC" cx=".5" cy=".35" r=".6"><stop offset="0" stop-color="${Z.key}" stop-opacity="${Z.keyOp * 0.75}"/><stop offset="1" stop-color="${Z.key}" stop-opacity="0"/></radialGradient>
      <filter id="blurBg" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="14"/></filter><filter id="blurFg" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="6"/></filter>
      <filter id="blurOs" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="18"/></filter>
      <filter id="grain"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="3"/><feColorMatrix values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 .07 0"/></filter></defs>`;
    let bg = `<rect width="${W}" height="${H}" fill="url(#bgG)"/>`, fig = '', fg = '', sup = '', key = 'keyL';
    const isA = o.who === 'ajian';
    if (o.shot === 'S1') {
      bg += `<g filter="url(#blurBg)">${bokeh(W, H, 16, 7, 0.6)}</g>`;
      fig = isA ? person('ajian', mood, 1320, 470, 1.25) : person('yuting', mood, X(1330), 430, 1.35, true);
      fg = `<g filter="url(#blurFg)">${lamp(X(250), 130, 1.25, true)}</g>`;
      sup = o.name === false ? '' : nameSuper(flip ? W - 330 : 150, 840, C); // 名字條只在角色第一次出場用；之後傳 name:false
    } else if (o.shot === 'S2') {
      bg += `<g filter="url(#blurBg)">${bokeh(W, H, 26, 11, 0.75)}<rect x="${flip ? 120 : 1500}" y="180" width="300" height="420" fill="#3a2c22" opacity=".6"/></g>`;
      bg += `<g filter="url(#blurFg)">${lamp(X(640), 300, 0.9, true)}</g>`;
      fig = isA ? person('ajian', mood, 1200, 500, 0.92) : person('yuting', mood, X(1200), 470, 1.05, true);
      fg = `<rect x="${flip ? 0 : 760}" y="930" width="1160" height="150" fill="#3a2619"/><rect x="${flip ? 0 : 760}" y="918" width="1160" height="18" fill="#5b3b28"/>
        <rect x="${X(flip ? 1560 : 1560) - (flip ? 200 : 0)}" y="880" width="200" height="20" fill="#8a3b3b"/><rect x="${X(1570) - (flip ? 180 : 0)}" y="900" width="180" height="18" fill="#2f5d73"/>`;
    } else if (o.shot === 'S3') {
      bg += `<g filter="url(#blurBg)">${bokeh(W, H, 8, 5, 0.5)}</g><ellipse cx="${X(0)}" cy="420" rx="420" ry="520" fill="url(#lampGlow)"/>`;
      fig = isA ? person('ajian', mood, 1100, 600, 2.5) : person('yuting', mood, X(1080), 640, 2.6, true);
    } else if (o.shot === 'S4') {
      bg += `<g filter="url(#blurBg)">${rainWindow(560, 120, 800, 520)}${bokeh(W, H, 10, 13, 0.8)}</g>`;
      bg += `<g filter="url(#blurFg)">${lamp(300, 360, 0.85, true)}</g>`;
      fig = isA ? hdFigureF({ who: 'ajian', mood, x: 960, y: 420, s: 0.9 }) : castFigure({ who: o.who, view: 'f', mood, x: 960, y: 400, s: 1.0 });
      fg = table(960, 840, 2.0);
    } else if (o.shot === 'T1') { /* 雙人中景：雨婷左、阿健右，燈在中間 */
      key = 'keyC';
      bg += `<g filter="url(#blurBg)">${rainWindow(640, 90, 640, 400)}${bokeh(W, H, 18, 21, 0.75)}</g><g filter="url(#blurFg)">${lamp(960, 250, 0.7, true)}</g>`;
      fig = person('yuting', o.moodY || 'listen', 540, 560, 0.95, true) + person('ajian', o.moodA || 'worried', 1390, 560, 0.82);
      fg = deskWide(W, 900);
    } else if (o.shot === 'O1') { /* 過雨婷的肩看阿健 */
      key = 'keyC';
      bg += `<g filter="url(#blurBg)">${bokeh(W, H, 20, 31, 0.7)}</g><g filter="url(#blurFg)">${lamp(760, 260, 0.75, true)}</g>`;
      fig = person('ajian', o.moodA || 'worried', 1260, 500, 1.0);
      fg = `<g filter="url(#blurOs)">${backOf('yuting', 250, 620, 1.55)}</g>`;
    } else if (o.shot === 'O2') { /* 過阿健的肩看雨婷 */
      key = 'keyC';
      bg += `<g filter="url(#blurBg)">${bokeh(W, H, 20, 37, 0.7)}</g><g filter="url(#blurFg)">${lamp(1160, 260, 0.75, true)}</g>`;
      fig = person('yuting', o.moodY || 'listen', 660, 460, 1.1, true);
      fg = `<g filter="url(#blurOs)">${backOf('ajian', 1660, 640, 1.55)}</g>`;
    }
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">${defs}${bg}${fig}
      <rect width="${W}" height="${H}" fill="url(#${key})"/>${fg}${sup}<rect width="${W}" height="${H}" fill="url(#vig)"/><rect width="${W}" height="${H}" filter="url(#grain)"/></svg>`;
  }

  const api = { castFigure, castShot, person, backOf, hdFigureQ, hdFigureF, CAST, MOODS, SETS, PROP };
  if (typeof module !== 'undefined') module.exports = api; else Object.assign(root, api);
})(typeof window !== 'undefined' ? window : globalThis);
