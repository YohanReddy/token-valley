// The second wave. Original buildings and plain typeset names; no logos or mascots.
import * as THREE from 'three'
import { Kit, sign, rng } from './world.js'
import { put, sub, ease } from './companies.js'

const TAU = Math.PI * 2, on = (o, dt, rate = 6) => Math.min(1, dt * rate)
export const base = (seed, fn) => { const k = new Kit(seed); fn(k); return k.build() }
export const name = (g, text, bg, fg, x, y, z, w = 4.4, h = 1) => put(g, sign(text, w, h, { k: 1.3, bg, fg }), x, y, z)
// a value that kicks to 1 on act and decays over `s` seconds
export const kick = s => { let v = 0; return { go() { v = 1 }, step(dt) { return v = Math.max(0, v - dt / s) } } }

function microsoft(ctx) {
  const g = base(101, k => k.block(8, 3.4, 2.6, '#e6e8ea', 0, 0, -2, 3).block(2.6, 3.4, 4, '#e6e8ea', -2.7, 0, 1, 3).block(2.6, 3.4, 4, '#e6e8ea', 2.7, 0, 1, 3).box(.3, 2.6, .3, '#555', -1.6, 3.6, -2).box(.3, 2.6, .3, '#555', 1.6, 3.6, -2))
  name(g, 'Microsoft', '#2b5fb8', '#ffffff', 0, 3.2, 3.15)
  let n = 35; const s = put(g, sign('Updating 35%', 5, 1.6, { bg: '#1c5fc4', fg: '#ffffff', sub: 'Do not turn off your valley' }), 0, 6.6, -1.8)
  return { group: g, tick() {}, act() { n = n >= 99 ? 12 : Math.min(99, n + 16); s.userData.set(`Updating ${n}%`); ctx.burst(g, 0, 7, -1, 16, ['#1c5fc4', '#ffffff']) } }
}
function apple(ctx) {
  const g = base(102, k => { k.box(7.6, .3, 6, '#f4f3ef', 0, 0, -1); for (const x of [-3.4, 0, 3.4]) for (const z of [-3.6, 1.6]) k.box(.14, 4, .14, '#d5d8da', x, .3, z); k.box(7.6, .25, 6, '#fbfaf7', 0, 4.3, -1).box(1, 1, 1, '#ffffff', 0, .3, -1).box(.3, .5, .06, '#26282c', 0, 1.35, -1) })
  const glass = new THREE.Mesh(new THREE.BoxGeometry(7, 4, 5.3), new THREE.MeshStandardMaterial({ color: '#cfe6ee', transparent: true, opacity: .28, roughness: .1 })); put(g, glass, 0, 2.3, -1)
  name(g, 'Apple', '#fbfaf7', '#26282c', 0, 5.2, 1.6, 3)
  const q = [...Array(26)].map((_, i) => sub(g, k => k.cyl(.12, .17, .5, ['#39424f', '#d9614a', '#4f9c86', '#e9b01f'][i % 4], 0, 0, 0, { seg: 6 }).ball(.13, '#c98f68', 0, .64, 0), -4 + (i % 13) * .64, .1, 2.6 + Math.floor(i / 13) * .6)); let n = 8
  return { group: g, tick(dt, t) { q.forEach((p, i) => { p.scale.setScalar(Math.max(.001, p.scale.x + ((i < n) - p.scale.x) * on(0, dt))); p.position.y = .1 + Math.abs(Math.sin(t * 2 + i)) * .06 }) }, act() { n = n >= 26 ? 4 : Math.min(26, n + 6) } }
}
function amazon(ctx) {
  const g = base(103, k => { k.box(8.6, 3.2, 5, '#c9b48e', 0, 0, -1.6).box(8.8, .25, 5.2, '#efe9dc', 0, 3.2, -1.6); for (let i = 0; i < 5; i++) k.box(1.2, 1.7, .1, '#3b4652', -3.4 + i * 1.7, .2, .95).box(1.3, .12, .5, '#f0a020', -3.4 + i * 1.7, 2, 1.1); for (let i = 0; i < 14; i++) k.box(.5, .42, .5, i % 3 ? '#b98a55' : '#a87842', -3.6 + (i % 7) * 1.15, .1 + (i > 6 ? .42 : 0), 2.2) })
  name(g, 'Amazon', '#232f3e', '#ffb53d', 0, 3.7, 1.05)
  const d = [...Array(8)].map((_, i) => sub(g, k => { k.box(.5, .14, .5, '#33393f', 0, .5, 0).box(.42, .4, .42, '#b98a55', 0, 0, 0); for (const a of [-.42, .42]) for (const b of [-.42, .42]) k.cyl(.26, .26, .03, '#d9dde0', a, .66, b, { seg: 10 }) })), v = kick(4)
  return { group: g, tick(dt, t) { const e = Math.sin(v.step(dt) * Math.PI); d.forEach((m, i) => { const a = t * .7 + i * TAU / 8, r = 2.4 + e * 5; m.position.set(Math.cos(a) * r, 5 + Math.sin(t * 2 + i) * .3 + e * 3, -1.6 + Math.sin(a) * r); m.visible = i < 3 || e > .02 }) }, act: () => v.go() }
}
function palantir(ctx) {
  const g = base(104, k => { k.cyl(3.6, 4.6, 4.2, '#25272d', 0, 0, 0, { seg: 6 }).cyl(3.7, 3.7, .2, '#4a4e58', 0, 4.2, 0, { seg: 6 }); for (let i = 0; i < 3; i++) k.cyl(.12, .2, 2.2, '#6b707b', Math.cos(i * TAU / 3) * 1.2, 4.4, Math.sin(i * TAU / 3) * 1.2, { seg: 6 }); k.ball(1.4, '#9fd6e8', 0, 7.4, 0, { detail: 3, to: 'glow' }) })
  name(g, 'Palantir', '#f1efe9', '#25272d', 0, 2.4, 4.2)
  const b = new THREE.Mesh(new THREE.ConeGeometry(1.6, 9, 18, 1, true).translate(0, -4.5, 0), new THREE.MeshBasicMaterial({ color: '#9fe8ff', transparent: true, opacity: .22, side: THREE.DoubleSide, depthWrite: false })); put(g, b, 0, 7.4, 0); const v = kick(4)
  return { group: g, tick(dt, t) { const e = v.step(dt); b.rotation.set(.75 + Math.sin(t) * .1, t * (.5 + e * 5), 0, 'YXZ'); b.material.opacity = .18 + e * .35 }, act: () => v.go() }
}
function tesla(ctx) {
  const g = base(105, k => { k.box(8.4, 2.8, 4.4, '#eceef0', 0, 0, -2.2).box(8.6, .2, 4.6, '#fff', 0, 2.8, -2.2); for (let i = 0; i < 6; i++) k.box(1.2, .08, 3.8, '#243a66', -3.4 + i * 1.36, 3.05, -2.2); k.box(7.6, 1.2, .1, '#fff', 0, .7, .05, { to: 'lit' }).cyl(2, 2, .25, '#8f949c', 0, .1, 2.2, { seg: 28 }) })
  name(g, 'Tesla', '#c9252b', '#ffffff', -1.6, 3.4, .2, 3); const s = put(g, sign('Self-driving: next year', 3.4, .8, { bg: '#fff', fg: '#26282c' }), 2.7, 3.7, .2)
  const c = sub(g, k => k.box(1.1, .4, 2.2, '#c9252b', 0, .2, 0).box(.95, .35, 1.2, '#1f2a33', 0, .58, -.1).box(1.15, .25, .4, '#222', 0, .08, .7).box(1.15, .25, .4, '#222', 0, .08, -.7), 0, .35, 2.2), v = kick(3); let y = 2027
  return { group: g, tick(dt, t) { const e = v.step(dt), q = (1 - e) * TAU; e > 0 ? (c.position.set(Math.sin(q) * 3.6, .15, 2.2 + (1 - Math.cos(q)) * .55), c.rotation.y = q + Math.PI / 2) : (c.position.set(0, .35, 2.2), c.rotation.y = t * .5) }, act() { v.go(); s.userData.set('Self-driving: ' + y++) } }
}
function yc(ctx) {
  // a nursery: startups under glass
  const g = base(106, k => { k.box(8, .6, 5, '#9a6a42', 0, 0, -.8).box(7.6, .1, 4.6, '#5a4030', 0, .55, -.8); for (let i = 0; i < 6; i++) { const x = -3.9 + i * 1.56; k.box(.1, 2.4, .1, '#f06a24', x, .6, 1.6).box(.1, 2.4, .1, '#f06a24', x, .6, -3.2).box(.1, .1, 3, '#f06a24', x, 3.6, .4, { rx: .55 }).box(.1, .1, 3, '#f06a24', x, 3.6, -2, { rx: -.55 }) } k.box(8, .12, .12, '#f06a24', 0, 4.35, -.8) })
  name(g, 'Y Combinator', '#f06a24', '#ffffff', 0, 2.3, 1.85, 5)
  const p = [...Array(18)].map((_, i) => sub(g, k => k.cyl(.05, .07, .7, '#4c9438', 0, 0, 0, { seg: 5 }).box(.42, .36, .42, ['#f4f1ea', '#e9b01f', '#7fa6d5'][i % 3], 0, .65, 0).cyl(0, .38, .3, '#c4513a', 0, 1, 0, { seg: 4, ry: .78 }), -3.3 + (i % 6) * 1.32, .6, -2.5 + Math.floor(i / 6) * 1.6)); let n = 6
  return { group: g, tick(dt, t) { p.forEach((m, i) => { m.scale.setScalar(Math.max(.001, m.scale.x + ((i * 5 % 18 < n ? 1 : .001) - m.scale.x) * on(0, dt, 4))); m.rotation.z = Math.sin(t * 1.4 + i) * .06 }) }, act() { n = n >= 18 ? 3 : n + 4; ctx.burst(g, 0, 3, 0, 20, ['#f06a24', '#4c9438']) } }
}
function github(ctx) {
  const g = base(107, k => k.box(7.6, 5.4, 3.6, '#22272e', 0, 0, -1.2).box(7.8, .25, 3.8, '#f1efe9', 0, 5.4, -1.2)), cs = ['#2d333b', '#0e4429', '#1f7a3a', '#2fb457', '#56e07c'].map(c => new THREE.Color(c)), r = rng(8)
  const m = new THREE.InstancedMesh(new THREE.BoxGeometry(.4, .4, .1), new THREE.MeshStandardMaterial(), 98), o = new THREE.Object3D()
  const roll = q => { for (let i = 0; i < 98; i++) m.setColorAt(i, cs[Math.floor(r() ** q * 5)]); m.instanceColor.needsUpdate = true }
  for (let i = 0; i < 98; i++) { o.position.set(-3.38 + (i % 14) * .52, 1 + Math.floor(i / 14) * .52, .65); o.updateMatrix(); m.setMatrixAt(i, o.matrix) } roll(1.6); g.add(m)
  name(g, 'GitHub', '#f1efe9', '#22272e', 0, 6.2, .5, 3.6); let q = 1.6
  return { group: g, tick() {}, act() { q = q < .5 ? 1.8 : q * .6; roll(q); ctx.burst(g, 0, 3, 1, 20, ['#2fb457', '#56e07c']) } }
}
function stripe(ctx) {
  const g = base(108, k => { k.box(6.6, 3, 5, '#5b56d6', 0, 0, -.8).box(6.8, .2, 5.2, '#efeefa', 0, 3, -.8).box(5, 1.6, 2, '#5b56d6', 0, 3.2, -2).box(3.8, 1, .1, '#c9f5dc', 0, 3.5, -.96, { to: 'glow' }); for (let i = 0; i < 12; i++) k.box(.7, .3, .55, i % 4 ? '#efeefa' : '#f2b13a', -2.4 + (i % 6) * .95, 3.2, -.2 + Math.floor(i / 6) * .8) })
  const d = sub(g, k => { k.box(5.8, .9, 3, '#4640b8', 0, 0, 0).box(5.4, .1, 2.6, '#2f7a4a', 0, .86, 0); for (let i = 0; i < 8; i++) k.box(1, .2, .5, '#7fc98f', -2 + (i % 4) * 1.3, .95, -.5 + Math.floor(i / 4)) }, 0, .5, 0), v = kick(3)
  name(g, 'Stripe', '#efeefa', '#4640b8', 0, 2.3, 1.85, 3.4)
  return { group: g, tick(dt) { const e = v.step(dt); d.position.z = .1 + Math.min(1, Math.sin(e * Math.PI) * 1.5) * 2.4 }, act() { v.go(); ctx.burst(g, 0, 2, 3, 40, ['#7fc98f', '#f2b13a']) } }
}
function vercel(ctx) {
  const g = base(109, k => { k.block(5, 2.4, 4.4, '#1c1d21', -1.6, 0, -1, 2).box(2.4, .3, 5.4, '#e9e9e7', 2.6, 0, 0); for (const x of [1.7, 3.5]) k.box(.2, 2.6, .2, '#3b3d44', x, .3, -1.2) })
  const arm = sub(g, k => k.box(.3, .3, 4.4, '#e9e9e7', 0, -.15, -.6).box(1.1, .3, 1.1, '#1c1d21', 0, .1, -2.6).box(.9, .9, .7, '#6a6e78', 0, -.8, 1.4), 2.6, 2.9, -.4), shots = [0, 1, 2, 3].map(() => sub(g, k => k.box(.7, .7, .7, '#f4f3ef', 0, 0, 0))), v = kick(3)
  name(g, 'Vercel', '#f4f3ef', '#1c1d21', -1.6, 2.5, 1.35, 3.4)
  return { group: g, tick(dt) { const e = 1 - v.step(dt), a = e < 1; arm.rotation.x = a ? -Math.sin(Math.min(1, e * 6) * Math.PI) * 1.3 : 0; shots.forEach((s, i) => { const q = e * 1.8 - i * .2; s.visible = a && q > 0 && q < 1; s.position.set(2.6 - q * 3 * (i - 1), 4 + Math.sin(q * Math.PI) * 9, -3 - q * 7 + i); s.rotation.x = q * 9 }) }, act: () => v.go() }
}
function cerebras(ctx) {
  const g = base(110, k => k.block(7, 1.8, 5, '#8c8f98', 0, 0, -.6, 1).box(.5, 2.4, .5, '#5a5d66', 0, 2, -1.2))
  const d = sub(g, k => { k.cyl(3.1, 3.1, .25, '#c98f4a', 0, 0, 0, { seg: 48 }); for (let x = -4; x <= 4; x++) for (let z = -4; z <= 4; z++) if (Math.hypot(x, z) < 4.4) k.box(.52, .08, .52, ['#8a6fd0', '#5fa9d8', '#d889b8', '#6fc7a5'][(x * 3 + z * 5 + 40) % 4], x * .62, .25, z * .62) }, 0, 4.9, -1); d.rotation.x = .75
  name(g, 'Cerebras', '#f0713c', '#ffffff', 0, 1.9, 2.05, 4); const v = kick(3)
  return { group: g, tick(dt, t) { const e = v.step(dt); d.rotation.set(.75, 0, 0); d.rotateY(t * .3 + (1 - (1 - e) ** 2) * -12) }, act: () => v.go() }
}
function hugging(ctx) {
  const g = base(111, k => k.block(4.6, 4.4, 3.8, '#f5c242', 0, 0, -1, 4)), v = kick(2.6)
  const arms = [-1, 1].map(s => { const p = new THREE.Group(); p.position.set(s * 3, 2.6, -1.2); g.add(p); p.add(new Kit(1).add(new THREE.CapsuleGeometry(.6, 3.6, 5, 12), '#f0b02c', 0, 0, 2.1, { rx: Math.PI / 2 }).ball(.85, '#f0b02c', 0, 0, 4.2, { detail: 2 }).ball(.75, '#f0b02c', 0, 0, 0, { detail: 2 }).build()); return p })
  name(g, 'Hugging Face', '#fffaf0', '#3a2d12', 0, 5.4, 1, 4.6)
  return { group: g, tick(dt, t) { const e = Math.sin(v.step(dt) * Math.PI); arms.forEach((a, i) => a.rotation.y = (i ? -1 : 1) * (-.25 + Math.sin(t) * .05 + e * .85)); g.children[0].scale.x = 1 - e * .12 }, act() { v.go(); ctx.burst(g, 0, 5, 1, 24, ['#f5c242', '#f28a8a']) } }
}
function replit(ctx) {
  const g = base(112, k => k.box(8, .3, 6, '#e8ddcf', 0, 0, -.6)), c = ['#ef7a3a', '#f4ead9', '#d95f2a']
  const b = [...Array(20)].map((_, i) => sub(g, k => k.box(1.7, 1.1, 1.7, c[i % 3], 0, 0, 0).box(1, .5, 1.75, '#fff', 0, .3, 0, { to: 'lit' }), -2.4 + (i % 3) * 1.8, .3 + Math.floor(i / 6) * 1.12, -2.2 + Math.floor((i % 6) / 3) * 1.8))
  const bot = sub(g, k => k.box(.5, .6, .4, '#39424f', 0, .3, 0).box(.45, .4, .4, '#f4ead9', 0, .95, 0).box(.3, .1, .05, '#46e0c0', 0, 1.1, .22, { to: 'glow' }), 3.2, .3, 1)
  name(g, 'Replit', '#f4ead9', '#c24d1c', -.6, 1.1, 2.5, 3.6); let n = 9
  return { group: g, tick(dt, t) { b.forEach((m, i) => m.scale.setScalar(Math.max(.001, m.scale.x + ((i < n) - m.scale.x) * on(0, dt)))); bot.position.x = 3.2 + Math.sin(t * 2) * .5; bot.rotation.y = Math.cos(t * 2) }, act() { n = n >= 20 ? 3 : Math.min(20, n + 4); ctx.burst(g, 0, 4, 0, 16, c) } }
}
function scale(ctx) {
  const g = base(113, k => k.block(5.4, 2, 4, '#d9d5e6', 0, 0, -1, 2).cyl(.25, .4, 4.4, '#7a6bb0', 0, 2.2, -1, { seg: 10 }))
  const beam = new THREE.Group(); beam.position.set(0, 6.6, -1); g.add(beam); beam.add(new Kit(1).box(7.6, .25, .3, '#7a6bb0', 0, 0, 0).ball(.4, '#f0b429', 0, .3, 0).build())
  const pans = [-3.6, 3.6].map(x => sub(g, k => { k.cyl(1.2, .9, .25, '#f0b429', 0, 0, 0).box(.04, 2, .04, '#555', .6, .2, 0).box(.04, 2, .04, '#555', -.6, .2, 0); for (let i = 0; i < 5; i++) k.box(.5, .5, .5, ['#6aa5d8', '#e4775a', '#7fc98f'][i % 3], -.4 + (i % 3) * .45, .25 + (i > 2 ? .5 : 0), 0) }, x, 4, -1))
  name(g, 'Scale AI', '#3b3260', '#ffffff', 0, 1.8, 1.15, 3.8); let to = .12, a = 0
  return { group: g, tick(dt, t) { a += (to + Math.sin(t * 1.3) * .04 - a) * on(0, dt, 3); beam.rotation.z = a; pans[0].position.y = 4.3 - Math.sin(a) * 3.6; pans[1].position.y = 4.3 + Math.sin(a) * 3.6 }, act() { to = to > 0 ? -.38 : .38 } }
}
function waymo(ctx) {
  const g = base(114, k => { for (let f = 0; f < 4; f++) { k.box(8, .25, 5.4, '#e4e8ea', 0, .1 + f * 1.4, -1.2).box(8, .35, .1, '#7fd0c4', 0, .35 + f * 1.4, 1.5); for (const x of [-3.8, 0, 3.8]) for (const z of [-3.7, 1.3]) if (f < 3) k.box(.25, 1.3, .25, '#bcc3c7', x, .3 + f * 1.4, z) } })
  const v = kick(3), cars = [...Array(16)].map((_, i) => sub(g, k => k.box(.8, .4, 1.5, '#ffffff', 0, .1, 0).box(.7, .3, .8, '#30424e', 0, .48, 0).cyl(.16, .16, .2, '#1d2024', 0, .78, 0, { seg: 8 }), -3 + (i % 4) * 2, .35 + Math.floor(i / 4) * 1.4, -1.2))
  name(g, 'Waymo', '#1f6f68', '#ffffff', 0, 5.4, 1.55, 3.6)
  return { group: g, tick(dt, t) { const e = v.step(dt); cars.forEach((c, i) => { c.position.z = -1.2 + Math.sin(t * .8 + i * 1.7) * 1.3; c.position.y = .35 + Math.floor(i / 4) * 1.4 + (e > 0 ? Math.abs(Math.sin(t * 14 + i)) * .22 : 0) }) }, act() { v.go(); ctx.honk() } }
}
function coreweave(ctx) {
  const g = base(115, k => k.box(8.6, .2, 6.4, '#a9a69e', 0, 0, -.8)), c = ['#3d5fd0', '#e8e6df', '#2c3b7a']
  const b = [...Array(24)].map((_, i) => sub(g, k => { k.box(3.8, 1.2, 1.4, c[i % 3], 0, 0, 0); for (let j = 0; j < 4; j++) k.cyl(.3, .3, .06, '#1d2024', -1.3 + j * .87, 1.2, 0, { seg: 10 }); k.box(3, .1, .05, '#5fe0a0', 0, .6, .72, { to: 'glow' }) }, i % 2 ? 2 : -2, .2 + Math.floor(i / 8) * 1.28, -3 + Math.floor((i % 8) / 2) * 1.5))
  name(g, 'CoreWeave', '#f4f2ec', '#2c3b7a', 0, 1.1, 2.6); let n = 11
  return { group: g, tick(dt) { b.forEach((m, i) => { m.scale.setScalar(Math.max(.001, m.scale.x + ((i < n) - m.scale.x) * on(0, dt, 7))) }) }, act() { n = n >= 24 ? 6 : Math.min(24, n + 5) } }
}
function runway(ctx) {
  const g = base(116, k => { k.box(3, .06, 9.4, '#3a3c44', 2.4, .16, 0); for (let i = 0; i < 7; i++) k.box(.16, .02, .8, '#fff', 2.4, .23, -4 + i * 1.3); for (let i = 0; i < 8; i++) for (const s of [-1, 1]) k.ball(.1, '#ffd98a', 2.4 + s * 1.6, .25, -4.2 + i * 1.2, { to: 'glow', detail: 0 }); k.block(4, 2.6, 5, '#ece8df', -2.2, 0, -1, 2).cyl(.6, .8, 2, '#ece8df', -2.8, 2.8, -2, { seg: 12 }).cyl(1.1, .8, .9, '#4d7086', -2.8, 4.8, -2, { seg: 12 }) })
  const p = sub(g, k => { const h = new THREE.CapsuleGeometry(.35, 1.8, 4, 10); h.rotateX(Math.PI / 2); k.add(h, '#fff', 0, .5, 0).box(3, .1, .6, '#e4775a', 0, .5, 0).box(1.1, .08, .4, '#e4775a', 0, .6, 1.1).box(.08, .7, .4, '#e4775a', 0, .6, 1.1) }, 2.4, .2, 3), v = kick(5)
  name(g, 'Runway', '#26282c', '#ffffff', -2.2, 2.7, 1.65, 3.2)
  return { group: g, tick(dt) { const e = v.step(dt), q = 1 - e; if (!e) return p.position.set(2.4, .2, 3), p.rotation.set(0, 0, 0); const u = Math.min(1, q * 2), w = Math.max(0, q * 2 - 1); if (q < .5) { p.position.set(2.4, .2 + Math.max(0, u - .4) ** 2 * 30, 3 - u * u * 24); p.rotation.x = Math.max(0, u - .4) * .6 } else { p.position.set(2.4, .2 + (1 - w) ** 2 * 10, 3 + (1 - w) ** 2 * 18); p.rotation.x = -(1 - w) * .2 } }, act() { v.go(); ctx.whoosh() } }
}
function supabase(ctx) {
  // a filing-cabinet office: every table gets a drawer
  const g = base(117, k => k.box(7, 5.6, 4, '#2f8f63', 0, 0, -1.4).box(7.2, .25, 4.2, '#e6efe8', 0, 5.6, -1.4)), r = rng(4), v = kick(3)
  const d = [...Array(12)].map((_, i) => { const m = sub(g, k => k.box(2, 1.15, 2, i % 5 ? '#e6efe8' : '#8fd3ae', 0, 0, 0).box(.7, .14, .14, '#23573f', 0, .5, 1.05).box(1.7, .2, 1.4, '#f3e3b8', 0, 1.1, -.1), -2.2 + (i % 3) * 2.2, .25 + Math.floor(i / 3) * 1.32, -.35); m.userData.p = r(); return m })
  name(g, 'Supabase', '#1f3d2f', '#8ff0bd', 0, 6.4, .8, 4)
  return { group: g, tick(dt, t) { const e = Math.sin(v.step(dt) * Math.PI); d.forEach((m, i) => m.position.z = -.35 + Math.max(0, Math.sin(t * .8 + m.userData.p * TAU) - .8) * 3 + e * (1 + Math.sin(i * 2) * .4)) }, act: () => v.go() }
}
function midjourney(ctx) {
  const g = base(118, k => k.block(7.4, 2, 4, '#efe9dc', 0, 0, -1.4, 1).box(6, 4.6, .4, '#c99a3a', 0, 2.3, -.6).box(5.2, 3.8, .1, '#f7f1e2', 0, 2.7, -.36))
  const paint = put(g, new THREE.Group(), 0, 4.6, -.25), r = rng(17), mt = [...Array(9)].map(() => new THREE.MeshStandardMaterial({ roughness: .8 })), sh = mt.map((m, i) => put(paint, new THREE.Mesh(i % 2 ? new THREE.CircleGeometry(1, 24) : new THREE.PlaneGeometry(1.6, 1.6), m), 0, 0, i * .012))
  const redo = () => sh.forEach((s, i) => { const w = i ? .3 + r() * .5 : 1; mt[i].color.setHSL(r(), .55, .35 + r() * .35); i ? (s.scale.set(w, w, 1), s.position.x = (r() - .5) * 3.6, s.position.y = (r() - .5) * 2.4) : s.scale.set(3.2, 2.35, 1) }); redo()
  name(g, 'Midjourney', '#2d2440', '#f3e3b8', 0, 1.3, .8, 4.4)
  return { group: g, tick(dt, t) { paint.rotation.z = Math.sin(t * .7) * .012 }, act() { redo(); ctx.burst(g, 0, 5, 1, 30, ['#e4572e', '#2f7dd1', '#f0b429', '#22a06b']) } }
}
const human = c => new Kit(2).box(.22, .8, .26, c, -.17, 0, 0).box(.22, .8, .26, c, .17, 0, 0).box(.7, .85, .4, c, 0, .8, 0).ball(.26, '#26282c', 0, 1.95, 0, { detail: 2 }).box(.3, .08, .06, '#7fe0ff', 0, 1.9, .24, { to: 'glow' }).build()
function figure(ctx) {
  const g = base(119, k => { k.block(8, 3, 3.4, '#c6cbd0', 0, 0, -2.6, 2); for (let i = 0; i < 5; i++) k.box(1, .7, .7, '#a87f55', -3.4 + i * 1.7, .1, 1.7).box(.5, .12, .4, ['#7fa6d5', '#e4775a', '#f4f1ea'][i % 3], -3.4 + i * 1.7, .8, 1.7) })
  const b = [...Array(5)].map((_, i) => put(g, human('#e9ecee'), -3.4 + i * 1.7, .1, .6)), v = kick(3)
  name(g, 'Figure', '#26282c', '#ffffff', 0, 3, -.8, 3.4)
  return { group: g, tick(dt, t) { const e = v.step(dt), f = Math.min(1, Math.sin(e * Math.PI) * 2.2); b.forEach((m, i) => { const down = i === 2 ? f : 0; m.rotation.set(-down * 1.5, Math.sin(t * 1.6 + i) * .3 * (1 - f), 0); m.position.y = .1 + (e && i !== 2 ? Math.abs(Math.sin(t * 6 + i)) * .5 * f : 0) }) }, act: () => v.go() }
}
function harvey(ctx) {
  const g = base(120, k => { k.box(8, .3, 6, '#e6ddc8', 0, 0, -.6).box(7.4, .3, 5.4, '#efe7d4', 0, .3, -.6).box(6.4, 3, 3.6, '#d8cdb2', 0, .6, -1.2); for (let i = 0; i < 6; i++) k.cyl(.3, .34, 3, '#f7f1e2', -2.9 + i * 1.16, .6, 1.5, { seg: 12 }); k.box(7.2, .4, 5, '#f7f1e2', 0, 3.6, -.6); const s = new THREE.Shape(); s.moveTo(-3.6, 0); s.lineTo(0, 1.4); s.lineTo(3.6, 0); const e = new THREE.ExtrudeGeometry(s, { depth: 4.8, bevelEnabled: false }); k.add(e, '#d8cdb2', 0, 4, -3) })
  name(g, 'Harvey', '#3a2f22', '#f7f1e2', 0, 3.8, 2.05, 3.4)
  const p = new THREE.Group(); p.position.set(2.2, 5.6, -1.6); g.add(p); p.add(new Kit(1).box(.25, .25, 3, '#8a5a34', 0, 0, 1.2).cyl(.55, .55, 1.4, '#6e4526', 0, -.7, 2.8, { seg: 14 }).build()); const v = kick(1.6)
  return { group: g, tick(dt) { const e = v.step(dt); p.rotation.x = -.75 + (e ? Math.abs(Math.sin(e * Math.PI * 3)) * .85 : 0) }, act() { v.go(); ctx.burst(g, 2, 5, 1, 24, ['#f7f1e2', '#d8cdb2']) } }
}
function mistral(ctx) {
  const g = base(121, k => { k.cyl(1.7, 2.5, 5, '#f4ead6', -1.6, 0, -1.4, { seg: 12 }).cyl(0, 2, 1.7, '#d3562e', -1.6, 5, -1.4, { seg: 12 }).block(3.6, 2.4, 3.4, '#f0dfbd', 2.4, 0, -1.6, 2); for (let i = 0; i < 6; i++) k.box(.6, .08, 1.3, i % 2 ? '#fff' : '#e8892f', .9 + i * .6, 1.9, .7, { rx: .3 }); for (const x of [1.2, 2.6, 3.8]) k.cyl(.35, .35, .06, '#fff', x, .75, 1.8, { seg: 12 }).cyl(.04, .04, .7, '#444', x, .1, 1.8, { seg: 5 }).box(.5, .12, .14, '#c98a3c', x, .82, 1.8) })
  const w = sub(g, k => { for (let i = 0; i < 4; i++) { const a = new THREE.BoxGeometry(.9, 3, .08); a.translate(.35, 1.9, 0); a.rotateZ(i * TAU / 4); k.add(a, i % 2 ? '#e8892f' : '#f7c948') } k.ball(.3, '#444', 0, 0, .1) }, -1.6, 5.2, .7), v = kick(4)
  name(g, 'Mistral AI', '#d3562e', '#fff4dc', 1.4, 3.2, .35, 3.6, .85)
  return { group: g, tick(dt) { w.rotation.z -= dt * (.7 + v.step(dt) * 14) }, act() { v.go(); ctx.whoosh() } }
}
function sierra(ctx) {
  const g = base(122, k => { for (const [x, z, r, h, c] of [[-1.8, -1.4, 3, 6, '#6e8f7a'], [1.8, -.8, 2.6, 4.6, '#86a58f'], [.2, .6, 1.9, 3, '#a4bda9']]) { k.cyl(0, r, h, c, x, 0, z, { seg: 6 }).cyl(0, r * .32, h * .32, '#fff', x, h * .69, z, { seg: 6 }); for (let i = 0; i < 6; i++) k.box(.4, .35, .1, '#fff', x - r * .4 + (i % 3) * r * .35, .6 + Math.floor(i / 3) * .8, z + r * (.78 - Math.floor(i / 3) * .13), { to: 'lit' }) } })
  const ph = [...Array(5)].map((_, i) => sub(g, k => k.box(.8, .3, .7, '#2f5f4a', 0, 0, 0).box(1.1, .2, .25, '#26282c', 0, .4, 0).box(.25, .3, .28, '#26282c', -.42, .25, 0).box(.25, .3, .28, '#26282c', .42, .25, 0), -3.2 + i * 1.6, .15, 2.6)), v = kick(2.5)
  name(g, 'Sierra', '#2f5f4a', '#ffffff', 0, 1.4, 2.4, 3.2, .8)
  return { group: g, tick(dt, t) { const e = v.step(dt); ph.forEach((p, i) => { const q = e || Math.sin(t * .9 + i * 2) > .93; p.position.y = .15 + (q ? Math.abs(Math.sin(t * 20 + i)) * .3 : 0); p.rotation.z = q ? Math.sin(t * 30) * .12 : 0 }) }, act() { v.go(); ctx.ring() } }
}
function lovable(ctx) {
  // a house of cards, in production
  const g = base(123, k => k.box(8, .3, 5, '#f7e6e4', 0, 0, -.6)), piv = new THREE.Group(); piv.position.y = .3; g.add(piv)
  const k = new Kit(3), c = ['#f28a9a', '#fff7f0', '#f2b27a', '#b89af0']; let n = 0
  for (let f = 0; f < 4; f++) for (let i = 0; i < 4 - f; i++) { const x = (i - (3 - f) / 2) * 1.8; for (const s of [-1, 1]) k.box(.1, 1.75, 2, c[n++ % 4], x + s * .42, f * 1.65, -.8, { rz: s * .0 }) && k.b.solid.at(-1).translate(-(x + s * .42), -(f * 1.65 + .87), .8).rotateZ(s * .48).translate(x + s * .42, f * 1.65 + .8, -.8); if (i) k.box(1.8, .1, 2, c[n++ % 4], x - .9, f * 1.65 + 1.58, -.8) }
  piv.add(k.build()); name(g, 'Lovable', '#d9506a', '#ffffff', 0, .95, 1.95, 3.6); const v = kick(3)
  return { group: g, tick(dt, t) { const e = v.step(dt); piv.rotation.z = Math.sin(t * 1.5) * .015 + Math.sin(t * 9) * e * .16 }, act() { v.go(); ctx.burst(g, 0, 6, 0, 18, c) } }
}
function ssi(ctx) {
  const g = base(124, k => k.box(7.4, 3.6, 5.4, '#a5a6a4', 0, 0, -.8).box(7.8, .5, 5.8, '#8e8f8d', 0, 3.6, -.8).box(2.5, 2.7, .1, '#fff6d0', 0, .1, 1.95, { to: 'glow' }).box(.3, 1.5, .3, '#6e6f6d', -2.6, 4.1, -2).box(.7, .35, .4, '#26282c', -2.6, 5.5, -1.8))
  const d = [-1, 1].map(s => sub(g, k => k.box(1.3, 2.8, .25, '#5f6362', 0, 0, 0).box(.12, 2.6, .28, '#f0b429', -s * .5, .1, 0), s * .65, .1, 2.12)), v = kick(3.4)
  name(g, 'Safe Superintelligence', '#f1efe9', '#33363a', 0, 3.6, 2.2, 5, .8)
  return { group: g, tick(dt) { const e = Math.min(1, Math.sin(v.step(dt) * Math.PI) * 1.6); d.forEach((m, i) => m.position.x = (i ? 1 : -1) * (.65 + e * .45)) }, act: () => v.go() }
}
function physical(ctx) {
  const g = base(125, k => { k.block(6.6, 2.2, 4.4, '#dfe6e2', 0, 0, -1.2, 2).cyl(.9, 1.1, .5, '#3c4a52', -.4, 2.4, -1.2).box(2, .3, 1.4, '#a87f55', 2, 2.4, -.8); for (let i = 0; i < 4; i++) k.box(1.1, .12, .8, ['#7fa6d5', '#e4775a', '#f4f1ea', '#e9b01f'][i], 2, 2.7 + i * .12, -.8) })
  const a = new THREE.Group(), b = new THREE.Group(), c = new THREE.Group(); a.position.set(-.4, 2.9, -1.2); b.position.y = .5; c.position.y = 2.4; g.add(a); a.add(b); b.add(c)
  b.add(new Kit(1).box(.6, 2.6, .6, '#f28c3a', 0, 0, 0).build()); c.add(new Kit(1).ball(.5, '#3c4a52', 0, 0, 0, { detail: 2 }).box(2.6, .45, .45, '#f28c3a', 1.2, -.2, 0).box(.15, .7, .15, '#3c4a52', 2.4, -.9, .2).box(.15, .7, .15, '#3c4a52', 2.4, -.9, -.2).box(.9, .1, .7, '#7fa6d5', 2.4, -1, 0).build()); const v = kick(4)
  name(g, 'Physical Intelligence', '#24423f', '#ffffff', 0, 1.7, 1.15, 5, .8)
  return { group: g, tick(dt, t) { const q = t * (1 + (v.step(dt) > 0 ? 3 : 0)); a.rotation.y = Math.sin(q) * .9; b.rotation.z = Math.sin(q * 1.4) * .22; c.rotation.z = -.3 + Math.cos(q * 1.4) * .35 }, act: () => v.go() }
}
function thinking(ctx) {
  const g = base(126, k => k.block(5.6, 3, 4.2, '#e8dcc6', 0, 0, -1, 3).cyl(.3, .3, .4, '#fff', 1.4, 3.8, -1).cyl(.45, .45, .4, '#fff', 1, 4.5, -1))
  const gear = (r, c) => { const k = new Kit(1); const n = Math.round(r * 7); const h = new THREE.CylinderGeometry(r, r, .35, 28); h.rotateX(Math.PI / 2); k.add(h, c); for (let i = 0; i < n; i++) { const b = new THREE.BoxGeometry(.32, .4, .35); b.translate(0, r + .12, 0); b.rotateZ(i * TAU / n); k.add(b, c) } return k.build() }
  const bub = sub(g, k => k.ball(1.7, '#ffffff', 0, 0, 0, { detail: 2 }).ball(1.2, '#ffffff', 1.5, -.2, 0, { detail: 2 }).ball(1.2, '#ffffff', -1.5, -.2, 0, { detail: 2 }), 0, 6.9, -1.4), a = put(bub, gear(.75, '#d3703a'), -.6, 0, 1.65), b = put(bub, gear(.5, '#4f8f86'), .85, .2, 1.65), v = kick(2.4)
  name(g, 'Thinking Machines', '#3b2f26', '#f7ecd6', 0, 2.5, 1.25, 5, .85)
  return { group: g, tick(dt, t) { const e = v.step(dt); a.rotation.z = t * (.8 + e * 6); b.rotation.z = -t * (1.2 + e * 9); bub.scale.setScalar(1 + Math.sin(e * Math.PI) * .45); bub.position.y = 6.9 + Math.sin(t) * .15 }, act: () => v.go() }
}

const c = (id, name, year, at, make, h, line, verb, status) => ({ id, name, year, at, make, h, line, verb, status })
export const MORE = [
  c('microsoft', 'Microsoft', 1975, null, microsoft, 8, 'The building has been restarting since Tuesday. Your meeting is inside.', 'Install update', 'Public. Has a Copilot for this sentence.'),
  c('apple', 'Apple', 1976, null, apple, 6, 'Announces intelligence every summer. The queue is for the box.', 'Lengthen the queue', 'Public. Courageously waiting.'),
  c('amazon', 'Amazon', 1994, null, amazon, 6, 'Started with books. Now ships everything, including the servers this joke runs on.', 'Launch drones', 'Public. Arriving today by 10pm.'),
  c('palantir', 'Palantir', 2003, null, palantir, 9, 'Nobody knows what happens in here. It knows what happens at your place.', 'Look at you', 'Public. Already knew you would click.'),
  c('tesla', 'Tesla', 2003.5, null, tesla, 5, 'The car can drive itself. The date it does so can also move itself.', 'Go for a spin', 'Public. Next year, definitely.'),
  c('yc', 'Y Combinator', 2005, null, yc, 6, 'A greenhouse for startups. Water weekly, add advice, thin the weak ones.', 'Grow a batch', 'An accelerator. The seedlings are for sale.'),
  c('github', 'GitHub', 2008, null, github, 7, 'The façade is somebody’s contribution graph. That gap is a holiday.', 'Push to main', 'Owned by Microsoft.'),
  c('stripe', 'Stripe', 2010, null, stripe, 6, 'A seven-line integration with a four-storey cash drawer.', 'Take a payment', 'Private. Gets a cut of this click.'),
  c('vercel', 'Vercel', 2015.2, null, vercel, 7, 'Ships to production by catapult. Rollbacks are a second catapult.', 'Deploy', 'Private. Preview ready.'),
  c('cerebras', 'Cerebras', 2015.4, null, cerebras, 8, 'Everyone else cuts the wafer into chips. They forgot, and it worked.', 'Spin the wafer', 'Public since 14 May 2026.'),
  c('huggingface', 'Hugging Face', 2016, null, hugging, 7, 'Free models and a structural embrace. Personal space is not supported.', 'Hug', 'Nvidia reported to be buying it for $12.9B.'),
  c('replit', 'Replit', 2016.2, null, replit, 6, 'An agent builds the office while you watch. Do keep watching.', 'Vibe a new wing', 'Private. Works on its machine.'),
  c('scale', 'Scale AI', 2016.4, null, scale, 8, 'Weighs the data. Meta has a thumb on one side.', 'Tip the scales', 'Meta holds 49%. Last valued at $29B, June 2025.'),
  c('waymo', 'Waymo', 2016.6, null, waymo, 7, 'Driverless cars, resting. At 4am they honk at each other.', 'Wake the car park', 'Alphabet-owned. Valued at $126B, February 2026.'),
  c('coreweave', 'CoreWeave', 2017, null, coreweave, 5, 'Borrows money to buy GPUs to rent to people who borrowed money.', 'Stack more GPUs', 'Public since March 2025.'),
  c('runway', 'Runway', 2018, null, runway, 6, 'Has an actual runway. The plane is generated and has three wings.', 'Take off', 'Private. Months of it left.'),
  c('supabase', 'Supabase', 2020, null, supabase, 7, 'It’s Postgres. The building is Postgres. You should have used Postgres.', 'Open every table', 'Private. Row-level security is on, right?'),
  c('midjourney', 'Midjourney', 2021.5, null, midjourney, 7, 'The painting changes when you look away. Please don’t count the fingers.', 'Reroll', 'Private. Never needed your term sheet.'),
  c('figure', 'Figure', 2022.1, null, figure, 5, 'Humanoid robots folding laundry. One of them has had enough.', 'Run the demo', 'Private. Valued at $39B, September 2025.'),
  c('harvey', 'Harvey', 2022.2, null, harvey, 6, 'An AI lawyer. This joke has been reviewed and is not legal advice.', 'Object', 'Private. Reported at $15.5B, September 2026.'),
  c('mistral', 'Mistral AI', 2023.1, null, mistral, 7, 'Shipped here from Paris with the café attached. Closed for lunch.', 'Raise the wind', 'Private. Reported near $24B, September 2026.'),
  c('sierra', 'Sierra', 2023.2, null, sierra, 6, 'Your call is important to a mountain range of agents.', 'Ring every phone', 'Private. Valued at $15.8B, May 2026.'),
  c('lovable', 'Lovable', 2023.3, null, lovable, 7, 'Built from a prompt in an afternoon. Structurally, it’s a vibe.', 'Ship on Friday', 'Private. Reported at $13.3B, August 2026.'),
  c('ssi', 'Safe Superintelligence', 2024.2, null, ssi, 6, 'No product, no windows, no comment.', 'Peek inside', 'Private. That is all they will say.'),
  c('physical', 'Physical Intelligence', 2024.3, null, physical, 7, 'A robot arm that can fold a shirt. Your degree took longer.', 'Fold faster', 'Private. Reported at $20.6B, December 2026.'),
  c('thinking', 'Thinking Machines', 2025, null, thinking, 8, 'Thinking. Still thinking. The bubble is purely decorative.', 'Think harder', 'Private. Last confirmed at $12B.'),
]
