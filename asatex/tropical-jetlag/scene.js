import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';

const W = 1920, H = 1080;
const BPM = 98, BEAT = 60 / BPM, BAR = 4 * BEAT, DROP = BAR, STOP = 15 * BEAT;

// 中文字型：Mac 用 PingFang TC（原版的 WenQuanYi Zen Hei 是 Linux 字型，Mac 沒有）
const ZH = '"PingFang TC", "Heiti TC", "Hiragino Sans GB", sans-serif';
// 招牌字是一載入就畫進 canvas，所以要先確定字型載好，否則會用到備用字型
await document.fonts.load(`bold 220px ${ZH}`, '熱帶時差');
console.log('font PingFang TC ok:', document.fonts.check('bold 220px "PingFang TC"', '熱帶時差'));

// deterministic random
let seed = 12345;
const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const smooth = (x) => { x = clamp(x); return x * x * (3 - 2 * x); };
const easeIO = (x) => { x = clamp(x); return x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };

const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(1);
renderer.setSize(W, H);
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;
document.getElementById('wrap').prepend(renderer.domElement);
{
  const gl = renderer.getContext(), ext = gl.getExtension('WEBGL_debug_renderer_info');
  console.log('GPU:', ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : 'unknown');
}

const scene = new THREE.Scene();
scene.fog = new THREE.FogExp2(0x2a1648, 0.0042);
const camera = new THREE.PerspectiveCamera(42, W / H, 0.1, 3000);

const MOON_POS = new THREE.Vector3(-60, 70, -420);
const MOON_DIR = MOON_POS.clone().normalize();
const SIGN_POS = new THREE.Vector3(1.9, 2.25, 0);

// ---------------- sky ----------------
const skyGLSL = `
vec3 skyColor(vec3 d, vec3 moonDir){
  float y = d.y;
  vec3 top = vec3(0.012,0.016,0.07);
  vec3 mid = vec3(0.07,0.05,0.22);
  vec3 low = vec3(0.42,0.11,0.42);
  vec3 hor = vec3(1.0,0.36,0.45);
  vec3 c = mix(hor, low, smoothstep(0.0,0.06,y));
  c = mix(c, mid, smoothstep(0.05,0.22,y));
  c = mix(c, top, smoothstep(0.2,0.65,y));
  if (y < 0.0) c = mix(hor, vec3(0.25,0.08,0.25), smoothstep(0.0,-0.1,y));
  float m = max(dot(d, moonDir), 0.0);
  c += vec3(1.0,0.85,0.7) * (pow(m, 900.0)*0.0 + pow(m, 60.0)*0.12 + pow(m, 8.0)*0.04);
  return c;
}`;
const sky = new THREE.Mesh(
  new THREE.SphereGeometry(1500, 64, 32),
  new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false,
    uniforms: { moonDir: { value: MOON_DIR } },
    vertexShader: `varying vec3 vW; void main(){ vec4 w = modelMatrix*vec4(position,1.); vW=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }`,
    fragmentShader: `uniform vec3 moonDir; varying vec3 vW; ${skyGLSL}
      void main(){ vec3 d = normalize(vW - cameraPosition); gl_FragColor = vec4(skyColor(d, moonDir),1.); }`,
  })
);
scene.add(sky);

// stars
{
  const n = 2600, pos = new Float32Array(n * 3), ph = new Float32Array(n), sz = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const u = rand() * 2 * Math.PI, v = 0.06 + Math.pow(rand(), 0.8) * 0.94;
    const r = 1200, y = v, rr = Math.sqrt(1 - y * y);
    pos.set([Math.cos(u) * rr * r, y * r, Math.sin(u) * rr * r], i * 3);
    ph[i] = rand() * 6.28; sz[i] = 1.2 + Math.pow(rand(), 6) * 5.5;
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.setAttribute('ph', new THREE.BufferAttribute(ph, 1));
  g.setAttribute('sz', new THREE.BufferAttribute(sz, 1));
  var starMat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, fog: false, blending: THREE.AdditiveBlending,
    uniforms: { t: { value: 0 } },
    vertexShader: `attribute float ph; attribute float sz; uniform float t; varying float a;
      void main(){ a = 0.55 + 0.45*sin(t*2.5 + ph*3.0); vec4 mv = modelViewMatrix*vec4(position,1.);
      gl_PointSize = sz * 1.5; gl_Position = projectionMatrix*mv; a *= smoothstep(0.0, 160.0, position.y); }`,
    fragmentShader: `varying float a; void main(){ float d = length(gl_PointCoord-.5); float s = smoothstep(.5,.0,d);
      gl_FragColor = vec4(vec3(0.85,0.9,1.0)*1.6, s*a); }`,
  });
  scene.add(new THREE.Points(g, starMat));
}

// moon
function moonTexture() {
  const c = document.createElement('canvas'); c.width = c.height = 512; const x = c.getContext('2d');
  const g = x.createRadialGradient(256, 256, 10, 256, 256, 256);
  g.addColorStop(0, '#fff8e8'); g.addColorStop(1, '#f2dcb4'); x.fillStyle = g; x.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 26; i++) {
    const r = 10 + rand() * 50; x.fillStyle = `rgba(190,160,130,${0.12 + rand() * 0.18})`;
    x.beginPath(); x.arc(rand() * 512, rand() * 512, r, 0, 7); x.fill();
  }
  return new THREE.CanvasTexture(c);
}
const moon = new THREE.Mesh(new THREE.SphereGeometry(30, 48, 32),
  new THREE.MeshBasicMaterial({ map: moonTexture(), color: new THREE.Color(1.25, 1.15, 1.0), fog: false, toneMapped: false }));
moon.position.copy(MOON_POS);
scene.add(moon);

// ---------------- ocean ----------------
const oceanMat = new THREE.ShaderMaterial({
  fog: false,
  uniforms: { t: { value: 0 }, moonDir: { value: MOON_DIR }, neon: { value: 0 }, signPos: { value: SIGN_POS } },
  vertexShader: `uniform float t; varying vec3 vW; varying vec3 vN;
    float h(vec2 p){
      float s = 0.0;
      s += sin(dot(p, vec2(0.08,0.11))*1.0 + t*0.9)*0.55;
      s += sin(dot(p, vec2(-0.13,0.07))*1.0 + t*1.25)*0.32;
      s += sin(dot(p, vec2(0.21,-0.17))*1.0 + t*1.7)*0.16;
      s += sin(dot(p, vec2(0.47,0.31))*1.0 + t*2.4)*0.07;
      s += sin(dot(p, vec2(-0.71,0.53))*1.0 + t*3.1)*0.04;
      s += sin(dot(p, vec2(1.3,-0.9))*1.0 + t*4.3)*0.02;
      float shore = smoothstep(-2.0, -40.0, p.y);
      return s * (0.25 + 0.75*shore);
    }
    void main(){
      vec4 w = modelMatrix*vec4(position,1.);
      vec2 p = w.xz; float e = 0.15;
      w.y += h(p);
      vec3 dx = vec3(e, h(p+vec2(e,0.))-h(p), 0.);
      vec3 dz = vec3(0., h(p+vec2(0.,e))-h(p), e);
      vN = normalize(cross(dz, dx));
      vW = w.xyz; gl_Position = projectionMatrix*viewMatrix*w; }`,
  fragmentShader: `uniform vec3 moonDir; uniform float neon; uniform vec3 signPos; uniform float t; varying vec3 vW; varying vec3 vN; ${skyGLSL}
    void main(){
      vec3 V = normalize(cameraPosition - vW);
      vec3 N = normalize(vN);
      float fr = 0.04 + 0.96*pow(1.0 - max(dot(N,V),0.0), 5.0);
      vec3 R = reflect(-V, N); R.y = abs(R.y);
      vec3 refl = skyColor(R, moonDir);
      vec3 deep = vec3(0.01,0.03,0.08);
      vec3 c = mix(deep, refl, fr);
      float sp = max(dot(R, moonDir), 0.0);
      c += vec3(1.0,0.86,0.65) * (pow(sp, 900.0)*3.0 + pow(sp, 160.0)*0.55 + pow(sp, 25.0)*0.06);
      // neon reflection streak toward camera
      vec2 toSign = vW.xz - signPos.xz;
      float lateral = abs(toSign.x - (vW.z - signPos.z) * (cameraPosition.x - signPos.x)/max(cameraPosition.z - signPos.z, 1.0));
      float streak = exp(-lateral*0.9) * exp(-abs(toSign.y)*0.03) * step(signPos.z - 30.0, vW.z) * step(vW.z, signPos.z+0.0);
      float shimmer = 0.6 + 0.4*sin(vW.x*3.0 + vW.z*1.7 + t*4.0);
      c += vec3(1.0,0.2,0.6) * neon * streak * fr * 3.0 * shimmer;
      // shoreline foam
      float foam = smoothstep(-4.5, -2.5, vW.z) * (0.5+0.5*sin(vW.x*0.7 + t*1.3)) * 0.35;
      c += vec3(0.7,0.6,0.9)*foam;
      float dist = length(vW.xz - cameraPosition.xz);
      vec3 fogC = vec3(0.55,0.17,0.42);
      c = mix(c, fogC, 1.0 - exp(-dist*0.0035));
      gl_FragColor = vec4(c, 1.0);
    }`,
});
const ocean = new THREE.Mesh(new THREE.PlaneGeometry(1600, 1600, 400, 400), oceanMat);
ocean.rotation.x = -Math.PI / 2;
ocean.position.set(0, -0.15, -780);
scene.add(ocean);

// ---------------- beach ----------------
{
  const g = new THREE.PlaneGeometry(400, 80, 200, 40);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i);
    p.setZ(i, Math.sin(x * 0.15) * 0.05 + Math.sin(x * 0.04 + y * 0.1) * 0.1 + (y > 30 ? -(y - 30) * 0.035 : (30 - y) * 0.012) - 0.04);
  }
  g.computeVertexNormals();
  const sand = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: 0x9a6a62, roughness: 1 }));
  sand.rotation.x = -Math.PI / 2;
  sand.position.set(0, 0, 37);
  scene.add(sand);
}

// lights
scene.add(new THREE.HemisphereLight(0x6a5cff, 0x401830, 0.55));
const moonLight = new THREE.DirectionalLight(0xc8c0ff, 0.9);
moonLight.position.copy(MOON_DIR).multiplyScalar(100);
scene.add(moonLight);
const neonLight = new THREE.PointLight(0xff3d9a, 0, 18, 1.6);
neonLight.position.copy(SIGN_POS).add(new THREE.Vector3(0, 0, 1.2));
scene.add(neonLight);
const cyanLight = new THREE.PointLight(0x30e6ff, 0, 10, 1.8);
cyanLight.position.set(1.9, 1.2, 1.2);
scene.add(cyanLight);

// ---------------- palm trees ----------------
const palms = [];
function palm(x, z, h, lean, phase, s = 1) {
  const grp = new THREE.Group();
  const dark = new THREE.MeshStandardMaterial({ color: 0x1b1026, roughness: 1 });
  const trunk = new THREE.CylinderGeometry(0.16 * s, 0.34 * s, h, 10, 24);
  const tp = trunk.attributes.position;
  for (let i = 0; i < tp.count; i++) {
    const y = tp.getY(i) + h / 2, u = y / h;
    tp.setX(i, tp.getX(i) * (1 + 0.08 * Math.sin(y * 6)) + lean * u * u);
    tp.setY(i, y);
  }
  trunk.computeVertexNormals();
  grp.add(new THREE.Mesh(trunk, dark));
  const crown = new THREE.Group();
  crown.position.set(lean, h, 0);
  const leafMat = new THREE.MeshStandardMaterial({ color: 0x0e1c18, roughness: 1, side: THREE.DoubleSide });
  for (let i = 0; i < 9; i++) {
    const L = (3.6 + rand() * 1.4) * s;
    const g = new THREE.PlaneGeometry(L, 0.9 * s, 20, 2);
    const p = g.attributes.position;
    for (let k = 0; k < p.count; k++) {
      const u = (p.getX(k) + L / 2) / L;
      const w = Math.sin(Math.PI * Math.min(u * 1.15, 1)) * (1 - u * 0.4);
      p.setX(k, u * L);
      p.setY(k, p.getY(k) * w);
      p.setZ(k, -u * u * 1.9 * s + Math.abs(p.getY(k)) * 0.35);
    }
    g.rotateX(-Math.PI / 2);
    g.computeVertexNormals();
    const leaf = new THREE.Mesh(g, leafMat);
    leaf.rotation.y = (i / 9) * Math.PI * 2 + rand() * 0.3;
    leaf.rotation.z = 0.25 + rand() * 0.25;
    crown.add(leaf);
  }
  grp.add(crown);
  grp.position.set(x, 0, z);
  scene.add(grp);
  palms.push({ grp, crown, phase });
}
palm(-6.5, -1.5, 7.2, 1.6, 0.0, 1.1);
palm(-9.5, 1.5, 5.6, -0.9, 1.7, 0.95);
palm(8.5, -2.5, 8.0, -2.0, 2.9, 1.15);
palm(14, 3, 6.0, 1.2, 0.8);
palm(-18, -3, 9, 2.2, 2.1, 1.2);

// ---------------- neon sign ----------------
function neonCanvas(text, font, w, h, core, glow) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d');
  x.font = font; x.textAlign = 'center'; x.textBaseline = 'middle';
  for (const [blur, a] of [[40, .8], [18, 1], [6, 1]]) {
    x.shadowColor = glow; x.shadowBlur = blur; x.strokeStyle = glow; x.lineWidth = 10; x.globalAlpha = a;
    x.strokeText(text, w / 2, h / 2 + 6);
  }
  x.shadowBlur = 0; x.globalAlpha = 1; x.fillStyle = core; x.fillText(text, w / 2, h / 2 + 6);
  return new THREE.CanvasTexture(c);
}
const signGrp = new THREE.Group();
const wood = new THREE.MeshStandardMaterial({ color: 0x3a2418, roughness: .9 });
for (const px of [-1.75, 1.75]) {
  const post = new THREE.Mesh(new THREE.BoxGeometry(0.14, 3.4, 0.14), wood);
  post.position.set(px, -0.55, -0.12); signGrp.add(post);
}
const board = new THREE.Mesh(new THREE.BoxGeometry(3.9, 1.75, 0.1), new THREE.MeshStandardMaterial({ color: 0x150b1d, roughness: .6 }));
board.position.z = -0.08; signGrp.add(board);
const signMat = new THREE.MeshBasicMaterial({ map: neonCanvas('熱帶時差', `bold 220px ${ZH}`, 1100, 330, '#ffe3f1', '#ff3d9a'),
  transparent: true, toneMapped: false, depthWrite: false });
const sign = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 1.08), signMat);
sign.position.y = 0.2; signGrp.add(sign);
const subMat = new THREE.MeshBasicMaterial({ map: neonCanvas('TROPICAL JET LAG', 'bold 74px "Helvetica Neue", sans-serif', 1100, 130, '#e8feff', '#24dcff'),
  transparent: true, toneMapped: false, depthWrite: false });
const sub = new THREE.Mesh(new THREE.PlaneGeometry(3.0, 0.355), subMat);
sub.position.y = -0.55; signGrp.add(sub);
signGrp.position.copy(SIGN_POS);
signGrp.rotation.y = -0.32;
scene.add(signGrp);

// ---------------- books + Awaluz7 ----------------
const books = new THREE.Group();
const bookCols = [0x2a8f8a, 0xe0a63a, 0xe2565b, 0x5b4fb3];
let by = 0;
[[1.25, .26, .9, .1], [1.1, .22, .82, -.15], [1.0, .24, .76, .22], [.86, .2, .66, -.05]].forEach(([w, h, d, r], i) => {
  const cover = new THREE.MeshStandardMaterial({ color: bookCols[i], roughness: .7 });
  const pages = new THREE.MeshStandardMaterial({ color: 0xf3e6cc, roughness: .9 });
  const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), [pages, cover, cover, cover, pages, pages]);
  b.position.y = by + h / 2; b.rotation.y = r; by += h; books.add(b);
});
books.position.set(-1.25, 0.02, 1.3);
scene.add(books);

/* Awaluz7（固定 IP）：每格用標準函式 awaluz7() 畫成 SVG → 貼到 canvas → 當 2D 看板放進 3D 場景。
   造型本身不在這裡改；要改造型去改 品牌/角色標準/awaluz7.js 再複製過來。 */
const AW_PX = 1024;                       // canvas 解析度
const AW_VB = [-560, -380, 1120, 1120];   // SVG 視窗（原點＝頭中心；觸手往下約 +360）
const AW_SIZE = 2.5;                     // 看板在場景裡的邊長（公尺）
const AW_FEET = 300;                      // 坐姿時身體最低點（SVG 座標），用來對齊書頂
const awCanvas = document.createElement('canvas'); awCanvas.width = awCanvas.height = AW_PX;
const awCtx = awCanvas.getContext('2d');
const awTex = new THREE.CanvasTexture(awCanvas);
awTex.colorSpace = THREE.SRGBColorSpace;
const awMat = new THREE.MeshBasicMaterial({ map: awTex, transparent: true, alphaTest: 0.02, side: THREE.DoubleSide,
  color: new THREE.Color(0.9, 0.88, 0.92), toneMapped: false });   // 不套 ACES（會把粉紅洗灰）；0.9 讓白色面罩低於 bloom 門檻 0.92
const aw = new THREE.Mesh(new THREE.PlaneGeometry(AW_SIZE, AW_SIZE), awMat);
const awPivot = new THREE.Group();
awPivot.add(aw);
aw.position.y = AW_SIZE * ((AW_FEET - AW_VB[1]) / AW_VB[3] - 0.5); // 把「腳底」放到 pivot 原點（書頂）
awPivot.position.set(-1.25, by + 0.02, 1.3);
scene.add(awPivot);

// 時間表：靜聽夜風 → 鼓進來前吸氣蓄力 → 跟著節拍搖擺 → Oh-eh-oh 揮手 → 停
function awaluzAt(t, k) {
  const groove = t > DROP && t < STOP;
  const bp = (t / BEAT) * Math.PI;
  let state, pose;
  if (t < 1.3) { state = 'rest'; pose = AW7_POSES.sit; }
  else if (t < DROP) {                                   // 上衝音效：睜眼、吸飽、蹲下蓄力
    const u = (t - 1.3) / (DROP - 1.3);
    state = 'in'; pose = aw7Tween('sit', 'crouch', u);
  } else if (t < STOP) {
    const onLine2 = t > 11.8 * BEAT;                     // Oh-eh-oh 那一句
    state = onLine2 ? 'in' : 'happy';
    if ([6.05, 8.3].some(b => t > b && t < b + 0.12) && state === 'in') state = 'rest'; // 眨眼
    pose = aw7Tween(onLine2 ? 'wave' : 'sit', 'stretch', 0.35 * (1 - k)); // 大鼓壓下去、拍子之間彈起來
  } else { state = 'hold'; pose = AW7_POSES.stretch; }   // 全部停住
  pose = { ...pose, a0: [...pose.a0], curl: [...pose.curl], len: [...pose.len] };
  if (groove) { pose.rot += Math.sin(bp) * 7; pose.dy += k * 14; }
  else if (t < DROP) pose.rot += Math.sin(t * 1.3) * 2;
  return { state, pose, f: (t < STOP ? t : STOP) * 30, fill: t < DROP ? 0.3 + 0.7 * smooth((t - 1.3) / (DROP - 1.3)) : 0.8 };
}
async function drawAwaluz(t, k) {
  const o = awaluzAt(t, k);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${AW_PX}" height="${AW_PX}" viewBox="${AW_VB.join(' ')}">${awaluz7(o)}</svg>`;
  const img = new Image();
  img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  await img.decode();
  awCtx.clearRect(0, 0, AW_PX, AW_PX);
  awCtx.drawImage(img, 0, 0, AW_PX, AW_PX);
  awTex.needsUpdate = true;
}

// ---------------- fireflies / sparks ----------------
const FF = 220;
const ffBase = [];
{
  const pos = new Float32Array(FF * 3), col = new Float32Array(FF * 3);
  for (let i = 0; i < FF; i++) {
    ffBase.push({ x: (rand() - .5) * 26, z: (rand() - .5) * 14 + 2, sp: 0.15 + rand() * 0.35, off: rand() * 6, w: rand() * 6.28 });
    const c = rand() < 0.5 ? [1, .75, .4] : (rand() < 0.5 ? [1, .35, .7] : [.4, .95, 1]);
    col.set(c, i * 3);
  }
  var ffGeo = new THREE.BufferGeometry();
  ffGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  ffGeo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  var ffMat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, vertexColors: true,
    uniforms: { pulse: { value: 0 } },
    vertexShader: `uniform float pulse; varying vec3 vC; void main(){ vC = color; vec4 mv = modelViewMatrix*vec4(position,1.);
      gl_PointSize = (90.0 + 50.0*pulse) / -mv.z; gl_Position = projectionMatrix*mv; }`,
    fragmentShader: `varying vec3 vC; void main(){ float d = length(gl_PointCoord-.5); float a = smoothstep(.5,.0,d); a*=a;
      gl_FragColor = vec4(vC*2.2, a); }`,
  });
  scene.add(new THREE.Points(ffGeo, ffMat));
}

// ---------------- post ----------------
const composer = new EffectComposer(renderer);
composer.setPixelRatio(1);
composer.setSize(W, H);
composer.addPass(new RenderPass(scene, camera));
const bloom = new UnrealBloomPass(new THREE.Vector2(W, H), 0.6, 0.35, 0.92);
composer.addPass(bloom);
composer.addPass(new OutputPass());
const grade = new ShaderPass({
  uniforms: { tDiffuse: { value: null }, t: { value: 0 }, flash: { value: 0 }, ca: { value: 0 } },
  vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy,0.,1.); }`,
  fragmentShader: `uniform sampler2D tDiffuse; uniform float t; uniform float flash; uniform float ca; varying vec2 vUv;
    float hash(vec2 p){ return fract(sin(dot(p, vec2(12.9898,78.233)) + t*91.7)*43758.5453); }
    void main(){
      vec2 d = vUv - .5; float r = dot(d,d);
      float k = (0.0015 + ca) * r * 4.0;
      vec3 c = vec3(texture2D(tDiffuse, vUv + d*k).r, texture2D(tDiffuse, vUv).g, texture2D(tDiffuse, vUv - d*k).b);
      c *= 1.0 - r*1.1;
      c += (hash(vUv*vec2(1920.,1080.)) - .5) * 0.035;
      c += vec3(1.0,0.5,0.8) * flash;
      gl_FragColor = vec4(c,1.);
    }`,
});
composer.addPass(grade);

// ---------------- camera path ----------------
const keys = [ // time, position, target, fov
  [0.0, [0.0, 5.5, 34], [-14, 52, -300], 46],
  [2.2, [0.0, 4.2, 26], [-6, 14, -160], 44],
  [3.6, [3.5, 2.6, 15], [0.6, 2.4, 0], 40],
  [5.6, [6.0, 2.2, 9.0], [0.0, 1.9, 0.4], 38],
  [7.6, [-4.8, 1.6, 7.0], [0.2, 1.7, 0.2], 36],
  [9.2, [-2.6, 1.55, 4.9], [-0.6, 1.75, 0.8], 33],
  [10.0, [-2.3, 1.5, 4.5], [-0.7, 1.8, 0.9], 32],
];
const pc = new THREE.CatmullRomCurve3(keys.map(k => new THREE.Vector3(...k[1])), false, 'centripetal');
const tc = new THREE.CatmullRomCurve3(keys.map(k => new THREE.Vector3(...k[2])), false, 'centripetal');
function camAt(t) {
  let i = 0; while (i < keys.length - 2 && t > keys[i + 1][0]) i++;
  const [t0, , , f0] = keys[i], [t1, , , f1] = keys[i + 1];
  const local = (t - t0) / (t1 - t0);
  const e = i === 0 ? easeIO(local) : local;
  const u = (i + e) / (keys.length - 1);
  return { p: pc.getPoint(clamp(u)), q: tc.getPoint(clamp(u)), fov: f0 + (f1 - f0) * smooth(local) };
}

// ---------------- lyrics ----------------
function mkLine(el, parts) {
  el.innerHTML = '';
  return parts.map(([txt, b]) => { const s = document.createElement('span'); s.textContent = txt; if (txt === ' ') s.style.width = '40px'; el.appendChild(s); return { s, t: b * BEAT }; });
}
const line1 = mkLine(document.getElementById('lyric'), [['跟', 4], ['我', 4.5], ['跳', 5], [' ', 5], ['跳', 6.5], ['進', 7], ['熱', 7.5], ['帶', 8], ['時', 8.5], ['差', 9.5]]);
const line2 = mkLine(document.getElementById('lyric2'), [['Oh', 12], ['-', 12.25], ['eh', 12.5], ['-', 12.75], ['oh', 13], [' ', 13], ['時', 14], ['差', 14.5]]);
const lyr1 = document.getElementById('lyric'), lyr2 = document.getElementById('lyric2');
const cap = document.getElementById('cap'), title = document.getElementById('title');
function lineAt(line, el, t, tOut) {
  el.style.opacity = 1 - smooth((t - tOut) / 0.25);
  el.style.transform = `translateY(${-smooth((t - tOut) / 0.25) * 30}px)`;
  for (const { s, t: ts } of line) {
    const p = clamp((t - ts) / 0.14);
    const pop = p < 1 ? 0.8 + 0.35 * Math.sin(p * Math.PI * 0.75) : 1.0 + 0.12 * Math.exp(-(t - ts - 0.14) * 9);
    s.style.opacity = p;
    s.style.transform = `translateY(${(1 - p) * 26}px) scale(${pop})`;
    s.className = p > 0 ? 'on' : '';
  }
}

// ---------------- frame ----------------
const kickEnv = (t) => {
  if (t < DROP || t >= STOP) return 0;
  const b = Math.floor(t / BEAT) * BEAT; return Math.exp(-(t - b) / 0.11);
};
const neonLevel = (t) => {
  if (t < DROP - 0.25) return 0.0;
  if (t >= STOP) return 0.25 + 0.75 * Math.exp(-(t - STOP) * 4);
  const f = t - (DROP - 0.25);
  if (f < 0.55) { const flick = [1, 0, 1, 1, 0, 0, 1, 0, 1, 1, 1]; return flick[Math.floor(f / 0.05)] ? 1 : 0.05; }
  return 1;
};

// renderAt 現在是 async（Awaluz7 的 SVG 要先解碼）；render.js 的 page.evaluate 會等它畫完
window.renderAt = async function (t) {
  const k = kickEnv(t), nl = neonLevel(t);
  starMat.uniforms.t.value = t;
  oceanMat.uniforms.t.value = t + 3;
  oceanMat.uniforms.neon.value = nl * (0.8 + 0.4 * k);

  const c = camAt(t);
  const shake = k * 0.025;
  camera.position.copy(c.p).add(new THREE.Vector3(Math.sin(t * 61) * shake, Math.cos(t * 47) * shake, 0));
  camera.fov = c.fov - k * 0.9 + (t > DROP && t < DROP + 0.4 ? (1 - (t - DROP) / 0.4) * 4 : 0);
  camera.updateProjectionMatrix();
  camera.lookAt(c.q);

  const bright = nl * (1.0 + 0.55 * k);
  signMat.color.setScalar(0.08 + bright * 1.05);
  subMat.color.setScalar(0.08 + (t > DROP + 0.4 ? bright : nl * 0.4) * 1.0);
  neonLight.intensity = bright * 18;
  cyanLight.intensity = (t > DROP + 0.4 ? bright : 0) * 10;

  for (const p of palms) { p.crown.rotation.z = Math.sin(t * 0.9 + p.phase) * 0.05; p.crown.rotation.x = Math.cos(t * 0.7 + p.phase) * 0.04; }

  // Awaluz7：看板只轉水平角度面向鏡頭
  awPivot.rotation.y = Math.atan2(camera.position.x - awPivot.position.x, camera.position.z - awPivot.position.z);
  await drawAwaluz(t, k);

  // fireflies
  const pa = ffGeo.attributes.position;
  for (let i = 0; i < FF; i++) {
    const f = ffBase[i]; const life = ((t * f.sp + f.off) % 6);
    pa.setXYZ(i, f.x + Math.sin(t * 0.7 + f.w) * 0.6, 0.2 + life * 1.1, f.z + Math.cos(t * 0.5 + f.w) * 0.6);
  }
  pa.needsUpdate = true;
  ffMat.uniforms.pulse.value = k;

  bloom.strength = 0.55 + k * 0.25 + (t > DROP - 0.05 && t < DROP + 0.25 ? 0.5 : 0);
  grade.uniforms.t.value = t;
  grade.uniforms.flash.value = t >= DROP && t < DROP + 0.18 ? (1 - (t - DROP) / 0.18) * 0.35 : 0;
  grade.uniforms.ca.value = k * 0.004;

  // overlays
  cap.style.opacity = smooth(t / 0.6) * (1 - smooth((t - 1.9) / 0.4));
  cap.style.transform = `translateX(${-t * 6}px)`;
  lineAt(line1, lyr1, t, 11.6 * BEAT);
  lineAt(line2, lyr2, t, STOP);
  lyr2.style.visibility = t > 11.5 * BEAT ? 'visible' : 'hidden';
  lyr1.style.visibility = t < 11.9 * BEAT ? 'visible' : 'hidden';
  const tp = smooth((t - STOP) / 0.3);
  title.style.opacity = tp;
  title.style.transform = `scale(${1.12 - 0.12 * smooth((t - STOP) / 0.6)})`;

  composer.render();
};
window.ready = true;
