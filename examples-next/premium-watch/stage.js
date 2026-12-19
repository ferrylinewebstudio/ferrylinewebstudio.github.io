// Shared 3D setup for the Premium options (renderer, light, model loading, material variants).
import * as THREE from 'three';
import {GLTFLoader} from 'https://ferrylinewebstudio.com/examples/premium/vendor/addons/GLTFLoader.js';
import {RoomEnvironment} from 'https://ferrylinewebstudio.com/examples/premium/vendor/addons/RoomEnvironment.js';
export {THREE};

export function stage(canvas, {fov = 30, exposure = 1, env = 0.04} = {}) {
  const r = new THREE.WebGLRenderer({canvas, antialias: true, alpha: true, powerPreference: 'high-performance'});
  r.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  r.toneMapping = THREE.NeutralToneMapping;
  r.toneMappingExposure = exposure;
  r.outputColorSpace = THREE.SRGBColorSpace;
  r.setClearColor(0x000000, 0);
  const scene = new THREE.Scene();
  const pm = new THREE.PMREMGenerator(r);
  scene.environment = pm.fromScene(new RoomEnvironment(), env).texture;
  const cam = new THREE.PerspectiveCamera(fov, 1, 0.1, 400);
  cam.position.set(0, 0, 20);
  const s = {r, scene, cam, W: 0, H: 0, D: 20,
    // only reallocate when the size really changed (phone address bars fire resize constantly)
    size() {
      const w = innerWidth, h = innerHeight;
      if (s.W && w === s.W && Math.abs(h - s.H) < 140) return false;
      s.W = w; s.H = h; r.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix();
      return true;
    },
    // world units visible at z=0
    get vh() { return 2 * s.D * Math.tan(THREE.MathUtils.degToRad(cam.fov / 2)); },
    get vw() { return s.vh * cam.aspect; },
    // place an object: fx/fy = screen fractions, px = wanted size in CSS px of `units` world units
    place(obj, fx, fy, px, units) {
      const ppu = s.H / s.vh;
      obj.scale.setScalar(px / (units * ppu));
      obj.position.x = (fx - 0.5) * s.vw;
      obj.position.y = (0.5 - fy) * s.vh;
    }
  };
  return s;
}

export async function load(url) {
  return new GLTFLoader().loadAsync(url);
}

// KHR_materials_variants, read from the glTF JSON (the bundled loader does not switch them)
export function variants(gltf) {
  const p = gltf.parser, json = p.json;
  const names = (json.extensions && json.extensions.KHR_materials_variants ? json.extensions.KHR_materials_variants.variants : []).map(v => v.name);
  const list = [];
  gltf.scene.traverse(o => {
    if (!o.isMesh) return;
    const a = p.associations.get(o);
    if (!a || a.meshes === undefined) return;
    const prim = json.meshes[a.meshes].primitives[a.primitives || 0];
    const m = prim && prim.extensions && prim.extensions.KHR_materials_variants && prim.extensions.KHR_materials_variants.mappings;
    if (m) list.push({o, orig: o.material, m});
  });
  const cache = {};
  async function prepare(i) {
    if (cache[i]) return cache[i];
    const out = [];
    for (const it of list) {
      const map = it.m.find(x => x.variants.includes(i));
      out.push([it.o, map ? await p.getDependency('material', map.material) : it.orig]);
    }
    return cache[i] = out;
  }
  return {names, prepare, async select(i) { (await prepare(i)).forEach(([o, m]) => o.material = m); }};
}

export const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
export const easeOut = t => 1 - Math.pow(1 - t, 3);
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a, b, t) => a + (b - a) * t;
export const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

// a dark product studio: black room, a few soft boxes (gives metal its sharp light and dark streaks)
export function softboxEnv(s, {warm = 0xfff1de, cool = 0xe6eeff, fill = 0.02} = {}) {
  const room = new THREE.Scene();
  room.background = new THREE.Color(fill, fill, fill * .95);
  const box = (w, h, color, k, x, y, z) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({color: new THREE.Color(color).multiplyScalar(k), side: THREE.DoubleSide}));
    m.position.set(x, y, z); m.lookAt(0, 0, 0); room.add(m);
  };
  box(9, 5, warm, 7, 0, 9, 4);      // large top soft box, slightly in front
  box(1.4, 10, warm, 9, -8, 1, 3);  // tall strip, left
  box(1.4, 10, cool, 6, 8, 0, -1);  // tall strip, right-back
  box(6, 3, warm, 1.6, 0, -2, 10);  // low front fill card
  box(12, 2, 0xffffff, .5, 0, -8, 0); // faint floor bounce
  const pm = new THREE.PMREMGenerator(s.r);
  s.scene.environment = pm.fromScene(room, 0.02).texture;
  pm.dispose();
}
