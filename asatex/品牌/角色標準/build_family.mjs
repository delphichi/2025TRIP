// 章魚家族（Calmar4 小烏賊、Sereno6 軟絲、Aire8 小卷、小扇貝）→ 給純 HTML 用的 family.js（2026-11-23）
// 原始畫法在 ad/src/Squid.tsx、Scallop.tsx、FamilySheet.tsx（LOOKS），這裡只打包、不改畫法。
// 重新產生：cd ~/.cache/feelful-family && NODE_OPTIONS= node "<本資料夾>/build_family.mjs"
import path from 'node:path'; import { fileURLToPath } from 'node:url'; import fs from 'node:fs'; import { createRequire } from 'node:module';
const { build } = createRequire(path.join(process.env.HOME, '.cache/feelful-family/'))('esbuild');
const HERE = path.dirname(fileURLToPath(import.meta.url)), SRC = path.resolve(HERE, '../../ad/src'), B = path.join(process.env.HOME, '.cache/feelful-family');
const entry = path.join(B, 'family-entry.jsx');
fs.writeFileSync(entry, `
import React from 'react'; import { renderToStaticMarkup } from 'react-dom/server';
import { Squid } from ${JSON.stringify(SRC + '/Squid.tsx')}; import { Scallop } from ${JSON.stringify(SRC + '/Scallop.tsx')};
const LOOKS = {
  squid: { eye: ["#7fc8ff", "#2f7fd6", "#164a8f", "#0b2b5c"], eyeLow: "#a8e6ff", rim: ["#ffffff", "#e6dcf5"] },
  reef: { eye: ["#6a6a78", "#2c2c36", "#15151c", "#08080c"], eyeLow: "#9a9aae", rim: ["#ffffff", "#e6dcf5"] },
  mini: { eye: ["#9a9ea8", "#5c616c", "#3a3e47", "#22252c"], eyeLow: "#c4c8d2", rim: ["#ffffff", "#e6dcf5"] },
};
const KIND = { calmar: ['squid', LOOKS.squid], sereno: ['reef', LOOKS.reef], aire: ['mini', LOOKS.mini] };
/* aw7family({ who:'calmar'|'sereno'|'aire'|'scallop', x, y, s, fill, state:'in'|'out'|'ready', f, lively, flip, back }) → SVG 字串；back＝背影（看不到臉） */
window.aw7family = function (o) {
  const { who = 'calmar', x = 0, y = 0, s = 1, fill = 0.5, state = 'ready', f = 0, lively = 1, flip = false } = o;
  const el = who === 'scallop' ? React.createElement(Scallop, { fill, phase: state, f })
    : React.createElement(Squid, { kind: KIND[who][0], look: KIND[who][1], boy: true, fill, phase: state, f, lively });
  let m = renderToStaticMarkup(el);
  if (o.back && who !== 'scallop') {    // 背影：保留身體／鰭／觸手，臉（眉、眼、護目鏡、腮紅、嘴）拿掉，只剩後腦的護目鏡帶
    const k = m.indexOf('M-196,110 C-150,160 -70,178 0,180'), e = m.indexOf('</path>', k) + 7;
    const INK = '#3b2466', band = 'M-224,-6 Q0,34 224,-6 L222,58 Q0,96 -222,58 Z';
    m = m.slice(0, e) + '<path d="' + band + '" fill="#ffffff" stroke="' + INK + '" stroke-width="8" stroke-linejoin="round"/>'
      + '<rect x="-40" y="10" width="80" height="62" rx="16" fill="#e6dcf5" stroke="' + INK + '" stroke-width="7"/></g>';
  }
  return '<g transform="translate(' + x + ',' + y + ') scale(' + (flip ? -s : s) + ',' + s + ')">' + m + '</g>';
};
`);
await build({ entryPoints: [entry], bundle: true, minify: true, format: 'iife', outfile: path.join(HERE, 'family.js'), jsx: 'automatic', nodePaths: [path.join(B, 'node_modules')], alias: { remotion: path.join(B, 'remotion-stub.js') }, define: { 'process.env.NODE_ENV': '"production"' }, banner: { js: '/* family.js：章魚家族共用畫法（自動產生，勿手改；改 ad/src/Squid.tsx、Scallop.tsx 後跑 build_family.mjs）*/' } });
console.log('ok', path.join(HERE, 'family.js'), fs.statSync(path.join(HERE, 'family.js')).size);
