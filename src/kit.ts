// Geometry kit. Every model in the valley is coloured, textured geometry merged into one mesh per object.
// One material covers everything: each vertex names a layer in a texture array (brick, glass, grass...), so a detailed building is one draw call.
import * as THREE from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { SVGLoader } from 'three/examples/jsm/loaders/SVGLoader.js'
import GLYPHS from './glyphs.json'
import { breathe } from './boot.ts'
import type { Outline } from './types.ts'

type Vec2 = [number, number]
type Vec3 = [number, number, number]
export type Paint = THREE.ColorRepresentation
type Geo = THREE.BufferGeometry
/** Options every solid takes: which texture, how it is turned, and how finely it is cut. */
export interface Opts {
  t?: Layer; to?: 'glow' | false | 0; tile?: number; ou?: number; ov?: number; uv?: number[]
  rx?: number; ry?: number; rz?: number
  seg?: number; detail?: number; cut?: number; a?: number; arc?: number; loop?: boolean; k?: number; hole?: Outline | null; bevel?: number
}
/** Options for a storey-by-storey wall. */
export interface MassOpts {
  floors?: number; bay?: number; c?: string; trim?: string; style?: 'curtain' | 'ribbon' | 'punch' | 'fins' | 'grid' | 'blank'; wall?: Layer; glass?: string; mull?: string; plinth?: string; frame?: string
  base?: number; inward?: boolean; ground?: number | boolean; tall?: number; lintel?: number; balcony?: number; band?: number; slab?: number; fins?: string[]
  roof?: string | false; roofT?: Layer; para?: number; hole?: Outline | null
}
interface MarkOpts { left?: number; max?: number; glow?: 0 | 1 | boolean }
interface TextOpts extends MarkOpts { font?: string; track?: number }
interface LockupOpts { mk?: number; mc?: Paint | (Paint | null)[] | null; c?: Paint | Paint[]; font?: string; track?: number; glow?: 0 | 1 | boolean }
export interface BoardOpts extends LockupOpts { ry?: number; d?: number; lit?: 0 | 1 | boolean; rim?: string; k?: number; legs?: number }
export interface SignOpts { bg: string; fg: string; sub?: string; weight?: number; mono?: number | boolean; edge?: string; k?: number; d?: number; both?: boolean | number }
/** Extra shader code and uniforms for materials that need their own behaviour. */
export interface Hook { key?: string; uniforms?: Record<string, THREE.IUniform>; head?: string; vert?: string; fhead?: string; frag?: string }
type Glyphs = Record<string, Record<string, [advance: number, path: string]>>

export const TAU = Math.PI * 2
export function rng(seed: number) {
  return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296 }
}

// ---------- texture layers. Colours multiply the vertex colour; alpha marks what lights up at night.
const S = 512
const NAMES = ['plain', 'glass', 'brick', 'conc', 'rib', 'grass', 'asphalt', 'paver', 'wood', 'roof', 'glow', 'solar', 'seam', 'rack', 'leaf', 'water', 'win', 'metal'] as const
export type Layer = typeof NAMES[number]
export const LAYER = Object.fromEntries(NAMES.map((n, i) => [n, i])) as Record<Layer, number>
//             plain glass brick conc rib grass asph paver wood roof glow solar seam rack leaf water win metal
const SCALE = [5, 4, 1.7, 3.2, 1.1, 9, 9, 2.4, 1.3, 5, 1, 1.7, 1.4, 1.5, 1.5, 6, 1, 4]   // units covered by one tile
const ROUGH = [.78, .1, .92, .88, .5, .96, .93, .9, .75, .9, .6, .2, .55, .45, .95, .12, .16, .3]
const METAL = [0, .15, 0, 0, .15, 0, 0, 0, 0, 0, 0, .3, .2, .2, 0, .1, .25, .75]

async function paintLayers() {
  const r = rng(77), data = new Uint8Array(S * S * 4 * NAMES.length)
  const cv = document.createElement('canvas'), mk = document.createElement('canvas'); cv.width = cv.height = mk.width = mk.height = S
  const c = cv.getContext('2d', { willReadFrequently: true })!, m = mk.getContext('2d', { willReadFrequently: true })!
  const g = (v: number) => `rgb(${v},${v},${v})`, box = (q: CanvasRenderingContext2D, f: string | CanvasGradient, x: number, y: number, w: number, h: number) => { q.fillStyle = f; q.fillRect(x, y, w, h) }
  const speck = (n: number, lo: number, hi: number, a: number, s = 3) => { for (let i = 0; i < n; i++) { c.globalAlpha = a * r(); box(c, g(lo + r() * (hi - lo) | 0), r() * S, r() * S, 1 + r() * s, 1 + r() * s) } c.globalAlpha = 1 }
  const blot = (n: number, lo: number, hi: number, a: number, s: number) => { for (let i = 0; i < n; i++) { const x = r() * S, y = r() * S, q = s * (.4 + r()), v = lo + r() * (hi - lo) | 0; for (const dx of [-S, 0, S]) for (const dy of [-S, 0, S]) { const k = c.createRadialGradient(x + dx, y + dy, 0, x + dx, y + dy, q); k.addColorStop(0, `rgba(${v},${v},${v},${a})`); k.addColorStop(1, `rgba(${v},${v},${v},0)`); box(c, k, x + dx - q, y + dy - q, q * 2, q * 2) } } }
  // a window pane: sky gradient, sometimes a blind, a ceiling light, someone's desk
  const pane = (x: number, y: number, w: number, h: number, frame?: string) => {
    const k = c.createLinearGradient(0, y, 0, y + h), b = .82 + r() * .36, q = (a: number, d: number, e: number) => `rgb(${a * b | 0},${d * b | 0},${e * b | 0})`; k.addColorStop(0, q(186, 214, 220)); k.addColorStop(.45, q(126, 164, 176)); k.addColorStop(1, q(80, 114, 128)); box(c, k, x, y, w, h)
    const kind = r(); if (kind < .22) { const d = h * (.25 + r() * .5); box(c, 'rgba(226,222,206,.75)', x, y, w, d); for (let i = 0; i < d; i += 7) box(c, 'rgba(120,120,110,.35)', x, y + i, w, 2) }
    else if (kind < .6) { box(c, 'rgba(255,240,200,.5)', x + w * .15, y + h * .1, w * .7, h * .05); box(c, 'rgba(20,30,38,.55)', x + w * r() * .5, y + h * .72, w * .45, h * .28); if (r() < .5) { box(c, 'rgba(18,26,34,.6)', x + w * .6, y + h * .5, w * .13, h * .5) } }
    c.fillStyle = 'rgba(255,255,255,.13)'; c.beginPath(); c.moveTo(x + w * .1, y + h); c.lineTo(x + w * .55, y); c.lineTo(x + w * .8, y); c.lineTo(x + w * .35, y + h); c.fill()
    if (r() < .6) box(m, g(90 + r() * 165 | 0), x, y, w, h)
    if (frame) { c.strokeStyle = frame; c.lineWidth = 9; c.strokeRect(x, y, w, h); box(c, frame, x + w / 2 - 3, y, 6, h); box(c, 'rgba(0,0,0,.35)', x, y, w, h * .09) }
  }
  const draw: Record<Layer, () => void> = {
    plain() { box(c, g(250), 0, 0, S, S); blot(26, 215, 255, .35, 110); speck(5000, 215, 255, .5) },
    glass() { const n = 8, q = S / n; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) pane(i * q, j * q, q, q) },
    win() { const n = 4, q = S / n; box(c, '#e8e4da', 0, 0, S, S); for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) pane(i * q + 7, j * q + 7, q - 14, q - 14, ['#f1ede2', '#f1ede2', '#dedacf'][i % 3]) },
    brick() { box(c, g(176), 0, 0, S, S); const H = S / 16, W = S / 6; for (let j = 0; j < 16; j++) for (let i = -1; i < 7; i++) { const v = 205 + r() * 50 | 0; box(c, `rgb(${v},${v - r() * 14 | 0},${v - r() * 18 | 0})`, i * W + (j % 2) * W / 2 + 2, j * H + 2, W - 4, H - 4) } speck(4000, 120, 255, .25) },
    conc() { box(c, g(236), 0, 0, S, S); blot(40, 185, 255, .4, 90); speck(9000, 170, 255, .4, 2); for (const p of [0, S / 2]) { box(c, 'rgba(90,90,90,.5)', p, 0, 3, S); box(c, 'rgba(90,90,90,.5)', 0, p, S, 3); for (const q of [40, 215]) for (const d of [40, 215]) { c.fillStyle = 'rgba(80,80,80,.35)'; c.beginPath(); c.arc(p + q, (p + d) % S, 5, 0, 7); c.fill() } } },
    rib() { const n = 16; for (let i = 0; i < n; i++) { const w = S / n, k = c.createLinearGradient(i * w, 0, (i + 1) * w, 0); k.addColorStop(0, g(150)); k.addColorStop(.25, g(255)); k.addColorStop(.7, g(228)); k.addColorStop(1, g(150)); box(c, k, i * w, 0, w + 1, S) } blot(14, 190, 255, .2, 120) },
    grass() { box(c, g(214), 0, 0, S, S); for (let i = 0; i < 4; i++) box(c, i % 2 ? 'rgba(255,255,255,.2)' : 'rgba(0,0,0,.04)', i * S / 4, 0, S / 4, S); blot(70, 150, 255, .28, 70); for (let i = 0; i < 16000; i++) { c.globalAlpha = .28 * r(); const v = 120 + r() * 135 | 0; box(c, `rgb(${v},${Math.min(255, v + 14)},${v * .8 | 0})`, r() * S, r() * S, 1.5, 3 + r() * 5) } c.globalAlpha = 1 },
    asphalt() { box(c, g(205), 0, 0, S, S); blot(40, 150, 245, .35, 90); speck(15000, 120, 255, .45, 2); c.strokeStyle = 'rgba(60,60,60,.35)'; c.lineWidth = 2; for (let i = 0; i < 6; i++) { let x = r() * S, y = r() * S; c.beginPath(); c.moveTo(x, y); for (let j = 0; j < 6; j++) c.lineTo(x += (r() - .5) * 90, y += (r() - .5) * 90); c.stroke() } },
    paver() { box(c, g(186), 0, 0, S, S); const n = 8, q = S / n; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) box(c, g(222 + r() * 33 | 0), i * q + 2, j * q + 2, q - 4, q - 4); speck(5000, 150, 255, .3) },
    wood() { const n = 8, q = S / n; for (let i = 0; i < n; i++) { const v = 205 + r() * 50 | 0; box(c, g(v), i * q, 0, q, S); for (let j = 0; j < 14; j++) box(c, `rgba(70,45,25,${.05 + r() * .12})`, i * q + r() * q, 0, 1 + r() * 2, S); box(c, 'rgba(30,20,12,.7)', i * q, 0, 5, S) } },
    roof() { box(c, g(232), 0, 0, S, S); blot(50, 180, 255, .4, 80); speck(12000, 160, 255, .4, 2); for (let i = 0; i < 4; i++) box(c, 'rgba(100,100,100,.28)', i * S / 4, 0, 3, S) },
    glow() { box(c, '#fff', 0, 0, S, S) },
    solar() { box(c, '#c9d4e4', 0, 0, S, S); const n = 6, q = S / n; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const v = r() * 30; box(c, `rgb(${28 + v},${48 + v},${104 + v})`, i * q + 3, j * q + 3, q - 6, q - 6); box(c, 'rgba(190,205,235,.22)', i * q + q / 2, j * q, 2, q) } },
    seam() { box(c, g(238), 0, 0, S, S); for (let i = 0; i < 6; i++) { box(c, 'rgba(0,0,0,.35)', i * S / 6 + 8, 0, 6, S); box(c, 'rgba(255,255,255,.8)', i * S / 6, 0, 8, S) } blot(16, 190, 255, .3, 120) },
    rack() { box(c, g(74), 0, 0, S, S); for (let j = 0; j < 16; j++) { box(c, g(40 + r() * 34 | 0), 14, j * 32 + 3, S - 28, 26); for (let i = 0; i < 24; i++) if (r() < .5) { const h = ['#58f08a', '#58f08a', '#6fd0ff', '#ffc14d'][r() * 4 | 0]; box(c, h, 24 + i * 19, j * 32 + 11, 9, 9); box(m, '#fff', 24 + i * 19, j * 32 + 11, 9, 9) } } },
    leaf() { box(c, g(216), 0, 0, S, S); for (let i = 0; i < 2600; i++) { c.globalAlpha = .3 + r() * .4; const v = 160 + r() * 95 | 0; c.fillStyle = `rgb(${v},${Math.min(255, v + 8)},${v * .82 | 0})`; c.beginPath(); c.ellipse(r() * S, r() * S, 6 + r() * 11, 4 + r() * 6, r() * 3, 0, 7); c.fill() } c.globalAlpha = 1 },
    water() { box(c, g(225), 0, 0, S, S); blot(60, 170, 255, .4, 80); c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 3; for (let i = 0; i < 40; i++) { const x = r() * S, y = r() * S; c.beginPath(); c.arc(x, y, 14 + r() * 26, 0, 2.2); c.stroke() } },
    metal() { box(c, g(236), 0, 0, S, S); for (let i = 0; i < 300; i++) box(c, `rgba(${r() < .5 ? '0,0,0' : '255,255,255'},${r() * .1})`, 0, r() * S, S, 1 + r() * 3); blot(14, 190, 255, .3, 130); for (let i = 0; i < 2; i++) box(c, 'rgba(60,60,60,.4)', 0, i * S / 2, S, 3) },
  }
  for (const [l, n] of NAMES.entries()) {
    await breathe(.05 + .2 * l / NAMES.length)
    m.globalAlpha = 1; box(m, '#000', 0, 0, S, S); c.globalAlpha = 1; draw[n](); const a = c.getImageData(0, 0, S, S).data, b = m.getImageData(0, 0, S, S).data, o = l * S * S * 4
    // canvas rows run down, texture rows run up
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const i = (y * S + x) * 4, j = o + ((S - 1 - y) * S + x) * 4; data[j] = a[i]; data[j + 1] = a[i + 1]; data[j + 2] = a[i + 2]; data[j + 3] = b[i] }
  }
  const t = new THREE.DataArrayTexture(data, S, S, NAMES.length); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true; t.anisotropy = 8; t.needsUpdate = true
  return t
}
export const shared = { uTex: { value: await paintLayers() }, uNight: { value: 0 }, uGlow: { value: .12 } }
const arr = (a: number[]) => `float[${a.length}](${a.map(v => v.toFixed(3)).join()})`
// hooks: { head, vert } lets the land, the title and the yards add their own vertex or clip behaviour
export function uber(hook?: Hook, params?: THREE.MeshStandardMaterialParameters) {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, ...params })
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, shared, hook?.uniforms)
    s.vertexShader = 'attribute vec3 uvl;varying vec2 vUvA;flat varying float vL;varying vec3 vWp;varying float vUp;\n' + (hook?.head || '') + s.vertexShader
      .replace('#include <begin_vertex>', `#include <begin_vertex>\nvUvA=uvl.xy;vL=uvl.z;vUp=normal.y;${hook?.vert || ''}`)
      .replace('#include <project_vertex>', '#include <project_vertex>\n{vec4 q=vec4(transformed,1.);\n#ifdef USE_INSTANCING\nq=instanceMatrix*q;\n#endif\nvWp=(modelMatrix*q).xyz;}')
    s.fragmentShader = `uniform highp sampler2DArray uTex;uniform float uNight,uGlow;varying vec2 vUvA;flat varying float vL;varying vec3 vWp;varying float vUp;
      const float RO[${ROUGH.length}]=${arr(ROUGH)};const float ME[${METAL.length}]=${arr(METAL)};\n` + (hook?.fhead || '') + s.fragmentShader
      .replace('#include <color_fragment>', `#include <color_fragment>\n${hook?.frag || ''}\nint L=int(vL+.5);vec4 tx=texture(uTex,vec3(vUvA,float(L)));diffuseColor.rgb*=tx.rgb;if(vUp<.6&&L!=10)diffuseColor.rgb*=mix(.7,1.,smoothstep(-.1,1.5,vWp.y));`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor=RO[L];')
      .replace('#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\nmetalnessFactor=ME[L];')
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\nif(L==10)totalEmissiveRadiance=diffuseColor.rgb*uGlow;else if(L==13)totalEmissiveRadiance=tx.rgb*tx.a*(.6+uNight);else totalEmissiveRadiance=vec3(1.,.68,.32)*tx.a*uNight*.95;')
  }
  m.customProgramCacheKey = () => 'uber' + (hook?.key || ''); return m
}
export const mat = uber()

// ---------- kit
const C = new THREE.Color(), M4 = new THREE.Matrix4(), N3 = new THREE.Matrix3(), V = new THREE.Vector3()
// Triangles share corners wherever position and normal agree, which more than halves what the GPU has to store and transform.
const plainIndex = (n: number) => { const a = new Uint32Array(n); for (let i = 0; i < n; i++) a[i] = i; return new THREE.BufferAttribute(a, 1) }
function weld(g: Geo) {
  const p = g.attributes.position.array, n = g.attributes.normal.array, N = p.length / 3, size = 2 ** Math.ceil(Math.log2(N * 2 + 2)), table = new Int32Array(size).fill(-1), index = new Uint32Array(N), first: number[] = []
  const q = (a: THREE.TypedArray, i: number, k: number) => Math.round(a[i] * k)
  for (let i = 0; i < N; i++) {
    const a = i * 3, x = q(p, a, 1e4), y = q(p, a + 1, 1e4), z = q(p, a + 2, 1e4), u = q(n, a, 500), v = q(n, a + 1, 500), w = q(n, a + 2, 500)
    let h = Math.imul(x, 73856093) ^ Math.imul(y, 19349663) ^ Math.imul(z, 83492791) ^ Math.imul(u, 2654435) ^ Math.imul(v, 40503) ^ Math.imul(w, 7919); h = (h ^ h >>> 15) & size - 1
    for (;; h = h + 1 & size - 1) {
      const j = table[h]; if (j < 0) { table[h] = first.length; index[i] = first.length; first.push(i); break }
      const b = first[j] * 3; if (q(p, b, 1e4) === x && q(p, b + 1, 1e4) === y && q(p, b + 2, 1e4) === z && q(n, b, 500) === u && q(n, b + 1, 500) === v && q(n, b + 2, 500) === w) { index[i] = j; break }
    }
  }
  const pick = (a: THREE.TypedArray) => { const o = new Float32Array(first.length * 3); first.forEach((i, j) => { o[j * 3] = a[i * 3]; o[j * 3 + 1] = a[i * 3 + 1]; o[j * 3 + 2] = a[i * 3 + 2] }); return new THREE.BufferAttribute(o, 3) }
  const o = new THREE.BufferGeometry(); o.setAttribute('position', pick(p)); o.setAttribute('normal', pick(n)); o.setIndex(new THREE.BufferAttribute(index, 1)); return o
}
// normals and colours as 16-bit numbers instead of 32
function pack(g: Geo) {
  const N = g.attributes.position.count, n = g.attributes.normal, c = g.attributes.color, a = new Int16Array(N * 4), b = new Uint16Array(N * 4).fill(65535)
  for (let i = 0; i < N; i++) for (let k = 0; k < 3; k++) { a[i * 4 + k] = Math.round(Math.max(-1, Math.min(1, n.array[i * 3 + k])) * 32767); b[i * 4 + k] = Math.round(Math.max(0, Math.min(1, c.array[i * 3 + k])) * 65535) }
  g.setAttribute('normal', new THREE.BufferAttribute(a, 4, true)); g.setAttribute('color', new THREE.BufferAttribute(b, 4, true)); return g
}
function dress(g: Geo, color: Paint, layer: Layer, o: Opts) {
  if (!g.index) { if (o.uv) g.setIndex(plainIndex(g.attributes.position.count)); else g = weld(g) }
  const p = g.attributes.position, n = g.attributes.normal, N = p.count, c = new Float32Array(N * 3), t = new Float32Array(N * 3), l = LAYER[layer], k = 1 / (o.tile || SCALE[l]), ou = o.ou || 0, ov = o.ov || 0
  C.set(color); const uv = o.uv && g.attributes.uv, shade = layer === 'leaf'
  for (let i = 0; i < N; i++) {
    const q = shade ? .72 + .28 * Math.min(1, Math.max(0, n.getY(i) * .75 + .5)) : 1; c[i * 3] = C.r * q; c[i * 3 + 1] = C.g * q; c[i * 3 + 2] = C.b * q
    const ax = Math.abs(n.getX(i)), ay = Math.abs(n.getY(i)), az = Math.abs(n.getZ(i)); let u: number, v: number
    if (uv) { u = uv.getX(i) * o.uv![0] * k; v = uv.getY(i) * o.uv![1] * k } else if (ay > ax && ay > az) { u = p.getX(i) * k; v = p.getZ(i) * k } else if (ax > az) { u = p.getZ(i) * k; v = p.getY(i) * k } else { u = p.getX(i) * k; v = p.getY(i) * k }
    t[i * 3] = u + ou; t[i * 3 + 1] = v + ov; t[i * 3 + 2] = l
  }
  g.deleteAttribute('uv'); g.deleteAttribute('uv1'); g.setAttribute('color', new THREE.BufferAttribute(c, 3)); g.setAttribute('uvl', new THREE.BufferAttribute(t, 3)); return g
}
const ccw = (p: Outline) => { let a = 0; for (let i = 0; i < p.length; i++) { const q = p[(i + 1) % p.length]; a += p[i][0] * q[1] - q[0] * p[i][1] } return a > 0 ? p : [...p].reverse() }
export const shape = (pts: Outline, hole?: Outline | null) => { const f = (p: Outline) => p.map(([x, z]) => new THREE.Vector2(x, -z)), s = new THREE.Shape(f(pts)); if (hole) s.holes.push(new THREE.Path(f(hole))); return s }
// outlines, as [x, z] lists
export const rect = (w: number, d: number, x = 0, z = 0): Outline => [[x - w / 2, z - d / 2], [x + w / 2, z - d / 2], [x + w / 2, z + d / 2], [x - w / 2, z + d / 2]]
export const round = (w: number, d: number, r: number, x = 0, z = 0, n = 5) => { const o: Outline = []; [[1, 1, 0], [-1, 1, 1], [-1, -1, 2], [1, -1, 3]].forEach(([a, b, q]) => { for (let i = 0; i <= n; i++) { const t = (q + i / n) * Math.PI / 2; o.push([x + a * (w / 2 - r) + Math.cos(t) * r, z + b * (d / 2 - r) + Math.sin(t) * r]) } }); return o }
export const circle = (r: number, n = 28, x = 0, z = 0, q = 1): Outline => [...Array(n)].map((_, i) => [x + Math.cos(i * TAU / n) * r, z + Math.sin(i * TAU / n) * r * q])

// small parts get fewer sides: nobody can count them from up here
const sides = (r: number) => r < .12 ? 8 : r < .3 ? 12 : 20
export class Kit {
  g: Geo[]; r: () => number
  extra?: THREE.Object3D[] // moving pieces that belong to the same yard
  constructor(seed = 1) { this.g = []; this.r = rng(seed) }
  add(g: Geo, color: Paint, x = 0, y = 0, z = 0, o: Opts = {}) {
    g = dress(g, color, o.t || (o.to === 'glow' ? 'glow' : 'plain'), o)
    if (o.rx) g.rotateX(o.rx); if (o.rz) g.rotateZ(o.rz); if (o.ry) g.rotateY(o.ry)
    g.translate(x, y, z); this.g.push(g); return this
  }
  // everything added inside fn is moved, turned and scaled together
  at(x: number, y: number, z: number, ry: number, fn: (k: Kit) => unknown, s = 1, rx = 0, rz = 0) { const n = this.g.length; fn(this); M4.makeRotationFromEuler(new THREE.Euler(rx, ry, rz, 'YXZ')).scale(V.setScalar(s)).setPosition(x, y, z); for (let i = n; i < this.g.length; i++) this.g[i].applyMatrix4(M4); return this }
  box(w: number, h: number, d: number, c: Paint, x = 0, y = 0, z = 0, o?: Opts) { return this.add(new THREE.BoxGeometry(w, h, d), c, x, y + h / 2, z, o) }
  cyl(r1: number, r2: number, h: number, c: Paint, x = 0, y = 0, z = 0, o: Opts = {}) { return this.add(new THREE.CylinderGeometry(r1, r2, h, o.seg || sides(Math.max(r1, r2))), c, x, y + h / 2, z, o.t ? { uv: [TAU * Math.max(r1, r2), h], ...o } : o) }
  ball(r: number, c: Paint, x: number, y: number, z: number, o: Opts = {}) { return this.add(new THREE.IcosahedronGeometry(r, o.detail ?? (r < .3 ? 1 : 2)), c, x, y, z, o) }
  dome(r: number, c: Paint, x: number, y: number, z: number, o: Opts = {}) { return this.add(new THREE.SphereGeometry(r, o.seg || (r < .5 ? 14 : 28), r < .5 ? 7 : 12, 0, TAU, 0, o.cut || Math.PI / 2), c, x, y, z, o) }
  tor(R: number, r: number, c: Paint, x: number, y: number, z: number, o: Opts = {}) { return this.add(new THREE.TorusGeometry(R, r, o.a || 8, o.seg || 32, o.arc || TAU), c, x, y, z, o) }
  rod(a: number[], b: number[], r: number, c: Paint, o?: Opts) { const A = new THREE.Vector3(...a as Vec3), B = new THREE.Vector3(...b as Vec3), L = A.distanceTo(B), g = new THREE.CylinderGeometry(r, r, L, o?.seg || 6); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), B.clone().sub(A).normalize())); g.translate(...A.add(B).multiplyScalar(.5).toArray()); return this.add(g, c, 0, 0, 0, o) }
  tube(pts: number[][], r: number, c: Paint, o: Opts = {}) { return this.add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p as Vec3)), o.loop), pts.length * (o.k || 6), r, o.seg || 8, !!o.loop), c, 0, 0, 0, o) }
  lathe(pts: Outline, c: Paint, x: number, y: number, z: number, o: Opts = {}) { return this.add(new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(...p as Vec2)), o.seg || 28), c, x, y, z, o) }
  // a flat or raised slab from an outline
  slab(pts: Outline, y: number, h: number, c: Paint, o: Opts = {}) { const g = h ? new THREE.ExtrudeGeometry(shape(pts, o.hole), { depth: h, bevelEnabled: false, curveSegments: 6 }) : new THREE.ShapeGeometry(shape(pts, o.hole)); g.rotateX(-Math.PI / 2); return this.add(g, c, 0, y, 0, o) }
  // an upright profile (x, y points) with thickness, front face at +z
  plate(pts: Outline | THREE.Shape, d: number, c: Paint, x = 0, y = 0, z = 0, o: Opts = {}) { const s = pts instanceof THREE.Shape ? pts : new THREE.Shape(pts.map(p => new THREE.Vector2(...p as Vec2))); return this.add(new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: !!o.bevel, bevelSize: o.bevel || 0, bevelThickness: o.bevel || 0, bevelSegments: 2, curveSegments: 8 }), c, x, y, z, o) }
  raw(pos: number[], nor: number[], uvl: number[], color: Paint, index?: number[]) { const g = new THREE.BufferGeometry(), n = pos.length / 3, c = new Float32Array(n * 3); C.set(color); for (let i = 0; i < n; i++) { c[i * 3] = C.r; c[i * 3 + 1] = C.g; c[i * 3 + 2] = C.b } g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('color', new THREE.BufferAttribute(c, 3)); g.setAttribute('uvl', new THREE.Float32BufferAttribute(uvl, 3)); g.setIndex(index || plainIndex(n)); this.g.push(g); return this }
  quad(a: number[], b: number[], c: number[], d: number[], n: number[], uv: number[], layer: Layer, color: Paint) { const l = LAYER[layer], [u0, v0, u1, v1] = uv; return this.raw([...a, ...b, ...c, ...d], [...n, ...n, ...n, ...n], [u0, v0, l, u1, v0, l, u1, v1, l, u0, v1, l], color, [0, 1, 2, 0, 2, 3]) }

  // ---------- architecture
  // a storey-by-storey outer wall following any outline. Styles: curtain, ribbon, punch, fins, grid, blank
  mass(pts: Outline, y: number, h: number, o: MassOpts = {}): number {
    pts = ccw(pts); const f = o.floors || Math.max(1, Math.round(h / 1.15)), fh = h / f, bay = o.bay || 1, c = o.c || '#ebe7dc', trim = o.trim || c, st = o.style || 'curtain', wall: Layer = o.wall || 'conc', glass = o.glass || '#ffffff', mull = o.mull || '#3a444b', N = pts.length, smooth = N > 14
    let run = 0; const ov = Math.floor(this.r() * 8) / 8
    if (o.base !== 0 && st !== 'blank' && y < .4) { /* a darker plinth where the wall meets the ground */ this.ring(pts, y, .22, .2, o.plinth || '#8f8b82', 'conc') }
    for (let i = 0; i < N; i++) {
      const [ax, az] = pts[i], [bx, bz] = pts[(i + 1) % N], L = Math.hypot(bx - ax, bz - az); if (L < .01) continue
      const dx = (bx - ax) / L, dz = (bz - az) / L, s = o.inward ? -1 : 1, nx = dz * s, nz = -dx * s, ry = -Math.atan2(dz, dx), m = Math.max(1, Math.round(L / bay))
      const at = (t: number, out: number) => [ax + dx * t + nx * out, az + dz * t + nz * out]
      const strip = (t0: number, t1: number, y0: number, y1: number, out: number, layer: Layer, col: string, uv: number[]) => { const p = at(t0, out), q = at(t1, out), n = [nx, 0, nz], a = [p[0], y0, p[1]], b = [q[0], y0, q[1]], e = [q[0], y1, q[1]], d = [p[0], y1, p[1]]; s > 0 ? this.quad(b, a, d, e, n, [uv[2], uv[1], uv[0], uv[3]], layer, col) : this.quad(a, b, e, d, n, uv, layer, col) }
      const bar = (y0: number, hh: number, dep: number, out: number, col: string, t: Layer = 'plain') => { const [x, z] = at(L / 2, out); this.box(L + (smooth ? .02 : dep * .9), hh, dep, col, x, y0, z, { ry, t }) }
      const post = (t: number, y0: number, hh: number, w: number, dep: number, out: number, col: string, tt: Layer = 'plain') => { const [x, z] = at(t, out); this.box(w, hh, dep, col, x, y0, z, { ry, t: tt }) }
      if (st === 'blank') strip(0, L, y, y + h, 0, wall, c, [run / SCALE[LAYER[wall]], y / SCALE[LAYER[wall]], (run + L) / SCALE[LAYER[wall]], (y + h) / SCALE[LAYER[wall]]])
      else if (st === 'punch') {
        const k = SCALE[LAYER[wall]]; strip(0, L, y, y + h, 0, wall, c, [run / k, y / k, (run + L) / k, (y + h) / k])
        const w = L / m, ww = Math.min(w * .62, .95), wh = fh * (o.tall || .62)
        for (let a = 0; a < f; a++) { if (a === 0 && o.ground) continue; for (let b = 0; b < m; b++) { const t = w * (b + .5), y0 = y + a * fh + fh * .22, u = Math.floor(this.r() * 4) / 4, v = Math.floor(this.r() * 4) / 4; strip(t - ww / 2, t + ww / 2, y0, y0 + wh, .025, 'win', o.frame || '#ffffff', [u, v, u + .25, v + .25]); post(t, y0 - .07, .08, ww + .14, .16, .06, trim); if (o.lintel) post(t, y0 + wh, .1, ww + .14, .14, .05, trim); if (o.balcony && a && b % 2 === o.balcony - 1) { post(t, y0 - .1, .08, ww + .35, .4, .2, trim); post(t, y0 - .02, .3, ww + .35, .03, .39, '#2c3036') } } }
        if (o.band) for (let a = 1; a < f; a++) bar(y + a * fh - .04, .1, .12, .04, trim)
      } else {
        const g0 = st === 'grid' ? -.22 : 0, uw = 1 / 8, q = Math.floor(this.r() * 8) / 8; strip(0, L, y, y + h, g0, 'glass', glass, [q, ov, q + m * uw * (smooth ? L / bay / m : 1), ov + f * uw])
        const sh = st === 'ribbon' ? fh * .42 : st === 'grid' ? .2 : o.slab ?? .16, sd = st === 'grid' ? .34 : st === 'ribbon' ? .16 : .22
        for (let a = 0; a <= f; a++) if (a < f || o.roof === false) bar(y + a * fh - (a ? sh / 2 : 0), sh, sd, .03, c, st === 'ribbon' ? wall : 'plain')
        const mw = st === 'grid' ? .2 : st === 'fins' ? .09 : .055, md = st === 'grid' ? .34 : st === 'fins' ? .42 : .1
        if (!smooth || L > bay * .7 || i % Math.max(1, Math.round(bay / L)) === 0) for (let b = 0; b < m + (smooth ? 0 : 1); b++) post(b * L / m, y, h, mw, md, st === 'fins' ? .12 : .03, o.fins ? o.fins[(b + i) % o.fins.length] : st === 'grid' ? c : mull)
      }
      run += L
    }
    if (o.roof !== false) { this.slab(pts, y + h + .06, 0, o.roof || '#c9c5bb', { t: o.roofT || 'roof', hole: o.hole }); this.ring(pts, y + h - .1, o.para ?? .42, .2, trim, 'plain') }
    if (o.hole) { const q: MassOpts = { ...o, hole: null, roof: false, inward: true, base: 0 }; this.mass(o.hole, y, h, q); this.ring(o.hole, y + h - .1, o.para ?? .42, .2, trim) }
    return y + h + .06
  }
  // a kerb or parapet running round an outline
  ring(pts: Outline, y: number, h: number, d: number, c: Paint, t: Layer = 'plain') { const N = pts.length; for (let i = 0; i < N; i++) { const [ax, az] = pts[i], [bx, bz] = pts[(i + 1) % N], L = Math.hypot(bx - ax, bz - az); if (L < .01) continue; this.box(L + (N > 14 ? d * .25 : d), h, d, c, (ax + bx) / 2, y, (az + bz) / 2, { ry: -Math.atan2(bz - az, bx - ax), t }) } return this }

  // ---------- lettering and logos, as solid geometry. Both stand on y, centred on x, facing +z. Return their width.
  text(str: string, h: number, d: number, c: Paint | Paint[], x: number, y: number, z: number, o: TextOpts = {}) {
    const F = (GLYPHS as unknown as Glyphs)[o.font || 'sans']; let pen = 0; const key = [...str].map(ch => { const g = F[ch] || F['?'], p = pen; pen += g[0] + (o.track || 0); return [ch, p] as const }); pen -= o.track || 0
    let s = h / 72; if (o.max && pen * s > o.max) s = o.max / pen; const x0 = x - (o.left ? 0 : pen * s / 2)
    this.at(x0, y, z, 0, () => key.forEach(([ch, p]) => { const g = glyph(o.font || 'sans', ch); if (g) { const q = g.clone(); q.scale(s, s, d); q.translate(p * s, 0, 0); this.add(q, Array.isArray(c) ? c[key.findIndex(e => e[1] === p) % c.length] : c, 0, 0, 0, { to: o.glow && 'glow' }) } }))
    return pen * s
  }
  logo(name: string, h: number, d: number, c: LockupOpts['mc'], x: number, y: number, z: number, o: MarkOpts = {}) {
    const L = logoParts(name), b = L.box; let s = h / (b.max.y - b.min.y); const W = b.max.x - b.min.x; if (o.max && W * s > o.max) s = o.max / W
    L.parts.forEach(({ geo, color }, i) => { const g = geo.clone(); g.translate(-(o.left ? b.min.x : (b.min.x + b.max.x) / 2), -b.min.y, 0); g.scale(s, s, d + i * .012); this.add(g, (Array.isArray(c) ? c[i % c.length] : c) || color, x, y, z, { to: o.glow && 'glow' }) })
    return W * s
  }
  // mark + wordmark lockup, sized to fit, centred
  lockup(mark: string | null, word: string, w: number, h: number, d: number, x: number, y: number, z: number, o: LockupOpts = {}) {
    const n = this.g.length, m = h * (o.mk || 1.25); let u = 0; const go = (x0: number) => { u = 0; if (mark) u += this.logo(mark, m, d, o.mc, x0, y - (m - h) / 2, z, { left: 1, glow: o.glow }) + h * .38; u += word.startsWith('@') ? this.logo(word.slice(1), h, d, o.c, x0 + u, y, z, { left: 1, glow: o.glow }) : this.text(word, h, d, o.c || '#111', x0 + u, y, z, { left: 1, font: o.font, track: o.track, glow: o.glow }) }
    go(0); const k = Math.min(1, w / u), dy = h * (1 - k) / 2; M4.makeScale(k, k, 1).setPosition(x - u * k / 2, y - y * k + dy, 0); for (let i = n; i < this.g.length; i++) this.g[i].applyMatrix4(M4); return u * k
  }
  // a signboard carrying a lockup
  board(mark: string | null, word: string, w: number, h: number, bg: Paint, fg: Paint, x: number, y: number, z: number, o: BoardOpts = {}) { return this.at(x, y, z, o.ry || 0, () => { this.box(w, h, o.d || .22, bg, 0, 0, 0, { to: o.lit && 'glow' }); if (o.rim) { this.box(w + .1, .1, (o.d || .22) + .08, o.rim, 0, h - .05, 0).box(w + .1, .1, (o.d || .22) + .08, o.rim, 0, -.05, 0) } this.lockup(mark, word, w * .86, h * (o.k || .42), .07, 0, h * (.5 - (o.k || .42) / 2), (o.d || .22) / 2, { c: fg, mc: o.mc === undefined ? fg : o.mc, font: o.font, mk: o.mk, track: o.track }); if (o.legs) for (const s of [-1, 1]) this.box(.12, o.legs, .12, '#4b5058', s * w * .38, -o.legs, 0) }) }
  geo() { return pack(mergeGeometries(this.g)) }
  build(m: THREE.Material = mat) { const g = new THREE.Group(); if (this.g.length) { const q = new THREE.Mesh(this.geo(), m); q.castShadow = q.receiveShadow = true; g.add(q) } return g }
}
const gc: Record<string, Geo | null> = {}, lc: Record<string, { parts: { geo: Geo; color: string }[]; box: THREE.Box3 }> = {}, svg = new SVGLoader()
const solids = (shapes: THREE.Shape[], seg: number) => { const g = new THREE.ExtrudeGeometry(shapes, { depth: 1, bevelEnabled: false, curveSegments: seg }); return weld(g) }
const flip = (s: THREE.Shape) => { const e = s.extractPoints(6), f = (p: THREE.Vector2[]) => p.map(v => new THREE.Vector2(v.x, -v.y)), q = new THREE.Shape(f(e.shape)); (q as { holes: THREE.Path[] }).holes = e.holes.map(h => new THREE.Path(f(h))); return q }
function glyph(font: string, ch: string) { const id = font + ch; if (id in gc) return gc[id]; const d = (GLYPHS as unknown as Glyphs)[font][ch]?.[1]; if (!d) return gc[id] = null; const p = svg.parse(`<svg xmlns="http://www.w3.org/2000/svg"><path d="${d}"/></svg>`).paths.flatMap(q => q.toShapes()); return gc[id] = solids(p.map(flip), 3) }
const RAW = import.meta.glob('./logos/*.svg', { query: '?raw', import: 'default', eager: true }) as Record<string, string>
export const hasLogo = (n: string) => `./logos/${n}.svg` in RAW
function logoParts(name: string) {
  if (lc[name]) return lc[name]; const src = RAW[`./logos/${name}.svg`]; if (!src) throw Error('no logo ' + name)
  const parts: { geo: Geo; color: string }[] = [], box = new THREE.Box3()
  for (const p of svg.parse(src.replaceAll('currentColor', '#16181c').replace(/url\(#[^)]*\)/g, '#888888')).paths) {
    const st = p.userData!.style as { fill?: string }; if (st.fill === 'none') continue
    const sh = p.toShapes(); if (!sh.length) continue
    const geo = solids(sh.map(flip), 4); geo.computeBoundingBox(); box.union(geo.boundingBox!); parts.push({ geo, color: '#' + p.color.getHexString() })
  }
  return lc[name] = { parts, box }
}

// ---------- canvas signs, for text that changes while you watch
export const signMats: THREE.MeshStandardMaterial[] = []
export function drawSign(cv: HTMLCanvasElement, text: string, { bg, fg, sub, weight = 700, mono }: SignOpts) {
  const c = cv.getContext('2d')!, W = cv.width, H = cv.height
  c.fillStyle = bg; c.fillRect(0, 0, W, H); c.fillStyle = fg; c.textAlign = 'center'; c.textBaseline = 'middle'
  let s = H * (sub ? .5 : .66); const f = (q: number) => `${weight} ${q}px ${mono ? 'ui-monospace, Menlo, monospace' : '"Bricolage Grotesque Variable", sans-serif'}`
  c.font = f(s); const m = c.measureText(text).width; if (m > W * .9) s *= W * .9 / m
  c.font = f(s); c.fillText(text, W / 2, H * (sub ? .38 : .54))
  if (sub) { let q = H * .24; c.font = f(q); const k = c.measureText(sub).width; if (k > W * .9) q *= W * .9 / k; c.font = f(q); c.fillText(sub, W / 2, H * .78) }
}
export function sign(text: string, w: number, h: number, o: SignOpts) {
  const cv = document.createElement('canvas'); cv.height = 192; cv.width = Math.round(192 * w / h)
  drawSign(cv, text, o)
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8
  const face = new THREE.MeshStandardMaterial({ map: tex, emissive: 0xffffff, emissiveMap: tex, emissiveIntensity: .12, roughness: .7 }); signMats.push(face)
  const side = new THREE.MeshStandardMaterial({ color: o.edge || o.bg, roughness: .8 })
  const m = new THREE.Mesh(new THREE.BoxGeometry(w * (o.k || 1), h * (o.k || 1), o.d || .18), [side, side, side, side, face, o.both ? face : side])
  m.castShadow = true; m.userData.cv = cv; m.userData.tex = tex
  m.userData.set = (t: string, q?: Partial<SignOpts>) => { drawSign(cv, t, { ...o, ...q }); tex.needsUpdate = true }
  return m
}

export const put = <T extends THREE.Object3D>(g: THREE.Object3D, m: T, x: number, y: number, z: number, ry = 0, rx = 0) => { m.position.set(x, y, z); m.rotation.set(rx, ry, 0); g.add(m); return m }
export const sub = (g: THREE.Object3D, fn: (k: Kit) => unknown, x = 0, y = 0, z = 0) => { const k = new Kit(4); fn(k); const m = k.build(); m.position.set(x, y, z); g.add(m); return m }
export const ease = (x: number) => x * x * (3 - 2 * x)
export const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x))
export const base = (seed: number, fn: (k: Kit) => unknown) => { const k = new Kit(seed); fn(k); return k.build() }
// a value that kicks to 1 and decays over s seconds
export const kick = (s: number) => { let v = 0; return { go() { v = 1 }, step(dt: number) { return v = Math.max(0, v - dt / s) } } }
