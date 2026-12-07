/* 精修版四分之三側臉（臉朝畫面左、燈在左）。開發用，定案後併入 品牌/角色標準/readingcast.js。
   原點＝頭中心；頭頂約 -240、下巴約 +212。 */
const T = {
  ajian: { skin: '#e2ab86', hi: '#f3c6a0', hi2: '#fbdcbc', mid: '#cf9672', sh: '#a86f52', sh2: '#7f4f3a', refl: '#9a7a78',
    lipU: '#9e6152', lipL: '#bb7c69', hair: '#171211', hairM: '#2c211d', hairH: '#5e4635', brow: '#241a16', stub: '#3a2a22',
    shirt: '#2b416c', shirtH: '#3d5a8f', shirtS: '#1a2847', shirtD: '#121c34', male: true },
  yuting: { skin: '#efc6a8', hi: '#f9d9bf', hi2: '#fde8d4', mid: '#dfae8d', sh: '#b98065', sh2: '#8a5844', refl: '#a48686',
    lipU: '#b56f64', lipL: '#cf8a7d', hair: '#191419', hairM: '#2d232c', hairH: '#5a4552', brow: '#2a1f24', stub: null,
    shirt: '#6f86a6', shirtH: '#8da2c0', shirtS: '#4f6585', shirtD: '#3a4d6a', male: false, glasses: false },
};
const MOOD = {
  listen: { lid: 0.18, look: -0.45, brow: 0, browIn: 0, mouth: 0 },
  think: { lid: 0.5, look: -0.35, lookY: 0.4, brow: -2, browIn: 4, mouth: -0.2 },
  worried: { lid: 0.25, look: -0.4, brow: -3, browIn: 10, mouth: -1 },
  smile: { lid: 0.35, look: -0.45, brow: 2, browIn: -2, mouth: 1 },
  calm: { lid: 1, look: 0, brow: 1, browIn: 0, mouth: 0.3 },
};
let n = 0;

function eyeQ(cx, cy, w, h, m, c, id, far) {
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

function headQ(who, mood) {
  const c = T[who], m = MOOD[mood], id = 'h' + (n++);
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
  s += eyeQ(-6, -22, 58, 16, m, c, id + 'n', false) + eyeQ(-102, -22, 30, 13, m, c, id + 'f', true);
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

function neckQ(c) {
  return `<path d="M-52,150 C-54,230 -58,290 -66,360 L110,360 C102,280 98,200 100,110 Z" fill="${c.mid}"/>
    <path d="M14,150 C40,170 80,150 100,110 C98,200 102,280 110,360 L50,360 C46,290 34,220 14,150 Z" fill="${c.sh}"/>
    <path d="M-52,190 C-20,222 40,220 92,176 C86,226 20,250 -50,240 Z" fill="${c.sh2}" opacity=".5"/>
    ${c.male ? `<path d="M-30,262 C-24,276 -24,290 -30,302" fill="none" stroke="${c.sh}" stroke-width="6" opacity=".5"/>` : `<path d="M-60,330 C-20,318 40,318 90,330" fill="none" stroke="${c.sh}" stroke-width="4" opacity=".5"/>`}`;
}
function bustQ(who) {
  const c = T[who];
  if (c.male) return neckQ(c) + `<path d="M-90,270 C-200,284 -300,330 -330,440 L-360,900 L380,900 L350,440 C330,330 240,280 120,262 Z" fill="${c.shirt}"/>
    <path d="M140,280 C240,310 320,370 340,480 L370,900 L220,900 C236,700 220,420 140,280 Z" fill="${c.shirtS}"/>
    <path d="M-300,380 C-260,330 -180,300 -110,292 C-160,330 -210,370 -240,430 Z" fill="${c.shirtH}" opacity=".6"/>
    <path d="M-60,268 L-8,400 L60,276 Z" fill="${c.skin}"/><path d="M10,282 L-8,400 L60,276 Z" fill="${c.sh}"/>
    <path d="M-92,258 L-8,402 L-128,330 Z" fill="${c.shirtH}"/><path d="M-92,258 L-8,402 L-60,300 Z" fill="${c.shirt}" opacity=".5"/>
    <path d="M124,250 L-6,404 L150,322 Z" fill="${c.shirt}"/><path d="M124,250 L40,350 L150,322 Z" fill="${c.shirtS}" opacity=".6"/>
    <path d="M-8,402 L-14,900" stroke="${c.shirtD}" stroke-width="6"/><circle cx="-10" cy="470" r="7" fill="#c9cfdb"/><circle cx="-12" cy="600" r="7" fill="#c9cfdb"/>
    <g fill="none" stroke="${c.shirtD}" stroke-width="6" stroke-linecap="round" opacity=".6"><path d="M-200,520 C-150,560 -100,580 -40,590"/><path d="M180,480 C150,540 120,600 60,640"/><path d="M-260,700 C-200,720 -150,760 -120,820"/></g>`;
  return neckQ(c) + `<path d="M-80,280 C-190,294 -290,340 -320,450 L-350,900 L370,900 L340,450 C320,340 230,292 110,276 Z" fill="${c.shirt}"/>
    <path d="M130,292 C230,320 310,380 330,490 L360,900 L210,900 C226,700 210,440 130,292 Z" fill="${c.shirtS}"/>
    <path d="M-290,390 C-250,342 -170,314 -100,306 C-150,344 -200,384 -230,444 Z" fill="${c.shirtH}" opacity=".7"/>
    <path d="M-50,300 L2,430 L70,300 Z" fill="${c.skin}"/><path d="M14,312 L2,430 L70,300 Z" fill="${c.sh}" opacity=".8"/>
    <path d="M-86,270 L2,432 L-124,350 Z" fill="${c.shirtH}"/><path d="M118,262 L4,434 L150,340 Z" fill="${c.shirt}"/><path d="M118,262 L50,380 L150,340 Z" fill="${c.shirtS}" opacity=".6"/>
    <path d="M2,432 L-4,900" stroke="${c.shirtD}" stroke-width="5"/><circle cx="0" cy="500" r="6" fill="#e6ebf2"/><circle cx="-2" cy="620" r="6" fill="#e6ebf2"/>
    <g fill="none" stroke="${c.shirtD}" stroke-width="6" stroke-linecap="round" opacity=".55"><path d="M-200,540 C-160,580 -110,610 -60,620"/><path d="M190,520 C170,580 140,630 110,660"/></g>`;
}
function figureQ(o) {
  return `<g transform="translate(${o.x},${o.y}) scale(${o.s})">${bustQ(o.who)}<g transform="rotate(${o.tilt || 0}) scale(1.08,1)">${headQ(o.who, o.mood)}</g></g>`;
}
module.exports = { figureQ, headQ, T, MOOD };
