const INK = '#3a2464';
function duck(x, y, s, state = 'happy', rot = 0, flip = false, stretch = 0) {
  const poison = state === 'dizzy' || state === 'down', pc = poison || state === 'half';
  const CAP = pc ? '#d9ccf2' : '#f6f2ea', FACE = pc ? '#9d93b4' : '#8e949c', BAND = pc ? '#b45ad8' : '#ff6a2b', BODY = pc ? '#dccff2' : '#f3eee4', BODY2 = pc ? '#c7b6ea' : '#e2dccf';
  const OR = '#ff8a2a', YE = '#ffc21f', BK = '#2a2b33', SV = '#8d939c';
  const seg = (x0, y0, x1, y1) => `<path d="M${x0},${y0} L${x1},${y1}" stroke="${INK}" stroke-width="34" stroke-linecap="round"/><path d="M${x0},${y0} L${x1},${y1}" stroke="${BK}" stroke-width="22" stroke-linecap="round"/>`;
  const servo = (cx, cy, r = 13) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${SV}" stroke="${INK}" stroke-width="5"/><circle cx="${cx}" cy="${cy}" r="${r * 0.35}" fill="${INK}"/>`;
  const foot = (fx, fy) => `<rect x="${fx - 30}" y="${fy - 4}" width="62" height="38" rx="12" fill="${OR}" stroke="${INK}" stroke-width="6"/><rect x="${fx - 26}" y="${fy}" width="54" height="30" rx="9" fill="url(#dots)"/><rect x="${fx - 31}" y="${fy + 26}" width="64" height="10" rx="5" fill="${YE}" stroke="${INK}" stroke-width="4"/>`;
  const leg = (hx, kx, ax) => `${seg(hx, 20, kx, 62)}${seg(kx, 62, ax, 98)}<circle cx="${hx}" cy="20" r="28" fill="${BK}" stroke="${INK}" stroke-width="6"/><circle cx="${hx}" cy="20" r="16" fill="#3d3f48"/>${servo(kx, 62)}`;
  /* 眼睛：側面一顆大眼（橘色鏡頭環）*/
  const ex = 92, ey = -168;
  const eye = poison
    ? `<circle cx="${ex}" cy="${ey}" r="30" fill="${OR}" stroke="${INK}" stroke-width="7"/><circle cx="${ex}" cy="${ey}" r="19" fill="#fff"/><path d="M${ex},${ey} m0,-12 a12,12 0 1,1 -1,0 m1,6 a6,6 0 1,0 1,0" fill="none" stroke="#7b3fd8" stroke-width="4"/>`
    : state === 'sneak' ? `<circle cx="${ex}" cy="${ey}" r="30" fill="${OR}" stroke="${INK}" stroke-width="7"/><circle cx="${ex}" cy="${ey}" r="22" fill="#fff"/><circle cx="${ex - 10}" cy="${ey + 2}" r="11" fill="${BK}"/><path d="M${ex - 30},${ey - 14} L${ex + 30},${ey - 4}" stroke="${INK}" stroke-width="8" stroke-linecap="round"/>`
    : state === 'frozen' ? `<circle cx="${ex}" cy="${ey}" r="30" fill="${OR}" stroke="${INK}" stroke-width="7"/><circle cx="${ex}" cy="${ey}" r="22" fill="#fff"/><circle cx="${ex}" cy="${ey}" r="6" fill="${BK}"/><path d="M${ex + 44},${ey - 30} q10,18 0,26 q-10,-8 0,-26z" fill="#9fdcff" stroke="${INK}" stroke-width="4"/>`
    : `<circle cx="${ex}" cy="${ey}" r="30" fill="${OR}" stroke="${INK}" stroke-width="7"/><circle cx="${ex}" cy="${ey}" r="18" fill="${BK}"/><circle cx="${ex + 7}" cy="${ey - 7}" r="7" fill="#fff"/>
       ${state === 'recover' ? `<path d="M${ex - 12},${ey + 22} q12,8 24,0" stroke="#7dffb0" stroke-width="4" fill="none" stroke-linecap="round"/>` : ''}`;
  return `<g transform="translate(${x},${y}) rotate(${rot}) scale(${flip ? -s : s},${s})">
    <ellipse cx="0" cy="138" rx="100" ry="12" fill="${INK}" opacity="0.15"/>
    ${leg(-26, -58, -40)}${foot(-40, 100)}
    <rect x="-74" y="-36" width="140" height="74" rx="22" fill="${BODY}" stroke="${INK}" stroke-width="8" transform="rotate(-8)"/>
    <rect x="-60" y="-24" width="54" height="50" rx="12" fill="${BODY2}" stroke="${INK}" stroke-width="5" transform="rotate(-8)"/>
    ${leg(26, 56, 34)}${foot(34, 100)}
    ${[[38, -50], [48, -82], [56, -114], ...Array.from({ length: Math.round(stretch * 2) }, (_, i) => [56 + (i + 1) * 22, -114 - (i + 1) * 18])].map(([nx, ny]) => `<rect x="${nx - 15}" y="${ny - 18}" width="30" height="34" rx="6" fill="${BK}" stroke="${INK}" stroke-width="5" transform="rotate(10 ${nx} ${ny})"/><circle cx="${nx + 6}" cy="${ny - 4}" r="4" fill="${SV}"/>`).join('')}
    <g transform="translate(${Math.round(stretch * 2) * 22},${-Math.round(stretch * 2) * 18}) translate(52,-128) scale(1.18) translate(-52,128) rotate(-6 70 -170)">
      <path d="M-14,-132 C-14,-196 20,-232 70,-232 C120,-232 150,-196 150,-132 Z" fill="${FACE}" stroke="${INK}" stroke-width="8" stroke-linejoin="round"/>
      <path d="M-14,-146 C-14,-198 20,-232 70,-232 C104,-232 128,-216 140,-192 C90,-200 30,-186 -14,-146 Z" fill="${CAP}" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/>
      <ellipse cx="34" cy="-212" rx="26" ry="8" fill="#fff" opacity="0.55" transform="rotate(-18 34 -212)"/>
      <path d="M-18,-136 L150,-136 L196,-124 L190,-106 L-14,-110 Z" fill="${BAND}" stroke="${INK}" stroke-width="7" stroke-linejoin="round"/>
      ${eye}
    </g>
  </g>`;
}
