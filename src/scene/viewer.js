// Trình dựng cảnh 3D giải phẫu sử dụng Three.js, đổ bóng vật lý và chọn mảnh bằng GPU
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { ShaderPass } from 'three/examples/jsm/postprocessing/ShaderPass.js';
import { SMAAPass } from 'three/examples/jsm/postprocessing/SMAAPass.js';

import {
  HE_CO_QUAN,
  docManhHinhHoc,
  taiTatCaGoiHinhHoc,
} from '../data/anatomy.js';
import {
  BoDieuPhoiTachLop,
  CHIEU_CAO_TAM_CO_THE,
  bamTatDinh,
  lamMuotBac5,
  tinhGiaiDoanTach,
} from './choreographer.js';

const HUONG_GOC_NHIN = {
  'three-quarter': new THREE.Vector3(0.42, 0.08, 1).normalize(),
  front: new THREE.Vector3(0, 0.03, 1).normalize(),
  side: new THREE.Vector3(1, 0.03, 0).normalize(),
  back: new THREE.Vector3(0, 0.03, -1).normalize(),
};

const CAO_KHUNG_CO_THE = 1.78;
const RONG_KHUNG_CO_THE = 0.7;
const TAM_CO_THE = new THREE.Vector3(0, CHIEU_CAO_TAM_CO_THE - 0.02, 0);
const THOI_LUONG_DIEN_HOAT = 12;
const THOI_LUONG_MO_MAN = 2.8;
const MAU_CHON_MAC_DINH = new THREE.Color('#0fb891');

const lamMuotBac3 = (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);

class BoDieuKhienMayQuay {
  constructor(canvas, fov = 33) {
    this.camera = new THREE.PerspectiveCamera(fov, 1, 0.02, 80);
    this.controls = new OrbitControls(this.camera, canvas);
    this.flight = null;
    this.width = 1;
    this.height = 1;
    this.offsetX = 0;
    this.offsetY = 0;
    this.tmpPosition = new THREE.Vector3();
    this.tmpTarget = new THREE.Vector3();

    const c = this.controls;
    c.enableDamping = true;
    c.dampingFactor = 0.07;
    c.enablePan = false;
    c.minDistance = 0.35;
    c.maxDistance = 14;
    c.minPolarAngle = 0.2;
    c.maxPolarAngle = Math.PI - 0.32;
    c.autoRotateSpeed = 0.55;
    c.target.copy(TAM_CO_THE);
    c.addEventListener('start', () => this.cancelFlight());
  }

  get target() {
    return this.controls.target;
  }

  setViewport(w, h, nudgeX, nudgeY) {
    this.width = Math.max(1, w);
    this.height = Math.max(1, h);
    this.offsetX = -nudgeX * this.width;
    this.offsetY = nudgeY * this.height;
    this.camera.aspect = this.width / this.height;
    this.applyViewOffset();
    this.camera.updateProjectionMatrix();
  }

  focusPixel(x, y) {
    this.camera.setViewOffset(this.width, this.height, this.offsetX + x, this.offsetY + y, 1, 1);
  }

  applyViewOffset() {
    this.camera.setViewOffset(this.width, this.height, this.offsetX, this.offsetY, this.width, this.height);
  }

  fitDistance(w, h, d, margin) {
    const halfFov = THREE.MathUtils.degToRad(this.camera.fov / 2);
    const distH = h / 2 / Math.tan(halfFov);
    const distW = w / 2 / (Math.tan(halfFov) * this.camera.aspect);
    return Math.max(distH, distW) * margin + d / 2;
  }

  bodyFraming(view, margin = 1.12) {
    const dist = this.fitDistance(RONG_KHUNG_CO_THE, CAO_KHUNG_CO_THE, 0.3, margin);
    const target = TAM_CO_THE.clone();
    return {
      position: target.clone().addScaledVector(HUONG_GOC_NHIN[view] ?? HUONG_GOC_NHIN['three-quarter'], dist),
      target,
    };
  }

  sheetFraming(w, h, centerY, insets, margin = 1.12) {
    const { width, height } = this;
    const availW = Math.max(0.2, (width - insets.left - insets.right) / width);
    const availH = Math.max(0.2, (height - insets.top - insets.bottom) / height);
    const tanHalf = Math.tan(THREE.MathUtils.degToRad(this.camera.fov / 2));
    const dist =
      Math.max(
        Math.max(h, 0.6) / 2 / (tanHalf * availH),
        Math.max(w, 0.6) / 2 / (tanHalf * this.camera.aspect * availW)
      ) *
        margin +
      0.05;
    const shiftX = (insets.left - insets.right) / 2 + this.offsetX;
    const shiftY = (insets.bottom - insets.top) / 2 - this.offsetY;
    const scale = (2 * dist * tanHalf) / height;
    const target = new THREE.Vector3(-shiftX * scale, centerY - shiftY * scale, 0);
    return {
      position: target.clone().addScaledVector(HUONG_GOC_NHIN.front, dist),
      target,
    };
  }

  boxFraming(box, margin = 1.6) {
    const size = box.getSize(new THREE.Vector3());
    const center = box.getCenter(new THREE.Vector3());
    const dir = this.camera.position.clone().sub(this.controls.target).normalize();
    if (dir.lengthSq() < 1e-6) dir.copy(HUONG_GOC_NHIN['three-quarter']);
    const radius = Math.max(size.length() * 0.5, 0.05);
    const dist = this.fitDistance(radius * 2, radius * 2, 0, margin);
    return {
      position: center.clone().addScaledVector(dir, Math.max(dist, this.controls.minDistance * 1.2)),
      target: center,
    };
  }

  flyTo(pose, duration = 0.9) {
    if (duration <= 0) {
      this.camera.position.copy(pose.position);
      this.controls.target.copy(pose.target);
      this.flight = null;
      this.controls.update();
      return;
    }
    this.flight = {
      fromPosition: this.camera.position.clone(),
      fromTarget: this.controls.target.clone(),
      toPosition: pose.position.clone(),
      toTarget: pose.target.clone(),
      duration,
      elapsed: 0,
    };
  }

  get flying() {
    return this.flight !== null;
  }

  cancelFlight() {
    this.flight = null;
  }

  update(dt) {
    let moved = false;
    const f = this.flight;
    if (f) {
      f.elapsed += dt;
      const k = lamMuotBac3(Math.min(1, f.elapsed / f.duration));
      this.tmpPosition.lerpVectors(f.fromPosition, f.toPosition, k);
      this.tmpTarget.lerpVectors(f.fromTarget, f.toTarget, k);
      this.camera.position.copy(this.tmpPosition);
      this.controls.target.copy(this.tmpTarget);
      if (f.elapsed >= f.duration) this.flight = null;
      moved = true;
    }
    if (this.controls.update(dt)) moved = true;
    return moved;
  }

  dispose() {
    this.controls.dispose();
  }
}

// Đoạn shader tùy biến dịch chuyển và xoay từng mảnh giải phẫu trên GPU
const SHADER_VERTEX_HEADER = `
attribute float partIndex;
uniform sampler2D uCenters;
uniform sampler2D uState0;
uniform sampler2D uState1;
uniform sampler2D uState2;
uniform float uStateWidth;
varying float vAlpha;
varying float vSelected;
varying float vHover;
varying float vTint;
vec3 xoayGiaiPhau(vec3 v, vec3 axis, float c, float s) {
  return v * c + cross(axis, v) * s + axis * dot(axis, v) * (1.0 - c);
}
`;

const SHADER_VERTEX_SAMPLE = `
vec2 gpUv = vec2((partIndex + 0.5) / uStateWidth, 0.5);
vec4 gpS0 = texture2D(uState0, gpUv);
vec4 gpS1 = texture2D(uState1, gpUv);
vec4 gpS2 = texture2D(uState2, gpUv);
vec3 gpCenter = texture2D(uCenters, gpUv).xyz;
vec3 gpAxis = gpS1.xyz;
float gpCos = cos(gpS1.w);
float gpSin = sin(gpS1.w);
`;

const SHADER_VERTEX_NORMAL = `
vec3 objectNormal = xoayGiaiPhau(normal, gpAxis, gpCos, gpSin);
#ifdef USE_TANGENT
vec3 objectTangent = vec3(tangent.xyz);
#endif
`;

const SHADER_VERTEX_POS = `
vec3 transformed = gpCenter + xoayGiaiPhau(position - gpCenter, gpAxis, gpCos, gpSin) * gpS2.x + gpS0.xyz;
vAlpha = gpS0.w;
vSelected = gpS2.y;
vHover = gpS2.z;
vTint = gpS2.w;
`;

function chènShaderDinh(src, coPhapTuyen) {
  let out = SHADER_VERTEX_HEADER + src;
  if (coPhapTuyen) {
    out = out.replace('#include <beginnormal_vertex>', SHADER_VERTEX_SAMPLE + SHADER_VERTEX_NORMAL);
    out = out.replace('#include <begin_vertex>', SHADER_VERTEX_POS);
  } else {
    out = out.replace('#include <begin_vertex>', SHADER_VERTEX_SAMPLE + SHADER_VERTEX_POS);
  }
  return out;
}

const SHADER_FRAG_HEADER = `
varying float vAlpha;
varying float vSelected;
varying float vHover;
varying float vTint;
uniform float uTime;
uniform float uDim;
uniform vec3 uSelectColor;
`;

const SHADER_FRAG_GHOST_UNI = `
uniform float uGhost;
uniform vec3 uGhostTint;
`;

const SHADER_FRAG_CLIP = `
#include <clipping_planes_fragment>
if (vAlpha < 0.004) discard;
float gpKeep = vAlpha * (1.0 - uDim * (1.0 - max(vSelected, vHover)) * 0.62);
if (gpKeep < 0.996) {
  float gpNoise = fract(52.9829189 * fract(0.06711056 * gl_FragCoord.x + 0.00583715 * gl_FragCoord.y));
  if (gpKeep < gpNoise) discard;
}
`;

const SHADER_FRAG_COLOR = `
#include <color_fragment>
diffuseColor.rgb *= 1.0 + vTint;
float gpDim = uDim * (1.0 - max(vSelected, vHover * 0.5));
float gpLum = dot(diffuseColor.rgb, vec3(0.299, 0.587, 0.114));
diffuseColor.rgb = mix(diffuseColor.rgb, vec3(gpLum), gpDim * 0.45) * (1.0 - gpDim * 0.35);
diffuseColor.rgb += vHover * 0.16;
`;

const SHADER_FRAG_EMISSIVE = `
#include <emissivemap_fragment>
totalEmissiveRadiance += vSelected * uSelectColor * (0.28 + 0.16 * sin(uTime * 3.5));
`;

const SHADER_FRAG_GHOST = `
#include <dithering_fragment>
{
  vec3 gpView = normalize(vViewPosition);
  float gpFresnel = pow(1.0 - clamp(dot(gpView, normal), 0.0, 1.0), 2.6);
  vec3 gpGhostColor = uGhostTint * (0.10 + 0.55 * gpFresnel);
  gl_FragColor.rgb = mix(gl_FragColor.rgb, gpGhostColor, uGhost);
  gl_FragColor.a = mix(gl_FragColor.a, mix(0.04, 0.38, gpFresnel), uGhost) * vAlpha;
}
`;

function chenShaderManh(src, laLopDaMo) {
  let out = SHADER_FRAG_HEADER + (laLopDaMo ? SHADER_FRAG_GHOST_UNI : '') + src;
  out = out.replace('#include <clipping_planes_fragment>', SHADER_FRAG_CLIP);
  out = out.replace('#include <color_fragment>', SHADER_FRAG_COLOR);
  out = out.replace('#include <emissivemap_fragment>', SHADER_FRAG_EMISSIVE);
  if (laLopDaMo) out = out.replace('#include <dithering_fragment>', SHADER_FRAG_GHOST);
  return out;
}

const PICK_VERT = chènShaderDinh(
  `varying float vId;
void main() {
  #include <begin_vertex>
  vId = partIndex + 1.0;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(transformed, 1.0);
}`,
  false
);

const PICK_FRAG = `
varying float vAlpha;
varying float vId;
void main() {
  if (vAlpha < 0.5) discard;
  float r = mod(vId, 256.0);
  float g = mod(floor(vId / 256.0), 256.0);
  float b = floor(vId / 65536.0);
  gl_FragColor = vec4(r / 255.0, g / 255.0, b / 255.0, 1.0);
}`;

class BoChonManhGPU {
  constructor(renderer, scene, uniforms) {
    this.renderer = renderer;
    this.scene = scene;
    this.target = new THREE.WebGLRenderTarget(1, 1, { depthBuffer: true, stencilBuffer: false });
    this.pixel = new Uint8Array(4);
    this.clearColor = new THREE.Color();
    this.material = new THREE.ShaderMaterial({
      uniforms,
      vertexShader: PICK_VERT,
      fragmentShader: PICK_FRAG,
      side: THREE.DoubleSide,
    });
  }

  pick(camera, before, after, pickables, staticObjects) {
    const { renderer, scene } = this;
    const savedMats = [];
    const savedVis = [];
    for (const item of pickables) {
      if (!item.pickable()) {
        savedVis.push([item.mesh, item.mesh.visible]);
        item.mesh.visible = false;
        continue;
      }
      savedMats.push([item.mesh, item.mesh.material]);
      item.mesh.material = this.material;
    }
    for (const obj of staticObjects) {
      savedVis.push([obj, obj.visible]);
      obj.visible = false;
    }

    const oldBg = scene.background;
    const oldFog = scene.fog;
    scene.background = null;
    scene.fog = null;
    const oldShadow = renderer.shadowMap.autoUpdate;
    renderer.shadowMap.autoUpdate = false;
    const oldTarget = renderer.getRenderTarget();
    renderer.getClearColor(this.clearColor);
    const oldAlpha = renderer.getClearAlpha();

    before();
    renderer.setRenderTarget(this.target);
    renderer.setClearColor(0x000000, 1);
    renderer.clear();
    renderer.render(scene, camera);
    renderer.readRenderTargetPixels(this.target, 0, 0, 1, 1, this.pixel);
    renderer.setRenderTarget(oldTarget);
    renderer.setClearColor(this.clearColor, oldAlpha);
    after();

    renderer.shadowMap.autoUpdate = oldShadow;
    scene.background = oldBg;
    scene.fog = oldFog;
    for (const [m, mat] of savedMats) m.material = mat;
    for (const [o, vis] of savedVis) o.visible = vis;

    return this.pixel[0] + this.pixel[1] * 256 + this.pixel[2] * 65536 - 1;
  }

  dispose() {
    this.target.dispose();
    this.material.dispose();
  }
}

const VIGNETTE_SHADER = {
  uniforms: {
    tDiffuse: { value: null },
    uTime: { value: 0 },
    uResolution: { value: new THREE.Vector2(1, 1) },
    uStrength: { value: 0.45 },
  },
  vertexShader: `varying vec2 vUv;
void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
  fragmentShader: `uniform sampler2D tDiffuse;
uniform float uTime;
uniform vec2 uResolution;
uniform float uStrength;
varying vec2 vUv;
void main() {
  vec4 color = texture2D(tDiffuse, vUv);
  vec2 p = (vUv - 0.5) * vec2(1.0, 1.18);
  float vignette = smoothstep(1.08, 0.30, length(p));
  color.rgb *= mix(1.0, mix(0.72, 1.0, vignette), uStrength);
  gl_FragColor = color;
}`,
};

const DOME_VERT = `varying vec3 vWorld;
void main() { vWorld = (modelMatrix * vec4(position, 1.0)).xyz; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`;

const DOME_FRAG = `varying vec3 vWorld;
uniform vec3 uTop;
uniform vec3 uMid;
uniform vec3 uBottom;
uniform vec3 uHalo;
void main() {
  float h = vWorld.y / 30.0;
  vec3 c = mix(uMid, uTop, smoothstep(0.06, 0.95, h));
  c = mix(uBottom, c, smoothstep(-0.7, 0.06, h));
  float halo = exp(-dot(vWorld.xz, vWorld.xz) * 0.0028) * smoothstep(-0.25, 0.1, h) * (1.0 - smoothstep(0.1, 0.62, h));
  c += uHalo * halo;
  gl_FragColor = vec4(c, 1.0);
}`;

const BUI_VERT = `attribute float seed;
uniform float uTime;
uniform float uPixelRatio;
varying float vSeed;
void main() {
  vSeed = seed;
  vec3 p = position;
  float t = uTime * 0.12 + seed * 6.2831;
  p.y += sin(t) * 0.07;
  p.x += cos(t * 0.71) * 0.05;
  p.z += sin(t * 0.53 + 1.3) * 0.05;
  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  float size = (0.9 + 2.2 * fract(seed * 7.13)) * (7.0 / max(0.6, -mv.z));
  gl_PointSize = min(size, 4.5) * uPixelRatio;
  gl_Position = projectionMatrix * mv;
}`;

const BUI_FRAG = `uniform float uTime;
uniform vec3 uDotColor;
uniform float uDotAlpha;
varying float vSeed;
void main() {
  float d = length(gl_PointCoord - 0.5);
  if (d > 0.5) discard;
  float twinkle = 0.55 + 0.45 * sin(uTime * 0.9 + vSeed * 17.0);
  float a = smoothstep(0.5, 0.05, d) * twinkle;
  gl_FragColor = vec4(uDotColor, a * uDotAlpha);
}`;

export class TrinhXemGiaiPhau3D {
  constructor(options) {
    this.options = options;
    const { canvas, atlas, store, callbacks, theme = 'light' } = options;

    try {
      this.renderer = new THREE.WebGLRenderer({
        canvas,
        antialias: false,
        alpha: false,
        stencil: false,
        powerPreference: 'high-performance',
      });
    } catch (err) {
      callbacks.onError('Trình duyệt không thể khởi động trình xem 3D WebGL.');
      throw err;
    }

    const r = this.renderer;
    r.shadowMap.enabled = true;
    r.shadowMap.type = THREE.PCFSoftShadowMap;
    r.toneMapping = THREE.ACESFilmicToneMapping;
    r.toneMappingExposure = 1.02;
    r.outputColorSpace = THREE.SRGBColorSpace;
    r.domElement.addEventListener('webglcontextlost', (e) => {
      e.preventDefault();
      callbacks.onError('Phiên đồ họa 3D bị gián đoạn. Vui lòng tải lại trang để tiếp tục.');
    });

    this.scene = new THREE.Scene();
    this.rig = new BoDieuKhienMayQuay(canvas);
    this.rig.flyTo(this.rig.bodyFraming('three-quarter'), 0);

    const pmrem = new THREE.PMREMGenerator(r);
    const roomEnv = new RoomEnvironment();
    this.scene.environment = pmrem.fromScene(roomEnv, 0.04).texture;
    this.scene.environmentIntensity = 0.62;
    roomEnv.dispose();
    pmrem.dispose();

    this.hemiLight = new THREE.HemisphereLight(0xf3f7fc, 0x9aa8b8, 0.9);
    this.scene.add(this.hemiLight);

    this.keyLight = new THREE.DirectionalLight(0xfffaf0, 2.5);
    this.keyLight.position.set(-2.4, 4.3, 3.4);
    this.keyLight.target.position.set(0, 0.9, 0);
    this.keyLight.castShadow = true;
    const sh = this.keyLight.shadow;
    sh.mapSize.set(2048, 2048);
    sh.camera.left = -1.5;
    sh.camera.right = 1.5;
    sh.camera.top = 1.6;
    sh.camera.bottom = -1.4;
    sh.camera.near = 1;
    sh.camera.far = 12;
    sh.bias = -0.0004;
    sh.normalBias = 0.015;
    sh.radius = 3;
    this.scene.add(this.keyLight, this.keyLight.target);

    const fillLight = new THREE.DirectionalLight(0x9dc2ff, 1.05);
    fillLight.position.set(3.2, 1.8, -2.4);
    this.scene.add(fillLight);

    const rimLight = new THREE.DirectionalLight(0xffdfb0, 1.55);
    rimLight.position.set(1.4, 3.2, -4.2);
    this.scene.add(rimLight);

    // Khởi tạo bảng trạng thái GPU cho 2.234 mảnh
    const total = atlas.parts.length;
    this.staticSlot = total;
    this.stateWidth = THREE.MathUtils.ceilPowerOfTwo(total + 1);
    const centersData = new Float32Array(this.stateWidth * 4);
    this.state0 = new Float32Array(this.stateWidth * 4);
    this.state1 = new Float32Array(this.stateWidth * 4);
    this.state2 = new Float32Array(this.stateWidth * 4);

    const makeTex = (arr) => {
      const tex = new THREE.DataTexture(arr, this.stateWidth, 1, THREE.RGBAFormat, THREE.FloatType);
      tex.magFilter = THREE.NearestFilter;
      tex.minFilter = THREE.NearestFilter;
      tex.generateMipmaps = false;
      tex.needsUpdate = true;
      return tex;
    };

    this.indexById = new Map();
    this.partBounds = atlas.parts.map(
      (p) => new THREE.Box3(new THREE.Vector3().fromArray(p.bounds[0]), new THREE.Vector3().fromArray(p.bounds[1]))
    );

    const choreoParts = atlas.parts.map((p, idx) => {
      this.indexById.set(p.id, idx);
      const center = this.partBounds[idx].getCenter(new THREE.Vector3());
      centersData.set([center.x, center.y, center.z, 0], idx * 4);
      return {
        id: p.id,
        system: p.system,
        center: [center.x, center.y, center.z],
        width: p.bounds[1][0] - p.bounds[0][0],
        height: p.bounds[1][1] - p.bounds[0][1],
      };
    });

    this.choreographer = new BoDieuPhoiTachLop(choreoParts, 1.5);
    this.alpha = new Float32Array(total);
    this.alphaTarget = new Float32Array(total).fill(1);
    this.alphaRate = new Float32Array(total);
    this.alphaStart = new Float32Array(total);
    this.hover = new Float32Array(total);
    this.selected = new Float32Array(total);
    this.selectedTarget = new Float32Array(total);
    this.tint = new Float32Array(total);

    for (let i = 0; i < total; i++) {
      const p = atlas.parts[i];
      const sys = HE_CO_QUAN.find((h) => h.id === p.system);
      this.alphaRate[i] = 7 + 7 * bamTatDinh(p.id, 8);
      this.tint[i] = (bamTatDinh(p.id, 7) * 2 - 1) * (sys?.material.jitter ?? 0.06);
      this.state1.set([...this.choreographer.axes.subarray(i * 3, i * 3 + 3)], i * 4);
      this.state2.set([1, 0, 0, this.tint[i]], i * 4);
    }

    this.state0.set([0, 0, 0, 1], this.staticSlot * 4);
    this.state1.set([0, 1, 0, 0], this.staticSlot * 4);
    this.state2.set([1, 0, 0, 0], this.staticSlot * 4);

    const centersTex = makeTex(centersData);
    this.state0Texture = makeTex(this.state0);
    this.state1Texture = makeTex(this.state1);
    this.state2Texture = makeTex(this.state2);

    this.uniforms = {
      uCenters: { value: centersTex },
      uState0: { value: this.state0Texture },
      uState1: { value: this.state1Texture },
      uState2: { value: this.state2Texture },
      uStateWidth: { value: this.stateWidth },
      uTime: { value: 0 },
      uDim: { value: 0 },
      uSelectColor: { value: MAU_CHON_MAC_DINH.clone() },
      uGhost: { value: 1 },
      uGhostTint: { value: new THREE.Color('#3b8a82') },
    };

    this.materials = new Map();
    for (const sys of HE_CO_QUAN) {
      this.materials.set(sys.id, this.createMaterial(sys));
    }

    this.depthMaterial = new THREE.MeshDepthMaterial({
      depthPacking: THREE.RGBADepthPacking,
      side: THREE.DoubleSide,
    });
    this.depthMaterial.onBeforeCompile = (shader) => {
      Object.assign(shader.uniforms, this.uniforms);
      shader.vertexShader = chènShaderDinh(shader.vertexShader, false);
      shader.fragmentShader = chenShaderManh(shader.fragmentShader, false);
    };
    this.depthMaterial.customProgramCacheKey = () => 'giai-phau-depth';

    this.staticObjects = [];
    this.meshes = [];
    this.pickables = [];
    this.floor = this.createStage();
    this.scene.add(this.floor);

    this.picker = new BoChonManhGPU(r, this.scene, this.uniforms);

    this.composer = new EffectComposer(r);
    this.composer.addPass(new RenderPass(this.scene, this.rig.camera));
    this.bloom = new UnrealBloomPass(new THREE.Vector2(1, 1), 0.14, 0.45, 0.96);
    this.composer.addPass(this.bloom);
    this.composer.addPass(new OutputPass());
    this.vignette = new ShaderPass(VIGNETTE_SHADER);
    this.composer.addPass(this.vignette);
    this.smaa = new SMAAPass();
    this.composer.addPass(this.smaa);

    this.explodeCurrent = 0;
    this.introStart = -1;
    this.tourStart = -1;
    this.dim = 0;
    this.ghost = 1;
    this.needsRender = true;
    this.idleUntil = 0;
    this.lastTime = 0;
    this.lastLayout = null;
    this.inInventory = false;
    this.frameEma = 0.016;
    this.slowFrames = 0;
    this.hoverRequest = null;
    this.lastPickTime = 0;
    this.pointerDown = null;
    this.dragging = false;
    this.nudge = { x: 0, y: 0 };
    this.insets = { left: 0, right: 0, top: 0, bottom: 0 };
    this.separation = 0;
    this.vignetteBase = 0.35;
    this.disposed = false;
    this.raf = 0;
    this.abort = new AbortController();
    this.tmpBox = new THREE.Box3();
    this.tmpVector = new THREE.Vector3();

    this.setTheme(theme);

    this.quality = this.initialQuality();
    this.applyQuality();
    this.unsubscribe = store.subscribe((next, prev) => this.onState(next, prev));
    this.bindPointer(canvas);
    this.resizeObserver = new ResizeObserver(() => this.resize());
    this.resizeObserver.observe(canvas.parentElement ?? canvas);
    this.resize();
    this.load();
    this.raf = requestAnimationFrame(this.tick);
  }

  setTheme(theme) {
    const isDark = theme === 'dark';
    this.scene.background = new THREE.Color(isDark ? '#252b2e' : '#e0e5ec');
    this.scene.fog = new THREE.Fog(new THREE.Color(isDark ? '#252b2e' : '#dde3eb'), 6.5, 16);

    if (this.domeMat) {
      this.domeMat.uniforms.uTop.value.set(isDark ? '#1c2226' : '#edf1f6');
      this.domeMat.uniforms.uMid.value.set(isDark ? '#252b2e' : '#dfe5ed');
      this.domeMat.uniforms.uBottom.value.set(isDark ? '#1a2023' : '#cfd7e2');
      this.domeMat.uniforms.uHalo.value.set(isDark ? '#0e2c2a' : '#d2ece6');
    }
    if (this.floorMat) {
      this.floorMat.color.set(isDark ? '#1e2427' : '#d5dce5');
    }
    if (this.pedestalMat) {
      this.pedestalMat.color.set(isDark ? '#2d363b' : '#c8d1dc');
    }
    if (this.ringMat) {
      this.ringMat.color.set(isDark ? '#49d7b5' : '#007a65');
      this.ringMat.opacity = isDark ? 0.72 : 0.65;
    }
    if (this.dustMat) {
      this.dustMat.uniforms.uDotColor.value.set(isDark ? '#49d7b5' : '#007a65');
      this.dustMat.uniforms.uDotAlpha.value = isDark ? 0.22 : 0.14;
    }
    if (this.hemiLight) {
      this.hemiLight.color.set(isDark ? 0xcad9e8 : 0xf7faff);
      this.hemiLight.groundColor.set(isDark ? 0x2b363c : 0x9aa6b5);
      this.hemiLight.intensity = isDark ? 0.72 : 0.95;
    }
    this.uniforms.uGhostTint.value.set(isDark ? '#58c9b9' : '#2a7b70');
    this.vignetteBase = isDark ? 0.75 : 0.22;
    this.bloom.strength = isDark ? 0.2 : 0.08;
    this.renderer.toneMappingExposure = isDark ? 0.96 : 1.04;
    this.needsRender = true;
  }

  createMaterial(sys) {
    const isSkin = sys.id === 'integumentary';
    const m = sys.material;
    const mat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(m.color),
      roughness: m.roughness,
      metalness: m.metalness,
      clearcoat: m.clearcoat,
      clearcoatRoughness: m.clearcoatRoughness,
      sheen: m.sheen,
      sheenColor: new THREE.Color(m.sheenColor),
      sheenRoughness: 0.65,
      envMapIntensity: 0.6,
      fog: false,
      side: isSkin ? THREE.FrontSide : THREE.DoubleSide,
      transparent: isSkin,
      depthWrite: !isSkin,
    });
    mat.onBeforeCompile = (shader) => {
      Object.assign(shader.uniforms, this.uniforms);
      shader.vertexShader = chènShaderDinh(shader.vertexShader, true);
      shader.fragmentShader = chenShaderManh(shader.fragmentShader, isSkin);
    };
    mat.customProgramCacheKey = () => (isSkin ? 'giai-phau-ghost' : 'giai-phau-lit');
    return mat;
  }

  staticAttribute(geo) {
    const count = geo.getAttribute('position').count;
    geo.setAttribute('partIndex', new THREE.BufferAttribute(new Float32Array(count).fill(this.staticSlot), 1));
    return geo;
  }

  createStage() {
    const group = new THREE.Group();

    this.floorMat = new THREE.MeshStandardMaterial({ color: 0xd5dce5, roughness: 0.9, metalness: 0.04 });
    const floorDisk = new THREE.Mesh(this.staticAttribute(new THREE.CircleGeometry(34, 96)), this.floorMat);
    floorDisk.rotation.x = -Math.PI / 2;
    floorDisk.position.y = -0.03;
    floorDisk.receiveShadow = true;
    group.add(floorDisk);

    this.pedestalMat = new THREE.MeshPhysicalMaterial({
      color: 0xc8d1dc,
      metalness: 0.25,
      roughness: 0.35,
      clearcoat: 0.45,
      clearcoatRoughness: 0.25,
    });
    const pedestal = new THREE.Mesh(this.staticAttribute(new THREE.CylinderGeometry(0.62, 0.66, 0.05, 96)), this.pedestalMat);
    pedestal.position.y = -0.005;
    pedestal.receiveShadow = true;
    group.add(pedestal);

    this.ringMat = new THREE.MeshBasicMaterial({ color: 0x007a65, transparent: true, opacity: 0.65 });
    const ring = new THREE.Mesh(this.staticAttribute(new THREE.TorusGeometry(0.645, 0.0045, 8, 160)), this.ringMat);
    ring.rotation.x = Math.PI / 2;
    ring.position.y = 0.022;
    group.add(ring);

    const pool = new THREE.Mesh(
      this.staticAttribute(new THREE.CircleGeometry(2.4, 64)),
      new THREE.MeshBasicMaterial({
        map: this.createPoolTexture(),
        transparent: true,
        opacity: 0.25,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      })
    );
    pool.rotation.x = -Math.PI / 2;
    pool.position.y = -0.02;
    group.add(pool);

    this.domeMat = new THREE.ShaderMaterial({
      vertexShader: DOME_VERT,
      fragmentShader: DOME_FRAG,
      uniforms: {
        uTop: { value: new THREE.Color('#edf1f6') },
        uMid: { value: new THREE.Color('#dfe5ed') },
        uBottom: { value: new THREE.Color('#cfd7e2') },
        uHalo: { value: new THREE.Color('#d2ece6') },
      },
      side: THREE.BackSide,
      depthWrite: false,
      fog: false,
    });
    const dome = new THREE.Mesh(this.staticAttribute(new THREE.SphereGeometry(30, 48, 24)), this.domeMat);
    dome.position.y = 0.9;
    this.scene.add(dome);

    const dustPos = new Float32Array(720);
    const dustSeed = new Float32Array(240);
    for (let i = 0; i < 240; i++) {
      const a = bamTatDinh(`p${i}`, 1) * Math.PI * 2;
      const rad = 1.6 + bamTatDinh(`p${i}`, 2) * 2.6;
      dustPos.set([Math.cos(a) * rad, -0.2 + bamTatDinh(`p${i}`, 3) * 3, Math.sin(a) * rad], i * 3);
      dustSeed[i] = bamTatDinh(`p${i}`, 4);
    }
    const dustGeo = new THREE.BufferGeometry();
    dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPos, 3));
    dustGeo.setAttribute('seed', new THREE.BufferAttribute(dustSeed, 1));
    this.staticAttribute(dustGeo);

    this.dustMat = new THREE.ShaderMaterial({
      vertexShader: BUI_VERT,
      fragmentShader: BUI_FRAG,
      uniforms: {
        uTime: this.uniforms.uTime,
        uPixelRatio: { value: 1 },
        uDotColor: { value: new THREE.Color('#007a65') },
        uDotAlpha: { value: 0.14 },
      },
      transparent: true,
      depthWrite: false,
    });
    const dust = new THREE.Points(dustGeo, this.dustMat);
    dust.frustumCulled = false;
    this.scene.add(dust);

    this.staticObjects.push(floorDisk, pedestal, ring, pool, dome, dust);
    return group;
  }

  createPoolTexture() {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      const grad = ctx.createRadialGradient(128, 128, 0, 128, 128, 128);
      grad.addColorStop(0, 'rgba(15,184,145,0.45)');
      grad.addColorStop(0.35, 'rgba(15,184,145,0.16)');
      grad.addColorStop(1, 'rgba(15,184,145,0)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 256, 256);
    }
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  load() {
    const { atlas, callbacks } = this.options;
    let loadedChunks = 0;
    taiTatCaGoiHinhHoc(
      atlas,
      (chunkIdx, buffer) => {
        if (this.disposed) return;
        this.addChunk(chunkIdx, buffer);
        loadedChunks++;
        callbacks.onProgress(loadedChunks / atlas.chunks.length);
      },
      { concurrency: 3, signal: this.abort.signal }
    )
      .then(() => {
        if (this.disposed) return;
        this.startIntro();
        callbacks.onReady();
      })
      .catch((err) => {
        if (this.disposed || (err instanceof DOMException && err.name === 'AbortError')) return;
        callbacks.onError(err instanceof Error ? err.message : 'Không thể tải dữ liệu giải phẫu 3D.');
      });
  }

  addChunk(chunkIdx, buffer) {
    const bySystem = new Map();
    this.options.atlas.parts.forEach((part, index) => {
      if (part.chunk !== chunkIdx) return;
      const list = bySystem.get(part.system) ?? [];
      list.push({ part, index });
      bySystem.set(part.system, list);
    });

    for (const [sysId, items] of bySystem) {
      const vTotal = items.reduce((s, it) => s + it.part.vertexCount, 0);
      const iTotal = items.reduce((s, it) => s + it.part.indexCount, 0);
      const positions = new Float32Array(vTotal * 3);
      const normals = new Int16Array(vTotal * 3);
      const partIndices = new Float32Array(vTotal);
      const indices = new Uint32Array(iTotal);

      let vOff = 0;
      let iOff = 0;
      for (const { part, index } of items) {
        const raw = docManhHinhHoc(buffer, part);
        positions.set(raw.positions, vOff * 3);
        normals.set(raw.normals, vOff * 3);
        partIndices.fill(index, vOff, vOff + part.vertexCount);
        for (let k = 0; k < part.indexCount; k++) {
          indices[iOff + k] = raw.indices[k] + vOff;
        }
        vOff += part.vertexCount;
        iOff += part.indexCount;
      }

      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
      geo.setAttribute('normal', new THREE.BufferAttribute(normals, 3, true));
      geo.setAttribute('partIndex', new THREE.BufferAttribute(partIndices, 1));
      geo.setIndex(new THREE.BufferAttribute(indices, 1));
      geo.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 0.9, 0), 6);

      const mat = this.materials.get(sysId);
      if (!mat) continue;
      const mesh = new THREE.Mesh(geo, mat);
      const isSkin = sysId === 'integumentary';
      mesh.frustumCulled = false;
      mesh.castShadow = !isSkin;
      mesh.receiveShadow = !isSkin;
      mesh.customDepthMaterial = this.depthMaterial;
      mesh.renderOrder = isSkin ? 20 : 0;
      this.scene.add(mesh);
      this.meshes.push({ mesh, system: sysId });
      this.pickables.push({ mesh, pickable: () => !isSkin || this.ghost < 0.5 });
    }
    this.needsRender = true;
  }

  startIntro() {
    const now = performance.now();
    if (this.options.reducedMotion) {
      this.alpha.set(this.alphaTarget);
      this.introStart = -1;
      return;
    }
    this.introStart = now;
    for (let i = 0; i < this.alphaStart.length; i++) {
      this.alphaStart[i] = now + 180 + bamTatDinh(this.options.atlas.parts[i].id, 9) * 1200;
    }
    const targetPose = this.rig.bodyFraming(this.options.store.get().view);
    const startPose = {
      position: targetPose.position.clone().multiplyScalar(1.42).setY(targetPose.position.y - 0.22),
      target: targetPose.target.clone(),
    };
    this.rig.flyTo(startPose, 0);
    this.rig.flyTo(targetPose, 2.8);
    this.idleUntil = now + 7000;
  }

  onState(next, prev) {
    if (next.visible !== prev.visible || next.selected !== prev.selected || next.isolate !== prev.isolate) {
      this.applyVisibility(next);
    }
    if (next.selected !== prev.selected || next.isolate !== prev.isolate) {
      this.applySelection(next, prev);
    }
    if (next.view !== prev.view || next.viewRequest !== prev.viewRequest) {
      this.requestView(next.view);
    }
    if (next.tour !== prev.tour) {
      this.tourStart = next.tour ? performance.now() : -1;
    }
    this.needsRender = true;
  }

  applyVisibility(state) {
    const now = performance.now();
    const selSet = new Set(state.selected);
    const visibleIds = new Set();
    this.options.atlas.parts.forEach((p, idx) => {
      const show = state.isolate ? selSet.has(p.id) : state.visible.has(p.system) || selSet.has(p.id);
      const target = show ? 1 : 0;
      if (target !== this.alphaTarget[idx]) {
        this.alphaTarget[idx] = target;
        this.alphaStart[idx] = now + bamTatDinh(p.id, 10) * 240;
      }
      if (show) visibleIds.add(p.id);
    });
    this.choreographer.setVisible(visibleIds);
  }

  applySelection(next, prev) {
    const selSet = new Set(next.selected);
    this.options.atlas.parts.forEach((p, idx) => {
      this.selectedTarget[idx] = selSet.has(p.id) ? 1 : 0;
    });
    if (next.selected.length > 0 && (next.selected !== prev.selected || next.isolate)) {
      this.frameSelection(next);
    } else if (next.selected.length === 0 && prev.isolate) {
      this.requestView(next.view);
    }
  }

  frameSelection(state) {
    if (this.inInventory) return;
    const box = this.tmpBox.makeEmpty();
    for (const id of state.selected) {
      const idx = this.indexById.get(id);
      if (idx === undefined) continue;
      const off = this.tmpVector.set(this.state0[idx * 4], this.state0[idx * 4 + 1], this.state0[idx * 4 + 2]);
      box.union(this.partBounds[idx].clone().translate(off));
    }
    if (box.isEmpty()) return;
    const size = box.getSize(new THREE.Vector3());
    if ((size.y > 1.2 || size.x > 0.9) && !state.isolate) {
      this.rig.flyTo(this.bodyFraming(state.view), 1.1);
      return;
    }
    this.rig.flyTo(this.rig.boxFraming(box, state.isolate ? 1.35 : 1.9), 1.1);
  }

  requestView(view) {
    if (this.inInventory) {
      this.frameSheet();
      return;
    }
    this.rig.flyTo(this.bodyFraming(view), 1);
  }

  frameSheet() {
    const layout = this.choreographer.layout;
    this.rig.flyTo(this.rig.sheetFraming(layout.width, layout.height, this.choreographer.sheetY, this.insets), 1);
    this.lastLayout = layout;
  }

  setComposition(nx, ny, insets) {
    this.nudge = { x: nx, y: ny };
    this.insets = insets;
    this.resize();
    if (this.inInventory) this.frameSheet();
  }

  bodyFraming(view) {
    return this.rig.bodyFraming(view, 1.24 * (1 + 0.55 * this.separation));
  }

  bindPointer(canvas) {
    canvas.addEventListener('pointerdown', (e) => {
      this.pointerDown = { x: e.clientX, y: e.clientY, time: performance.now(), id: e.pointerId };
      this.dragging = false;
      this.hoverRequest = null;
      this.setHovered(-1);
      this.wake();
    });
    canvas.addEventListener('pointermove', (e) => {
      this.wake();
      if (this.pointerDown) {
        if (Math.hypot(e.clientX - this.pointerDown.x, e.clientY - this.pointerDown.y) > 6) {
          this.dragging = true;
        }
        return;
      }
      if (e.pointerType !== 'mouse') return;
      const rect = canvas.getBoundingClientRect();
      this.hoverRequest = { x: e.clientX - rect.left, y: e.clientY - rect.top };
    });
    canvas.addEventListener('pointerup', (e) => {
      const down = this.pointerDown;
      this.pointerDown = null;
      if (!down || down.id !== e.pointerId || this.dragging || performance.now() - down.time > 600) return;
      const rect = canvas.getBoundingClientRect();
      const hit = this.pickAt(e.clientX - rect.left, e.clientY - rect.top);
      this.options.callbacks.onPick(hit);
    });
    canvas.addEventListener('pointercancel', () => {
      this.pointerDown = null;
    });
    canvas.addEventListener('pointerleave', () => {
      this.hoverRequest = null;
      this.setHovered(-1);
    });
  }

  pickAt(x, y) {
    if (this.meshes.length === 0) return -1;
    return this.picker.pick(
      this.rig.camera,
      () => this.rig.focusPixel(x, y),
      () => this.rig.applyViewOffset(),
      this.pickables,
      this.staticObjects
    );
  }

  setHovered(idx) {
    const store = this.options.store;
    if (store.get().hovered !== idx) store.set({ hovered: idx });
    this.renderer.domElement.style.cursor = idx >= 0 ? 'pointer' : '';
  }

  wake() {
    this.idleUntil = performance.now() + 5000;
  }

  initialQuality() {
    const small = Math.min(window.innerWidth, window.innerHeight) < 700;
    const coarse = window.matchMedia('(pointer: coarse)').matches;
    return small || coarse ? 2 : 3;
  }

  applyQuality() {
    const q = this.quality;
    const maxPr = [1, 1, 1.5, 2][q];
    const pr = Math.min(window.devicePixelRatio || 1, maxPr);
    this.renderer.setPixelRatio(pr);
    this.composer.setPixelRatio(pr);
    this.keyLight.castShadow = q >= 2;
    const mapSize = q >= 3 ? 2048 : 1024;
    if (this.keyLight.shadow.mapSize.x !== mapSize) {
      this.keyLight.shadow.mapSize.set(mapSize, mapSize);
      this.keyLight.shadow.map?.dispose();
      this.keyLight.shadow.map = null;
    }
    this.bloom.enabled = q >= 1;
    this.smaa.enabled = q >= 2;
    if (this.dustMat) this.dustMat.uniforms.uPixelRatio.value = pr;
    this.resize();
  }

  degrade() {
    if (this.quality === 0) return;
    this.quality--;
    this.applyQuality();
  }

  resize() {
    const el = this.renderer.domElement;
    const parent = el.parentElement ?? el;
    const w = Math.max(1, parent.clientWidth);
    const h = Math.max(1, parent.clientHeight);
    this.renderer.setSize(w, h, false);
    this.composer.setSize(w, h);
    this.vignette.uniforms.uResolution.value.set(w, h);
    this.rig.setViewport(w, h, this.nudge.x, this.nudge.y);
    this.choreographer.setAspect(w / h);
    this.needsRender = true;
  }

  tick = (now) => {
    if (this.disposed) return;
    this.raf = requestAnimationFrame(this.tick);
    const dt = Math.min(0.05, Math.max(0.001, (now - this.lastTime) / 1000));
    this.lastTime = now;
    if (document.hidden) return;

    const store = this.options.store;
    const state = store.get();
    let dirty = false;
    let explodeTarget = state.explode;
    let explodeMoving = false;

    if (state.tour && this.tourStart >= 0) {
      const p = (now - this.tourStart) / (THOI_LUONG_DIEN_HOAT * 1000);
      if (p >= 1) {
        store.set({ tour: false, explode: 0 });
        explodeTarget = 0;
      } else {
        explodeTarget = p < 0.55 ? lamMuotBac5(p / 0.55) : p < 0.68 ? 1 : 1 - lamMuotBac5((p - 0.68) / 0.32);
        store.set({ explode: explodeTarget });
        dirty = true;
      }
    }

    if (explodeTarget !== this.explodeCurrent) {
      this.explodeCurrent = THREE.MathUtils.damp(this.explodeCurrent, explodeTarget, state.tour ? 12 : 7, dt);
      if (Math.abs(this.explodeCurrent - explodeTarget) < 5e-4) this.explodeCurrent = explodeTarget;
      dirty = true;
      explodeMoving = true;
    }

    const phase = tinhGiaiDoanTach(this.explodeCurrent);
    if (phase.separate !== this.separation) {
      if (!this.rig.flying && !this.inInventory) {
        const scale = (1 + 0.55 * phase.separate) / (1 + 0.55 * this.separation);
        this.rig.camera.position.sub(this.rig.target).multiplyScalar(scale).add(this.rig.target);
      }
      this.separation = phase.separate;
    }

    let introSep = 0;
    if (this.introStart >= 0) {
      const p = (now - this.introStart) / (THOI_LUONG_MO_MAN * 1000);
      if (p >= 1) {
        this.introStart = -1;
      } else {
        introSep = 1 - lamMuotBac5(p);
        dirty = true;
      }
    }
    phase.separate = Math.max(phase.separate, introSep);

    if (this.updatePartValues(now, dt)) dirty = true;

    const dimTarget = state.selected.length > 0 && !state.isolate ? 1 : 0;
    if (Math.abs(this.dim - dimTarget) > 0.001) {
      this.dim = THREE.MathUtils.damp(this.dim, dimTarget, 6, dt);
      dirty = true;
    } else {
      this.dim = dimTarget;
    }
    this.uniforms.uDim.value = this.dim;

    const skinSolid =
      (state.visible.has('integumentary') && [...state.visible].every((id) => id === 'integumentary')) ||
      phase.inventory > 0.3;
    const ghostTarget = skinSolid ? 0 : 1;
    if (Math.abs(this.ghost - ghostTarget) > 0.001) {
      this.ghost = THREE.MathUtils.damp(this.ghost, ghostTarget, 5, dt);
      dirty = true;
    } else {
      this.ghost = ghostTarget;
    }
    this.uniforms.uGhost.value = this.ghost;

    const inInv = phase.inventory > 0.02;
    if (inInv !== this.inInventory) {
      this.inInventory = inInv;
      if (inInv) this.frameSheet();
      else this.rig.flyTo(this.bodyFraming(state.view), 1.1);
    }

    const ctrl = this.rig.controls;
    ctrl.enableRotate = phase.inventory < 0.6;
    ctrl.enablePan = phase.inventory >= 0.6;
    ctrl.mouseButtons.LEFT = phase.inventory >= 0.6 ? THREE.MOUSE.PAN : THREE.MOUSE.ROTATE;
    ctrl.touches.ONE = phase.inventory >= 0.6 ? THREE.TOUCH.PAN : THREE.TOUCH.ROTATE;
    ctrl.autoRotate = (state.rotate || (state.tour && phase.inventory < 0.05)) && phase.inventory < 0.5;
    ctrl.autoRotateSpeed = state.tour ? 0.9 : 0.55;
    this.floor.visible = phase.inventory < 0.5;
    this.vignette.uniforms.uStrength.value = this.vignetteBase * (1 - 0.65 * phase.inventory);
    if (ctrl.autoRotate) dirty = true;

    const camMoved = this.rig.update(dt);
    if (camMoved) dirty = true;

    const canHover = !camMoved && !explodeMoving && this.introStart < 0 && !this.pointerDown;
    if (this.hoverRequest && canHover && now - this.lastPickTime > 45 && this.meshes.length > 0) {
      const { x, y } = this.hoverRequest;
      this.hoverRequest = null;
      this.lastPickTime = now;
      this.setHovered(this.pickAt(x, y));
      this.needsRender = true;
    }

    this.uniforms.uTime.value = now / 1000;
    this.vignette.uniforms.uTime.value = now / 1000;
    const active = now < this.idleUntil;

    if (dirty || this.needsRender || active) {
      this.writeState(phase);
      if (inInv && this.choreographer.layout !== this.lastLayout) this.frameSheet();
      const t0 = performance.now();
      this.composer.render(dt);
      this.sample(performance.now() - t0, dirty);
      this.needsRender = false;
    }
  };

  updatePartValues(now, dt) {
    let changed = false;
    const { alpha, alphaTarget, alphaRate, alphaStart, hover, selected, selectedTarget } = this;
    const hovered = this.options.store.get().hovered;
    for (let i = 0; i < alpha.length; i++) {
      const aT = alphaTarget[i];
      if (alpha[i] !== aT && now >= alphaStart[i]) {
        alpha[i] = THREE.MathUtils.damp(alpha[i], aT, alphaRate[i], dt);
        if (Math.abs(alpha[i] - aT) < 0.002) alpha[i] = aT;
        changed = true;
      } else if (alpha[i] !== aT) {
        changed = true;
      }
      const hT = i === hovered ? 1 : 0;
      if (hover[i] !== hT) {
        hover[i] = THREE.MathUtils.damp(hover[i], hT, 14, dt);
        if (Math.abs(hover[i] - hT) < 0.01) hover[i] = hT;
        changed = true;
      }
      const sT = selectedTarget[i];
      if (selected[i] !== sT) {
        selected[i] = THREE.MathUtils.damp(selected[i], sT, 8, dt);
        if (Math.abs(selected[i] - sT) < 0.01) selected[i] = sT;
        changed = true;
      }
    }
    if (this.options.store.get().selected.length > 0) changed = true;
    return changed;
  }

  writeState(phase) {
    const ch = this.choreographer;
    ch.update(phase);
    const { state0, state1, state2, alpha, hover, selected, tint } = this;
    for (let i = 0; i < alpha.length; i++) {
      const a = alpha[i];
      state0[i * 4] = ch.offsets[i * 3];
      state0[i * 4 + 1] = ch.offsets[i * 3 + 1];
      state0[i * 4 + 2] = ch.offsets[i * 3 + 2];
      state0[i * 4 + 3] = a;
      state1[i * 4 + 3] = ch.angles[i];
      state2[i * 4] = 0.55 + 0.45 * lamMuotBac5(a);
      state2[i * 4 + 1] = selected[i];
      state2[i * 4 + 2] = hover[i];
      state2[i * 4 + 3] = tint[i];
    }
    this.state0Texture.needsUpdate = true;
    this.state1Texture.needsUpdate = true;
    this.state2Texture.needsUpdate = true;
  }

  sample(ms, moving) {
    if (!moving) return;
    this.frameEma = THREE.MathUtils.lerp(this.frameEma, ms / 1000, 0.12);
    if (this.frameEma > 0.03) this.slowFrames++;
    else this.slowFrames = Math.max(0, this.slowFrames - 1);
    if (this.slowFrames > 40) {
      this.slowFrames = 0;
      this.frameEma = 0.016;
      this.degrade();
    }
  }

  get pieceCount() {
    return this.options.atlas.parts.length;
  }

  dispose() {
    this.disposed = true;
    this.abort.abort();
    cancelAnimationFrame(this.raf);
    this.unsubscribe();
    this.resizeObserver.disconnect();
    this.rig.dispose();
    this.picker.dispose();
    for (const { mesh } of this.meshes) mesh.geometry.dispose();
    for (const mat of this.materials.values()) mat.dispose();
    this.depthMaterial.dispose();
    this.composer.dispose();
    this.renderer.dispose();
  }
}
