// Reusable pieces of city: planting, people, vehicles, rooftop plant, doors, awnings, street furniture.
import * as THREE from 'three'
import type { Outline } from './types.ts'
import { type Kit, type Layer, type Paint, TAU, rect, round, circle, LAYER } from './kit.ts'

export const Y = .13, GRASS = '#7fae45', PAVE = '#c9c3b6', PAINT = '#eceae2'
export const CARS = ['#c8372b', '#f0eee8', '#e3a91c', '#2f66b0', '#474d56', '#2f7d5c', '#d9d6cc', '#1f2329']
const LEAF = ['#69a83f', '#7db646', '#5a9a3a', '#8bc04c'], SKIN = ['#c98f68', '#8a5a3c', '#e2b08c', '#5d3b28'], WEAR = ['#39424f', '#c4523f', '#4a8f7d', '#efe9dc', '#6d82b8', '#d9a441', '#22262c']

// ---------- planting
export const tree = (k: Kit, x: number, z: number, s = 1, y = 0, c = LEAF[Math.floor(k.r() * 4)]) => {
  const a = k.r() * 6; k.cyl(.07 * s, .13 * s, .9 * s, '#6b4f39', x, y, z, { seg: 6 })
  k.ball(.62 * s, c, x, y + 1.25 * s, z, { t: 'leaf', detail: 1 }); for (let i = 0; i < 4; i++) { const b = a + i * TAU / 4, q = .36 + k.r() * .14; k.ball(q * s, c, x + Math.cos(b) * .46 * s, y + (1.05 + (i % 2) * .5) * s, z + Math.sin(b) * .46 * s, { t: 'leaf', detail: 1 }) }
  return k
}
export const oak = (k: Kit, x: number, z: number, s = 1, y = Y) => tree(k, x, z, s, y)
export const cypress = (k: Kit, x: number, z: number, s = 1, y = Y) => k.cyl(.06, .1, .4, '#6d4f3a', x, y, z, { seg: 5 }).lathe([[.02, 0], [.42 * s, .35 * s], [.46 * s, .9 * s], [.3 * s, 1.9 * s], [.02, 2.8 * s]], '#3a7436', x, y + .3, z, { seg: 9, t: 'leaf' })
export const blossom = (k: Kit, x: number, z: number, s = 1, y = Y) => tree(k, x, z, s, y, k.r() < .5 ? '#eba7ba' : '#f3c3cf')
export const palm = (k: Kit, x: number, z: number, s = 1, y = Y) => {
  k.tube([[x, y, z], [x + .1 * s, y + 1.4 * s, z], [x + .28 * s, y + 2.9 * s, z]], .09 * s, '#9a7a55', { seg: 6 })
  for (let i = 0; i < 9; i++) k.at(x + .28 * s, y + 2.9 * s, z, i * TAU / 9, () => { const w = .2 * s, p = [[0, .02], [.5, .22], [1, .1], [1.35, -.35]]; for (let j = 0; j < 3; j++) { const [a, b] = p[j], [c, d] = p[j + 1], u = w * (1 - j * .2), v = w * (1 - (j + 1) * .28); k.raw([a * s, b * s, -u, a * s, b * s, u, c * s, d * s, v, a * s, b * s, -u, c * s, d * s, v, c * s, d * s, -v], Array(6).fill([0, 1, 0]).flat(), [0, 0, 14, .3, 0, 14, .3, .3, 14, 0, 0, 14, .3, .3, 14, 0, .3, 14], i % 2 ? '#4c8b34' : '#64a03f') } })
  return k.ball(.17 * s, '#7a5a35', x + .28 * s, y + 2.86 * s, z, { detail: 1 })
}
export const bush = (k: Kit, x: number, z: number, s = .5, c = '#57923a', y = Y) => k.ball(s, c, x, y + s * .5, z, { t: 'leaf', detail: 1 }).ball(s * .7, c, x + s * .7, y + s * .35, z + s * .2, { t: 'leaf', detail: 1 })
export const hedge = (k: Kit, x: number, z: number, w: number, d: number, h = .5, y = Y) => k.box(w, h, d, '#4d8a35', x, y, z, { t: 'leaf' })
export const flowers = (k: Kit, x: number, z: number, w: number, d: number, n = 14, y = Y) => { k.box(w, .1, d, '#5d4633', x, y, z); for (let i = 0; i < n; i++) k.ball(.13, ['#e5574b', '#f2c33d', '#f3f0e6', '#d987c4'][i % 4], x + (k.r() - .5) * w * .85, y + .2, z + (k.r() - .5) * d * .8, { detail: 0 }); return k }
export const grove = (k: Kit, x: number, z: number, w: number, d: number, n: number, s = 1) => { for (let i = 0; i < n; i++) oak(k, x + (k.r() - .5) * w, z + (k.r() - .5) * d, s * (.8 + k.r() * .5)); return k }
export const planter = (k: Kit, x: number, z: number, w = 1.4, d = .5, y = Y) => k.box(w, .38, d, '#b9b3a6', x, y, z, { t: 'conc' }).box(w - .1, .3, d - .1, '#57923a', x, y + .3, z, { t: 'leaf' })

// ---------- people
export const person = (k: Kit, x: number, z: number, c = WEAR[Math.floor(k.r() * 7)], y = Y, ry = k.r() * 6) => k.at(x, y, z, ry, () => { const s = SKIN[Math.floor(k.r() * 4)]; k.box(.1, .34, .12, '#2c323c', -.07, 0, 0).box(.1, .34, .12, '#2c323c', .07, 0, 0).cyl(.12, .15, .36, c, 0, .32, 0, { seg: 7 }).ball(.115, s, 0, .8, 0, { detail: 1 }).ball(.12, ['#2a211c', '#5a3b22', '#c9a15a', '#1a1a1c'][Math.floor(k.r() * 4)], 0, .84, -.03, { detail: 1 }).box(.07, .3, .08, c, -.17, .36, .03).box(.07, .3, .08, c, .17, .36, .03) })
export const crowd = (k: Kit, x: number, z: number, w: number, d: number, n: number, y?: number) => { for (let i = 0; i < n; i++) person(k, x + (k.r() - .5) * w, z + (k.r() - .5) * d, undefined, y); return k }

// ---------- vehicles, nose towards +z. Length about 1.6
const wheel = (k: Kit, x: number, z: number, r = .17) => k.cyl(r, r, .12, '#1c1e22', x, r - .06, z, { rz: Math.PI / 2, seg: 10 }).cyl(r * .5, r * .5, .13, '#b9bec4', x, r - .065, z, { rz: Math.PI / 2, seg: 8 })
const wheels = (k: Kit, w: number, a: number, b: number, r?: number) => { for (const s of [-1, 1]) { wheel2(k, s * w, a, r); wheel2(k, s * w, b, r) } }
const wheel2 = (k: Kit, x: number, z: number, r = .17) => { for (const [q, w, c] of [[r, .13, '#1c1e22'], [r * .55, .15, '#b9bec4']] as [number, number, string][]) { const g = new THREE.CylinderGeometry(q, q, w, 10); g.rotateZ(Math.PI / 2); k.add(g, c, x, r, z) } }
// side profile extruded across the car, so bonnets, screens and boots have a real shape
const hull = (k: Kit, pts: Outline, w: number, c: Paint, y = 0, t?: Layer) => { const g = new THREE.ExtrudeGeometry(new THREE.Shape(pts.map(p => new THREE.Vector2(...p))), { depth: w - .08, bevelEnabled: true, bevelSize: .04, bevelThickness: .04, bevelSegments: 1 }); g.translate(0, 0, -(w - .08) / 2); g.rotateY(-Math.PI / 2); return k.add(g, c, 0, y, 0, { t }) }
export const carBody = (k: Kit, c: Paint = '#ffffff', kind = 0) => {
  const suv = kind === 1
  hull(k, [[-.8, .16], [.8, .16], [.82, .36], [.74, .46], [.3, .5], [-.62, .52], [-.8, .48]], .74, c)
  hull(k, suv ? [[-.76, .5], [.3, .5], [.1, .84], [-.68, .86]] : [[-.6, .5], [.36, .48], [.08, .78], [-.34, .8]], .64, '#25323b', 0, 'plain'); k.box(.56, .05, suv ? .7 : .42, c, 0, suv ? .85 : .79, suv ? -.3 : -.13)
  wheels(k, .34, .5, -.5); for (const s of [-1, 1]) k.box(.14, .07, .04, '#fff4cf', s * .25, .34, .82, { to: 'glow' }).box(.14, .07, .04, '#d8261c', s * .25, .36, -.83, { to: 'glow' }); return k
}
export const mini = (k: Kit, c: Paint, x: number, z: number, ry = 0, kind = 0, y = Y + .02) => k.at(x, y, z, ry, () => carBody(k, c, kind))
export const van = (k: Kit, c: Paint, x: number, z: number, ry = 0, y = Y + .02) => k.at(x, y, z, ry, () => { hull(k, [[-1, .16], [.95, .16], [.98, .5], [.72, .62], [.5, 1.1], [-1, 1.14]], .84, c); k.box(.7, .32, .06, '#25323b', 0, .66, .68, { rx: -.42 }).box(.86, .26, .4, '#25323b', 0, .66, .3); wheels(k, .38, .62, -.62, .19); for (const s of [-1, 1]) k.box(.14, .08, .04, '#fff4cf', s * .28, .36, .98, { to: 'glow' }) })
// articulated truck: cab plus a trailer that can carry a logo down both sides
export const truck = (k: Kit, x: number, z: number, ry: number, cab: Paint, side: Paint, fn?: (k: Kit) => unknown, y = Y) => k.at(x, y, z, ry, () => {
  k.box(1.04, 1.36, 3.2, side, 0, .42, -.9).box(1.08, .08, 3.24, '#d7d5cf', 0, 1.76, -.9).box(.7, .2, 3, '#2a2d33', 0, .24, -.9)
  hull(k, [[.85, .2], [1.95, .2], [1.98, .62], [1.8, 1.3], [.85, 1.36]], .96, cab); k.box(.84, .4, .08, '#25323b', 0, .82, 1.88, { rx: -.24 }); for (const q of [1.5, .4, -1.6, -2.1]) for (const s of [-1, 1]) wheel2(k, s * .44, q, .21)
  if (fn) for (const s of [-1, 1]) k.at(s * .53, .72, -.9, s * Math.PI / 2, () => fn(k))
})
export const robotaxi = (k: Kit, x: number, z: number, ry = 0, y = Y + .02) => k.at(x, y, z, ry, () => { carBody(k, '#f7f7f5', 1); k.cyl(.13, .16, .18, '#23272d', 0, .9, -.1, { seg: 10 }).cyl(.135, .135, .05, '#35c6b8', 0, 1.08, -.1, { seg: 10 }); for (const s of [-1, 1]) k.box(.1, .12, .14, '#23272d', s * .4, .4, .66) })
export const cart = (k: Kit, x: number, z: number, c = '#f4f1e8', ry = 0) => k.at(x, Y, z, ry, () => { k.box(.7, .26, 1.3, c, 0, .18, 0).box(.74, .07, 1.2, c, 0, 1.12, 0).box(.6, .3, .1, '#4a4238', 0, .44, -.3); for (const a of [-.3, .3]) for (const b of [-.5, .5]) k.box(.04, .72, .04, '#888', a, .42, b); wheels(k, .32, .42, -.42, .14) })
export const parking = (k: Kit, x: number, z: number, n: number, o: { fill?: number; c?: string } = {}) => { const w = n + .4; k.box(w, .03, 2.5, '#4a4b50', x, Y - .01, z, { t: 'asphalt' }); for (let i = 0; i <= n; i++) { const a = x + i - n / 2; k.box(.06, .02, 2, PAINT, a, Y + .01, z); if (i < n && k.r() < (o.fill ?? .7)) mini(k, o.c || CARS[Math.floor(k.r() * 8)], a + .5, z, k.r() < .5 ? 0 : Math.PI, k.r() < .4 ? 1 : 0) } return k }

// ---------- rooftop plant
export const hvac = (k: Kit, x: number, y: number, z: number, s = 1) => k.at(x, y, z, 0, () => { k.box(1.5, .75, 1.1, '#d3d5d3', 0, .06, 0, { t: 'rib' }).box(1.56, .06, 1.16, '#a9adad', 0, .8, 0).cyl(.44, .44, .12, '#8f9595', 0, .84, 0, { seg: 18 }).cyl(.37, .37, .13, '#2a2e32', 0, .845, 0, { seg: 18 }).box(.7, .03, .09, '#9aa0a0', 0, .97, 0).box(.09, .03, .7, '#9aa0a0', 0, .97, 0) }, s)
export const fanbox = (k: Kit, x: number, y: number, z: number, s = 1) => k.at(x, y, z, 0, () => k.box(1, .6, 1, '#cfd1cf', 0, 0, 0).cyl(.4, .4, .1, '#7f8686', 0, .6, 0, { seg: 16 }).cyl(.33, .33, .11, '#262a2e', 0, .605, 0, { seg: 16 }).ball(.09, '#9aa0a0', 0, .7, 0, { detail: 1 }), s)
export const vent = (k: Kit, x: number, y: number, z: number) => k.cyl(.12, .12, .5, '#a9adad', x, y, z, { seg: 8 }).cyl(.03, .22, .16, '#8f9595', x, y + .5, z, { seg: 10 })
export const duct = (k: Kit, x: number, y: number, z: number, len: number, ry = 0) => k.at(x, y, z, ry, () => k.box(len, .4, .5, '#c4c8c8', 0, .2, 0, { t: 'rib' }).box(.5, .6, .5, '#b4b9b9', len / 2, 0, 0).box(.5, .6, .5, '#b4b9b9', -len / 2, 0, 0))
export const solar = (k: Kit, x: number, y: number, z: number, w: number, n: number) => { for (let i = 0; i < n; i++) k.box(w, .06, 1.1, '#ffffff', x, y + .3, z + (i - (n - 1) / 2) * 1.35, { rx: .28, t: 'solar' }).box(w, .04, .06, '#9aa0a5', x, y + .42, z + (i - (n - 1) / 2) * 1.35 - .5).box(.06, .4, .06, '#8a9095', x - w * .4, y, z + (i - (n - 1) / 2) * 1.35 - .4).box(.06, .4, .06, '#8a9095', x + w * .4, y, z + (i - (n - 1) / 2) * 1.35 - .4); return k }
export const skylight = (k: Kit, x: number, y: number, z: number, w: number, d: number) => k.box(w, .3, d, '#e4e1d8', x, y, z).box(w - .2, .06, d - .2, '#ffffff', x, y + .3, z, { t: 'glass' })
export const tank = (k: Kit, x: number, y: number, z: number, s = 1) => k.at(x, y, z, 0, () => { for (const a of [-.4, .4]) for (const b of [-.4, .4]) k.box(.08, .7, .08, '#5b5148', a, 0, b); k.cyl(.62, .62, 1.1, '#8a5f3f', 0, .7, 0, { seg: 14, t: 'wood' }).cyl(.02, .7, .5, '#5e4636', 0, 1.8, 0, { seg: 14 }) }, s)
export const mast = (k: Kit, x: number, y: number, z: number, h: number, c = '#c9cdd2') => { k.cyl(.03, .07, h, c, x, y, z, { seg: 6 }); for (let i = 1; i < 4; i++) k.box(.5 - i * .1, .04, .04, c, x, y + h * i / 4, z); return k.ball(.08, '#ff4b38', x, y + h, z, { detail: 1, to: 'glow' }) }
export const dish = (k: Kit, x: number, y: number, z: number, s = 1) => k.at(x, y, z, -.6, () => k.cyl(.06, .1, .5, '#8f9595', 0, 0, 0, { seg: 6 }).add(new THREE.SphereGeometry(.6, 16, 6, 0, TAU, 0, .95), '#eceeee', 0, .75, -.35, { rx: 2.2 }).box(.04, .04, .7, '#777', 0, .7, .05), s)
// a bit of everything, scattered on a flat roof
export const roofscape = (k: Kit, x: number, y: number, z: number, w: number, d: number, n = 4) => { for (let i = 0; i < n; i++) { const a = x + (k.r() - .5) * (w - 1.8), b = z + (k.r() - .5) * (d - 1.8), q = k.r(); q < .4 ? hvac(k, a, y, b, .75) : q < .65 ? fanbox(k, a, y, b, .8) : q < .85 ? vent(k, a, y, b) : skylight(k, a, y, b, 1.1, .8) } return k }

// ---------- street level
export const door = (k: Kit, x: number, z: number, w = 2, h = 1.5, c = '#e4e0d5', y = Y) => { k.box(w, h, .12, '#ffffff', x, y, z, { t: 'glass', ou: k.r() }).box(.05, h, .18, '#2c3238', x, y, z).box(w + .16, .1, .2, '#2c3238', x, y + h, z).box(w + .8, .12, 1.1, c, x, y + h + .1, z + .5); for (const s of [-1, 1]) k.cyl(.05, .05, h + .1, '#8d9297', x + s * (w / 2 + .25), y, z + .95, { seg: 6 }); return k.box(w + .6, .04, 1.3, '#a7a196', x, y, z + .7, { t: 'paver' }) }
export const awning = (k: Kit, x: number, y: number, z: number, w: number, c = '#c8372b', d = .8) => { const n = Math.max(3, Math.round(w / .34)); for (let i = 0; i < n; i++) k.box(w / n, .05, d, i % 2 ? '#f6f2e8' : c, x - w / 2 + (i + .5) * w / n, y, z + d / 2, { rx: .42 }).box(w / n, .16, .03, i % 2 ? '#f6f2e8' : c, x - w / 2 + (i + .5) * w / n, y - .32, z + d * .93); return k }
export const parasol = (k: Kit, x: number, z: number, c: Paint, y = Y) => { k.cyl(.03, .03, 1.5, '#8a6a48', x, y, z, { seg: 5 }).cyl(.04, .72, .34, c, x, y + 1.35, z, { seg: 8 }).cyl(.36, .36, .05, '#efe9dc', x, y + .6, z, { seg: 12 }); for (let i = 0; i < 3; i++) k.cyl(.13, .13, .36, '#6d5a48', x + Math.cos(i * 2.1) * .6, y, z + Math.sin(i * 2.1) * .6, { seg: 7 }); return k }
export const table = (k: Kit, x: number, z: number, c: Paint) => parasol(k, x, z, c)
export const bench = (k: Kit, x: number, z: number, ry = 0, y = Y) => k.at(x, y, z, ry, () => { for (let i = 0; i < 3; i++) k.box(1.3, .05, .12, '#a06a3e', 0, .34, -.14 + i * .15, { t: 'wood' }); k.box(1.3, .3, .05, '#a06a3e', 0, .44, -.24, { t: 'wood' }); for (const s of [-.5, .5]) k.box(.06, .34, .4, '#33383e', s, 0, 0) })
export const bikes = (k: Kit, x: number, z: number, n: number, c?: string | string[], ry = 0) => k.at(x, Y, z, ry, () => { for (let i = 0; i < n; i++) { const a = (i - (n - 1) / 2) * .42, q = Array.isArray(c) ? c[i % c.length] : c || '#8f959b'; for (const s of [-.3, .3]) k.tor(.2, .025, '#23262b', a, .22, s, { ry: Math.PI / 2, a: 4, seg: 12 }); k.rod([a, .22, -.3], [a, .5, .05], .03, q).rod([a, .5, .05], [a, .22, .3], .03, q).rod([a, .5, .05], [a, .56, .22], .025, q).rod([a, .22, .3], [a, .62, .2], .025, q).box(.2, .03, .04, '#222', a, .62, .2).box(.09, .04, .18, '#222', a, .54, -.08) } })
export const lamp = (k: Kit, x: number, z: number, y = Y) => k.cyl(.035, .06, 2.4, '#3b3f47', x, y, z, { seg: 6 }).ball(.15, '#ffe6ad', x, y + 2.5, z, { detail: 1, to: 'glow' })
export const cone = (k: Kit, x: number, z: number, y = Y) => k.box(.34, .05, .34, '#e0622f', x, y, z).cyl(.03, .14, .5, '#ec6d36', x, y, z, { seg: 8 }).cyl(.075, .105, .12, '#fff', x, y + .2, z, { seg: 8 })
export const crate = (k: Kit, x: number, z: number, s = .8, c = '#bf8f58', y = Y) => k.box(s, s * .8, s, c, x, y, z).box(s * .18, s * .81, s + .01, '#e2c794', x, y, z)
export const flag = (k: Kit, x: number, z: number, h: number, w: number, hh: number, c: Paint, fn?: (k: Kit) => unknown, y = Y) => { k.cyl(.05, .07, h, '#d5d8da', x, y, z, { seg: 7 }).ball(.1, '#e2b33c', x, y + h, z, { detail: 1 }); k.at(x + w / 2 + .06, y + h - hh - .15, z, 0, () => { k.box(w, hh, .05, c, 0, 0, 0); fn?.(k) }); return k }
export const path = (k: Kit, x: number, z: number, w: number, d: number, c = PAVE, t: Layer = 'paver') => k.box(w, .03, d, c, x, Y - .01, z, { t })
export const disc = (k: Kit, x: number, z: number, r: number, c: Paint, h = .03, t: Layer = 'paver') => k.slab(circle(r, 32, x, z), Y - .01, h, c, { t })
export const pool = (k: Kit, x: number, z: number, w: number, d: number, y = Y) => k.slab(round(w + .4, d + .4, .5, x, z), y, .12, '#ece7da').slab(round(w, d, .4, x, z), y + .13, 0, '#58b9c9', { t: 'water' })
export const rack = (k: Kit, x: number, z: number, y = Y, h = 2, c = '#ffffff', w = .8, d = 1) => k.box(w, h, d, c, x, y, z, { t: 'rack' }).box(w + .04, .06, d + .04, '#1d2024', x, y + h, z)
export const court = (k: Kit, x: number, z: number, ry = 0, c = '#3f6ea5', q = '#5b8f63') => k.at(x, Y - .01, z, ry, () => { k.box(4, .03, 7, q, 0, 0, 0).box(3, .02, 5.8, c, 0, .025, 0); for (const s of [-1, 1]) k.box(.06, .015, 5.8, PAINT, s * 1.47, .04, 0).box(3, .015, .06, PAINT, 0, .04, s * 2.87).box(2.3, .015, .06, PAINT, 0, .04, s * 1.5).box(.06, .8, .06, '#555', s * 1.7, .03, 0); k.box(2.3, 0.015, .001, PAINT, 0, .04, 0).box(3.4, .5, .03, '#e9ecee', 0, .2, 0) })
// a round-cornered app tile standing on its edge, with its logo on the face
export const tile = (k: Kit, name: string, s: number, bg: Paint, fg: Parameters<Kit['logo']>[3], x: number, y: number, z: number, o: { ry?: number; rx?: number; m?: number } = {}) => k.at(x, y, z, o.ry || 0, () => { const r = s * .22, q = s / 2, p = new THREE.Shape(); p.moveTo(-q + r, 0); p.lineTo(q - r, 0); p.quadraticCurveTo(q, 0, q, r); p.lineTo(q, s - r); p.quadraticCurveTo(q, s, q - r, s); p.lineTo(-q + r, s); p.quadraticCurveTo(-q, s, -q, s - r); p.lineTo(-q, r); p.quadraticCurveTo(-q, 0, -q + r, 0); k.plate(p, s * .16, bg, 0, 0, -s * .08); const m = s * (o.m || .58); k.logo(name, m, s * .05, fg, 0, (s - m) / 2, s * .08, { max: s * .74 }) }, 1, o.rx || 0)
export const plinth = (k: Kit, x: number, z: number, w: number, h: number, d = w, c = '#ddd8cb', y = Y) => k.box(w, h, d, c, x, y, z, { t: 'conc' }).box(w + .14, .08, d + .14, c, x, y + h, z)
export { LAYER }
