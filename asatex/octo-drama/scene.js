// ===== 以下沿用 tropical-jetlag/scene.js 的夜晚海灘（天空、星星、月亮、海、沙灘、椰子樹、螢火蟲、後製）=====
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
      c += vec3(1.0,0.86,0.65) * (pow(sp, 900.0)*1.4 + pow(sp, 160.0)*0.22 + pow(sp, 25.0)*0.03);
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


// ===== 〈螢火蟲罐〉章魚家族演戲範例：走位、互動、一段劇情（10 秒）=====
// 角色一律用標準畫法：awaluz7()（awaluz7.js）、aw7family()（family.js），每格畫成 SVG → canvas → 3D 看板。
scene.fog.density = 0.006;

// 舞台：原場景這一帶沙比海面低（角色會站在水裡），墊一塊乾沙丘；靠海那側往下斜入水
{
  const g = new THREE.PlaneGeometry(40, 16, 160, 64);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i);          // 旋轉後 世界 z = 4 - y
    const z = 4 - y;
    const edge = smooth((z + 0.9) / 1.6);           // z<-0.9 入水、z>0.7 平地
    p.setZ(i, -0.45 + 0.47 * edge + Math.sin(x * 0.6 + z * 0.4) * 0.025 * edge + Math.sin(x * 1.7) * 0.01);
  }
  g.computeVertexNormals();
  const dune = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: 0x9a6a62, roughness: 1 }));
  dune.rotation.x = -Math.PI / 2; dune.position.set(0, 0, 4);
  scene.add(dune);
}
// 腳底陰影（接地感）
const shadowTex = (() => {
  const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d');
  const g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(20,6,30,.65)'); g.addColorStop(1, 'rgba(20,6,30,0)');
  x.fillStyle = g; x.fillRect(0, 0, 128, 128); return new THREE.CanvasTexture(c);
})();
function addShadow(w) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, w * 0.45), new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false }));
  m.rotation.x = -Math.PI / 2; scene.add(m); return m;
}

const K = 2.5 / 1120;            // 公尺／SVG 單位（跟熱帶時差的 Awaluz7 同比例）
const ACT_PX = 768;
function makeActor({ vb, feet, scale = 1, x = 0, z = 0 }) {
  const c = document.createElement('canvas'); c.width = c.height = ACT_PX;
  const ctx = c.getContext('2d');
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
  const size = vb[2] * K * scale;
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(size, size), new THREE.MeshBasicMaterial({
    map: tex, transparent: true, alphaTest: 0.02, side: THREE.DoubleSide, color: new THREE.Color(0.9, 0.88, 0.92), toneMapped: false }));
  mesh.position.y = size * ((feet - vb[1]) / vb[3] - 0.5);   // 腳底對齊 pivot
  const body = new THREE.Group(); body.add(mesh);             // body：縮放／傾斜都以腳底為中心
  const pivot = new THREE.Group(); pivot.add(body); pivot.position.set(x, 0, z);
  scene.add(pivot);
  const shadow = addShadow(size * 0.62);
  return {
    pivot, body, shadow,
    async draw(inner) {
      const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${ACT_PX}" height="${ACT_PX}" viewBox="${vb.join(' ')}">${inner}</svg>`;
      const img = new Image(); img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
      await img.decode();
      ctx.clearRect(0, 0, ACT_PX, ACT_PX); ctx.drawImage(img, 0, 0, ACT_PX, ACT_PX); tex.needsUpdate = true;
    },
  };
}
const cast = {
  aw:      makeActor({ vb: [-420, -360, 840, 840], feet: 316, scale: 1.0 }),
  calmar:  makeActor({ vb: [-420, -500, 840, 840], feet: 306, scale: 0.9 }),
  sereno:  makeActor({ vb: [-470, -480, 940, 940], feet: 294, scale: 0.9 }),
  aire:    makeActor({ vb: [-560, -580, 1100, 1100], feet: 481, scale: 0.66 }),
  scallop: makeActor({ vb: [-330, -280, 660, 660], feet: 245, scale: 0.5 }),
};

// ---------- 道具：螢火蟲罐 ----------
const JAR = new THREE.Vector3(1.08, 0, 2.3);   // 在 Awaluz7 和小卷中間、往前一步，吐氣那段鏡頭看得到
const jar = new THREE.Group(); jar.position.copy(JAR); scene.add(jar);
{
  const glass = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.22, 0.5, 40, 1, true),
    new THREE.MeshPhysicalMaterial({ color: 0xd8ecff, transparent: true, opacity: 0.28, roughness: 0.05, side: THREE.DoubleSide, depthWrite: false }));
  glass.position.y = 0.25; jar.add(glass);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.018, 8, 40), new THREE.MeshStandardMaterial({ color: 0xe8f4ff, roughness: .2 }));
  rim.rotation.x = Math.PI / 2; rim.position.y = 0.5; jar.add(rim);
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.02, 40), new THREE.MeshStandardMaterial({ color: 0xbcd6ee, transparent: true, opacity: .5 }));
  base.position.y = 0.01; jar.add(base);
}
const jarGlow = new THREE.Mesh(new THREE.SphereGeometry(0.17, 24, 16),
  new THREE.MeshBasicMaterial({ color: 0xffd27a, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }));
jarGlow.position.y = 0.25; jar.add(jarGlow);
const jarLight = new THREE.PointLight(0xffc870, 0, 7, 1.6); jarLight.position.set(0, 0.5, 0.25); jar.add(jarLight);

// 罐子裡的 12 隻螢火蟲
const JF = 12, jfSeed = [];
for (let i = 0; i < JF; i++) jfSeed.push({ a: rand() * 6.28, r: 0.05 + rand() * 0.11, y: 0.08 + rand() * 0.36, w: 1 + rand() * 2, d: rand() });
const jfGeo = new THREE.BufferGeometry();
jfGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(JF * 3), 3));
jfGeo.setAttribute('lit', new THREE.BufferAttribute(new Float32Array(JF), 1));
const jfMat = new THREE.ShaderMaterial({
  transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
  vertexShader: `attribute float lit; varying float vL; void main(){ vL = lit; vec4 mv = modelViewMatrix*vec4(position,1.);
    gl_PointSize = (95.0 * lit) / -mv.z; gl_Position = projectionMatrix*mv; }`,
  fragmentShader: `varying float vL; void main(){ float d = length(gl_PointCoord-.5); float a = smoothstep(.5,.0,d); a*=a;
    gl_FragColor = vec4(vec3(1.0,0.85,0.45)*2.4, a*vL); }`,
});
scene.add(new THREE.Points(jfGeo, jfMat));

// ---------- 劇本時間表 ----------
// 規則（3 秒內講完）：慢慢吐一口氣，螢火蟲就醒一隻。小卷太急 → 失敗；家人來了一起慢慢吐 → 全亮。
const T = { blowIn: 0.5, blowOut: 1.15, blowEnd: 1.55, wave: 5.0, inhale: 6.1, exhale: 7.0, lit: 8.5, end: 10 };
const easeInOut = (u) => smooth(u);
// 走路：x 從 x0 走到 x1，一跳一跳（hz 每秒幾跳）
function walk(t, t0, t1, x0, x1, hz = 2.4) {
  const u = clamp((t - t0) / (t1 - t0));
  const moving = t > t0 && t < t1;
  const ph = (t - t0) * hz;
  const hop = moving ? Math.abs(Math.sin(ph * Math.PI)) : 0;
  return { x: x0 + (x1 - x0) * (u < 1 ? u : 1), hop, moving, ph, u };
}
// 呼吸段：大家一起吸 → 一起慢慢吐
function breath(t) {
  if (t >= T.inhale && t < T.exhale) return { state: 'in', fill: 0.3 + 0.7 * smooth((t - T.inhale) / (T.exhale - T.inhale)) };
  if (t >= T.exhale && t < T.lit) return { state: 'out', fill: 1 - smooth((t - T.exhale) / (T.lit - T.exhale)) * 0.8 };
  return null;
}
const happyHop = (t, delay, h = 0.25) => { const u = (t - T.lit - delay) / 0.45; return u > 0 && u < 2 ? Math.abs(Math.sin(u * Math.PI)) * h * (u < 1 ? 1 : 0.5) : 0; };

function actAwaluz(t) {
  const w = walk(t, 2.3, 5.0, -5.2, 0.42);
  const a = cast.aw;
  a.pivot.position.set(w.x, w.hop * 0.16, 1.45);
  let state = 'happy', pose = w.moving ? aw7Tween('crouch', 'jump', w.hop) : AW7_POSES.idle, fill;
  if (t >= T.wave && t < T.inhale) { state = 'happy'; pose = aw7Tween('idle', 'wave', smooth((t - T.wave) / 0.3)); }
  const b = breath(t);
  if (b) { state = b.state; fill = b.fill; pose = b.state === 'in' ? aw7Tween('idle', 'stretch', smooth((t - T.inhale) / 0.9)) : aw7Tween('stretch', 'sit', smooth((t - T.exhale) / 1.4)); }
  if (t >= T.lit) { state = 'happy'; const h = happyHop(t, 0.1); pose = aw7Tween('sit', 'jump', h * 4); a.pivot.position.y = h; }
  pose = { ...pose, a0: [...pose.a0], curl: [...pose.curl], len: [...pose.len] };
  if (t >= T.wave && t < T.inhale) pose.rot += 6 * Math.sin((t - T.wave) * 9);  // 揮手時身體跟著晃
  a.body.rotation.z = (t >= T.wave && t < T.inhale) ? -0.06 : 0;             // 往小卷那邊靠
  return a.draw(awaluz7({ state, pose, fill, f: t * 30, lively: w.moving ? 1.6 : 1 }));
}
function actFamily(who, t, start, x0, x1, z, delay) {
  const a = cast[who];
  const w = walk(t, start, start + 2.7, x0, x1, 2.0 + delay);
  const glide = who === 'sereno';                           // 軟絲用滑的（鰭在擺），小烏賊用跳的
  a.pivot.position.set(w.x, w.hop * (glide ? 0.04 : 0.13), z);
  a.body.scale.set(1 + w.hop * 0.05, 1 - w.hop * 0.06, 1);
  let state = 'ready', fill = 0.5;
  const b = breath(t);
  if (b) { state = b.state; fill = b.fill; a.body.scale.set(1 + (fill - 0.5) * 0.06, 1 + (fill - 0.5) * 0.08, 1); }
  if (t >= T.lit) a.pivot.position.y = happyHop(t, delay * 0.25 + 0.2, 0.2);
  a.body.rotation.z = w.moving ? Math.sin(w.ph * Math.PI) * 0.05 : 0;
  return a.draw(aw7family({ who, state, fill, f: t * 30, lively: w.moving ? 1.8 : 1 }));
}
function actAire(t) {
  const a = cast.aire;
  a.pivot.position.set(1.72, 0, 1.45);
  let state = 'ready', fill = 0.5, droop = 0, lean = 0;
  if (t >= T.blowIn && t < T.blowOut) { state = 'in'; fill = 0.5 + 0.5 * smooth((t - T.blowIn) / 0.5); }      // 深吸一大口
  else if (t >= T.blowOut && t < T.blowEnd) { state = 'out'; fill = 0.2; lean = 0.12; }                          // 用力「呼——」吹罐子
  else if (t >= T.blowEnd && t < 4.4) { droop = smooth((t - T.blowEnd) / 0.5); }                                  // 沒反應，垂頭
  else if (t >= 4.4 && t < T.inhale) { droop = 1 - smooth((t - 4.4) / 0.4); lean = -0.1 * smooth((t - 4.4) / 0.4); } // 聽到家人來，轉向左邊
  const b = breath(t);
  if (b) { state = b.state; fill = b.fill; lean = 0; }
  a.body.rotation.z = lean + droop * 0.08;
  a.body.scale.set(1 + droop * 0.04, 1 - droop * 0.1, 1);
  if (t >= 5.3 && t < 5.75) a.pivot.position.y = Math.sin((t - 5.3) / 0.45 * Math.PI) * 0.12;   // 被揮手，小跳一下回應
  if (t >= T.lit) a.pivot.position.y = happyHop(t, 0, 0.4);                                       // 最高興，跳最高
  return a.draw(aw7family({ who: 'aire', state, fill, f: t * 30, lively: droop > 0.5 ? 0.6 : 1.2 }));
}
function actScallop(t) {
  const a = cast.scallop;
  a.pivot.position.set(1.55, 0, 2.6);
  const b = breath(t);
  const fill = t < T.exhale ? 0.15 : 0.15 + 0.85 * smooth((t - T.exhale) / 1.2);   // 大家吐氣時，扇貝慢慢打開
  return a.draw(aw7family({ who: 'scallop', state: b ? b.state : 'ready', fill, f: t * 30 }));
}
// 罐子亮幾隻
function litCount(t) {
  if (t >= 1.3 && t < 1.75) return 0.6 * Math.sin((t - 1.3) / 0.45 * Math.PI);   // 小卷太用力：閃一下就熄
  if (t < T.exhale) return 0;
  return JF * smooth((t - T.exhale) / (T.lit - T.exhale));
}

// ---------- 鏡頭（時間、位置、看哪裡、FOV）----------
const keys = [
  [0.0, [3.3, 1.25, 6.6], [1.5, 0.65, 1.5], 36],
  [2.3, [2.6, 1.25, 6.4], [1.2, 0.65, 1.5], 36],
  [4.0, [-1.0, 1.5, 7.4], [-1.4, 0.8, 1.3], 40],
  [5.6, [0.6, 1.3, 6.1], [0.5, 0.8, 1.45], 36],
  [7.4, [0.8, 1.45, 6.3], [0.75, 0.6, 1.8], 36],
  [8.7, [0.8, 1.5, 6.6], [0.8, 1.2, 1.0], 40],
  [10.0, [0.7, 1.9, 7.4], [0.8, 2.6, -2.0], 46],
];
const pc = new THREE.CatmullRomCurve3(keys.map(k => new THREE.Vector3(...k[1])), false, 'centripetal');
const tc = new THREE.CatmullRomCurve3(keys.map(k => new THREE.Vector3(...k[2])), false, 'centripetal');
function camAt(t) {
  let i = 0; while (i < keys.length - 2 && t > keys[i + 1][0]) i++;
  const [t0, , , f0] = keys[i], [t1, , , f1] = keys[i + 1];
  const local = clamp((t - t0) / (t1 - t0));
  const u = (i + local) / (keys.length - 1);
  return { p: pc.getPoint(clamp(u)), q: tc.getPoint(clamp(u)), fov: f0 + (f1 - f0) * smooth(local) };
}

// ---------- 字幕 ----------
const cap = document.getElementById('cap'), hud = document.getElementById('hud'), endc = document.getElementById('end');
const fadeWin = (t, a, b, f = 0.3) => smooth((t - a) / f) * (1 - smooth((t - b) / f));

window.renderAt = async function (t) {
  const c = camAt(t);
  camera.position.copy(c.p); camera.fov = c.fov; camera.updateProjectionMatrix(); camera.lookAt(c.q);
  starMat.uniforms.t.value = t; oceanMat.uniforms.t.value = t + 3; oceanMat.uniforms.neon.value = 0;
  for (const p of palms) { p.crown.rotation.z = Math.sin(t * 0.9 + p.phase) * 0.05; p.crown.rotation.x = Math.cos(t * 0.7 + p.phase) * 0.04; }

  // 演員：看板只轉水平角度面向鏡頭
  await Promise.all([
    actAwaluz(t),
    actFamily('calmar', t, 2.6, -6.2, -0.32, 1.25, 0.0),
    actFamily('sereno', t, 2.9, -7.0, -1.1, 1.1, 0.4),
    actAire(t), actScallop(t),
  ]);
  for (const a of Object.values(cast)) {
    a.pivot.rotation.y = Math.atan2(camera.position.x - a.pivot.position.x, camera.position.z - a.pivot.position.z);
    a.shadow.position.set(a.pivot.position.x, 0.035, a.pivot.position.z + 0.02);
    const s = 1 - Math.min(0.5, a.pivot.position.y * 1.5);    // 跳起來時影子變小變淡
    a.shadow.scale.setScalar(s); a.shadow.material.opacity = s;
  }

  // 罐子與螢火蟲
  const n = litCount(t), fly = clamp((t - T.lit) / 1.5);
  const pa = jfGeo.attributes.position, la = jfGeo.attributes.lit;
  for (let i = 0; i < JF; i++) {
    const s = jfSeed[i];
    const on = n < 1 ? (i === 0 ? n : 0) : clamp(n - i);  // 第 i 隻在 n 超過 i 時亮（閃一下時只有第一隻）
    const ang = s.a + t * s.w;
    const out = clamp((t - T.lit - s.d * 0.6) / 1.4);    // 飛出罐子、繞圈往上
    const R = s.r + out * out * (0.6 + s.d * 1.4), Y = s.y + out * out * (2.5 + s.d * 3.5);
    pa.setXYZ(i, JAR.x + Math.cos(ang) * R, Y + Math.sin(t * 3 + i) * 0.02, JAR.z + Math.sin(ang) * R);
    la.setX(i, on * (0.75 + 0.25 * Math.sin(t * 7 + i * 2)));
  }
  pa.needsUpdate = true; la.needsUpdate = true;
  const glow = clamp(n / JF) * (1 - fly * 0.6);
  jarGlow.material.opacity = glow * 0.55 + (n > 0 && n < 1 ? n * 0.3 : 0);
  jarLight.intensity = glow * 9 + (n > 0 && n < 1 ? n * 3 : 0);

  // 背景螢火蟲：結尾整片海灘一起醒來
  ffMat.uniforms.pulse.value = -1.8 * (1 - smooth((t - T.lit - 0.2) / 1.2));
  const fp = ffGeo.attributes.position;
  for (let i = 0; i < FF; i++) { const f = ffBase[i]; const life = ((t * f.sp + f.off) % 6); fp.setXYZ(i, f.x + Math.sin(t * 0.7 + f.w) * 0.6, 0.2 + life * 1.1, f.z + Math.cos(t * 0.5 + f.w) * 0.6); }
  fp.needsUpdate = true;

  bloom.strength = 0.38 + glow * 0.3;
  grade.uniforms.t.value = t; grade.uniforms.flash.value = 0; grade.uniforms.ca.value = 0;

  // 字幕
  cap.style.opacity = fadeWin(t, 0.15, 2.6);
  hud.textContent = t < T.exhale ? '一起吸——' : '慢慢吐——';
  hud.style.opacity = fadeWin(t, T.inhale, T.lit - 0.1, 0.2);
  endc.style.opacity = smooth((t - 8.9) / 0.5);
  composer.render();
};
window.ready = true;
