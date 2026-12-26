// Developer Street, extended. Original buildings and plain typeset names; no logos or mascots.
import * as THREE from 'three'
import { sign, rng } from './world.js'
import { put, sub, ease } from './companies.js'
import { base, name, kick } from './companies2.js'

const TAU = Math.PI * 2, clamp = x => Math.min(1, Math.max(0, x))
const envelope = (k, c = '#fffdf6') => k.box(.9, .56, .08, c, 0, -.28, 0).box(.62, .06, .1, '#c9bfae', -.17, .02, .01, { rz: -.55 }).box(.62, .06, .1, '#c9bfae', .17, .02, .01, { rz: .55 })

function figma(ctx) {
  const g = base(201, k => k.block(8, 5, 3, '#2c2a33', 0, 0, -1.6, 3).box(7.4, 4.4, .15, '#fbfaf6', 0, .3, 0).box(8.4, .3, 3.6, '#fbfaf6', 0, 5.1, -1.5))
  const C = ['#ff7a59', '#8b6cf0', '#2fb98a', '#f2b632', '#4a9df0'], r = rng(4)
  const art = C.map((c, i) => sub(g, k => i % 2 ? k.cyl(.62, .62, .12, c, 0, -.06, 0, { rx: Math.PI / 2, seg: 24 }) : k.box(1.3, 1, .12, c, 0, -.5, 0), -2.7 + i * 1.35, 1.6 + (i % 2) * 1.5, .16)), goal = art.map(a => [a.position.x, a.position.y])
  const cur = ['Intern', 'Your boss', 'Legal', 'Guest 41'].map((n, i) => { const m = sub(g, k => k.cyl(0, .3, .75, C[(i + 1) % 5], 0, -.4, 0, { seg: 3, rz: .5 })); put(m, sign(n, 1.7, .5, { bg: C[(i + 1) % 5], fg: '#ffffff' }), .9, -.7, 0); return m })
  name(g, 'Figma', '#2c2a33', '#ffffff', 0, 6, .4, 3.4)
  return { group: g, tick(dt, t) { art.forEach((a, i) => { a.position.x += (goal[i][0] - a.position.x) * Math.min(1, dt * 5); a.position.y += (goal[i][1] - a.position.y) * Math.min(1, dt * 5) }); cur.forEach((m, i) => m.position.set(Math.sin(t * (.7 + i * .17) + i * 2) * 2.7, 2.7 + Math.sin(t * (.9 + i * .13) + i) * 1.5, .75 + i * .08)) }, act() { goal.forEach(q => { q[0] = -2.8 + r() * 5.6; q[1] = 1.1 + r() * 3 }) } }
}
function notion(ctx) {
  const g = base(202, k => k.box(7.4, .4, 4.4, '#e9e5dc', 0, 0, -.8)), W = ['#fbfaf6', '#efe9dd', '#fbfaf6', '#2b2a28', '#efe9dd', '#fbfaf6', '#d9604c', '#fbfaf6', '#e3c56b']
  const at = i => [-2.3 + (i % 3) * 2.3, .4 + Math.floor(i / 3) * 1.75], order = W.map((_, i) => i)
  const cells = W.map((c, i) => sub(g, k => { k.box(2.15, 1.6, 3.6, c, 0, 0, -1); i % 3 === 1 ? k.box(1.5, .14, .06, '#8f8a7e', 0, 1.1, .82).box(1.5, .14, .06, '#8f8a7e', 0, .75, .82).box(1, .14, .06, '#8f8a7e', -.25, .4, .82) : k.box(.62, .8, .06, '#fff', -.45, .4, .82, { to: 'lit' }).box(.62, .8, .06, '#fff', .45, .4, .82, { to: i % 2 ? 'dark' : 'lit' }) }, ...at(i), 0))
  name(g, 'Notion', '#fbfaf6', '#2b2a28', 0, 6.5, .2, 3.6)
  return { group: g, tick(dt) { cells.forEach((m, i) => { const [x, y] = at(order[i]), q = Math.min(1, dt * 5), d = Math.abs(x - m.position.x) + Math.abs(y - m.position.y); m.position.x += (x - m.position.x) * q; m.position.y += (y - m.position.y) * q; m.position.z = Math.min(1.3, d) * (i % 2 ? .5 : -.4) }) }, act() { for (let i = 8; i; i--) { const j = Math.floor(Math.random() * (i + 1)); [order[i], order[j]] = [order[j], order[i]] } } }
}
function linear(ctx) {
  const g = base(203, k => k.box(7, 4.4, 4, '#23242c', 0, 0, -1).box(7.02, .07, 4.02, '#a9b2ff', 0, 3.1, -1, { to: 'glow' }).box(1.1, 1.9, .08, '#a9b2ff', 0, 0, 1.03, { to: 'glow' }))
  const bugs = [...Array(6)].map((_, i) => sub(g, k => { k.ball(.34, ['#d9604c', '#e9b01f', '#7fa66a'][i % 3], 0, .3, 0).ball(.2, '#23242c', .36, .26, 0); for (const s of [-1, 1]) for (let j = 0; j < 3; j++) k.box(.07, .06, .36, '#23242c', -.18 + j * .18, .12, s * .34) }, 0, 0, 2.3)); let gone = 0; const v = kick(3)
  name(g, 'Linear', '#23242c', '#ffffff', 0, 5.2, .7, 3.4)
  return { group: g, tick(dt, t) { const e = v.step(dt); bugs.forEach((b, i) => { const u = (t * .06 + i / 6) % 1, k = i < gone && e > 0 ? Math.max(.001, e * 2 - 1.2) : 1; b.position.x = 3.4 - u * 3.5; b.scale.setScalar(Math.max(.001, k * Math.min(1, u * 8, (1 - u) * 8))); b.rotation.y = Math.PI + Math.sin(t * 9 + i) * .15 }) }, act() { gone = gone >= 6 ? 2 : gone + 2; v.go(); ctx.burst(g, 1.4, .5, 2.4, 22, ['#a9b2ff', '#ffffff']) } }
}
function cloudflare(ctx) {
  const g = base(204, k => { k.block(6.8, 2.6, 4.4, '#f6efe2', 0, 0, -.8, 2).cyl(.16, .2, 6, '#5a5148', 0, 2.8, -.8, { seg: 10 }); for (let i = 0; i < 7; i++) k.box(.5, 1.2, .1, i % 2 ? '#fff' : '#2e3440', -2.4 + i * .8, .4, 1.5, { to: 'lit' }) })
  const top = sub(g, k => { for (let i = 0; i < 10; i++) k.add(new THREE.ConeGeometry(5, 1.9, 1, 1, true, i * TAU / 10, TAU / 10), i % 2 ? '#fff4e2' : '#f08a3c', 0, -.95, 0).add(new THREE.ConeGeometry(4.95, 1.86, 1, 1, true, i * TAU / 10, TAU / 10).scale(-1, 1, 1), '#c96f2c', 0, -.97, 0); k.ball(.25, '#5a5148', 0, .1, 0) }, 0, 9, -.8), v = kick(5)
  name(g, 'Cloudflare', '#f08a3c', '#ffffff', 0, 3.1, 1.6, 4.8)
  const s = put(g, sign('Internet: up', 3.6, .9, { bg: '#2f9a72', fg: '#ffffff' }), 0, 4.65, 1.4); let down = false
  return { group: g, tick(dt) { const e = v.step(dt), q = e > .15 ? Math.min(1, (1 - e) * 9) : e / .15; top.scale.set(1 - q * .86, 1 + q * 1.1, 1 - q * .86); if (down && !e) { down = false; s.userData.set('Internet: up', { bg: '#2f9a72' }) } }, act() { v.go(); down = true; s.userData.set('Internet: down', { bg: '#d9412e' }); ctx.whoosh?.() } }
}
function docker(ctx) {
  // a cargo ship, some distance from any port
  const g = base(205, k => { const h = new THREE.BoxGeometry(8, 1.9, 3), p = h.attributes.position; for (let i = 0; i < p.count; i++) if (p.getY(i) < 0) p.setX(i, p.getX(i) * .8); k.add(h, '#2c63b8', 0, 1.1, -.6).box(8.1, .25, 3.1, '#f4f1ea', 0, 2, -.6).box(1.5, 2.6, 2.4, '#f4f1ea', -3, 2.2, -.6).box(1.52, .5, 2.42, '#fff', -3, 3.8, -.6, { to: 'lit' }).cyl(.3, .3, .9, '#d9604c', -3.2, 4.8, -.6, { seg: 12 }); for (const x of [-2, 2]) k.box(.5, .9, 3.4, '#8a5a34', x, 0, -.6) })
  const C = ['#e4775a', '#f2b632', '#3f9d8a', '#7f9fd8', '#f4f1ea'], box = [...Array(12)].map((_, i) => sub(g, k => { k.box(1.5, .85, 1.1, C[i * 3 % 5], 0, 0, 0); for (let j = 0; j < 5; j++) k.box(.06, .7, 1.14, '#00000022'.slice(0, 7), -.6 + j * .3, .07, 0) }, -1.2 + (i % 3) * 1.6, 2.25 + Math.floor(i / 6) * .88, -1.2 + (Math.floor(i / 3) % 2) * 1.2)); let n = 9; const v = kick(1.4)
  name(g, 'Docker', '#2c63b8', '#ffffff', .6, .55, 1.15, 3.4)
  return { group: g, tick(dt) { const e = ease(v.step(dt)); box.forEach((m, i) => { m.visible = i < n; m.position.y = 2.25 + Math.floor(i / 6) * .88 + (i === n - 1 ? e * 6 : 0) }) }, act() { n = n >= 12 ? 5 : n + 1; v.go() } }
}
function gitlab(ctx) {
  const g = base(206, k => { k.block(7.2, 4.6, 3.6, '#ece4f2', 0, 0, -1.2, 4).box(6.6, 3.3, .12, '#38285a', 0, 1, .66) })
  const heads = [...Array(12)].map((_, i) => { const m = sub(g, k => k.box(1.36, .86, .08, ['#f2935a', '#8b6cf0', '#5bb6a0', '#e8c45a'][i * 5 % 4], 0, 0, 0, { to: 'glow' }).ball(.22, ['#e2b08c', '#8a5a3c', '#c98f68'][i % 3], 0, .48, .06, { detail: 1 }).box(.66, .24, .1, '#ffffff', 0, .04, .05), -2.4 + (i % 4) * 1.6, 1.15 + Math.floor(i / 4) * 1.03, .76); return m }); let n = 3
  name(g, 'GitLab', '#38285a', '#ffffff', 0, 5.4, .8, 3.6)
  const s = put(g, sign('In the office: 0', 3.2, .7, { bg: '#fff', fg: '#38285a' }), 0, .45, .8)
  return { group: g, tick(dt, t) { heads.forEach((m, i) => { const w = i * 7 % 12 < n ? 1 : .001; m.scale.setScalar(Math.max(.001, m.scale.x + (w - m.scale.x) * Math.min(1, dt * 7))); m.children[0].rotation.z = Math.sin(t * 2 + i) * .02 }) }, act() { n = n >= 12 ? 2 : n + 3; s.userData.set(n >= 12 ? 'Still 0' : 'In the office: 0'); ctx.ring?.() } }
}
function bolt(ctx) {
  const g = base(207, k => k.box(7, .3, 5, '#d8d4c8', 0, 0, -.8)), P = [[6, 3, .25, 0, .3, -3, '#fbfaf6'], [.25, 3, 4, -3, .3, -1, '#f2d04a'], [.25, 3, 4, 3, .3, -1, '#f2d04a'], [2.2, 3, .25, -1.9, .3, 1, '#fbfaf6'], [2.2, 3, .25, 1.9, .3, 1, '#fbfaf6'], [6.5, .3, 4.6, 0, 3.3, -1, '#2b2a28'], [2.4, 1.4, 2.2, -1.2, 3.6, -1.4, '#f2d04a'], [2.6, .22, 2.4, -1.2, 5, -1.4, '#2b2a28']]
  name(g, 'Bolt', '#2b2a28', '#f2d04a', .7, 4.2, 1.2, 3)
  const parts = P.map(([w, h, d, x, y, z, c], i) => sub(g, k => { k.box(w, h, d, c, 0, 0, 0); if (i === 3 || i === 4) k.box(1.2, 1.2, .3, '#fff', 0, 1, 0, { to: 'lit' }) }, x, y, z)), v = kick(3)
  const todo = put(g, sign('TODO: door', 1.7, .7, { bg: '#ffef9a', fg: '#2b2a28' }), 0, 1.6, 1.1), T = ['TODO: door', 'TODO: stairs', 'Door: 404', 'Door v2 (final)']; let n = 0
  return { group: g, tick(dt) { const e = 1 - v.step(dt); parts.forEach((m, i) => { const q = e === 1 ? 1 : ease(clamp(e * 2.6 - i * .2)); m.position.y = P[i][4] + (1 - q) * 9; m.rotation.y = (1 - q) * 3; m.scale.setScalar(Math.max(.001, q)) }) }, act() { v.go(); todo.userData.set(T[++n % 4]) } }
}
function langchain(ctx) {
  const C = ['#2f5d50', '#f4efe2', '#7fc0a5', '#e8b04a'], g = base(208, k => k.box(8, .2, 4, '#cfd6cc', 0, 0, -.8)), X = [-3, -1, 1, 3]
  const huts = X.map((x, i) => sub(g, k => k.block(1.45, 2 + (i % 2) * .9, 2.4, C[i], 0, 0, 0, 2 + i % 2, .7), x, .2, -1)), links = [-2, 0, 2].map((x, i) => { const m = sub(g, k => { for (let j = 0; j < 3; j++) k.add(new THREE.TorusGeometry(.3, .09, 6, 14), '#8c939c', (j - 1) * .42, 0, 0, { rx: j % 2 ? Math.PI / 2 : 0 }) }, x, 3.5, -.6); return m }), v = kick(3)
  name(g, 'LangChain', '#2f5d50', '#ffffff', 0, 5.1, -2.5, 4.6)
  return { group: g, tick(dt, t) { const e = v.step(dt); huts.forEach((m, i) => { m.position.y = .2 + Math.max(0, Math.sin((1 - e) * 14 - i * .9)) * e * 2.4 }); links.forEach((m, i) => { m.rotation.z = i === 2 ? -.5 + Math.sin(t * 2.2) * .25 : Math.sin(t * 7 + i) * e * .5; m.position.y = 3.5 + Math.sin((1 - e) * 14 - i) * e }) }, act: () => v.go() }
}
function warp(ctx) {
  const g = base(209, k => k.box(7.6, 5, 1.6, '#3a3d4a', 0, .7, -1).box(7, 4.3, .1, '#14161d', 0, 1.05, -.16).box(3, .7, 2.6, '#3a3d4a', 0, 0, -.8).box(5.4, .3, 1.8, '#d9dbe3', 0, 0, 1.4))
  name(g, 'Warp', '#d9dbe3', '#14161d', 0, 6.3, -.7, 3)
  const CMD = [['$ fix it', 'Fixed 14 files. Broke 3.'], ['$ git blame', 'It was you.'], ['$ sudo relax', 'Permission denied.'], ['$ exit vim', 'Nobody ever has.'], ['$ rm -rf doubts', 'Doubts not found.']]; let n = 0
  const s = put(g, sign(CMD[0][0], 6.4, 2.4, { bg: '#14161d', fg: '#7fe3c4', sub: CMD[0][1] }), 0, 3.4, -.12), c = sub(g, k => k.box(.5, .85, .1, '#7fe3c4', 0, 0, 0, { to: 'glow' }), -2.7, 1.25, .02)
  return { group: g, tick(dt, t) { c.visible = t % 1 < .55 }, act() { const [a, b] = CMD[++n % 5]; s.userData.set(a, { sub: b }) } }
}
function postman(ctx) {
  const g = base(210, k => { k.block(7.4, 3, 4, '#f7e9da', 0, 0, -1, 2).box(7.8, .5, 4.4, '#e8683a', 0, 3.2, -1); for (let i = 0; i < 4; i++) k.box(.3, 3, .3, '#fff', -3 + i * 2, 0, 1.3); k.box(7, .3, 1, '#fff', 0, 3, 1.2).box(1.8, .3, .1, '#2b2a28', 0, 1.2, 1.05) })
  name(g, 'Postman', '#e8683a', '#ffffff', 0, 4.4, 1.2, 4)
  const mail = [...Array(6)].map((_, i) => sub(g, k => envelope(k, ['#fffdf6', '#ffd9b8', '#d8e6f4'][i % 3]))), v = kick(3), A = [['200 OK', '#2f9a72'], ['404', '#d9412e'], ['418 Teapot', '#8b6cf0'], ['429 Slow down', '#e9a01f'], ['500 Sorry', '#d9412e']]; let n = 0
  const s = put(g, sign('200 OK', 3.4, 1, { bg: '#2f9a72', fg: '#ffffff' }), 0, 6, -.4)
  return { group: g, tick(dt, t) { const e = 1 - v.step(dt); mail.forEach((m, i) => { const q = clamp(e * 1.8 - i * .13); m.visible = e < 1 && q > 0 && q < 1; const a = i * TAU / 6; m.position.set(Math.sin(a) * q * 3, 1.4 + Math.sin(q * Math.PI) * 6, 1.2 + q * 2.4); m.rotation.set(q * 5, a, 0) }) }, act() { v.go(); const [a, b] = A[++n % 5]; s.userData.set(a, { bg: b }) } }
}
function sentry(ctx) {
  const g = base(211, k => { for (const x of [-1.5, 1.5]) for (const z of [-2.4, .6]) k.box(.3, 4.4, .3, '#6b4d3a', x, 0, z); for (let y = 0; y < 3; y++) k.box(3.2, .14, .14, '#6b4d3a', 0, .9 + y * 1.3, .6, { rz: y % 2 ? .35 : -.35 }); k.box(4.2, .3, 4.2, '#4b3a6b', 0, 4.4, -.9).box(3.2, 1.7, 3.2, '#efe6f4', 0, 4.7, -.9).box(3.24, .7, 3.24, '#fff', 0, 5.3, -.9, { to: 'lit' }).cyl(0, 3, 1.4, '#4b3a6b', 0, 6.4, -.9, { seg: 4, ry: Math.PI / 4 }).block(3, 1.8, 2, '#efe6f4', -2.9, 0, -.6, 1) })
  const l = sub(g, k => k.cyl(.35, .4, .5, '#ff4a36', 0, 0, 0, { to: 'glow', seg: 10 }).box(.2, .3, .9, '#ffb0a0', 0, .1, .3, { to: 'glow' }), 0, 7.8, -.9), v = kick(3); let n = 1204
  name(g, 'Sentry', '#4b3a6b', '#ffffff', 0, 4, 1.4, 3.6); const s = put(g, sign('Errors: 1,204', 3.2, .8, { bg: '#d9412e', fg: '#ffffff' }), 0, 2.5, 1.1)
  return { group: g, tick(dt, t) { const e = v.step(dt); l.rotation.y = t * (2 + e * 14); l.scale.setScalar(1 + e * .7); s.rotation.z = Math.sin(t * 30) * e * .06 }, act() { n = Math.floor(n * 1.7) + 1; if (n > 9e6) n = 1; s.userData.set(`Errors: ${n.toLocaleString('en')}`); v.go(); ctx.honk?.() } }
}
function datadog(ctx) {
  const g = base(212, k => { k.block(7.4, 5, 3.6, '#5b3a94', 0, 0, -1.4, 4).box(4.4, 3.4, .14, '#1d1630', -1.2, 1.1, .48).box(1.9, .9, 1.2, '#efe9f7', 2.3, 5.1, -.1) })
  const bars = [...Array(9)].map((_, i) => sub(g, k => k.box(.34, 1, .08, ['#7fe3c4', '#f2b632', '#f08a8a'][i % 3], 0, 0, 0, { to: 'glow' }), -3 + i * .45, 1.3, .6)), bill = sub(g, k => { k.box(1.5, 1, .06, '#ffffff', 0, -1, 0); for (let i = 0; i < 6; i++) k.box(1 - (i % 2) * .3, .05, .08, '#a79fb8', -.1, -.15 - i * .15, 0) }, 2.3, 5.4, .62); let len = 3, L = 3, n = 48
  name(g, 'Datadog', '#efe9f7', '#5b3a94', -.9, 6, .5, 4); const s = put(g, sign('$48,210', 1.7, .6, { bg: '#d9412e', fg: '#ffffff' }), 2.3, 2, .8)
  return { group: g, tick(dt, t) { bars.forEach((b, i) => { b.scale.y = .5 + Math.abs(Math.sin(t * 1.3 + i * 1.7)) * 2.2 }); L += (len - L) * Math.min(1, dt * 3); bill.scale.y = L; s.position.y = 5.2 - L }, act() { len = len >= 4.8 ? 1.6 : len + .6; n = Math.round(n * 1.6); if (n > 9000) n = 48; s.userData.set(`$${n.toLocaleString('en')},210`) } }
}
function neon(ctx) {
  const g = base(213, k => k.box(7, .3, 4.6, '#1f2a28', 0, 0, -.8)), house = sub(g, k => { k.box(6.2, 3.8, 3.6, '#24302e', 0, 0, -1); for (const y of [.5, 1.1, 1.7, 2.3, 2.9]) k.box(6.3, .1, 3.7, y > 2 ? '#7dffb0' : '#4fe0d0', 0, y, -1, { to: 'glow' }) }, 0, .3, 0), v = kick(6)
  name(g, 'Neon', '#1f2a28', '#7dffb0', 0, 5.2, -.6, 3.4)
  const open = put(g, sign('Scaled to zero', 3.4, .75, { bg: '#1f2a28', fg: '#7dffb0' }), 0, .75, 1.6); let awake = true
  return { group: g, tick(dt, t) { const e = v.step(dt), up = e > .12 || t < 1, w = up ? 1 + Math.sin((1 - e) * 30) * .1 * e : .42 + Math.sin(t * 1.5) * .03; house.scale.y += (w - house.scale.y) * Math.min(1, dt * 9); if (up !== awake) { awake = up; open.userData.set(up ? 'Awake: 0.3s' : 'Scaled to zero') } }, act() { v.go(); ctx.burst(g, 0, 3, 1, 24, ['#7dffb0', '#4fe0d0']) } }
}
function resend(ctx) {
  const g = base(214, k => k.box(4.4, 3.4, 3.6, '#17181c', -1.4, 0, -1).box(4.6, .2, 3.8, '#f4f3ef', -1.4, 3.4, -1).box(3, .4, .1, '#f4f3ef', -1.4, 1.5, .84).box(2, .8, 2, '#5a5d66', 2.3, 0, -.4))
  name(g, 'Resend', '#17181c', '#ffffff', -.6, 4.4, .6, 3.6)
  const gun = sub(g, k => k.cyl(.55, .7, 3.2, '#17181c', 0, 0, 0, { seg: 16 }).cyl(.66, .66, .3, '#f4f3ef', 0, 2.9, 0, { seg: 16 }), 2.3, .8, -.4), mail = [...Array(7)].map(() => sub(g, k => envelope(k))), v = kick(3), A = ['Delivered', 'Opened', 'In spam', 'Unsubscribed']; let n = 0
  const s = put(g, sign('Delivered', 2.8, .8, { bg: '#f4f3ef', fg: '#17181c' }), -1.4, .75, 1); 
  return { group: g, tick(dt, t) { const e = 1 - v.step(dt), b = e < 1 ? Math.max(0, Math.sin(e * 40)) * (1 - e) : 0; gun.rotation.z = -.35; gun.scale.y = 1 - b * .3; mail.forEach((m, i) => { const q = clamp(e * 1.9 - i * .13); m.visible = e < 1 && q > 0 && q < 1; m.position.set(3.4 + q * 2, 3.6 + Math.sin(q * Math.PI * .8) * 8, -.4 + (i - 3) * q); m.rotation.set(q * 7, 0, q * 4) }) }, act() { v.go(); s.userData.set(A[++n % 4]) } }
}

const c = (id, name, year, make, h, line, verb, status) => ({ id, name, year, make, h, line, verb, status })
export const DEVS = [
  c('sentry', 'Sentry', 2008.5, sentry, 8, 'A watchtower for your mistakes. It has seen all of them, twice.', 'Throw an error', 'Private. Valued at over $3B, May 2022.'),
  c('docker', 'Docker', 2008.6, docker, 5, 'It worked on their machine, so they shipped the machine.', 'Load a container', 'Private. Reported at $2.1B, 2023.'),
  c('cloudflare', 'Cloudflare', 2009, cloudflare, 9, 'One umbrella over a fifth of the internet. Please stop poking it.', 'Close the umbrella', 'Public. Checking that you are human.'),
  c('datadog', 'Datadog', 2010.5, datadog, 6, 'Watches everything you run. The invoice is also a kind of alert.', 'Add one more metric', 'Public. Billing by the glance.'),
  c('figma', 'Figma', 2012, figma, 6, 'Forty people are editing this wall. One of them is your boss.', 'Nudge it 1px', 'Public since 31 July 2025. Adobe once agreed to pay $20B.'),
  c('notion', 'Notion', 2013.5, notion, 6, 'The office is made of blocks. Nobody can find the meeting notes.', 'Reorganise everything', 'Private. Valued at $11B, January 2026.'),
  c('gitlab', 'GitLab', 2014, gitlab, 6, 'A lovely office. Everybody works from home. The handbook explains why.', 'Start a stand-up', 'Public. Nobody is in.'),
  c('postman', 'Postman', 2014.5, postman, 7, 'You send a request. Something always comes back.', 'Send request', 'Private. Valued at $5.6B, August 2021.'),
  c('linear', 'Linear', 2019, linear, 5, 'So tidy that the bugs form an orderly queue.', 'Close two issues', 'Private. Valued at $2.5B, August 2026.'),
  c('warp', 'Warp', 2020.5, warp, 6, 'A terminal that talks back, usually with good reason.', 'Run a command', 'Private. Reported near $290M, 2023.'),
  c('neon', 'Neon', 2021.2, neon, 5, 'Turns itself off when nobody is looking. Supabase is right across the street.', 'Wake it up', 'Bought by Databricks for about $1B, 2025.'),
  c('langchain', 'LangChain', 2023.2, langchain, 5, 'Several small buildings, chained together. One link is always a bit loose.', 'Pull the chain', 'Private. Valued at $3B, November 2026.'),
  c('resend', 'Resend', 2023.4, resend, 5, 'Email, but for people who had sworn off email.', 'Fire a newsletter', 'Private. Valuation never published.'),
  c('bolt', 'Bolt', 2024.4, bolt, 6, 'Built in thirty seconds. The door is in the next prompt.', 'Rebuild it', 'Private. Reported at $700M, 2025.'),
]
