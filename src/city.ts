// The street grid and everything the city itself owns: roads, lots, ordinary blocks, the letter buildings, the viaduct, signs and traffic.
import * as THREE from 'three'
import type { Outline } from './types.ts'
import { SVGLoader } from 'three/examples/jsm/loaders/SVGLoader.js'
import { Kit, type Layer, type MassOpts, type Paint, LAYER, TAU, rng, sign, uber, rect, round, circle, clamp } from './kit.ts'
import * as P from './parts.ts'
import GLYPHS from './glyphs.json'
import { DISTRICTS, inSuper } from './layout.ts'

export const PITCH = 20                                // a block is 16 of land, the rest road and pavement
export const NS: number[] = [], EW: number[] = []                          // street centre lines
for (let i = 0; i < 9; i++) NS.push(26 + i * PITCH, -26 - i * PITCH)
for (let j = -9; j < 9; j++) EW.push(-20 + j * PITCH)
export const COLS = [16, 36, 56, 76, 96, 116, 136, 156, 176].flatMap(x => [x, -x]), ROWS: number[] = []
for (let j = -8; j < 9; j++) ROWS.push(-10 + j * PITCH)
// the lot the letters stand on: three blocks by two, straight across the head of the avenue
export const SITE = [-24.25, -58.25, 44.25, -21.75], SITE_C = [10, -40]
export const inSite = (x: number, z: number, m = 0) => x > SITE[0] - m && x < SITE[2] + m && z > SITE[1] - m && z < SITE[3] + m
const { PAINT } = P, ROAD = '#45423f', AVE = 6.15

// ---------- lots: rounded slabs, one instance per lot and layer. The shader keeps the corner radius constant at any size.
const LAYERS: [out: number, height: number, color: string, layer: Layer][] = [[.42, .02, PAINT, 'plain'], [.34, .026, ROAD, 'asphalt'], [0, .11, '#dcd8cd', 'conc'], [-.17, .121, '#bdb7aa', 'paver'], [-1.05, .131, P.GRASS, 'grass']]
function slabGeo(color: string, layer: Layer) {
  const n = 6, ring: number[][] = [], pos: number[] = [], nor: number[] = [], cs: number[] = [], uvl: number[] = [], col: number[] = [], C = new THREE.Color(color), L = LAYER[layer]
  ;[[1, 1, 0], [-1, 1, 1], [-1, -1, 2], [1, -1, 3]].forEach(([a, b, q]) => { for (let i = 0; i <= n; i++) { const t = (q + i / n) * Math.PI / 2; ring.push([Math.cos(t), Math.sin(t), a, b]) } })
  const v = (x: number, y: number, z: number, nx: number, ny: number, nz: number, a: number, b: number) => { pos.push(x, y, z); nor.push(nx, ny, nz); cs.push(a, b); uvl.push(0, 0, L); col.push(C.r, C.g, C.b) }
  ring.forEach(([x, z, a, b], i) => { const [x2, z2, a2, b2] = ring[(i + 1) % ring.length]
    v(0, 1, 0, 0, 1, 0, 0, 0); v(x2, 1, z2, 0, 1, 0, a2, b2); v(x, 1, z, 0, 1, 0, a, b)
    for (const [p, y] of [[0, 0], [0, 1], [1, 1], [0, 0], [1, 1], [1, 0]]) p ? v(x2, y, z2, x2, 0, z2, a2, b2) : v(x, y, z, x, 0, z, a, b) })
  const g = new THREE.BufferGeometry(), A = (k: string, d: number[], s: number) => g.setAttribute(k, new THREE.Float32BufferAttribute(d, s)); A('position', pos, 3); A('normal', nor, 3); A('cs', cs, 2); A('uvl', uvl, 3); A('color', col, 3); return g
}
export class Lots {
  lift: number; r: number; m: THREE.InstancedMesh<THREE.BufferGeometry>[]
  constructor(scene: THREE.Scene, n: number, lift = 0, radius = 2) {
    this.lift = lift; this.r = radius; this.m = LAYERS.map(([, , c, l]) => {
      const g = slabGeo(c, l), dim = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4); g.setAttribute('dim', dim)
      const tile = ({ plain: 5, asphalt: 9, conc: 3.2, paver: 2.4, grass: 9 } as Partial<Record<Layer, number>>)[l], M = uber({ key: 'lot', uniforms: { uTile: { value: tile } }, head: 'attribute vec2 cs;attribute vec4 dim;uniform float uTile;\n', vert: `
        {float r=min(dim.z,min(dim.x,dim.y));transformed=vec3(cs.x*(dim.x-r)+position.x*r,position.y*dim.w,cs.y*(dim.y-r)+position.z*r);vec4 w=instanceMatrix*vec4(transformed,1.);vUvA=(normal.y>.5?w.xz:vec2(w.x+w.z,w.y))/uTile;}` })
      const m = new THREE.InstancedMesh(g, M, n); m.receiveShadow = true; m.castShadow = false; m.frustumCulled = false; for (let i = 0; i < n; i++) m.setMatrixAt(i, ZERO); scene.add(m); return m
    })
  }
  // x0,z0,x1,z1; `on` picks layers, `y` sinks the whole slab
  set(i: number, [x0, z0, x1, z1]: number[], y = 0, on = 31, r = this.r) {
    this.m.forEach((m, j) => { const [out, h] = LAYERS[j]; if (!(on >> j & 1)) return m.setMatrixAt(i, ZERO); const hx = (x1 - x0) / 2 + out, hz = (z1 - z0) / 2 + out
      if (hx < .05 || hz < .05) return m.setMatrixAt(i, ZERO); m.setMatrixAt(i, M4.makeTranslation((x0 + x1) / 2, y, (z0 + z1) / 2)); (m.geometry.attributes.dim as THREE.BufferAttribute).setXYZW(i, hx, hz, Math.max(.2, r + out), h + this.lift) })
  }
  hide(i: number) { this.m.forEach(m => m.setMatrixAt(i, ZERO)) }
  done() { this.m.forEach(m => { m.instanceMatrix.needsUpdate = true; m.geometry.attributes.dim.needsUpdate = true }) }
}
const ZERO = new THREE.Matrix4().makeScale(0, 0, 0), M4 = new THREE.Matrix4()

export function buildCity(scene: THREE.Scene) {
  const k = new Kit(3)
  k.box(1800, .1, 1800, '#7fa552', 0, -.2, 0, { t: 'grass' }).box(374, .1, 364, ROAD, 0, -.1, -10, { t: 'asphalt' })
  const y = .006, dash = (x: number, z: number, w: number, d: number) => k.box(w, .008, d, PAINT, x, y, z), clear = (x: number, z: number) => !inSite(x, z, 1)
  for (const x of NS) for (let z = -150; z < 130; z += 2) if (EW.every(e => Math.abs(e - z) > 4.6) && clear(x, z)) dash(x, z, .08, .85)
  for (const s of [-1, 1]) for (let z = -18; z < 140; z += 2) if (EW.every(e => Math.abs(e - z) > 4.6)) dash(s * 3.8, z, .08, .85)
  for (const z of EW) for (let x = -150; x < 151; x += 2) if (Math.abs(x) > 9 && NS.every(e => Math.abs(e - x) > 4.6) && clear(x, z)) dash(x, z, .85, .08)
  // junctions: zebra crossings, stop lines, arrows, manholes
  for (const x of NS) for (const z of EW) if (Math.abs(x) < 130 && Math.abs(z) < 125 && clear(x, z)) {
    for (const s of [-1, 1]) {
      for (let i = -3; i <= 3; i++) { if (clear(x, z + s * 4)) dash(x + i * .46, z + s * 3.45, .24, .85); if (clear(x + s * 4, z)) dash(x + s * 3.45, z + i * .46, .85, .24) }
      dash(x - s * .82, z + s * 4.2, 1.4, .1).box(.1, .008, 1.4, PAINT, x + s * 4.2, y, z + s * .82)
      k.at(x - s * .8, y, z + s * 6.2, s > 0 ? 0 : Math.PI, () => k.box(.09, .008, .8, PAINT, 0, 0, .2).slab([[-.24, -.15], [0, -.6], [.24, -.15]], .008, 0, PAINT))
    }
    k.cyl(.2, .2, .008, '#5d5e65', x + .7, y, z + 7.6, { seg: 12 })
  }
  for (const z of EW) if (z > -18 && z < 125) for (const s of [-1, 1]) for (let i = 0; i < 9; i++) dash(s * (2 + i * .46), z + 3.45, .24, .85) && dash(s * (2 + i * .46), z - 3.45, .24, .85)
  const ground = new THREE.Mesh(k.geo(), uber()); ground.receiveShadow = true; scene.add(ground)

  // every lot in town, plus the planted median down the avenue
  const back = ROWS.filter(z => z < -60), cells = COLS.flatMap(x => ROWS.map(z => [x, z])).filter(([x, z]) => !inSite(x, z)), mid = ROWS.filter(z => z > -15), lots = new Lots(scene, cells.length + mid.length + back.length + 1)
  cells.forEach(([x, z], i) => { const s = Math.sign(x), a = Math.abs(x) === 16 ? AVE : Math.abs(x) - 8.25, b = Math.abs(x) + 8.25; lots.set(i, s > 0 ? [a, z - 8.25, b, z + 8.25] : [-b, z - 8.25, -a, z + 8.25]) })
  mid.forEach((z, i) => lots.set(cells.length + i, [-1.55, z - 7.6, 1.55, z + 7.6], 0, 31, 1.5))
  back.forEach((z, i) => lots.set(cells.length + mid.length + i, [-4.2, z - 8.25, 4.2, z + 8.25]))
  const site = cells.length + mid.length + back.length; lots.set(site, SITE, 0, 31, 4); lots.done()
  return { pave: (on: boolean) => { lots.set(site, SITE, 0, on ? 15 : 31, 4); lots.done() } }
}

// ---------- the letters. Eleven office blocks that only make sense from the air, put up as the boom peaks
const outline = (ch: string) => { const p = new SVGLoader().parse(`<svg xmlns="http://www.w3.org/2000/svg"><path d="${(GLYPHS.sans as unknown as Record<string, [number, string]>)[ch][1]}"/></svg>`).paths.flatMap(q => SVGLoader.createShapes(q))[0].extractPoints(7); const f = (q: THREE.Vector2[]) => { const o = q.map(v => [v.x, v.y]); const a = o[0], b = o.at(-1)!; if (Math.hypot(a[0] - b[0], a[1] - b[1]) < .01) o.pop(); return o }; return { pts: f(p.shape), hole: p.holes[0] && f(p.holes[0]) } }
export const TITLE_H = 8.4
export function buildTitle(scene: THREE.Scene, craneAt: (x: number, z: number, h: number) => ReturnType<typeof crane>) {
  const STY: MassOpts[] = [
    { style: 'punch', wall: 'conc', c: '#d9cfba', bay: 1.25, trim: '#efe7d6', lintel: 1, band: 1 }, { style: 'ribbon', c: '#e4e1d8', glass: '#a9c3c8', bay: 1.2 }, { style: 'punch', wall: 'brick', c: '#b4614a', bay: 1.2, trim: '#eadfca', band: 1 },
    { style: 'grid', c: '#ece7da', glass: '#b3cccf', bay: 1.3 }, { style: 'curtain', c: '#dcdad2', glass: '#a6c0c9', bay: .95 }, { style: 'punch', wall: 'conc', c: '#c9b79a', bay: 1.2, trim: '#efe7d6', balcony: 1, lintel: 1 },
  ]
  const letters: { pts: Outline; hole?: Outline; sty: MassOpts }[] = [], line = (word: string, z0: number, z1: number, pick: number[]) => {
    const g = [...word].map(ch => { const o = outline(ch), xs = o.pts.map(p => p[0]), zs = o.pts.map(p => p[1]); return { ...o, x0: Math.min(...xs), x1: Math.max(...xs), z0: Math.min(...zs), z1: Math.max(...zs) } })
    const gap = 6.5, W = g.reduce((a, q) => a + q.x1 - q.x0 + gap, -gap), s = 64 / W; let pen = 0
    g.forEach((q, i) => { const fx = (p: number[]) => [-22 + (pen + p[0] - q.x0) * s, z0 + (p[1] - q.z0) / (q.z1 - q.z0) * (z1 - z0)]; letters.push({ pts: q.pts.map(fx), hole: q.hole?.map(fx), sty: STY[pick[i]] }); pen += q.x1 - q.x0 + gap })
  }
  line('TOKEN', -56, -41.4, [1, 0, 4, 2, 5]); line('VALLEY', -38.8, -24.2, [0, 1, 5, 3, 2, 4])
  const all = letters.map(({ pts, hole, sty }, i) => {
    const k = new Kit(200 + i), H = TITLE_H, top = k.mass(pts, .1, H, { ...sty, floors: 7, hole, roof: '#f2a024', roofT: 'plain', para: .3, trim: sty.trim || '#efe9dc' })
    k.ring(pts, top + .22, .07, .3, '#3a2f2a'); if (hole) k.ring(hole, top + .22, .07, .3, '#3a2f2a')
    // shops along every street front
    const N = pts.length; let area = 0; pts.forEach((p, j) => { const q = pts[(j + 1) % N]; area += p[0] * q[1] - q[0] * p[1] })
    pts.forEach((a, j) => { const b = pts[(j + 1) % N], L = Math.hypot(b[0] - a[0], b[1] - a[1]), s = area > 0 ? 1 : -1, nx = (b[1] - a[1]) / L * s, nz = -(b[0] - a[0]) / L * s; if (L < 2.4 || nz < .5) return
      const n = Math.max(1, Math.floor(L / 3.4)); for (let m = 0; m < n; m++) { const t = (m + .5) / n, x = a[0] + (b[0] - a[0]) * t + nx * .06, z = a[1] + (b[1] - a[1]) * t + nz * .06; k.at(x, .11, z, Math.atan2(nx, nz), () => { P.door(k, 0, 0, 1.9, 1.05, '#3b342e', 0); P.awning(k, 0, 1.22, .3, 2.3, ['#c8372b', '#2f7d5c', '#2f66b0', '#d98a1f', '#5d4a7d'][(i + m) % 5], .8); if ((i + m) % 2) P.parasol(k, .9, 1.7, '#efe7d6', 0) }) } })
    const uni = { uTop: { value: 0 } }, m = new THREE.Mesh(k.geo(), uber({ key: 'rise', uniforms: uni, fhead: 'uniform float uTop;\n', frag: 'if(vWp.y>uTop)discard;' })); m.receiveShadow = true; scene.add(m)
    // scaffolding hugs the walls and leaves when the roof is on
    const f = new Kit(300 + i), step = 1.7; pts.forEach((a, j) => { const b = pts[(j + 1) % N], L = Math.hypot(b[0] - a[0], b[1] - a[1]), s = area > 0 ? 1 : -1, nx = (b[1] - a[1]) / L * s * .5, nz = -(b[0] - a[0]) / L * s * .5; if (L < 1) return; const n = Math.max(1, Math.round(L / step)); for (let q = 0; q <= n; q++) f.box(.07, H + 1, .07, '#8b7f74', a[0] + (b[0] - a[0]) * q / n + nx, .1, a[1] + (b[1] - a[1]) * q / n + nz); for (let q = 1; q < 6; q++) f.box(L, .06, .42, q % 2 ? '#c9a063' : '#a8906a', (a[0] + b[0]) / 2 + nx, q * 1.5, (a[1] + b[1]) / 2 + nz, { ry: -Math.atan2(b[1] - a[1], b[0] - a[0]) }) })
    const sc = f.build(); sc.visible = false; scene.add(sc); return { m, uni, sc }
  })
  // orchard before, plaza after: a farmhouse with a sign that changes its mind
  const farm = new THREE.Group(); { const k = new Kit(9); k.box(5, 2.2, 3.6, '#efe7d6', 0, .1, 0, { t: 'seam' }).plate([[-2.8, 0], [2.8, 0], [0, 1.7]], 4.2, '#7a4a3a', 0, 2.3, -2.1, { t: 'wood' }); P.door(k, .6, 1.85, 1, 1.5, '#7a4a3a', .1); k.at(7, .1, -1, .3, () => { k.box(4, 2.6, 5, '#a63d2f', 0, 0, 0, { t: 'seam' }).plate([[-2.2, 0], [2.2, 0], [1.3, 1.3], [0, 1.9], [-1.3, 1.3]], 5.4, '#5b4a42', 0, 2.6, -2.7).box(2, 1.9, .1, '#f1ebdd', 0, 0, 2.52).box(1.6, 1.6, .1, '#a63d2f', 0, 0, 2.56) }); for (let i = 0; i < 9; i++) P.crate(k, -4 + (i % 3) * .8, 2.6 + Math.floor(i / 3) * .1, .7, '#b98a55', .1 + Math.floor(i / 3) * .56); farm.add(k.build()) }
  const post = sign('Apricots. Not for sale.', 6.4, 1.5, { bg: '#fbf3e0', fg: '#8a3f1d' }); post.position.set(0, 2, 6); farm.add(post); farm.position.set(8, 0, -40); scene.add(farm)
  // square trees, benches and people between the letters
  const kk = new Kit(77); for (let x = -21; x < 42; x += 5.2) { P.oak(kk, x, -22.9, .62, .12); P.oak(kk, x + 2, -57.2, .7, .12); P.lamp(kk, x + 2.6, -22.5, .12) } for (const z of [-53, -46, -39, -32, -27]) { P.oak(kk, -23.3, z, .7, .12); P.oak(kk, 43.2, z, .7, .12) } P.crowd(kk, 24, -22.7, 34, .8, 26, .12); P.crowd(kk, -13, -22.7, 18, .8, 14, .12); for (let x = -18; x < 40; x += 9) P.bench(kk, x, -22.4, 0, .12); const plaza = kk.build(); scene.add(plaza)
  const cranes = [[-23, -40.2], [21, -40.2], [42.6, -40.2]].map(([x, z], i) => craneAt(x, z, 15 + i * 1.6))
  let was = -1
  return { all, cranes, set(q: number) {
    if (q === was) return; if ((q > 0) !== (was > 0)) { farm.visible = q <= 0; plaza.visible = q > .7 } was = q; plaza.visible = q > .7
    all.forEach(({ m, uni, sc }, i) => { const u = clamp(q * 2 - (i * 5 % 11) / 11); uni.uTop.value = u >= 1 ? 99 : u * (TITLE_H + 1); m.visible = u > 0; m.castShadow = u >= 1; sc.visible = u > 0 && u < 1; sc.scale.y = Math.min(1, u + .22) })
    cranes.forEach((c, i) => { c.g.visible = q > 0 && (i === 1 ? true : q < 1) })
  }, sell(on: boolean) { post.userData.set(on ? 'SOLD. Everything is an office now.' : 'Apricots. Not for sale.', on ? { bg: '#c8372b', fg: '#fff6e6' } : {}) } }
}

// ---------- token conveyor down the middle of the avenue, out of the mint
export function buildBelt(scene: THREE.Scene) {
  const c = new Kit(5), Z = -21
  c.box(5, 5, 2.6, '#e2ddd0', 0, .1, Z - .4, { t: 'conc' }).box(5.3, .3, 2.9, '#f2a024', 0, 5.1, Z - .4).box(3, 1.7, .2, '#121317', 0, 2.5, Z + .86); c.text('TOKENS', .5, .12, '#2b2420', 0, 4.4, Z + .9, { track: 5, max: 4 })
  for (let z = -16; z < 135; z += 5) if (EW.every(e => Math.abs(e - z) > 2.4)) { c.box(.9, .4, 1, '#c9c4b8', 0, .1, z, { t: 'conc' }).box(.34, 2.2, .5, '#d9d5ca', 0, .4, z, { t: 'conc' }).plate([[-1.2, .55], [1.2, .55], [.2, -.1], [-.2, -.1]], .4, '#d9d5ca', 0, 1.95, z - .2) }
  c.box(2.5, .2, 160, '#2a2c33', 0, 2.5, 59); for (const s of [-1, 1]) { c.box(.12, .5, 160, '#e8a72c', s * 1.3, 2.45, 59).box(.04, .04, 160, '#5a5d66', s * 1.3, 3.2, 59); for (let z = -19; z < 138; z += 2.5) c.box(.04, .3, .04, '#5a5d66', s * 1.3, 2.95, z) }
  for (let z = -20; z < 100; z += .8) c.box(2.3, .02, .1, '#4c505b', 0, 2.7, z)
  const g = c.build(); scene.add(g); return g
}
export const beltPos = (s: number, lane: number, out: THREE.Vector3) => out.set(lane * .92, 2.93, -20.4 + s * 158)

// ---------- the elevated line above the one cross street no campus ever swallows
export const RAIL = { z: 20, y: 4.35 }
export function buildRail(scene: THREE.Scene) {
  const k = new Kit(12), { z, y } = RAIL; k.box(330, .3, 2, '#d5d1c6', 0, y - .3, z, { t: 'conc' }).box(330, .32, 1.2, '#bdb8ac', 0, y - .6, z, { t: 'conc' }); for (const s of [-1, 1]) k.box(330, .34, .12, '#e6e2d8', 0, y, z + s * .98).box(330, .06, .08, '#7d8287', 0, y, z + s * .42, { t: 'metal' })
  for (let x = -160; x <= 160; x += .9) k.box(.24, .03, 1.4, '#6d6258', x, y, z)
  for (let x = -156; x <= 156; x += 10) if (Math.abs(x) > 8 && NS.every(n => Math.abs(n - x) > 2.2)) k.cyl(.32, .4, y - .6, '#cbc6ba', x, 0, z, { seg: 12, t: 'conc' }).box(.7, .3, 1.7, '#cbc6ba', x, y - .85, z)
  for (const s of [-1, 1]) k.cyl(.32, .4, y - .6, '#cbc6ba', s * 7.2, 0, z, { seg: 12, t: 'conc' })
  // stations
  for (const [x, n] of [[-26, 'Search'], [26, 'Compute'], [86, 'Robots']] as const) { for (const s of [-1, 1]) { k.box(9, .24, 1.1, '#c9c3b6', x, y - .1, z + s * 1.7, { t: 'paver' }).box(9, .05, .1, '#e8a72c', x, y + .14, z + s * 1.2); for (const q of [-4, 0, 4]) k.box(.1, 1.7, .1, '#4b5058', x + q, y + .1, z + s * 2).box(.3, y, .3, '#cbc6ba', x + q, 0, z + s * 2, { t: 'conc' }); k.box(9.4, .1, 1.7, '#c8372b', x, y + 1.8, z + s * 1.8, { t: 'seam' }); P.crowd(k, x, z + s * 1.75, 7, .5, 7, y + .14); k.at(x, y + 1.95, z + s * 2, 0, () => k.board(null, n, 3, .7, '#ffffff', '#1d2024', 0, 0, 0, { k: .55 })) } }
  const line = k.build(); scene.add(line)
  const t = new THREE.Group(); for (let i = 0; i < 4; i++) { const q = new Kit(6); q.at(0, 0, 0, Math.PI / 2, () => { q.mass(round(1.5, 4.6, .3), .22, 1.35, { floors: 1, c: '#f4f2ec', mull: '#f4f2ec', glass: '#8fa9b4', bay: .8, slab: .55, roof: '#dedbd2', para: .06, base: 0 }); q.box(1.56, .2, 4.62, '#c8372b', 0, .5, 0); P.hvac(q, 0, 1.68, 0, .5); for (const a of [-1.5, 1.5]) q.box(1.2, .24, .8, '#2a2d33', 0, 0, a) }); const m = q.build(); m.position.x = -i * 4.9; t.add(m) } t.position.set(0, y + .05, z); scene.add(t)
  return { line, train: t }
}

// ---------- ordinary blocks, each about 15 across, with a few of everything
const hip = (k: Kit, x: number, z: number, w: number, d: number, y: number, h: number, c: Paint) => k.plate([[-w / 2, 0], [w / 2, 0], [0, h]], d, c, x, y, z - d / 2, { t: 'wood' })
export const BLOCKS: ((k: Kit) => void)[] = [
  // brick mid-rises round a yard with shops
  k => { P.path(k, 0, 0, 14.6, 14.6); ([[-3.9, -3.9, 6.2, 6, 5.6, '#a9563f'], [3.9, -4.2, 6, 5.4, 7.6, '#c08a63'], [-4.1, 3.9, 5.8, 5.8, 4.4, '#8e4636'], [3.9, 3.7, 6, 6.2, 5.6, '#b8694f']] as const).forEach(([x, z, w, d, h, c], i) => { const y = k.mass(rect(w, d, x, z), .12, h, { style: 'punch', wall: 'brick', c, trim: '#e8dfcd', lintel: 1, band: 1, bay: 1.15, roof: '#b9b3a6' }); P.roofscape(k, x, y, z, w, d, 3); P.awning(k, x, 1.5, z + d / 2, w * .8, ['#c8372b', '#2f7d5c', '#d98a1f', '#2f66b0'][i]); P.door(k, x, z + d / 2 + .04, 1.6, 1.2, '#3b342e'); if (i === 1) P.tank(k, x + 1.4, y, z - 1) }) },
  // corporate L with a car park
  k => { P.path(k, 0, 0, 14.6, 14.6); let y = k.mass(rect(13.4, 5, 0, -4.3), .12, 5.8, { c: '#ebe7dc', glass: '#a9c6cc', roof: '#cfcbc1' }); P.solar(k, -2.6, y, -4.4, 6, 3); P.hvac(k, 4, y, -4.6); y = k.mass(rect(4.8, 7.6, -4.3, 2.4), .12, 3.6, { style: 'ribbon', c: '#dedacd', glass: '#a9c6cc' }); P.roofscape(k, -4.3, y, 2.4, 4.8, 7.6, 3); P.parking(k, 2.8, 1.4, 7); P.parking(k, 2.8, 5.2, 7); P.door(k, 0, -1.7, 2.4, 1.6); for (const x of [-.6, 6.6]) P.oak(k, x, 3.2, .7) },
  // stepped glass tower
  k => { P.path(k, 0, 0, 14.6, 14.6); const o = { c: '#d6d9d8', glass: '#9dbac8', mull: '#5a6670', roof: '#c4c7c4' }; let y = k.mass(round(12, 11, 1.6, 0, -.6), .12, 3.4, o); for (let i = 0; i < 9; i++) P.planter(k, -4.8 + i * 1.2, 4.1, 1, .5, y); y = k.mass(round(8.4, 7.6, 1.4, 0, -.9), y, 7, o); y = k.mass(round(5.6, 5, 1.2, 0, -1), y, 4.6, o); P.fanbox(k, -1, y, -1); P.fanbox(k, 1, y, -1); P.mast(k, 0, y, -2, 3.4); for (const x of [-6.6, -3, 3, 6.6]) P.oak(k, x, 6.4, .75); P.door(k, 0, 5, 3, 1.8) },
  // warehouse with a sawtooth roof and lorries
  k => { P.path(k, 0, 0, 14.6, 14.6, '#55565c', 'asphalt'); const y = k.mass(rect(13, 8.6, 0, -2.6), .12, 3.2, { style: 'blank', wall: 'rib', c: '#cfd4d3', roof: '#b9bdbc' }); for (let i = 0; i < 5; i++) k.at(-5.2 + i * 2.6, y, -2.6, 0, () => k.plate([[-1.2, 0], [1.2, 0], [-1.2, 1.1]], 7.8, '#aab1b3', 0, 0, -3.9, { t: 'seam' })); for (let i = 0; i < 4; i++) { const x = -4.8 + i * 3.2; k.box(1.9, 1.9, .12, '#f1efe8', x, .3, 1.76, { t: 'rib' }).box(2.1, .14, .8, '#e3a91c', x, 2.3, 2); if (i % 2) P.truck(k, x, 4.9, 0, P.CARS[i], '#f1efe8') } for (let i = 0; i < 6; i++) P.crate(k, 5 + (i % 2) * .85, 5.8, .8, '#b98a55', P.Y + Math.floor(i / 2) * .66) },
  // data centre with its chillers
  k => { P.path(k, 0, 0, 14.6, 14.6, '#c2beb4', 'conc'); for (const z of [-4.4, 1]) { const y = k.mass(rect(13.4, 4.4, 0, z), .12, 3, { style: 'blank', wall: 'rib', c: '#e4e4e0', roof: '#cfcfca' }); for (let i = 0; i < 8; i++) P.fanbox(k, -5.7 + i * 1.62, y, z, 1.25); k.box(13.5, .3, .1, '#2f66b0', 0, 2.3, z + 2.2) } for (let i = 0; i < 9; i++) k.box(1, 1.3, 1.5, '#d5d8d6', -5.6 + i * 1.4, .12, 5.4, { t: 'rib' }).cyl(.36, .36, .08, '#24282b', -5.6 + i * 1.4, 1.42, 5.4) },
  // park: pond, paths, bandstand, picnics
  k => { P.path(k, 0, 0, 1.4, 15, '#dccda8'); P.path(k, 0, 0, 15, 1.4, '#dccda8'); P.disc(k, 0, 0, 2.4, '#dccda8', .04); k.cyl(1.5, 1.6, .3, '#d9d5ca', 0, .14, 0, { seg: 8 }).cyl(0, 1.9, .9, '#7a4a3a', 0, 2.2, 0, { seg: 8 }); for (let i = 0; i < 8; i++) k.cyl(.05, .05, 1.8, '#efe9dc', Math.cos(i * TAU / 8) * 1.4, .4, Math.sin(i * TAU / 8) * 1.4, { seg: 5 }); P.pool(k, 4.2, 4, 4.4, 3.6, .02); for (let i = 0; i < 17; i++) { const x = (k.r() < .5 ? -1 : 1) * (1.6 + k.r() * 5.2), z = (k.r() < .5 ? -1 : 1) * (1.6 + k.r() * 5.2); if (Math.hypot(x - 4.2, z - 4) > 3 && Math.hypot(x, z) > 2.9) P.oak(k, x, z, .75 + k.r() * .5) } P.crowd(k, 0, 0, 12, 1, 6); for (const s of [-1, 1]) { P.bench(k, s * 3, 1.2); P.bench(k, s * 4.4, -1.2, Math.PI) } k.box(1.4, .02, 1.1, '#c8372b', -4, .15, 3.6).box(1.4, .02, 1.1, '#efe9dc', -5.6, .15, 5.4); P.person(k, -4, 4.2); P.person(k, -5.6, 4.6) },
  // courts
  k => { P.court(k, -4.4, -.6, 0); P.court(k, .4, -.6, 0, '#b8593a', '#3f7a5c'); P.court(k, 5.2, -.6, 0); P.path(k, 0, 5.2, 14.4, 1.3); for (let i = 0; i < 7; i++) P.oak(k, -6.4 + i * 2.1, 6.6, .75); for (let i = 0; i < 6; i++) P.oak(k, -6 + i * 2.4, -6.4, .85); P.bikes(k, 4, 5.4, 6, ['#c8372b', '#2f66b0']); P.bench(k, -2, 4.6); P.bench(k, 2, 4.6) },
  // building site
  k => { P.path(k, 0, 0, 15, 15, '#a58d6c', 'asphalt'); for (let f = 0; f < 5; f++) { k.box(8, .18, 6.6, '#c9c5ba', -2.4, .2 + f * 1.5, -2.6, { t: 'conc' }); if (f < 4) for (let i = 0; i < 5; i++) for (const z of [-5.4, -2.6, .2]) k.box(.24, 1.4, .24, '#b3afa4', -5.9 + i * 1.75, .3 + f * 1.5, z) } for (let i = 0; i < 9; i++) k.box(.07, 7.4, .07, '#8b7f74', -6.5 + i * 1.04, .12, 1); for (let f = 0; f < 4; f++) k.box(8.6, .06, .6, '#c9a063', -2.4, 1.4 + f * 1.5, 1.05); for (let i = 0; i < 10; i++) k.box(1.4, .95, .06, i % 2 ? '#2f7d5c' : '#efe9dc', -6.6 + i * 1.46, .12, 7.2).box(.06, .95, 1.4, i % 2 ? '#efe9dc' : '#2f7d5c', 7.2, .12, -6.6 + i * 1.46)
    for (const [x, z, a] of [[4.4, 3.4, .5], [4.6, -3, 2.2]]) k.at(x, .14, z, a, () => { k.box(1.6, .4, 1.9, '#2a2d33', 0, 0, 0).box(1.4, .7, 1.4, '#eaa81e', 0, .5, -.1).box(.6, .8, .7, '#25323b', -.35, 1.1, .2).rod([.3, 1, .5], [.3, 2.5, 1.7], .13, '#eaa81e').rod([.3, 2.5, 1.7], [.3, 1.1, 2.6], .1, '#eaa81e').box(.7, .5, .5, '#5a5d66', .3, .6, 2.6) }); k.cyl(.3, 2, 1.1, '#8f7a5d', -4.4, .12, 4.8, { seg: 9 }); for (let i = 0; i < 4; i++) P.person(k, 1 + i * .8, 4.8 + (i % 2), '#e8892f') },
  // Paris, more or less: stone fronts and slate roofs round a courtyard
  k => { P.path(k, 0, 0, 14.6, 14.6); const H = 4.6, y = k.mass(rect(13.2, 12.6), .12, H, { style: 'punch', wall: 'conc', c: '#dccfb4', trim: '#efe6d3', balcony: 1, band: 1, lintel: 1, bay: 1.15, hole: rect(6, 5.4), roof: '#8c8f96' }); for (const [x, z, w, d] of [[0, -4.6, 13, 3.2], [0, 4.6, 13, 3.2], [-4.8, 0, 3.2, 6], [4.8, 0, 3.2, 6]]) k.box(w - .3, 1.2, d - .5, '#59616c', x, y, z, { t: 'seam' }).box(w - 1, .2, d - 1.2, '#747c87', x, y + 1.2, z); for (let i = 0; i < 8; i++) k.box(.7, .9, .2, '#efe6d3', -5.2 + i * 1.5, y + .1, 6.02).box(.45, .6, .1, '#2b3a45', -5.2 + i * 1.5, y + .22, 6.12); for (let i = 0; i < 5; i++) k.box(.7, .8, .5, '#a9563f', -5 + i * 2.5, y + 1.3, -4.6); for (const x of [-4.4, 0, 4.4]) { P.awning(k, x, 1.5, 6.3, 2.8, '#7a2f3a'); P.parasol(k, x - 1, 7, '#efe7d6') } P.oak(k, 0, 0, .9); P.oak(k, 1.8, 1.4, .7) },
  // houses with pools
  k => { P.path(k, 0, 0, 14.8, 1.8, '#5a5b61', 'asphalt'); [[-4.9, -4.6], [0, -4.8], [4.9, -4.6], [-4.9, 4.6], [0, 4.8], [4.9, 4.6]].forEach(([x, z], i) => { const c = ['#efe6d3', '#d7dfe0', '#e8cfae', '#dfe3d2', '#efe6d3', '#e3c9bd'][i], s = z < 0 ? 1 : -1; k.at(x, .12, z, s > 0 ? 0 : Math.PI, () => { k.box(3.2, 1.8, 2.6, c, 0, 0, 0, { t: 'seam' }); hip(k, 0, 0, 3.8, 3.1, 1.8, 1.3, ['#7a4a3a', '#5b626b', '#93523c'][i % 3]); k.box(1.2, 1.2, .08, '#ffffff', -.8, 0, 1.32, { t: 'rib' }).box(.6, 1.2, .08, '#7a4a3a', .7, 0, 1.32).box(.7, .6, .06, '#ffffff', .2, .9, -1.32, { t: 'glass' }).box(.5, 1, .5, '#a9563f', 1, 2, -.4) }); P.mini(k, P.CARS[i], x - .8, z + s * 2.5, 0); if (i % 2) P.pool(k, x, z - s * 2.4, 2.2, 1); P.oak(k, x + 2.2, z - s * 1.8, .8); P.bush(k, x + 1.8, z + s * 1.8) }) },
  // a golf hole that used to be a farm
  k => { k.slab(circle(3, 26, -3, -3), .13, .03, '#9ccb5a', { t: 'grass' }).slab(circle(1.5, 18, 3.6, -4, .7), .13, .03, '#ead9ad').slab(circle(1.2, 18, -5.4, 2.4, .8), .13, .03, '#ead9ad'); P.pool(k, 3.4, 3.4, 5, 3.4, .02); P.flag(k, -3, -3, 2, .7, .45, '#c8372b'); P.cart(k, .4, .6, '#f4f1e8', .6); for (let i = 0; i < 12; i++) { const a = i * TAU / 12; P[i % 3 ? 'oak' : 'cypress'](k, Math.cos(a) * 6.6, Math.sin(a) * 6.6, .9) } P.person(k, -1.8, -1.8); P.person(k, -1.2, -2.6) },
]
export const PARKS = [5, 6, 10], WORKS = [0, 1, 2, 3, 8, 9, 4]

// a tower crane with a slewing jib
export function crane(scene: THREE.Scene, x: number, z: number, h: number) {
  const Y = '#eaa81e', k = new Kit(1); k.box(2, .4, 2, '#c9c5ba', 0, .1, 0, { t: 'conc' }); for (const a of [-.4, .4]) for (const b of [-.4, .4]) k.box(.1, h, .1, Y, a, .1, b); for (let i = 0; i < h - 1; i++) for (const s of [-1, 1]) k.rod([-.4, i, s * .4], [.4, i + 1, s * .4], .035, Y, { seg: 4 }).rod([s * .4, i, .4], [s * .4, i + 1, -.4], .035, Y, { seg: 4 })
  const t = new Kit(1); t.box(1, .9, 1, '#f1ede2', .1, h, .7).box(.8, .5, .06, '#25323b', .1, h + .3, 1.22).box(1, .3, 1, '#5a5d66', 0, h, 0); for (const s of [-1, 1]) t.box(13, .1, .1, Y, 4.4, h + .9, s * .35); t.box(13, .1, .1, Y, 4.4, h + 1.6, 0).box(1.7, 1.2, .9, '#8f9295', -2, h + .2, 0, { t: 'conc' }); for (let i = 0; i < 13; i++) t.rod([-2 + i, h + .9, .35], [-1.5 + i, h + 1.6, 0], .035, Y, { seg: 4 }).rod([-1.5 + i, h + 1.6, 0], [-1 + i, h + .9, -.35], .035, Y, { seg: 4 }); t.box(.1, 2.6, .1, Y, 0, h + .9, 0).rod([0, h + 3.4, 0], [8, h + 1.6, 0], .025, '#333').rod([0, h + 3.4, 0], [-2, h + 1.4, 0], .025, '#333').box(.03, h * .42, .03, '#333', 7.6, h * .5 + .9, 0).box(1.9, .34, .6, '#c9c5ba', 7.6, h * .5 + .6, 0, { t: 'conc' })
  const g = new THREE.Group(), tg = t.build(); g.add(k.build(), tg); g.position.set(x, 0, z); scene.add(g); return { g, tg, o: x + z }
}

// ---------- street furniture
export function furniture(scene: THREE.Scene) {
  const late = new THREE.Group(); scene.add(late)
  const k = new Kit(71), r = rng(5)
  for (const x of [...NS, 8.5, -8.5]) for (const z of EW) if (Math.abs(x) < 130 && z > -105 && z < 125 && !inSite(x, z, 3) && !inSite(x + 3, z + 9, 1)) {
    if (inSuper(x, z, 1) || inSuper(x + 2, z + 5, .4) || inSuper(x + 2, z + 8, .4)) continue
    const ave = Math.abs(x) < 9, a = ave ? Math.sign(x) * 6.55 : x + 2.05, s = ave ? -Math.sign(x) : -1
    for (const q of [5, 12.4]) k.cyl(.035, .06, 2.9, '#3b3f47', a, .1, z + q, { seg: 6 }).box(.8, .06, .1, '#3b3f47', a + s * .35, 3, z + q).box(.34, .05, .18, '#ffe9b0', a + s * .6, 2.94, z + q, { to: 'glow' })
    k.cyl(.09, .11, .34, '#c8372b', a, .12, z + 4.2, { seg: 8 }).ball(.09, '#c8372b', a, .5, z + 4.2, { detail: 1 })
    if (r() < .5) k.cyl(.14, .12, .42, '#2f5f4a', a, .12, z + 8.4, { seg: 10 })
    if (r() < .4) P.bench(k, a + (ave ? Math.sign(x) * .2 : .2), z + 9.6, Math.PI / 2, .12)
    if (r() < .22) k.at(a + (ave ? 0 : .1), .12, z + 7, 0, () => k.box(1.1, .08, 2.4, '#e6e2d8', 0, 1.6, 0).box(.05, 1.4, 2.2, '#ffffff', .45, .1, 0, { t: 'glass' }).box(.4, .08, 1.7, '#a06a3e', .1, .42, 0).box(.05, 1.6, .05, '#4b5058', -.4, 0, 1.1).box(.5, 1.1, .06, ['#c8372b', '#2f66b0', '#d98a1f'][Math.floor(r() * 3)], .1, .3, -1.15))
    if (r() < .16) k.at(a - .02, .12, z + 11, 0, () => { k.box(.6, .9, .9, '#c8372b', 0, .1, 0); P.parasol(k, 0, 0, '#f2c33d', .1) })
    if (ave) for (const q of [6.6, 9.8, 13]) P.oak(k, a + Math.sign(x) * .6, z + q, .62, .12)
  }
  scene.add(k.build()); k.g = []
  for (const [x, z, c, t] of [[-7, 31.5, '#c8372b', 'Pivot tacos'], [7, 32, '#2f7d5c', 'Series Bagels'], [7, 51, '#d98a1f', 'Runway ramen']] as const) {
    k.at(x, .12, z, x < 0 ? Math.PI / 2 : -Math.PI / 2, () => { k.box(2.7, 1.3, 1.2, c, 0, .25, 0).box(.6, .8, 1.1, '#efece4', 1.6, .25, 0).box(1.7, .6, .08, '#33261d', -.2, .85, .6); P.awning(k, -.2, 1.5, .6, 1.9, c, .7); P.person(k, -.2, 1.4, undefined, 0); P.person(k, .6, 1.5, undefined, 0); k.text(t, .3, .05, '#fffaf0', -.1, .42, .61, { max: 2.4 }) })
  }
  late.add(k.build())
  // hoardings
  const ads = [['We’re hiring', 'We’re also laying off', '#f0b429', '#2b2740'], ['Your job, but cheaper', 'Book a demo', '#2f66b0', '#ffffff'], ['Stop hiring humans?', 'Asked by a human', '#c8372b', '#fffaf0'], ['Now with agents', 'The app is the same', '#2f7d5c', '#fffaf0'], ['GPUs for sale', 'Slightly melted', '#1d2024', '#ffd98a']]
  ;[[-116, 56], [30, 22.8], [62, 63], [-96, 36], [103, 13]].forEach(([x, z], i) => { const a = ads[i], s = sign(a[0], 5.6, 2.3, { bg: a[2], fg: a[3], sub: a[1], edge: '#2a2d33' }), q = new Kit(1); s.position.set(x, 4.8, z); s.rotation.y = .4; late.add(s); q.cyl(.16, .2, 3.6, '#5a5f66', 0, 0, -.2, { seg: 10 }).box(5.8, .12, .5, '#5a5f66', 0, 3.5, .05).box(5.8, 2.5, .1, '#3a3d44', 0, 3.55, -.14); for (const u of [-1.6, 0, 1.6]) q.box(.3, .1, .2, '#ffe9b0', u, 3.62, .5, { to: 'glow' }); const m = q.build(); m.position.set(x, 0, z); m.rotation.y = .4; late.add(m) })
  return late
}

// a motorway-style gantry over the street at the entrance to every district
export function gateways() {
  const g = new THREE.Group(), k = new Kit(9)
  for (const { name, sub, tint, signs } of DISTRICTS) for (const [x, z] of signs) {
    const ave = x === 0, w = ave ? 9.4 : 6.6, y = ave ? 7 : 5.6, a = ave ? 6.7 : 2.3
    for (const s of [-1, 1]) k.cyl(.1, .13, y + .6, '#9aa0a5', x + s * a, .1, z, { seg: 8, t: 'metal' }); for (const h of [y - .5, y + .5]) k.box(a * 2 + .3, .1, .1, '#9aa0a5', x, h, z - .12)
    k.box(w + .16, 1.76, .1, '#ffffff', x, y - .88, z - .04).box(w + .16, .12, .3, tint, x, y + .9, z)
    const b = sign(name, w, 1.6, { bg: '#1f6b4a', fg: '#ffffff', sub, edge: '#1f6b4a', d: .1 }); b.position.set(x, y, z + .04); g.add(b)
  }
  g.add(k.build()); return g
}

// ---------- traffic: every car keeps its distance and obeys the lights
interface Car { l: Lane; p: number; v: number; max: number; i: number; x: number; z: number; k: number; a: number }
interface Lane { ax: 'x' | 'z'; c: number; d: number; stops: number[][]; lo: number; hi: number; cars: Car[] }
export function makeTraffic(n = 170) {
  const r = rng(99), lanes: Lane[] = [], W = 3.1
  const inter = [...NS.map(x => [x, W]), [0, 7]]
  for (const x of NS) if (Math.abs(x) < 150) for (const d of [-1, 1]) lanes.push({ ax: 'z', c: x - d * .82, d, stops: EW.map(z => [z, W]), lo: -145, hi: 135, cars: [] })
  for (const s of [-1, 1]) for (const o of [2.7, 5]) lanes.push({ ax: 'z', c: s * o, d: -s, stops: EW.filter(z => z > -15).map(z => [z, W]), lo: -15, hi: 135, cars: [] })
  for (const z of EW) if (Math.abs(z) < 130) for (const d of [-1, 1]) lanes.push({ ax: 'x', c: z + d * .82, d, stops: inter, lo: -150, hi: 150, cars: [] })
  const total = lanes.reduce((a, l) => a + l.hi - l.lo, 0), cars: Car[] = [], pickLane = () => { let q = r() * total; return lanes.find(l => (q -= l.hi - l.lo) <= 0) || lanes[0] }
  for (let i = 0; i < n; i++) { const l = pickLane(), c = { l, p: 0, v: 0, max: 3.2 + r() * 1.6, i } as Car; l.cars.push(c); cars.push(c) }
  lanes.forEach(l => l.cars.forEach((c, i) => { c.p = l.lo + (i + r() * .5) * (l.hi - l.lo) / l.cars.length }))
  return { cars, step(dt: number, t: number, lands: number[][]) {
    const ph = t % 16, green = { z: ph < 5.8, x: ph > 8 && ph < 13.8 }
    for (const l of lanes) for (const c of l.cars) {
      const len = l.hi - l.lo; let gap = 99
      for (const o of l.cars) if (o !== c) { const g = ((o.p - c.p) * l.d % len + len) % len; if (g < gap) gap = g }
      let room = gap - 3
      if (!green[l.ax]) for (const [s, w] of l.stops) { const g = (s - c.p) * l.d - w - 2.2; if (g > -.35 && g < room) room = g }
      const want = Math.min(c.max, Math.max(0, room * 1.6)); c.v += Math.max(-14 * dt, Math.min(4 * dt, want - c.v)); c.v = Math.max(0, c.v)
      c.p += c.v * dt * l.d; if (c.p > l.hi) c.p -= len; if (c.p < l.lo) c.p += len
      c.x = l.ax === 'x' ? c.p : l.c; c.z = l.ax === 'x' ? l.c : c.p; c.k = Math.max(0, Math.min(1, (Math.min(c.p - l.lo, l.hi - c.p) - .3) / .6)); c.a = l.ax === 'x' ? l.d * Math.PI / 2 : l.d > 0 ? 0 : Math.PI
      // where a campus has swallowed the street, traffic dives under it and comes up on the far side
      for (const [x0, z0, x1, z1] of lands) { const q = Math.min(c.x - x0, x1 - c.x, c.z - z0, z1 - c.z); if (q > 0) c.k = Math.min(c.k, Math.max(0, 1 - q / 1.2)) }
    }
    return green
  } }
}
