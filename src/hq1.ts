// The ten giants. make(ctx) returns { group, tick(dt, time), act() }. Local space: +z is the front, y = 0 is ground.
import * as THREE from 'three'
import type { Building, Company, Ctx } from './types.ts'
import { Kit, type Paint, TAU, sign, put, sub, base, kick, ease, clamp, rect, round, circle, shared } from './kit.ts'
import * as P from './parts.ts'
import * as M from './mascots.ts'

type V3 = [number, number, number]
const on = (o: unknown, dt: number, rate = 6) => Math.min(1, dt * rate)

function nvidia(ctx: Ctx): Building {
  // a low glass hull under a white folded roof, the way the real one sits by the freeway
  const o = [[-10.4, -2.6], [-7.4, -6.2], [5.6, -7], [9.8, -3.4], [10.2, 2], [6.6, 5.4], [-7, 5.8], [-10.2, 2.4]]
  const g = base(11, k => {
    k.mass(o, 0, 3.6, { floors: 3, bay: .95, c: '#f0eee8', glass: '#cfe0dc', mull: '#2a3136', roof: false, slab: .26 })
    // triangulated canopy
    const big = o.map(([x, z]) => [x * 1.07, z * 1.1]), pk = [[-6.6, -.4, 2.1], [-2.6, -2.2, 1.6], [-2.4, 2, 2.3], [1.8, -.6, 2.5], [5.8, -2, 1.7], [6, 1.6, 2.1]], y0 = 3.75
    const V = [...big.map(([x, z]) => [x, y0, z]), ...pk.map(([x, z, h]) => [x, y0 + h, z])], T = [[7, 0, 8], [0, 1, 8], [1, 9, 8], [1, 2, 9], [2, 12, 9], [2, 3, 12], [3, 4, 12], [4, 13, 12], [4, 5, 13], [5, 6, 13], [6, 10, 13], [6, 7, 10], [7, 8, 10], [8, 9, 10], [9, 11, 10], [9, 12, 11], [12, 13, 11], [13, 10, 11]]
    const A = new THREE.Vector3(), B = new THREE.Vector3(), D = new THREE.Vector3(), n = new THREE.Vector3()
    T.forEach((t, i) => { let [a, b, c] = t.map(j => V[j]); A.set(...a as V3); B.set(...b as V3).sub(A); D.set(...c as V3).sub(A); n.crossVectors(B, D).normalize(); if (n.y < 0) { [b, c] = [c, b]; n.negate() } k.raw([...a, ...b, ...c], [n.x, n.y, n.z, n.x, n.y, n.z, n.x, n.y, n.z], [a[0] / 4, a[2] / 4, 17, b[0] / 4, b[2] / 4, 17, c[0] / 4, c[2] / 4, 17], ['#f7f6f2', '#efeee9', '#fbfaf7'][i % 3]); for (const [p, q] of [[a, b], [b, c]]) k.rod([p[0], p[1] + .02, p[2]], [q[0], q[1] + .02, q[2]], .035, '#c9c8c2', { seg: 4 }) })
    k.slab(big, 3.62, .16, '#f4f2ec')
    // the wordmark stands on the front lip
    k.logo('nvidia-color', 2, .3, '#76b900', -5.4, 4, 5.9); k.logo('nvidia-text', 1.45, .3, '#16181a', 1.2, 4.2, 5.9, { max: 9.4 }); k.box(16, .16, .3, '#2a2e31', -.6, 3.85, 5.95)
    P.door(k, -1, 5.75, 2.6, 1.5, '#f0eee8', 0); for (const x of [-6, -4, 3, 5]) P.planter(k, x, 6.7, 1.3, .5, 0)
  })
  const fans: THREE.Object3D[] = [], v = kick(4)
  // rooftop graphics card, spinning
  sub(g, k => { k.box(5.6, .5, 2.7, '#1c1f21', 0, 0, 0).box(5.7, .12, 2.8, '#76b900', 0, .2, 0).box(.16, 1, 2.9, '#c3c9cc', -2.9, -.3, 0); for (let i = 0; i < 11; i++) k.box(.3, .1, .3, '#e3b04b', -2.1 + i * .42, 0, 1.5) }, 5.4, 6.4, -3.4)
  for (const x of [4, 6.8]) { sub(g, k => k.cyl(1.16, 1.16, .1, '#0f1112', 0, 0, 0, { seg: 28 }), x, 6.9, -3.4); fans.push(sub(g, k => { for (let i = 0; i < 9; i++) k.at(0, 0, 0, i * TAU / 9, () => k.box(.92, .05, .3, '#3b4146', .58, 0, 0, { rx: .3 })); k.cyl(.3, .3, .1, '#76b900', 0, 0, 0) }, x, 7.03, -3.4)) }
  return { group: g, tick: (dt, t) => { const e = v.step(dt); fans.forEach(f => f.rotation.y += dt * (4 + e * 30)) }, act: () => { v.go(); ctx.airdrop() } }
}

function google(ctx: Ctx): Building {
  const G = ['#4285f4', '#ea4335', '#fbbc05', '#34a853']
  const g = base(12, k => {
    const o = round(19, 12.5, 4.6, 0, 0, 7); k.mass(o, 0, 4.4, { floors: 4, bay: .9, c: '#f3f2ee', glass: '#d6e6ec', style: 'fins', fins: ['#eceae4', '#eceae4', '#eceae4', G[0], '#eceae4', '#eceae4', G[1], '#eceae4', '#eceae4', '#eceae4', G[2], '#eceae4', '#eceae4', G[3]], slab: .24, roof: '#dfe0dd' })
    k.slab(round(19.8, 13.3, 5, 0, 0, 7), 4.3, .5, '#f6f5f1', { hole: round(17.4, 10.9, 4, 0, 0, 7) })
    k.logo('google-brand-color', 2.3, .35, null, -1.2, 4.75, 6.05, { max: 9 }); k.box(9.6, .16, .4, '#d5d6d2', -1.2, 4.7, 6.1)
    // the map on the roof, with streets and a pin the size of a bus
    k.box(5.4, .12, 3.8, '#f4f1e6', -.6, 4.6, .6, { ry: .12 }); k.at(-.6, 4.73, .6, .12, () => { k.box(5.4, .02, .34, '#fbd46d', 0, 0, .4).box(.3, .02, 3.8, '#ffffff', -1.2, 0, 0).box(.26, .02, 3.8, '#ffffff', 1.4, 0, 0).box(5.4, .02, .2, '#ffffff', 0, 0, -1).box(1.4, .02, 1, '#b6dfa5', .2, 0, -.4).box(1.2, .02, .8, '#a9d3ea', -2, 0, 1.3).box(1, .02, .8, '#dcd7c8', 2.1, 0, -.4).box(1, .02, .7, '#dcd7c8', .3, 0, 1.2) })
    P.skylight(k, 5.6, 4.5, -3.4, 3, 1.6); P.hvac(k, -6.6, 4.5, -3.4, 1); P.solar(k, 1, 4.5, -4, 5, 1); P.person(k, .8, 2.2, '#4285f4', 4.7)
    P.door(k, 2, 6.2, 2.4, 1.6, '#f3f2ee', 0); for (let i = 0; i < 4; i++) P.bush(k, -7 + i * 1.5, 7, .4, undefined, 0)
  })
  const pin = sub(g, k => { k.at(0, 0, 0, 0, () => k.logo('googlemaps', 3, .6, '#ea4335', 0, 0, -.3)) }, .2, 4.8, .8)
  const mail = sub(g, k => { k.box(3.1, 2.3, .5, '#ffffff', 0, 0, 0); k.logo('gmail', 2.1, .16, '#ea4335', 0, .12, .22) ; k.box(.42, 1.6, .2, '#4285f4', -1.32, .1, .3).box(.42, 1.6, .2, '#34a853', 1.32, .1, .3) }, -5, 4.7, .9); mail.rotation.y = .3
  const doc = sub(g, k => { k.box(2.1, 2.8, .35, '#4285f4', 0, 0, 0).box(.7, .7, .37, '#a1c2fa', .7, 2.1, 0); for (let i = 0; i < 4; i++) k.box(i === 3 ? .8 : 1.35, .14, .05, '#ffffff', i === 3 ? -.27 : 0, 1.6 - i * .36, .19) }, 6, 4.7, 1.6); doc.rotation.y = -.15
  const yt = sub(g, k => P.tile(k, 'youtube', 1.7, '#ffffff', '#ff0033', 0, 0, 0), 4, 4.65, 3.6)
  const sp = [[-5, 7.9, .8, .55], [.2, 8.6, .8, .75], [6, 8.2, 1.6, .55], [-9.2, 6, 4.4, .9]].map(([x, y, z, s]) => sub(g, k => M.spark(k, s, s * .3), x, y, z)); let big = 0
  return { group: g, tick: (dt, t) => { big = Math.max(0, big - dt * .7); sp.forEach((s, i) => { s.rotation.y = t * (1 + i * .2); s.scale.setScalar(1 + ease(big) * 1.5 + Math.sin(t * 2 + i) * .06) }); pin.position.y = 4.8 + Math.abs(Math.sin(t * 1.6)) * .3; yt.rotation.y = Math.sin(t * .6) * .3 }, act: () => { big = 1; ctx.burst(g, 0, 7, 0, 40, G) } }
}

function microsoft(ctx: Ctx): Building {
  const C = ['#f25022', '#7fba00', '#00a4ef', '#ffb900']
  const g = base(101, k => {
    k.mass(rect(18, 7.6, 0, -2.6), 0, 4.4, { floors: 4, c: '#e9e9e4', glass: '#c3dcea', bay: 1, style: 'ribbon', wall: 'conc' }); P.roofscape(k, 0, 4.5, -2.6, 16, 6, 7); P.solar(k, 5.4, 4.5, -2.4, 5, 3)
    k.mass(rect(7.6, 6.4, -4.4, -2.2), 4.5, 7, { floors: 6, c: '#e9ebea', glass: '#a9d2ea', mull: '#dfe5e6', bay: .95, slab: .2 }); k.mass(rect(6, 6.6, 5.4, 3.2), 0, 2.4, { floors: 2, c: '#e9e9e4', glass: '#c3dcea', roof: '#8fb765', roofT: 'grass' }); P.grove(k, 5.4, 3.2, 3.6, 4, 0); for (const [x, z] of [[4, 2], [6.6, 3], [5, 5]]) P.tree(k, x, z, .8, 2.4)
    // four panes on the roof and the name on the podium
    k.at(-4.4, 11.6, .4, 0, () => { [[-1.12, 1.24], [.12, 1.24], [-1.12, 0], [.12, 0]].forEach(([x, y], i) => k.box(1.14, 1.14, .3, C[i], x + .5, y + .3, 0)); k.box(.1, .4, .1, '#666', -.6, 0, 0).box(.1, .4, .1, '#666', .6, 0, 0) }, 1.35); k.logo('microsoft-text', .85, .2, '#4b4e52', -.6, 4.75, 1.35, { max: 8.6 })
    P.hvac(k, -5.6, 11.6, -3.6, .9); P.mast(k, -2, 11.6, -4, 2.4); P.door(k, -3.4, 1.4, 2.6, 1.5, '#e9e9e4', 0); k.at(4.9, 4.55, .9, 0, () => { P.tile(k, 'copilot-color', 1.8, '#ffffff', ['#2f8de4', '#7a4be0', '#f0a040', '#e0567a', '#2f8de4'], 0, 0, 0, { m: .66 }) })
  })
  let n = 35; const s = put(g, sign('Updating 35%', 4.6, 1.5, { bg: '#0067c0', fg: '#ffffff', sub: 'Do not turn off your valley' }), 3.4, 6.1, -5.4); sub(g, k => k.box(.12, .9, .12, '#555', -1.6, 0, 0).box(.12, .9, .12, '#555', 1.6, 0, 0), 3.4, 4.5, -5.45)
  const dots = [...Array(5)].map(() => sub(g, k => k.ball(.12, '#ffffff', 0, 0, 0, { detail: 1, to: 'glow' }), 0, 0, 0))
  return { group: g, tick(dt, t) { dots.forEach((d, i) => { const a = -(t * 2.2 - i * .35 + Math.sin(t * 2.2 - i * .35) * .6); d.position.set(-4.4 + Math.cos(a) * 2.5, 13.4 + Math.sin(a) * 2.5, .4) }) }, act() { n = n >= 99 ? 12 : Math.min(99, n + 16); s.userData.set(`Updating ${n}%`); ctx.burst(g, 0, 7, -1, 24, C) } }
}

function apple(ctx: Ctx): Building {
  // the ring: four storeys of curved glass with an orchard in the middle
  const g = base(102, k => {
    const R = 9.6, r = 6.3; k.mass(circle(R, 64), 0, 2.9, { floors: 4, c: '#f7f6f3', glass: '#d3e3e6', bay: 1.4, slab: .2, roof: '#d8dad8', roofT: 'metal', hole: circle(r, 48), para: .16 })
    for (let f = 0; f < 4; f++) k.slab(circle(R + .34, 64), .62 + f * .74, .07, '#fbfaf8', { hole: circle(R - .1, 64) })
    for (let i = 0; i < 40; i++) k.at(0, 3.0, 0, i * TAU / 40, () => k.box(1.5, .05, .86, '#ffffff', (R + r) / 2 + .2, .06, 0, { t: 'solar' }))
    k.slab(circle(r - .1, 40), .04, 0, P.GRASS, { t: 'grass' }).slab(circle(1.9, 28, -1.6, 1), .06, 0, '#58b9c9', { t: 'water' }); for (let i = 0; i < 26; i++) { const a = i * 2.4, q = 2 + Math.sqrt(i) * .74; if (Math.hypot(Math.cos(a) * q + 1.6, Math.sin(a) * q - 1) > 2.3) P.oak(k, Math.cos(a) * q, Math.sin(a) * q, .85, 0) }
    // rainbow stage arches
    ;['#5ebd3e', '#ffb900', '#f78200', '#e23838', '#973999', '#009cdf'].forEach((c, i) => k.tor(1.9 - i * .17, .085, c, 2.2, .1, 2.4, { arc: Math.PI, a: 6, seg: 20, ry: .5 }))
  })
  const mark = sub(g, k => { k.box(.16, 1.1, .16, '#d5d6d4', 0, 0, 0); k.logo('apple', 3.6, .45, '#1d1d1f', 0, .9, -.2) }, 0, 3.05, 8); mark.rotation.y = .1
  const v = kick(3)
  return { group: g, tick(dt, t) { const e = v.step(dt); mark.rotation.y = .1 + Math.sin(e * TAU) * 1.2 + (e ? (1 - e) * TAU : 0); mark.position.y = 3.05 + Math.sin(e * Math.PI) * 2 }, act() { v.go(); ctx.burst(g, 0, 4, 7, 40, ['#5ebd3e', '#ffb900', '#f78200', '#e23838', '#973999', '#009cdf']) } }
}

function amazon(ctx: Ctx): Building {
  const g = base(103, k => {
    k.mass(rect(6, 5.4, -3.6, -3), 0, 10, { floors: 9, c: '#e6e4dd', glass: '#a8c6cf', bay: .85, slab: .14, mull: '#59646b' }); P.hvac(k, -4.6, 10.1, -3.6, .9); P.fanbox(k, -2.4, 10.1, -3.8); k.logo('aws-color', 1.9, .25, ['#ff9900', '#232f3e'], -3.6, 10.5, -.7); k.box(4, .14, .3, '#555', -3.6, 10.36, -.6)
    // AWS block
    k.mass(rect(7.4, 5.4, 3.2, -3), 0, 5, { style: 'blank', wall: 'rib', c: '#f1efe8', roof: '#cfccc2' }); k.box(7.6, 1.1, .16, '#232f3e', 3.2, 3.5, -.28); k.lockup('bedrock-color', 'Bedrock', 5.6, .5, .1, 3.2, 3.78, -.2, { c: '#ffffff', mc: '#2bb3a3' }); for (let i = 0; i < 4; i++) k.box(1.3, 1.9, .1, '#c5cad0', .6 + i * 1.75, .1, -.28, { t: 'seam' }).box(1.5, .12, .5, '#ff9900', .6 + i * 1.75, 2.1, -.1); for (let i = 0; i < 6; i++) P.fanbox(k, .8 + (i % 3) * 2.3, 5.1, -4 + Math.floor(i / 3) * 2, 1.1)
    // three glasshouse spheres with a forest inside
    for (const [x, z, r] of [[-4.7, 2.7, 2.1], [-.9, 3, 2.9], [3.5, 2.9, 2.3]]) { k.cyl(r * .8, r * .85, .3, '#c9c3b6', x, 0, z, { seg: 24 }); for (let i = 0; i < 6; i++) k.ball(.62 * r * .5, ['#4f8f36', '#6fa843', '#3a7436'][i % 3], x + Math.cos(i * 2.4) * r * .4, .7 + (i % 3) * r * .3, z + Math.sin(i * 2.4) * r * .4, { t: 'leaf', detail: 1 }); const e = new THREE.EdgesGeometry(new THREE.IcosahedronGeometry(r, 2), 1).attributes.position; for (let i = 0; i < e.count; i += 2) { const a = [e.getX(i), e.getY(i) + r * .72, e.getZ(i)], b = [e.getX(i + 1), e.getY(i + 1) + r * .72, e.getZ(i + 1)]; if (a[1] > 0 && b[1] > 0) k.rod([a[0] + x, a[1], a[2] + z], [b[0] + x, b[1], b[2] + z], .05, '#f3f4f2', { seg: 4 }) } }
  })
  const gl = new THREE.MeshStandardMaterial({ color: '#cfeaf2', transparent: true, opacity: .26, roughness: .05, metalness: .2, depthWrite: false }); for (const [x, z, r] of [[-4.7, 2.7, 2.1], [-.9, 3, 2.9], [3.5, 2.9, 2.3]]) put(g, new THREE.Mesh(new THREE.SphereGeometry(r * .985, 28, 16, 0, TAU, 0, 2.3), gl), x, r * .72, z)
  const drones = [...Array(5)].map(() => sub(g, k => { k.box(.7, .16, .7, '#30363d', 0, .7, 0); for (const a of [-.55, .55]) for (const b of [-.55, .55]) k.cyl(.34, .34, .03, '#9aa3ab', a, .86, b, { seg: 12 }); k.box(.62, .5, .62, '#c08a52', 0, .1, 0).box(.12, .51, .63, '#2aa7df', 0, .1, 0) })), v = kick(7)
  return { group: g, tick(dt, t) { const e = v.step(dt); drones.forEach((d, i) => { const r = 5.4 + Math.sin(e * Math.PI) * 7, a = t * (.5 + e) + i * TAU / 5; d.position.set(Math.cos(a) * r, 7.4 + Math.sin(t * 2 + i) * .5 + Math.sin(e * Math.PI) * 5 + i * .5, Math.sin(a) * r); d.rotation.y = -a }) }, act() { v.go(); ctx.whoosh() } }
}

function meta(ctx: Ctx): Building {
  const B = '#0866ff', g = base(13, k => {
    // a long deck with a park on its roof
    k.mass(rect(14.4, 9.6, 0, -.6), 0, 4, { floors: 3, style: 'fins', fins: ['#f4f3ef', '#f4f3ef', B], c: '#f4f3ef', glass: '#bcd8ea', bay: .62, roof: '#86b04e', roofT: 'grass', para: .5 })
    const y = 4.08; k.tube([[-6, y, 2.4], [-2.6, y, .6], [.6, y, 1.8], [3.4, y, -1.4], [6.4, y, -3.2]], .42, '#dccfae', { seg: 6, k: 8 }).g.at(-1)!.scale(1, .06, 1).translate(0, y * .94, 0)
    for (let i = 0; i < 22; i++) { const a = -6.4 + k.r() * 12.8, b = -4.7 + k.r() * 8; if (Math.abs(b - 1.4 + a * .3) > 1.3 && !(a > 1 && b > 0)) P.oak(k, a, b, .6 + k.r() * .3, y) } P.parasol(k, -4.4, -.4, '#e8a13a', y); P.bench(k, -.6, 2.8, 0, y); P.crowd(k, 0, 1.4, 9, 2.6, 7, y)
    k.at(7.75, 0, -.6, Math.PI / 2, () => { k.box(8.6, 1.9, .14, '#ffffff', 0, 1.7, 0); k.lockup('meta-color', 'Meta', 7.4, .82, .1, 0, 2.2, .08, { c: '#1c2b33', mc: B, mk: 1.5 }) }); k.lockup('meta-color', 'Meta', 7, .95, .2, -2.6, 4.7, 4, { c: '#1c2b33', mc: B, mk: 1.6 }); k.box(7.4, .12, .3, '#dfe3e6', -2.6, 4.58, 4.05)
    P.door(k, 1, 4.25, 2.6, 1.6, B, 0)
  })
  const l = sub(g, k => M.llama(k), 3.6, 4.05, 1.6); l.scale.setScalar(1.25); l.rotation.y = .5
  const like = sub(g, k => { k.at(0, 0, 0, 0, () => P.tile(k, 'muse', 2, '#ffffff', B, 0, 0, 0, { m: .62 })) }, -6, 4.1, -3.4); let rain = 0
  return { group: g, tick: (dt, t) => { l.rotation.y = .5 + Math.sin(t * .8) * .35; l.position.y = 4.05 + Math.max(0, Math.sin(t * 3)) * .12; like.rotation.y = Math.sin(t * .5) * .3; if (rain > 0) { rain -= dt; ctx.burst(g, (Math.random() - .5) * 12, 11, (Math.random() - .5) * 8, 3, ['#7fb77a', '#a9d39e'], .4) } }, act: () => { rain = 2.4 } }
}

function tesla(ctx: Ctx): Building {
  const R = '#cc0000', g = base(105, k => {
    k.mass(rect(14.6, 8.6, 0, -1.4), 0, 4.2, { style: 'blank', wall: 'metal', c: '#eef0f0', roof: '#d3d5d3' }); k.box(14.7, .34, 8.7, R, 0, 3.3, -1.4); k.mass(rect(6.4, 2.2, 3.4, 3.4), 0, 3, { floors: 2, c: '#f2f3f3', glass: '#4b5a64', mull: '#22282d', bay: 1.05 })
    // sawtooth skylights with solar on the slopes
    for (let i = 0; i < 6; i++) k.at(-6 + i * 2.4, 4.25, -1.6, Math.PI / 2, () => { k.plate([[-3.6, 0], [3.6, 0], [3.6, .02], [-3.6, .02]], .1, '#ccc'); k.box(7, .06, 2, '#ffffff', 0, .5, 0, { rx: .5, t: 'solar' }).box(7, 1, .06, '#ffffff', 0, 0, -.94, { t: 'glass' }) })
    k.logo('tesla', 2.8, .3, R, -4.4, 4.7, 3); k.text('TESLA', 1.1, .25, '#1b1e21', 2.2, 4.6, 3, { font: 'wide', track: 14, max: 7 }); k.box(13, .14, .3, '#c3c7c9', -.4, 4.4, 3.05)
    for (let i = 0; i < 3; i++) k.box(1.7, 2.1, .08, '#d9dcdc', -5.8 + i * 2.1, .05, 2.94, { t: 'seam' }).box(1.9, .12, .3, R, -5.8 + i * 2.1, 2.2, 3); P.door(k, 3.4, 4.5, 2, 1.5, '#f2f3f3', 0)
  })
  // cars leave through the wall on their own; one Cybercab spins on the roof podium
  const cab = sub(g, k => { k.cyl(1.7, 1.7, .2, '#22262b', 0, -.25, 0, { seg: 28 }); k.at(0, 0, 0, 0, () => cyber(k, '#c9a24a')) }, 5.6, 4.6, -4.2), v = kick(2.6)
  const line = [0, 1, 2].map(i => sub(g, k => P.carBody(k, ['#f2f3f3', R, '#23272c'][i], 0)))
  return { group: g, tick(dt, t) { const e = v.step(dt); cab.rotation.y += dt * (.5 + e * 16); line.forEach((c, i) => { const q = (t * .12 + i / 3) % 1; c.position.set(-5.8 + i * 2.1, .06, 2.4 + q * 5.2); c.scale.setScalar(clamp(Math.min(q, 1 - q) * 8, .01, 1)) }) }, act() { v.go(); ctx.whoosh() } }
}
export function cyber(k: Kit, c: Paint) { const s = new THREE.Shape(); [[-.85, .2], [.85, .2], [.86, .42], [.2, .82], [-.25, .8], [-.86, .52]].forEach((p, i) => s[i ? 'lineTo' : 'moveTo'](...p as [number, number])); const e = new THREE.ExtrudeGeometry(s, { depth: .78, bevelEnabled: false }); e.translate(0, 0, -.39); e.rotateY(-Math.PI / 2); k.add(e, c, 0, 0, 0, { t: 'metal' }).box(.66, .03, .8, '#20262c', 0, .68, .32, { rx: .52 }).box(.7, .05, .04, '#ffffff', 0, .4, .86, { to: 'glow' }).box(.7, .05, .04, '#e0261c', 0, .48, -.87, { to: 'glow' }); for (const a of [-.55, .55]) for (const x of [-.38, .38]) { const w = new THREE.CylinderGeometry(.18, .18, .12, 12); w.rotateZ(Math.PI / 2); k.add(w, '#191b1f', x, .18, a) } return k }

function anthropic(ctx: Ctx): Building {
  const CL = '#d97757', IV = '#f0eee6', g = base(16, k => {
    k.mass(rect(13.4, 8.4, 0, -1), 0, 5, { floors: 4, style: 'grid', c: '#e9e5d8', glass: '#b7ccc8', bay: 1.35, trim: IV, roof: '#d8d2c2' }); k.mass(rect(5, 1.4, -4.2, 3.7), 0, 3.6, { style: 'grid', floors: 3, c: '#c4694a', glass: '#c6d2cc', bay: 1.25, roof: '#d8d2c2' })
    k.at(6.95, 0, -1, Math.PI / 2, () => { k.box(8.2, 1.1, .12, IV, 0, 3.85, 0); k.logo('anthropic-text', .62, .1, '#191919', 0, 4.1, .07, { max: 7 }) }); k.box(13.6, 1, .16, IV, 0, 4.05, 3.36); k.logo('anthropic-text', .6, .14, '#191919', 1.6, 4.26, 3.45, { max: 8.4 })
    // Claude Code on the roof
    k.box(8.2, 2.1, .3, '#262522', -1.7, 5.75, 1.9).box(8.4, .1, .4, CL, -1.7, 5.68, 1.9).box(8.4, .1, .4, CL, -1.7, 7.85, 1.9); k.logo('claude-color', 1.35, .12, CL, -4.7, 6.13, 2.06); k.text('Claude Code', 1.05, .12, IV, -.82, 6.36, 2.06, { font: 'serif', max: 5.6 }); for (const x of [-5, -1.7, 1.6]) k.box(.14, .8, .14, '#55524a', x, 5, 1.75).rod([x, 5.1, .6], [x, 7, 1.7], .05, '#55524a')
    P.solar(k, -3.6, 5.1, -3, 4.4, 2); P.hvac(k, 4.6, 5.1, -4, 1); P.fanbox(k, 2.6, 5.1, -4.1); for (let i = 0; i < 4; i++) P.planter(k, 2.7 + i * 1, 2.9, .9, .4, 5.05)
    // the constitution, open on the roof terrace
    k.box(2.6, .14, 1.8, '#c4694a', 1.2, 5.1, -1, { ry: .15 }).box(1.2, .1, 1.6, '#fffdf6', .58, 5.22, -.9, { ry: .15, rz: .08 }).box(1.2, .1, 1.6, '#fffdf6', 1.8, 5.22, -1.1, { ry: .15, rz: -.08 })
    P.door(k, 2, 3.4, 2.4, 1.5, CL, 0); for (const x of [-.6, 4.6]) P.blossom(k, x, 4.4, .8, 0)
  })
  const c = sub(g, k => M.clawd(k), 5.35, 5.1, 2.1); c.scale.setScalar(1.5)
  const star = sub(g, k => { k.logo('claude-color', 2.6, .4, CL, 0, -1.3, -.2) }, 4.8, 9.4, -2.6); sub(g, k => k.cyl(.07, .1, 3.2, '#55524a', 0, 0, 0, { seg: 6 }), 4.8, 5.1, -2.6)
  const cones: THREE.Object3D[] = []; for (let i = 0; i < 18; i++) { const a = i * TAU / 18; cones.push(sub(g, q => P.cone(q, 0, 0, 0), Math.cos(a) * 7.7, 0, -.6 + Math.sin(a) * 5.4)) }
  let n = 4; const v = kick(2.4)
  return { group: g, tick: (dt, t) => { const e = v.step(dt); star.rotation.y = t * .6 + e * 9; c.position.y = 5.1 + Math.abs(Math.sin(t * 2.2)) * .18 + Math.sin(e * Math.PI) * 2.6; c.rotation.y = .35 + Math.sin(t * .9) * .4 + e * TAU; cones.forEach((q, i) => q.scale.setScalar(Math.max(.001, q.scale.x + ((i * 7 % 18 < n ? 1.2 : 0) - q.scale.x) * on(0, dt, 9)))) }, act: () => { v.go(); n = n >= 18 ? 4 : Math.min(18, n + 5); ctx.burst(g, 5.35, 6, 2.1, 18, [CL, IV]) } }
}

function openai(ctx: Ctx): Building {
  const W = '#efede6', g = base(15, k => {
    // courtyard block in pale stone, with a crane that never leaves
    k.mass(rect(14, 11.6, 0, -.4), 0, 4.6, { floors: 4, style: 'grid', c: W, glass: '#c3d0d0', bay: 1.15, roof: '#dcd8cd', hole: rect(5.6, 4.4, .6, -.6) }); k.mass(rect(14, 2.8, 0, -4.8), 4.6, 2.3, { floors: 2, style: 'grid', c: W, glass: '#c3d0d0', bay: 1.15, roof: '#dcd8cd' })
    k.box(5.6, .05, 4.4, P.GRASS, .6, .03, -.6, { t: 'grass' }); P.oak(k, -.6, -.8, .8, 0); P.oak(k, 1.8, -.2, .9, 0); P.parasol(k, .6, .6, '#10a37f', 0)
    k.lockup('openai', '@openai-text', 8, 1.25, .28, -2, 4.95, 5, { c: '#0d0d0d', mc: '#0d0d0d', mk: 1.5 }); k.box(8.4, .14, .3, '#c9c5b8', -2, 4.8, 5.05)
    // ads, at last
    k.at(7.08, 0, 2.4, Math.PI / 2, () => { k.box(3.4, 2.2, .14, '#1b1b1a', 0, 1.4, 0).box(1.3, 1.3, .08, '#f2b632', -.8, 1.85, .06); k.text('AD', .62, .06, '#1b1b1a', -.8, 2.2, .1); k.text('Sponsored', .24, .05, '#ffffff', .75, 2.6, .08); k.box(1.2, .1, .04, '#777', .75, 2.3, .08).box(1.2, .1, .04, '#777', .75, 2.05, .08) })
    P.hvac(k, 5.2, 7, -4.8, .9); P.hvac(k, 3.4, 7, -4.8, .9); P.solar(k, -3.4, 7, -4.7, 5, 1); for (let i = 0; i < 8; i++) k.box(.09, .09, 2.2, '#a06a3e', 3.9 + i * .34, 6.1, 3.4, { t: 'wood' }); for (const x of [3.9, 6.3]) for (const z of [2.5, 4.3]) k.box(.1, 1.5, .1, '#a06a3e', x, 4.65, z); P.crowd(k, 5, 3.4, 2, 1.4, 4, 4.7)
    P.door(k, 0, 5.55, 2.6, 1.5, W, 0)
  })
  const bub = (c: Paint, w: number, h: number, dots?: number) => (k: Kit) => { const s = new THREE.Shape(), r = .5; s.moveTo(-w / 2 + r, 0); s.lineTo(-w / 2 + .5, 0); s.lineTo(-w / 2 + .1, -.6); s.lineTo(-w / 2 + 1.3, 0); s.lineTo(w / 2 - r, 0); s.quadraticCurveTo(w / 2, 0, w / 2, r); s.lineTo(w / 2, h - r); s.quadraticCurveTo(w / 2, h, w / 2 - r, h); s.lineTo(-w / 2 + r, h); s.quadraticCurveTo(-w / 2, h, -w / 2, h - r); s.lineTo(-w / 2, r); s.quadraticCurveTo(-w / 2, 0, -w / 2 + r, 0); k.plate(s, .4, c, 0, 0, -.2); if (dots) for (let i = 0; i < 3; i++) k.ball(.2, '#6b6b68', (i - 1) * .7, h / 2, .2); else for (let i = 0; i < 3; i++) k.box(i === 2 ? w * .4 : w * .68, .16, .08, '#ffffff', i === 2 ? -w * .14 : 0, h * .68 - i * .42, .22) }
  const b1 = sub(g, bub('#ffffff', 3, 1.8, 1), -3.6, 8, -3.6), b2 = sub(g, bub('#10a37f', 3.4, 1.9), .8, 8.2, -3.2)
  const blossom = sub(g, k => k.logo('openai', 2.2, .35, '#0d0d0d', 0, -1.1, -.18), 5.6, 9.2, -4.6), v = kick(2.4), floors = [...Array(5)].map((_, i) => { const f = sub(g, k => k.mass(rect(3, 2.4), 0, 1.15, { floors: 1, style: 'grid', c: W, bay: 1, roof: '#dcd8cd', para: .1 }), -5.2, 4.62 + i * 1.2, 2.6); f.scale.set(1, .001, 1); f.visible = false; return f })
  const crane = sub(g, q => { q.box(.3, 7.6, .3, '#e8a72c', 0, -6, 0).box(5.6, .24, .24, '#e8a72c', 1.4, 1.6, 0).box(.8, .6, .6, '#5b5b66', -1.3, 1.1, 0).box(.04, 2, .04, '#333', 3.4, -.4, 0).box(.9, .3, .6, '#d5d1c4', 3.4, -.7, 0); for (let i = 0; i < 7; i++) q.box(.4, .05, .4, '#c78a1a', 0, -5.4 + i, 0) }, -6.6, 8.4, 1); let n = 0
  return { group: g, tick: (dt, t) => { const e = v.step(dt); b1.position.y = 8 + Math.sin(t * 1.4) * .12; b2.position.y = 8.2 + Math.sin(t * 1.4 + 1) * .12; b2.scale.setScalar(1 + Math.sin(e * Math.PI) * .4); blossom.rotation.y = t * .5; crane.rotation.y = Math.sin(t * .4) * .8 - .4; floors.forEach((f, i) => { const s = f.scale.y + ((i < n ? 1 : .001) - f.scale.y) * on(0, dt, 7); f.scale.y = s; f.visible = s > .02 }); crane.position.y += (8.4 + n * 1.2 - crane.position.y) * on(0, dt, 5) }, act: () => { v.go(); n = n >= 5 ? 0 : n + 1; ctx.burst(g, -5.2, 5 + n * 1.2, 2.6, 20, ['#d9cdb8', '#e8a72c']) } }
}

export function spacexai(ctx: Ctx): Building {
  const g = base(17, k => {
    k.mass(rect(8.6, 8.4, -2.6, -1.4), 0, 5, { floors: 4, c: '#5d6673', glass: '#6d8492', mull: '#242a32', bay: .95, slab: .2, trim: '#79828e', roof: '#8a919b' }); k.box(8.8, 1.25, .2, '#14171c', -2.6, 3.75, 2.92); k.text('SPACEXSI', .62, .14, '#f4f6f8', -2.6, 4.08, 3, { track: 9, max: 7.6 }); k.at(1.78, 0, -1.4, Math.PI / 2, () => { k.box(8.6, 1.25, .14, '#14171c', 0, 3.75, 0); k.logo('spacex', .8, .1, '#f4f6f8', 0, 4, .08, { max: 6 }) })
    P.solar(k, -4.6, 5.1, -.4, 3.4, 2); for (let i = 0; i < 3; i++) k.cyl(.32, .32, 1.2, '#f0f1f2', -6 + i * .8, 5.1, -4.8, { seg: 12 }).dome(.32, '#f0f1f2', -6 + i * .8, 6.3, -4.8, { seg: 12 }); for (let i = 0; i < 6; i++) P.fanbox(k, -3 + (i % 3) * 1.1, 5.1, -4.8 + Math.floor(i / 3) * 1.1, .85); k.at(-3.2, 5.12, 1.6, 0, () => P.tile(k, 'grok', 1.7, '#0b0c0e', '#ffffff', 0, 0, 0, { m: .56 })); k.at(-.8, 5.12, 1.6, 0, () => P.tile(k, 'x', 1.7, '#0b0c0e', '#ffffff', 0, 0, 0, { m: .5 }))
    // launch mount
    k.cyl(2, 2.4, .7, '#8b8f96', 4.7, 0, 1, { seg: 8, t: 'conc' }).cyl(1.5, 1.5, .06, '#e8a72c', 4.7, .7, 1, { seg: 24 }).cyl(1.36, 1.36, .08, '#3c4048', 4.7, .7, 1, { seg: 24 })
    // lattice tower
    const T = [4.7, -3], w = .75; for (const a of [-w, w]) for (const b of [-w, w]) k.box(.2, 13, .2, '#3f4652', T[0] + a, 0, T[1] + b); for (let i = 0; i < 12; i++) for (const s of [-1, 1]) { const y = .2 + i * 1.06; k.rod([T[0] - w, y, T[1] + s * w], [T[0] + w, y + 1.06, T[1] + s * w], .05, '#59616e', { seg: 4 }).rod([T[0] + s * w, y, T[1] + w], [T[0] + s * w, y + 1.06, T[1] - w], .05, '#59616e', { seg: 4 }).box(w * 2, .08, .08, '#59616e', T[0], y, T[1] + s * w).box(.08, .08, w * 2, '#59616e', T[0] + s * w, y, T[1]) } k.box(2.2, .5, 2.2, '#4b5361', T[0], 13, T[1]); k.box(1.6, 1.2, 1.4, '#dfe2e6', T[0], 13.5, T[1])
  })
  const arms = sub(g, k => { k.box(2, .6, .5, '#4b5361', 0, -.1, 1); for (const s of [-1, 1]) k.box(.24, .5, 4.2, '#59616e', s * 1.05, 0, 3).box(.3, .16, 4.2, '#e8a72c', s * 1.05, .5, 3) }, 4.7, 9.2, -3)
  const rocket = sub(g, q => { q.cyl(.82, .82, 5.4, '#c5cad0', 0, 0, 0, { seg: 24, t: 'metal' }).cyl(.84, .84, .5, '#2a2e35', 0, 5.4, 0, { seg: 24 }).cyl(.82, .82, 2.6, '#d5d9de', 0, 5.9, 0, { seg: 24, t: 'metal' }).lathe([[.82, 0], [.74, .9], [.5, 1.7], [.2, 2.2], [0, 2.3]], '#d5d9de', 0, 8.5, 0, { t: 'metal' }); for (const s of [-1, 1]) q.box(.5, 1.2, .1, '#22262c', s * .95, 5.9, 0).box(.36, .9, .1, '#22262c', s * .85, 8.6, 0); for (let i = 0; i < 4; i++) q.at(0, 4.9, 0, i * TAU / 4 + .78, () => q.box(.8, .1, .5, '#3a3f47', 1, 0, 0)) }, 4.7, .85, 1)
  const flame = new THREE.Mesh(new THREE.ConeGeometry(.65, 4, 16).rotateX(Math.PI).translate(0, -2, 0), new THREE.MeshBasicMaterial({ color: '#ffb648' })); rocket.add(flame); flame.visible = false; let f = 0
  return { group: g, tick: (dt, t) => { if (f > 0) { f = Math.max(0, f - dt / 8); const q = 1 - f, h = q < .45 ? (q / .45) ** 2.4 : q < .55 ? 1 : (1 - (q - .55) / .45) ** 2; rocket.position.y = .85 + h * 38; rocket.rotation.z = Math.sin(q * 9) * .06 * h; flame.visible = f > 0 && (q < .5 || q > .72); flame.scale.y = .7 + Math.random() * .6; if (h < .12) ctx.burst(g, 4.7, .8, 1, 4, ['#f3ece0', '#d8d2c8', '#c9c4bc'], 1.6) } else { flame.visible = false; rocket.position.y = .85; rocket.rotation.z = 0 } arms.scale.x = 1 + Math.sin(clamp(f * 1.3) * Math.PI) * .5 }, act: () => { if (!f) { f = 1; ctx.whoosh() } } }
}

const c = (id: string, name: string, year: number, make: Company['make'], h: number, line: string, verb: string, status: string): Company => ({ id, name, year, make, h, line, verb, status })
export const GIANTS = [
  c('microsoft', 'Microsoft', 1975, microsoft, 14, 'The building has been restarting since Tuesday. Your meeting is inside.', 'Install update', 'Public. Has a Copilot for this sentence.'),
  c('apple', 'Apple', 1976, apple, 6, 'Announces intelligence every summer. The queue is for the box.', 'One more thing', 'Public. Courageously waiting.'),
  c('nvidia', 'NVIDIA', 1993, nvidia, 8, 'In a gold rush, sell shovels. Then own the mountain, the road and the weather.', 'Air-drop GPUs', 'Public. Everyone else’s largest expense. Buying Hugging Face for $12.9B.'),
  c('amazon', 'Amazon', 1994, amazon, 12, 'Started with books. Now ships everything, including the servers this joke runs on.', 'Launch drones', 'Public. Arriving today by 10pm.'),
  c('google', 'Google', 1998, google, 9, 'Everything now has a sparkle on it. The product cemetery is around the side.', 'Add more sparkle', 'Public. Retiring something as you read this.'),
  c('tesla', 'Tesla', 2003.5, tesla, 7, 'The car can drive itself. The date it does so can also move itself.', 'Go for a spin', 'Public. Next year, definitely.'),
  c('meta', 'Meta', 2004, meta, 9, 'There is a park on the roof and a llama in the park. The hiring budget is a weather event.', 'Make it rain offers', 'Public. Has already messaged your best engineer.'),
  c('openai', 'OpenAI', 2015, openai, 10, 'Started as a small non-profit. The crane has never left.', 'Add another floor', 'Private. Reported at $1.25T, November 2026.'),
  c('anthropic', 'Anthropic', 2021, anthropic, 10, 'Warns you about the thing. Builds the thing. Puts cones around the thing.', 'Wake up Clawd', 'Public since 19 November 2026.'),
  c('spacexai', 'SpaceXSI', 2023, spacexai, 14, 'Was xAI, then SpaceXAI, now SpaceXSI. The sign writer is on retainer.', 'Launch', 'Public. SpaceX absorbed xAI in February 2026. Musk announced the SpaceXSI name on 4 October 2026.'),
]
export { shared }
