// The flat street-grid city: roads, data centre, conveyor, city blocks, campuses and street furniture.
import * as THREE from 'three'
import { Kit, rng, sign } from './world.js'
import { DISTRICTS, inSuper } from './layout.js'

export const P = 20                                   // block pitch: 16 of land, the rest road and pavement
export const NS = [], EW = []                         // street centre lines
for (let i = 0; i < 10; i++) NS.push(26 + i * P, -26 - i * P)
for (let j = -9; j < 9; j++) EW.push(-20 + j * P)
export const COLS = [16, 36, 56, 76, 96, 116, 136, 156, 176, 196].flatMap(x => [x, -x]), ROWS = []
for (let j = -9; j < 9; j++) ROWS.push(-10 + j * P)
export const DC = { z: -30, w: 37, d: 10, h: 17, face: -24.9 }
export const inDC = (x, z) => Math.abs(x) < 20 && Math.abs(z - DC.z) < 6

export const KERB = '#cfccc4', PAINT = '#f1efe8', GRASS = '#74b343'
const ROAD = '#3a3b43', PAVE = '#bdbab2'

export function buildCity(scene) {
  const k = new Kit(3), G = 1200
  k.box(G, .1, G, '#67a53b', 0, -.16, 0)
  const lane = (x, z, w, d) => k.box(w + 1.2, .06, d + 1.2, KERB, x, -.05, z)
  // kerbs first, then asphalt a hair higher so junctions merge cleanly
  const strips = [[0, 70, 11.6, 180], ...NS.map(x => [x, 0, 2.9, 600]), ...EW.map(z => [0, z, 600, 2.9])]
  strips.forEach(([x, z, w, d]) => lane(x, z, w, d)); strips.forEach(([x, z, w, d], i) => k.box(w, .06, d, ROAD, x, -.035 + i * .0006, z))
  k.box(3, .16, 177, GRASS, 0, 0, 71.5).box(3.3, .1, 177.2, KERB, 0, 0, 71.5)
  for (const x of COLS) for (const z of ROWS) if (!inDC(x, z)) k.box(16.5, .1, 16.5, KERB, x, 0, z).box(16, .03, 16, GRASS, x, .09, z)
  const y = .035
  const nsAll = [...NS, -4.1, 4.1]
  for (const x of nsAll) for (let z = -140; z < 140; z += 2) { if (EW.every(e => Math.abs(e - z) > 3.2) && !inDC(x, z) && !(Math.abs(x) < 5 && z < -19)) k.box(.09, .01, .7, PAINT, x, y, z) }
  for (const z of EW) for (let x = -150; x < 150; x += 2) { if (Math.abs(x) > 8 && NS.every(e => Math.abs(e - x) > 3.2)) k.box(.7, .01, .09, PAINT, x, y, z) }
  // zebra crossings, stop lines, manholes
  for (const x of NS) for (const z of EW) if (Math.abs(x) < 110 && Math.abs(z) < 105) {
    for (const s of [-1, 1]) { for (let i = -2; i <= 2; i++) k.box(.3, .012, .8, PAINT, x + i * .54, y, z + s * 2.15).box(.8, .012, .3, PAINT, x + s * 2.15, y, z + i * .54); k.box(1.25, .012, .13, PAINT, x + s * .7, y, z - s * -2.85) }
    k.cyl(.2, .2, .012, '#55565e', x + .7, y, z + 4.6, { seg: 10 })
  }
  for (const z of EW) if (z > -18 && z < 110) for (const s of [-1, 1]) for (let i = 0; i < 7; i++) k.box(.32, .012, .8, PAINT, s * (2.2 + i * .6), y, z + 2.15).box(.32, .012, .8, PAINT, s * (2.2 + i * .6), y, z - 2.15)
  const ground = k.build(); ground.children.forEach(m => m.castShadow = false); scene.add(ground)

  // ---- the data centre at the head of the avenue
  const d = new Kit(8), W = DC.w, H = DC.h
  d.box(W + 3, .2, DC.d + 2.4, PAVE, 0, 0, DC.z)
  d.box(W, H, DC.d, '#3458a8', 0, 0, DC.z).box(W + .5, .5, DC.d + .5, '#e8e6df', 0, H, DC.z)
  for (let i = 0; i <= 22; i++) d.box(.16, H - 3.6, .35, '#2a4a92', -W / 2 + i * W / 22, 3.6, DC.face - .05)
  for (const s of [-1, 1]) for (let r = 0; r < 4; r++) for (let i = 0; i < 6; i++) d.box(.1, 1.6, 1.1, i % 3 ? '#35528f' : '#7ea3d6', s * W / 2, 2.4 + r * 3.4, DC.z - 4 + i * 1.6)
  // loading docks with trucks, then the conveyor mouth
  for (let i = 0; i < 10; i++) { const x = (i < 5 ? -16.4 + i * 2.7 : 5.6 + (i - 5) * 2.7); d.box(1.9, 2.3, .2, '#c9cdd4', x, .4, DC.face + .05); for (let j = 0; j < 5; j++) d.box(1.8, .05, .06, '#8e949e', x, .7 + j * .4, DC.face + .17); d.box(2.1, .14, .7, '#f0b429', x, 2.8, DC.face + .3) }
  for (const x of [-13.7, -8.3, 8.3, 13.7]) d.box(1.1, 1.4, 2.6, '#f2f0ea', x, .5, DC.face + 1.6).box(1.05, 1, .8, ['#e4572e', '#2f7dd1'][x > 0 ? 1 : 0], x, .4, DC.face + 3.4).box(.9, .4, .06, '#1d2c3c', x, .9, DC.face + 3.82)
  d.box(4, 5, 1.2, '#e8e6df', 0, 0, DC.face + .3).box(3, 1.9, 1.3, '#15181f', 0, 2.5, DC.face + .32)
  // rooftop plant: chillers, pipes, gantry
  for (let i = 0; i < 11; i++) for (const z of [-3, 0]) { const x = -W / 2 + 2 + i * 3.3; d.box(2.4, 1, 2, '#b9bec6', x, H + .5, DC.z + z).cyl(.75, .75, .15, '#3a3f49', x, H + 1.5, DC.z + z, { seg: 14 }) }
  for (const z of [1.6, 2.1, 2.6]) d.cyl(.13, .13, W - 3, '#d98032', 0, H + .8 - (W - 3) / 2, DC.z + z, { seg: 6 }) && d.b.solid.at(-1).translate(0, -(H + .8), -(DC.z + z)).rotateZ(Math.PI / 2).translate(0, H + .8, DC.z + z)
  // private power station next door: cooling towers, substation, pylons
  for (const [x, z] of [[36, -30], [36, -50]]) {
    d.box(13, .14, 13, PAVE, x, 0, z)
    if (z === -30) { for (const [a, b] of [[-2.4, -1.6], [2.5, 1.4]]) { const pts = []; for (let i = 0; i <= 12; i++) { const t = i / 12; pts.push(new THREE.Vector2(1.45 + 1.05 * (t - .72) ** 2 * 1.9, t * 8.5)) } d.add(new THREE.LatheGeometry(pts, 28), '#e6e2d8', x + a, 0, z + b).cyl(1.47, 1.5, .5, '#d3573a', x + a, 7.2, z + b, { seg: 28 }) } d.box(3, 1.6, 2, '#c4c0b6', x + 2.6, 0, z - 3.2) }
    else for (let i = 0; i < 9; i++) { const a = x - 3.4 + (i % 3) * 3.2, b = z - 3 + Math.floor(i / 3) * 3; d.box(1.4, 1.2, 1, '#9aa3a8', a, .1, b).cyl(.12, .12, .9, '#d98032', a - .4, 1.3, b, { seg: 6 }).cyl(.12, .12, .9, '#d98032', a + .4, 1.3, b, { seg: 6 }) }
  }
  // solar farm on the strip behind it
  for (let z = -128; z < -42; z += 2.4) if (EW.every(e => Math.abs(e - z) > 2.6)) for (const x of [-3.6, 0, 3.6]) d.box(3.2, .08, 1.5, '#26448c', x, .7, z, { rx: 0 }).box(3.3, .05, .06, '#dfe4ea', x, .79, z).box(.12, .7, .12, '#8b8e94', x, 0, z)
  scene.add(d.build())

  // ---- token conveyor down the middle of the avenue
  const c = new Kit(5)
  for (let z = -22; z < 155; z += 5.5) if (EW.every(e => Math.abs(e - z) > 2)) { c.box(.3, 2.5, .3, '#e0a021', -.9, 0, z).box(.3, 2.5, .3, '#e0a021', .9, 0, z).box(2.1, .2, .2, '#e0a021', 0, 1.3, z); c.box(.8, .5, .8, '#8b8e94', 0, .1, z) }
  c.box(2.5, .22, 182, '#23252c', 0, 2.5, 66); for (const s of [-1, 1]) c.box(.14, .5, 182, '#e0a021', s * 1.3, 2.45, 66)
  for (let z = -24; z < 90; z += .9) c.box(2.2, .03, .1, '#4c505b', 0, 2.72, z)
  scene.add(c.build())
}

// tokens ride the belt
export const beltPos = (s, lane, out) => out.set(lane * .92, 2.98, -25 + s * 165)

// ---------- buildings. `w` footprint; ribbon glazing reads far better at this size than dots
const WALL = ['#e9e4d8', '#c4644a', '#8d9caa', '#d8c39c', '#a9563f', '#f1eee6', '#5f7486', '#b9b3a6']
function tower(k, w, h, d, c, x, z, y = 0, style = 0) {
  const n = Math.max(1, Math.round(h / 1.05)), f = h / n
  k.box(w, h, d, c, x, y, z)
  for (let i = 0; i < n; i++) {
    const yy = y + i * f + f * .3, to = (i * 7 + Math.round(x * 3 + w * 5)) % 3 ? 'lit' : 'dark'
    if (style === 0) k.box(w + .06, f * .46, d - .5, '#fff', x, yy, z, { to }).box(w - .5, f * .46, d + .06, '#fff', x, yy, z, { to })
    else { const m = Math.round(w / .8), q = Math.round(d / .8); for (let j = 0; j < m; j++) k.box(.42, f * .52, d + .05, '#fff', x - w / 2 + (j + .5) * w / m, yy, z, { to: (i + j) % 3 ? 'lit' : 'dark' }); for (let j = 0; j < q; j++) k.box(w + .05, f * .52, .42, '#fff', x, yy, z - d / 2 + (j + .5) * d / q, { to: (i * 2 + j) % 3 ? 'lit' : 'dark' }) }
  }
  if (style === 0) for (let j = 1; j < Math.round(w / 1.1); j++) k.box(.09, h, d + .1, c, x - w / 2 + j * w / Math.round(w / 1.1), y, z)
  // parapet + recessed roof
  k.box(w + .16, .28, d + .16, '#efece4', x, y + h, z).box(w - .3, .02, d - .3, '#a8a69f', x, y + h + .28, z)
  return y + h + .3
}
function roofKit(k, w, d, x, y, z) {
  const r = k.r, n = 2 + Math.floor(r() * 3)
  for (let i = 0; i < n; i++) { const a = x + (r() - .5) * (w - 1.3), b = z + (r() - .5) * (d - 1.3); r() < .6 ? k.box(.7, .4, .55, '#c5c9ce', a, y, b).cyl(.18, .18, .05, '#4b505a', a, y + .4, b, { seg: 10 }) : k.cyl(.1, .1, .5, '#8e949e', a, y, b, { seg: 6 }).cyl(.17, .17, .1, '#8e949e', a, y + .5, b, { seg: 8 }) }
  if (r() < .3) k.cyl(.55, .55, .9, '#8a5a3c', x + w * .22, y + .5, z - d * .2, { seg: 12 }).cyl(0, .62, .4, '#5e4636', x + w * .22, y + 1.4, z - d * .2, { seg: 12 }).box(.7, .5, .7, '#5b5f66', x + w * .22, y, z - d * .2)
}
export const mini = (k, c, x, z, ry = 0) => { const g = [[.62, .3, 1.35, c, .1], [.54, .26, .7, '#22384a', .4]]; g.forEach(([w, h, d, q, y]) => k.box(ry ? d : w, h, ry ? w : d, q, x, y, z)) }
export const CARS = ['#d9412e', '#f2f0ea', '#e9b01f', '#3373c4', '#4d525c', '#2f9a72', '#f2f0ea']
export const tree = (k, x, z, s = 1, y = 0) => k.cyl(.08 * s, .11 * s, .6 * s, '#6d4f3a', x, y, z, { seg: 5 }).ball(.62 * s, '#3c8632', x, y + 1.05 * s, z).ball(.42 * s, '#58a43c', x + .28 * s, y + 1.4 * s, z + .15 * s, { detail: 0 })
const lawn = (k, c = GRASS) => k.box(10.3, .12, 10.3, KERB, 0, 0, 0).box(9.9, .06, 9.9, c, 0, .1, 0)

// each design fills a whole 10 x 10 block, so no two neighbours repeat awkwardly
export const BLOCKS = [
  k => { lawn(k, PAVE); const r = k.r; [[-2.6, -2.6], [2.6, -2.6], [-2.6, 2.6], [2.6, 2.6]].forEach(([x, z], i) => { const w = 3.7 + r() * .6, d = 3.7 + r() * .6, y = tower(k, w, 3 + [2, 4, 0, 1][i], d, WALL[i + 1], x, z, .15, i % 2); roofKit(k, w, d, x, y, z); k.box(1.1, .1, .5, '#c8432f', x, 1.1, z + d / 2 + .25) }) },
  k => { lawn(k); const y = tower(k, 8, 3.2, 3.6, '#e9e4d8', 0, -2.6, .15); tower(k, 3.4, 5.2, 5, '#e9e4d8', -2.3, 1.6, .15); roofKit(k, 7, 3, 1, y, -2.6); for (let i = 0; i < 3; i++) k.box(2, .06, .7, '#23418c', 1 + (i % 2) * 2.2, y + .15, -3.4 + i * .8); k.box(4.6, .05, 5.2, '#4a4b52', 2.3, .15, 2.4); for (let i = 0; i < 6; i++) { k.box(.05, .02, 1.5, PAINT, .4 + i * .8, .2, 1.2); if (i % 4) mini(k, CARS[i], .8 + i * .8 - .02, 1.2) } tree(k, 4.3, 4.3, .9); tree(k, .6, 4.3, .8); tree(k, -4.4, 4.5, .8) },
  k => { lawn(k, PAVE); let y = tower(k, 7.6, 2.4, 7.6, '#8d9caa', 0, 0, .15); y = tower(k, 5.4, 5.4, 5.4, '#8d9caa', 0, 0, y); y = tower(k, 3.4, 3, 3.4, '#c9d2d8', 0, 0, y); k.cyl(.05, .09, 2.4, '#c33', 0, y, 0, { seg: 6 }); for (const s of [-1, 1]) for (const t of [-1, 1]) tree(k, s * 4.3, t * 4.3, .75, .1) },
  k => { lawn(k); const y = tower(k, 8.4, 2, 7.4, '#f1eee6', 0, -.8, .15); for (let i = 0; i < 4; i++) { const g = new THREE.BoxGeometry(1.7, 1, 7.2); const p = g.attributes.position; for (let j = 0; j < p.count; j++) if (p.getY(j) > 0 && p.getX(j) > 0) p.setY(j, -.5); k.add(g, '#a4adb3', -3.1 + i * 2.05, y + .45, -.8) } for (let i = 0; i < 4; i++) k.box(1.3, 1.3, .1, '#d6d9dc', -3 + i * 2, .2, 2.95); mini(k, '#e9b01f', -3, 4.1); k.box(.9, 1, 2, '#f2f0ea', 1, .3, 4.1); tree(k, 4.2, 4.3, .8) },
  k => { lawn(k); for (const z of [-2.9, 0, 2.9]) { k.box(9, 1.9, 2.1, '#dfe1e3', 0, .15, z).box(9.1, .1, 2.2, '#f7f7f4', 0, 2.05, z); for (let i = 0; i < 7; i++) k.cyl(.42, .42, .22, '#2f343d', -3.8 + i * 1.27, 2.15, z, { seg: 12 }).box(.7, .06, .08, '#8a929d', -3.8 + i * 1.27, 2.37, z); for (let i = 0; i < 12; i++) k.box(.3, .9, .05, i % 3 ? '#aab1b8' : '#22a06b', -4 + i * .72, .6, z + 1.07) } },
  // park
  k => { lawn(k); k.box(1, .03, 9.9, '#d9c9a4', 0, .16, 0).box(9.9, .03, 1, '#d9c9a4', 0, .16, 0).cyl(1.7, 1.7, .05, '#d9c9a4', 0, .16, 0).box(1.2, .9, 1.2, '#b9b3a6', 0, .2, 0).cyl(.12, .3, 1.7, '#7e8a86', 0, 1.1, 0, { seg: 8 }).ball(.3, '#7e8a86', 0, 2.95, 0); const r = k.r; for (let i = 0; i < 20; i++) { const x = (r() < .5 ? -1 : 1) * (1.2 + r() * 3.4), z = (r() < .5 ? -1 : 1) * (1.2 + r() * 3.4); if (Math.hypot(x, z) > 2.2) tree(k, x, z, .7 + r() * .5, .1) } for (const s of [-1, 1]) k.box(1, .08, .3, '#9a6a42', s * 2.6, .4, .75).box(1, .3, .06, '#9a6a42', s * 2.6, .5, .9) },
  // sports courts
  k => { lawn(k); for (const [x, c, q] of [[-2.5, '#c8693f', '#3c7a58'], [2.5, '#3673ad', '#2b8a63']]) { k.box(4.5, .04, 8.8, q, x, .15, 0).box(3.3, .04, 7, c, x, .18, 0).box(3.3, .02, .06, PAINT, x, .22, 0).box(.06, .02, 7, PAINT, x - 1.62, .22, 0).box(.06, .02, 7, PAINT, x + 1.62, .22, 0).box(3.3, .02, .06, PAINT, x, .22, 3.45).box(3.3, .02, .06, PAINT, x, .22, -3.45) } k.box(3.5, .5, .04, '#e9ecee', 2.5, .2, 0); for (const s of [-1, 1]) k.cyl(.05, .05, 1.8, '#555', -2.5, .2, s * 3.5, { seg: 5 }).box(.9, .6, .06, '#fff', -2.5, 1.7, s * 3.4); for (const [x, z] of [[-1, 1], [-3, -1.4], [2.2, 2], [3, -2]]) k.cyl(.12, .16, .5, x < 0 ? '#e9b01f' : '#fff', x, .2, z, { seg: 6 }).ball(.13, '#c98f68', x, .85, z, { detail: 0 }) },
  // building site: slabs, scaffold, hoarding, digger
  k => { k.box(10.3, .14, 10.3, '#a48e70', 0, 0, 0); for (let f = 0; f < 4; f++) { k.box(6, .16, 5, '#b9b6ae', -1.4, .2 + f * 1.4, -1.6); for (let i = 0; i < 4; i++) for (const z of [-3.8, .6]) if (f < 3) k.box(.2, 1.3, .2, '#9c9991', -4 + i * 1.75, .3 + f * 1.4, z) } for (let i = 0; i < 6; i++) k.box(.06, 5.6, .06, '#c77a2c', -4.5 + i * 1.25, .1, 1.3); for (let f = 0; f < 4; f++) k.box(6.4, .05, .5, '#c9a063', -1.4, 1.2 + f * 1.3, 1.25); for (let i = 0; i < 8; i++) k.box(1.2, .8, .06, i % 2 ? '#2f7f86' : '#e9e4d8', -4.4 + i * 1.26, .1, 5).box(.06, .8, 1.2, i % 2 ? '#e9e4d8' : '#2f7f86', 5, .1, -4.4 + i * 1.26); k.box(1.1, .3, 1.5, '#3b3d42', 2.8, .15, 3).box(1, .7, 1, '#f0ad1e', 2.8, .45, 3).box(.2, .2, 1.8, '#f0ad1e', 3.2, 1.2, 1.9, { rx: 0 }).box(.5, .4, .4, '#f0ad1e', 3.2, .5, 1); for (let i = 0; i < 4; i++) k.box(1.6, .1, .25, '#c9a063', .2, .14 + i * .1, 3.4) ; k.cyl(1, 1.3, .7, '#8f7a5d', -3, .1, 3.4, { seg: 9 }) },
  // courtyard flats with washing lines and balconies
  k => { lawn(k); for (const [x, z, w, d] of [[0, -3.5, 9, 2.6], [-3.5, 1.2, 2.4, 6.6], [3.5, 1.2, 2.4, 6.6]]) { const y = tower(k, w, 4, d, '#c4644a', x, z, .15, 1); roofKit(k, w, d, x, y, z) } for (let f = 0; f < 3; f++) for (const x of [-2, 0, 2]) k.box(.9, .3, .5, '#efece4', x, 1.1 + f, -2); for (const [x, z] of [[-1, 0], [1, 1.4], [0, 3.4], [-1.2, 2.6]]) tree(k, x, z, .8, .1) },
  // twin glass towers
  k => { lawn(k, PAVE); for (const [x, z, h] of [[-2.5, -2, 9], [2.6, 1.6, 7]]) { const y = tower(k, 3.8, h, 3.8, '#5f7486', x, z, .15); roofKit(k, 3.6, 3.6, x, y, z) } k.box(2.4, .3, 1, '#c9d2d8', 0, 4, -.2).cyl(.9, .9, .1, GRASS, -2.6, .16, 3.4).cyl(.9, .9, .1, GRASS, 2.8, .16, -3.2); tree(k, -2.6, 3.4, .9, .1); tree(k, 2.8, -3.2, .9, .1) },
]
export const PARKS = [5, 6]

// street furniture, merged: lamps, bins, bus shelters, food trucks
export function furniture(scene) {
  const k = new Kit(71), r = rng(5)
  for (const x of [...NS, 6.5, -6.5]) for (const z of EW) if (Math.abs(x) < 110 && z > -85 && z < 105 && !inDC(x, z)) {
    if (inSuper(x, z, 1) || inSuper(x + 1.75, z + 5, .4) || inSuper(x + 1.75, z + 8, .4)) continue
    const a = Math.abs(x) < 8 ? x + Math.sign(x) * .1 : x + 1.75
    k.cyl(.04, .06, 2.7, '#3b3f47', a, 0, z + 5, { seg: 5 }).box(.7, .07, .12, '#3b3f47', a - .3, 2.7, z + 5).box(.3, .06, .16, '#ffe9b0', a - .5, 2.63, z + 5, { to: 'glow' })
    k.cyl(.12, .1, .3, '#cf3d2c', a, 0, z + 3.1, { seg: 7 })
    if (r() < .5) k.box(.24, .4, .24, '#2f7f55', a, 0, z + 8.4)
    if (r() < .2) k.box(1, .08, 2, '#e9ecee', a + .2, 1.5, z + 7).box(.06, 1.5, 2, '#9fc4d6', a + .6, 0, z + 7).box(.35, .1, 1.6, '#9a6a42', a + .35, .4, z + 7)
  }
  for (const [x, z, c, t] of [[-6.9, 28, '#e4572e', 'Pivot tacos'], [6.9, 11, '#22a06b', 'Series Bagels'], [6.9, -9.5, '#f0b429', 'Runway ramen']]) {
    k.box(1.3, 1.2, 2.6, c, x, .35, z).box(1.2, .8, .7, '#efece4', x, .35, z + 1.6).box(.1, .06, 1.7, '#fff', x + .9, 1.25, z).box(1.32, .5, 1.5, '#fff6dc', x, .85, z)
    const s = sign(t, 2.4, .6, { bg: '#fffaf0', fg: '#2b2740', edge: c }); s.position.set(x + .72, 1.95, z); s.rotation.y = Math.PI / 2 * .75; scene.add(s)
  }
  scene.add(k.build())
  // hoardings
  const ads = [['We’re hiring', 'We’re also laying off', '#f0b429', '#2b2740'], ['Your job, but cheaper', 'Book a demo', '#2f7dd1', '#ffffff'], ['Stop hiring humans?', 'Asked by a human', '#e4572e', '#fffaf0'], ['Now with agents', 'The app is the same', '#22a06b', '#fffaf0'], ['GPUs for sale', 'Slightly melted', '#2b2740', '#ffd98a']]
  ;[[-116, 57, 0], [36, -43.4, 0], [56, 63.6, 0], [-96, 37, 0], [96, 17, 0]].forEach(([x, z], i) => { const a = ads[i], s = sign(a[0], 4.6, 1.9, { bg: a[2], fg: a[3], sub: a[1] }); s.position.set(x, 3.4, z); s.rotation.y = .35; scene.add(s); const q = new Kit(1).box(.16, 2.6, .16, '#4b505a', -1.4, 0, 0).box(.16, 2.6, .16, '#4b505a', 1.4, 0, 0).build(); q.position.set(x, 0, z); q.rotation.y = .35; scene.add(q) })
}

// a gateway over the street at the entrance to every district
export function gateways() {
  const g = new THREE.Group(), k = new Kit(9)
  for (const { name, sub, tint, signs } of DISTRICTS) for (const [x, z] of signs) {
    const ave = x === 0, w = ave ? 13.4 : 9, y = ave ? 6.2 : 4.7, a = ave ? 6.3 : 1.85
    for (const s of [-1, 1]) k.box(.24, y + 1, .24, '#3b3f47', x + s * a, 0, z).box(.5, .5, .5, tint, x + s * a, 0, z).ball(.26, '#ffe9b0', x + s * a, y + 1.25, z, { to: 'glow' })
    k.box(w + .3, .2, .4, tint, x, y - 1.15, z)
    const b = sign(name, w, 1.9, { bg: '#2b2740', fg: tint, sub, edge: tint }); b.position.set(x, y, z + .2); g.add(b)
  }
  g.add(k.build()); return g
}

// ---------- traffic: every car keeps its distance and obeys the lights
export function makeTraffic(n = 170) {
  const r = rng(99), lanes = []
  const inter = { ns: EW, ew: [...NS.map(x => [x, 1.6]), [0, 6]] }
  for (const x of NS) if (Math.abs(x) < 150) for (const d of [-1, 1]) lanes.push({ ax: 'z', c: x - d * .68, d, stops: EW.map(z => [z, 1.6]), lo: -135, hi: 145, cars: [] })
  for (const s of [-1, 1]) for (const o of [2.6, 4.9]) lanes.push({ ax: 'z', c: s * o, d: -s, stops: EW.filter(z => z > -15).map(z => [z, 1.6]), lo: -15, hi: 145, cars: [] })
  for (const z of EW) if (Math.abs(z) < 130) for (const d of [-1, 1]) lanes.push({ ax: 'x', c: z + d * .68, d, stops: inter.ew, lo: -150, hi: 150, cars: [] })
  const total = lanes.reduce((a, l) => a + l.hi - l.lo, 0), cars = [], pickLane = () => { let q = r() * total; return lanes.find(l => (q -= l.hi - l.lo) <= 0) || lanes[0] }
  for (let i = 0; i < n; i++) { const l = pickLane(), c = { l, p: 0, v: 0, max: 3.2 + r() * 1.6, i }; l.cars.push(c); cars.push(c) }
  lanes.forEach(l => l.cars.forEach((c, i) => { c.p = l.lo + (i + r() * .5) * (l.hi - l.lo) / l.cars.length }))
  return { cars, step(dt, t, lands) {
    const ph = t % 15, green = { z: ph < 6, x: ph > 7.5 && ph < 13.5 }
    for (const l of lanes) for (const c of l.cars) {
      const len = l.hi - l.lo; let gap = 99
      for (const o of l.cars) if (o !== c) { const g = ((o.p - c.p) * l.d % len + len) % len; if (g < gap) gap = g }
      let room = gap - 2.3
      if (!green[l.ax]) for (const [s, w] of l.stops) { const g = (s - c.p) * l.d - w - 2.1; if (g > -.35 && g < room) room = g }
      const want = Math.min(c.max, Math.max(0, room * 1.6)); c.v += Math.max(-14 * dt, Math.min(4 * dt, want - c.v)); c.v = Math.max(0, c.v)
      c.p += c.v * dt * l.d; if (c.p > l.hi) c.p -= len; if (c.p < l.lo) c.p += len
      c.x = l.ax === 'x' ? c.p : l.c; c.z = l.ax === 'x' ? l.c : c.p; c.k = Math.max(0, Math.min(1, (Math.min(c.p - l.lo, l.hi - c.p) - .3) / .6)); c.a = l.ax === 'x' ? l.d * Math.PI / 2 : l.d > 0 ? 0 : Math.PI
        // where a campus has swallowed the street, traffic dives under it and comes up on the far side
        for (const [x0, z0, x1, z1] of lands) { const q = Math.min(c.x - x0, x1 - c.x, c.z - z0, z1 - c.z); if (q > 0) c.k = Math.min(c.k, Math.max(0, 1 - q / 1.2)) }
    }
    return green
  } }
}
