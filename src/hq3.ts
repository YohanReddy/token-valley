// Developer Street, Inference Row and the betting shop. Same contract as hq1.js.
import * as THREE from 'three'
import type { Building, Company, Ctx } from './types.ts'
import { Kit, type BoardOpts, type Paint, TAU, sign, put, sub, base, kick, ease, clamp, rect, round, circle, drawSign } from './kit.ts'
import * as P from './parts.ts'
import * as M from './mascots.ts'

const on = (dt: number, rate = 6) => Math.min(1, dt * rate)
// roof sign used by the smaller offices: mark, wordmark, posts
const crown = (k: Kit, mark: string | null, word: string, w: number, h: number, bg: Paint, fg: Paint, x: number, y: number, z: number, o: BoardOpts = {}) => { for (const s of [-1, 1]) k.box(.12, .6, .12, '#4b5058', x + s * w * .36, y - .1, z - .1); return k.board(mark, word, w, h, bg, fg, x, y + .3, z, { k: .5, ...o }) }

function sentry(ctx: Ctx): Building {
  const V = '#362d59', g = base(208, k => { k.mass(rect(9, 5.6, 0, -.8), 0, 3.4, { floors: 3, style: 'punch', wall: 'conc', c: '#5b4a86', trim: '#c8bfe0', bay: 1, roof: '#8a80a6' }); crown(k, 'sentry', 'SENTRY', 5.6, 1.2, V, '#ffffff', 1.4, 3.5, 1.6, { track: 6 }); P.door(k, 1, 2.1, 1.6, 1.3, '#c8bfe0', 0); k.mass(circle(.8, 12, -3, -1), 3.4, 3.4, { style: 'blank', wall: 'conc', c: '#c8bfe0' }); k.mass(circle(1.5, 12, -3, -1), 6.8, 1.2, { floors: 1, c: V, glass: '#f2c9a0', bay: .7 }); k.cyl(.1, 1.7, .9, V, -3, 8.1, -1, { seg: 12 }) })
  const beam = put(g, new THREE.Mesh(new THREE.ConeGeometry(1.4, 8, 20, 1, true).rotateX(-Math.PI / 2).translate(0, 0, 4), new THREE.MeshBasicMaterial({ color: '#ffd9a0', transparent: true, opacity: .16, depthWrite: false, side: THREE.DoubleSide })), -3, 7.4, -1), red = sub(g, k => k.ball(.3, '#ff4b38', 0, 0, 0, { to: 'glow' }), -3, 9.2, -1), v = kick(3)
  return { group: g, tick(dt, t) { const e = v.step(dt); beam.rotation.y += dt * (.7 + e * 6); red.scale.setScalar(e ? 1 + Math.abs(Math.sin(t * 14)) : 1) }, act() { v.go(); ctx.ring(); ctx.burst(g, 0, 4, 2, 24, ['#e1567c', '#362d59', '#fff']) } }
}
function docker(ctx: Ctx): Building {
  const B = '#1d63ed', g = base(209, k => { k.slab(round(10, 7.4, 1.4, 0, .2), 0, .3, '#cfcabd', { t: 'conc' }).slab(round(9.4, 6.8, 1.2, 0, .2), .31, 0, '#3f8fd0', { t: 'water' }); k.box(4.4, 1.2, .16, B, 0, .5, 4.1); k.text('docker', .7, .08, '#ffffff', 0, .74, 4.18, { max: 3.8 }) })
  const w = sub(g, k => M.moby(k), .2, .2, -.4); w.scale.setScalar(1.55); const box = sub(g, k => k.box(.8, .7, 1.4, '#f2b13a', 0, 0, 0, { t: 'rib' })), v = kick(2.6)
  return { group: g, tick(dt, t) { const e = v.step(dt); w.position.y = .15 + Math.sin(t * 1.2) * .1; w.rotation.z = Math.sin(t * .9) * .025; box.visible = e > 0; box.position.set(-.4, 5.2 + e * 7, -.4) }, act() { v.go(); ctx.burst(g, -2.6, 4, 0, 20, ['#ffffff', '#8fc7ff']) } }
}
function cloudflare(ctx: Ctx): Building {
  const O = '#f38020', g = base(201, k => { k.mass(rect(10.6, 6.4, 0, -1), 0, 4.8, { floors: 4, c: '#faf3ea', glass: '#e8cdb0', bay: 1, mull: '#d9b48e', slab: .24 }); P.door(k, -3, 2.2, 2, 1.5, '#faf3ea', 0); k.box(6.8, 1.3, .2, '#ffffff', -1, 5, 2); k.logo('cloudflare-text', .52, .1, '#2b2420', -1, 5.4, 2.1, { max: 5.8 }); P.solar(k, 3.4, 4.9, -2.4, 3, 2)
    // the wall of lava lamps that seeds the encryption
    k.box(4.6, 3, .3, '#2a211c', 2.4, .2, 2.24); for (let r = 0; r < 4; r++) k.box(4.6, .08, .5, '#8a5a34', 2.4, .3 + r * .74, 2.45, { t: 'wood' }) })
  const cloud = sub(g, k => { k.logo('cloudflare-color', 2.7, .9, null, 0, 0, -.45) }, -1.4, 6.9, -1.4), lamps = [...Array(24)].map((_, i) => { const x = .5 + (i % 6) * .76, y = .4 + Math.floor(i / 6) * .74, q = ['#ff5a4a', '#ffb02e', '#5ad0c0', '#c86bff'][(i * 5) % 4]; sub(g, k => k.cyl(.07, .12, .12, '#c9ccd0', x, y, 2.5, { seg: 8 }).cyl(.06, .13, .4, q, x, y + .12, 2.5, { seg: 8, to: 'glow' })); return sub(g, k => k.ball(.09, '#fff6dc', 0, 0, 0, { detail: 1, to: 'glow' }), x, y + .3, 2.56) }), v = kick(3)
  return { group: g, tick(dt, t) { const e = v.step(dt); cloud.position.y = 6.9 + Math.sin(t) * .15; cloud.scale.setScalar(1 + Math.sin(e * Math.PI) * .5); lamps.forEach((m, i) => m.position.y = .56 + Math.floor(i / 6) * .74 + (Math.sin(t * (1 + e * 5) * (.8 + i % 3 * .3) + i) * .5 + .5) * .26) }, act() { v.go(); ctx.burst(g, -1, 7, 0, 40, [O, '#faad3f', '#ffffff']) } }
}
function datadog(ctx: Ctx): Building {
  const V = '#632ca6', g = base(202, k => { k.mass(rect(10.4, 6.2, 0, -1), 0, 5, { floors: 4, style: 'ribbon', wall: 'plain', c: V, glass: '#cbb8e6', bay: 1, trim: '#4b1f86', roof: '#a694c4' }); crown(k, 'datadog', 'DATADOG', 6.6, 1.4, '#ffffff', V, -1.2, 5.1, 1.6); P.door(k, 0, 2.2, 2, 1.4, '#e9e2f4', 0); P.roofscape(k, 3, 5.1, -2, 3, 3, 3) })
  const d = sub(g, k => M.bits(k), 3.6, 0, 3.8), bars = [...Array(9)].map((_, i) => sub(g, k => k.box(.34, 1, .1, ['#7dffb0', '#ffd23e', '#ff6b5a'][i % 3], 0, 0, 0, { to: 'glow' }), -4.4 + i * .5, .5, 3.5)), v = kick(3); sub(g, k => k.box(5.2, 2.5, .2, '#1c1326', -2.4, .1, 3.36)); d.scale.setScalar(1.5)
  return { group: g, tick(dt, t) { const e = v.step(dt); bars.forEach((b, i) => b.scale.y = .3 + Math.abs(Math.sin(t * .8 + i * 1.3)) * 1.2 + e * .5); d.rotation.y = -.3 + Math.sin(t * .9) * .4; d.position.y = Math.abs(Math.sin(t * (2 + e * 6))) * (.1 + e * .7) }, act() { v.go(); ctx.ring() } }
}
function figma(ctx: Ctx): Building {
  const C = ['#ff7237', '#874fff', '#24cb71', '#ff3737', '#00b6ff'], g = base(203, k => { // five storeys, five shapes
    k.box(10.4, .12, 7, '#e9e6df', 0, 0, 0, { t: 'paver' }); const lobe = (x: number, y: number, q: number, c: Paint) => { const s = new THREE.Shape(), r = 1.35; if (q === 0) s.absarc(0, r, r, 0, TAU); else { s.moveTo(q * r, 0); s.lineTo(0, 0); s.absarc(0, r, r, q > 0 ? -Math.PI / 2 : -Math.PI / 2, q > 0 ? Math.PI / 2 : -Math.PI * 1.5, q > 0 ? true : true); s.lineTo(q * r, r * 2); s.closePath() } k.plate(s, 3.6, c, x, y, -2.6) }
    lobe(-1.35, 5.5, 1, '#ff3737'); lobe(-1.35, 2.8, 1, C[1]); lobe(1.35, 2.8, 0, C[4]); lobe(1.35, 5.5, 0, C[0]); lobe(-1.35, .1, 0, C[2]); k.box(1.4, 2.7, 3.6, C[0], .4, 5.5, -.8); for (let f = 0; f < 3; f++) for (let i = 0; i < 2; i++) if (f || !i) k.box(.9, .8, .08, '#ffffff', -1.5 + i * 2.7, .9 + f * 2.7, 1.04, { t: 'glass', ou: k.r() })
    k.box(4.6, 1.2, .2, '#1e1e1e', 2.8, .4, 3); k.logo('figma-text', .6, .1, '#ffffff', 2.8, .7, 3.1, { max: 3.8 }) })
  const names = ['Ana', 'Dev', 'Your boss', 'Client'], cu = names.map((n, i) => { const c = C[(i * 2 + 1) % 5], m = sub(g, k => k.plate([[0, 0], [.9, -.45], [.42, -.62], [.2, -1.1]], .14, c)); put(m, sign(n, 1.7, .5, { bg: c, fg: '#fff', d: .1 }), 1.35, -1.25, .1); return m }), v = kick(2)
  return { group: g, tick(dt, t) { const e = v.step(dt); cu.forEach((m, i) => m.position.set(Math.sin(t * .5 + i * 1.7) * 3.6, 4.4 + Math.cos(t * .63 + i * 2.1) * 2.8, 1.7 + i * .16 + e)) }, act() { v.go(); ctx.burst(g, 0, 5, 1.5, 26, C) } }
}
function notion(ctx: Ctx): Building {
  const g = base(204, k => { k.mass(rect(9.4, 6, 0, -.8), 0, 3.6, { floors: 3, style: 'punch', wall: 'plain', c: '#fbfaf7', trim: '#26241f', bay: 1.05, roof: '#e4e1d8' }); P.door(k, -2.6, 2.25, 1.6, 1.3, '#26241f', 0); k.logo('notion-text', .7, .1, '#191919', 1.6, 2.75, 2.3, { max: 4 }); for (let i = 0; i < 5; i++) k.box(1.4, .1, 1, ['#fbf3db', '#ddebf1', '#ddedea', '#fbe4e4', '#eae4f2'][i], 3.6, .02 + i * .1, 3.4, { ry: i * .2 }) })
  const cube = sub(g, k => { k.box(2.6, 2.6, 2.6, '#ffffff', 0, 0, 0); for (const y of [0, 2.5]) k.ring(rect(2.62, 2.62), y, .12, .12, '#191919'); for (const a of [-1.3, 1.3]) for (const b of [-1.3, 1.3]) k.box(.13, 2.6, .13, '#191919', a, 0, b); k.at(0, 0, 1.3, 0, () => { k.text('N', 1.6, .08, '#191919', 0, .5, 0, { font: 'serif' }) }); k.at(1.3, 0, 0, Math.PI / 2, () => k.text('N', 1.6, .08, '#191919', 0, .5, 0, { font: 'serif' })) }, -.6, 3.8, -1), blocks = [...Array(6)].map((_, i) => sub(g, k => k.box(.9, .9, .9, ['#fbf3db', '#ddebf1', '#ddedea', '#fbe4e4', '#eae4f2', '#ffffff'][i], 0, 0, 0))), v = kick(2.6)
  return { group: g, tick(dt, t) { const e = v.step(dt); cube.rotation.y = e * TAU * 1.5; cube.position.y = 3.8 + Math.sin(e * Math.PI) * 1.4; blocks.forEach((b, i) => { const a = i * 1.05 + e * 7; b.position.set(i < 3 ? 2.6 + (i % 2) * 1.05 + Math.sin(e * 9 + i) * e : Math.cos(a) * 3.4 - .4, 3.8 + (i < 3 ? (i >> 1) : 0) * .95 + Math.sin(e * Math.PI) * (1 + i * .3), i < 3 ? .6 : -2.4) }) }, act() { v.go(); ctx.burst(g, 0, 6, 0, 18, ['#fbf3db', '#ddebf1', '#fbe4e4']) } }
}
function gitlab(ctx: Ctx): Building {
  const g = base(205, k => { k.mass(rect(9.4, 5.8, 0, -.8), 0, 3.6, { floors: 3, c: '#f4f0fa', glass: '#c9bfe0', bay: 1, mull: '#7759c2', slab: .22 }); crown(k, null, 'GitLab', 5, 1.2, '#171321', '#ffffff', -1.8, 3.7, 1.6); P.door(k, 0, 2.15, 1.8, 1.3, '#f4f0fa', 0) })
  const t0 = sub(g, k => M.tanuki(k), 2.6, 3.6, -.8), scr = [...Array(6)].map((_, i) => sub(g, k => k.box(1.2, .8, .1, '#171321', 0, 0, 0).box(1.05, .66, .06, ['#fca326', '#7759c2', '#6fdac9'][i % 3], 0, .07, .04, { to: 'glow' }).ball(.16, '#e2b08c', 0, .42, .1, { detail: 1 }).ball(.24, '#26241f', 0, .1, .04, { detail: 1 }), -3.2 + (i % 6) * 1.28, 4.9, -2.6)), v = kick(2.4); t0.scale.setScalar(1.25)
  return { group: g, tick(dt, t) { const e = v.step(dt); t0.rotation.y = Math.sin(t * .8) * .3 + e * TAU; scr.forEach((m, i) => { m.position.y = 3.8 + e * 1.4 * Math.abs(Math.sin(t * 6 + i)); m.visible = i < 4 || e > 0 }) }, act() { v.go(); ctx.burst(g, 2.6, 5, 0, 20, ['#fc6d26', '#fca326', '#e24329']) } }
}
function postman(ctx: Ctx): Building {
  const O = '#ff6c37', g = base(206, k => { k.mass(rect(9, 5.8, 0, -.8), 0, 3.6, { floors: 3, style: 'punch', wall: 'brick', c: '#e9764a', trim: '#fff3e9', bay: 1.05, band: 1, roof: '#d9c3b2' }); crown(k, 'postman', 'POSTMAN', 6, 1.25, '#ffffff', O, -1, 3.7, 1.6); P.door(k, 0, 2.15, 1.8, 1.3, '#fff3e9', 0) })
  const a = sub(g, k => M.astro(k), 3, 3.7, -1), env = [...Array(3)].map(() => sub(g, k => k.box(.9, .56, .06, '#fffdf6', 0, 0, 0).plate([[-.45, .56], [.45, .56], [0, .2]], .03, '#e7dfd2', 0, 0, .04))), v = kick(3); a.scale.setScalar(1.3)
  return { group: g, tick(dt, t) { const e = v.step(dt); a.position.y = 4 + Math.sin(t * 1.2) * .3 + Math.sin(e * Math.PI) * 3; a.rotation.y = Math.sin(t * .6) * .5 + e * TAU; env.forEach((m, i) => { const q = (t * .22 + i / 3 + (e ? e : 0)) % 1; m.position.set(-4.4 + q * 7, 5 + Math.sin(q * Math.PI) * 2.4, 1); m.rotation.y = q * 6; m.scale.setScalar(clamp(Math.min(q, 1 - q) * 8, .01, 1)) }) }, act() { v.go(); ctx.whoosh() } }
}
function linear(ctx: Ctx): Building {
  const V = '#5e6ad2', g = base(207, k => { k.mass(round(9.4, 5.8, 1, 0, -.8), 0, 3.2, { floors: 3, c: '#17181c', glass: '#6c74a8', bay: .9, mull: '#101114', slab: .12, roof: '#2a2c33' }); crown(k, 'linear', 'Linear', 5, 1.2, '#0e0f12', '#ffffff', -1.6, 3.3, 1.6, { mc: V }); P.door(k, 0, 2.2, 1.8, 1.3, '#17181c', 0) })
  const o = sub(g, k => k.logo('linear', 2.6, .5, V, 0, 0, -.25), 2.6, 3.5, -1.2), bugs = [...Array(7)].map((_, i) => sub(g, k => { k.ball(.26, ['#5e6ad2', '#f2c94c', '#eb5757'][i % 3], 0, .24, 0, { detail: 1 }).ball(.15, '#1b1c20', 0, .24, .24, { detail: 1 }); for (const s of [-1, 1]) for (const z of [-.12, .04, .2]) k.box(.3, .04, .04, '#1b1c20', s * .26, .1, z) })), v = kick(2); let n = 7
  return { group: g, tick(dt, t) { const e = v.step(dt); o.rotation.y = t * .5; bugs.forEach((b, i) => { b.position.set(-3.8 + i * 1.05, .05 + Math.abs(Math.sin(t * 3 + i)) * .05, 3.6); b.rotation.y = Math.PI / 2; b.scale.setScalar(Math.max(.001, b.scale.x + ((i < n ? 1 : 0) - b.scale.x) * on(dt, 9))) }) }, act() { v.go(); n = n <= 1 ? 7 : n - 2; ctx.burst(g, 2, .6, 3.6, 12, [V, '#ffffff']) } }
}
function warp(ctx: Ctx): Building {
  const g = base(210, k => { k.mass(rect(9.2, 5.4, 0, -1), 0, 3, { floors: 2, c: '#23262e', glass: '#7fb7b0', bay: 1, roof: '#3a3e48' }); crown(k, 'warp', 'warp', 4.4, 1.2, '#ffffff', '#16181d', -2, 3.1, 1.2); k.box(6.4, .2, .5, '#3a3e48', 0, 0, 2.7); P.bench(k, -3.4, 3.3, 0, 0) })
  const s = put(g, sign('> _', 5.4, 2.6, { bg: '#0f1117', fg: '#7fe3c4', mono: 1 }), 0, 1.7, 2.6), L = ['> make it work', '> no, really', '> sudo please', '> git blame me', '> ship it']; let n = 0, k0 = 99
  return { group: g, tick(dt, t) { k0 += dt * 12; const q = L[n % 5], a = q.slice(0, Math.min(q.length, 2 + Math.floor(k0))) + (t % 1 < .5 ? '_' : ' '); if (a !== s.userData.last) { s.userData.last = a; s.userData.set(a) } }, act() { n++; k0 = 0; ctx.burst(g, 0, 3, 2.6, 14, ['#7fe3c4', '#ffffff']) } }
}
function neon(ctx: Ctx): Building {
  const N = '#37c38f', g = base(211, k => { k.mass(rect(9, 5.4, 0, -1), 0, 3, { floors: 2, style: 'punch', wall: 'brick', c: '#3b3f45', trim: '#1c1f22', bay: 1.2, roof: '#2a2d31' }); k.box(6.4, 1.8, .24, '#0c0d0d', 0, 3.2, 1.5); P.door(k, 0, 1.75, 1.8, 1.3, '#1c1f22', 0); k.box(5, .7, .1, '#ffffff', 0, 0, 3.6); k.text('Now part of Databricks', .3, .05, '#1b3139', 0, .2, 3.65, { max: 4.6 }) })
  const s = sub(g, k => k.lockup('neon', 'NEON', 5.4, .9, .12, 0, 3.65, 1.64, { c: '#7dffcf', mc: '#7dffcf', glow: 1 })), tubes = sub(g, k => { for (const y of [.5, 2.8]) k.box(9.2, .08, .08, '#7dffcf', 0, y, 1.78, { to: 'glow' }) }); let wake = 6
  return { group: g, tick(dt, t) { wake = Math.max(0, wake - dt); const on = wake > .6 || (wake > 0 && Math.sin(t * 40) > 0); s.visible = tubes.visible = on || t % 9 < 5 }, act() { wake = 6; ctx.ring() } }
}
function langchain(ctx: Ctx): Building {
  const g = base(212, k => { for (const [x, h, c] of [[-3.3, 2.8, '#2f6f5f'], [0, 3.8, '#efe9db'], [3.3, 2.8, '#2f6f5f']] as const) { k.mass(rect(2.8, 5, x, -1), 0, h, { floors: Math.round(h / 1.2), style: 'punch', wall: 'brick', c, trim: '#f7f2e6', bay: .95 }) } crown(k, 'langchain', '@langchain-text', 6.4, 1.2, '#ffffff', '#1c3c3c', 0, 3.9, 1.2, { mc: '#1c3c3c' }); P.door(k, 0, 1.55, 1.4, 1.3, '#f7f2e6', 0) })
  const links = [...Array(9)].map((_, i) => sub(g, k => k.tor(.44, .12, i === 5 ? '#e8b04a' : '#aab2ba', 0, 0, 0, { rx: i % 2 ? Math.PI / 2 : 0 }), -4 + i, 2.4, 2.3)), p = sub(g, k => M.parrot(k), 2.9, 5.6, .9), v = kick(2.4)
  return { group: g, tick(dt, t) { const e = v.step(dt); links.forEach((m, i) => m.position.y = 2.5 - Math.sin((i + .5) / 9 * Math.PI) * .7 + Math.sin(t * 2 + i) * .04 + Math.sin(e * 20 + i) * e * .5); p.rotation.y = Math.sin(t * 1.2) * .6; p.position.y = 5.55 + Math.abs(Math.sin(t * 3)) * .08 + Math.sin(e * Math.PI) * 2.4 }, act() { v.go(); ctx.honk() } }
}
function resend(ctx: Ctx): Building {
  const g = base(214, k => { k.mass(rect(7, 5.2, -1, -1), 0, 3.4, { floors: 3, style: 'grid', c: '#17181c', glass: '#59606b', bay: 1.1 }); crown(k, 'resend', 'Resend', 5, 1.2, '#ffffff', '#0c0c0d', -1, 3.5, 1.2); P.door(k, -1, 1.75, 1.6, 1.2, '#17181c', 0) })
  const gun = sub(g, k => k.cyl(.55, .75, 3.2, '#17181c', 0, 0, 0, { seg: 18 }).cyl(.66, .66, .3, '#f4f3ef', 0, 2.9, 0, { seg: 18 })), mail = [...Array(9)].map(() => sub(g, k => k.box(.9, .56, .06, '#ffffff', 0, 0, 0).plate([[-.45, .56], [.45, .56], [0, .2]], .03, '#d9d9d6', 0, 0, .04))), v = kick(3), A = ['Delivered', 'Opened', 'In spam', 'Unsubscribed']; gun.position.set(3.8, .6, 0); gun.rotation.z = -.35; sub(g, k => k.cyl(1, 1.1, .7, '#5a5d66', 3.8, 0, 0)); let n = 0; const s = put(g, sign('Delivered', 3.2, .8, { bg: '#0c0c0d', fg: '#ffffff' }), -1, .5, 3.4)
  return { group: g, tick(dt, t) { const e = 1 - v.step(dt), b = e < 1 ? Math.max(0, Math.sin(e * 40)) * (1 - e) : 0; gun.scale.y = 1 - b * .3; mail.forEach((m, i) => { const q = clamp(e * 1.9 - i * .1); m.visible = e < 1 && q > 0 && q < 1; m.position.set(5 + q * 2, 3.6 + Math.sin(q * Math.PI * .8) * 8, (i - 4) * q); m.rotation.set(q * 7, 0, q * 4) }) }, act() { v.go(); s.userData.set(A[++n % 4]); ctx.whoosh() } }
}
function mintlify(ctx: Ctx): Building {
  const G = '#18e299', D = '#0c8c5e', g = base(215, k => { k.mass(rect(9, 5.6, 0, -.9), 0, 3.4, { floors: 3, c: '#f3faf6', glass: '#9fd8c0', bay: 1, mull: D, slab: .2, roof: '#cfe6da' }); crown(k, 'mintlify', 'Mintlify', 5.8, 1.3, '#ffffff', '#0c1f17', -1.2, 3.5, 1.5, { mc: '#12c281' }); P.door(k, 0, 1.95, 1.8, 1.3, '#f3faf6', 0); k.box(3.4, .5, 2.6, '#dfeee6', 2.3, 3.4, -1.9) })
  // the manual on the roof: open, tilted so the street can read it, and it turns its own pages
  const book = new THREE.Group(); book.position.set(2.3, 4.5, -1.7); book.rotation.x = .62; g.add(book)
  const text = (k: Kit, x: number, y: number) => { k.box(1.1, .03, .2, D, x - .3, y, -1.1); for (let i = 0; i < 5; i++) k.box(i % 3 === 2 ? 1.1 : 1.7, .03, .09, '#9db3a8', x - (i % 3 === 2 ? .3 : 0), y, -.7 + i * .38) }
  sub(book, k => { for (const s of [-1, 1]) { k.box(2.5, .12, 3.2, D, s * 1.27, 0, 0).box(2.3, .2, 3, '#fffdf6', s * 1.18, .12, 0); text(k, s * 1.2, .32) } k.box(.2, .16, 3.2, G, 0, -.02, 0) })
  const pages = [...Array(4)].map(() => sub(book, k => { k.box(2.2, .025, 2.9, '#fffdf6', 1.12, 0, 0); text(k, 1.2, .025) }, 0, .36, 0)), s = put(g, sign('Docs: up to date', 4, .8, { bg: '#0c1f17', fg: G }), -.6, .5, 3.2), v = kick(2.4)
  const A = ['Docs: up to date', 'Read by: agents', 'Read by: nobody', 'Docs: out of date']; let n = 0
  return { group: g, tick(dt, t) { const e = v.step(dt), q = 1 - e; pages.forEach((m, i) => { const f = e ? ease(clamp(q * 2.2 - i * .3)) : i ? 0 : ease(clamp((t % 5) - 4)); m.rotation.z = f * Math.PI; m.visible = f > 0 && f < 1 }) }, act() { v.go(); s.userData.set(A[++n % 4]); ctx.burst(g, 2.3, 5.5, -1, 26, [G, D, '#ffffff']) } }
}
function bolt(ctx: Ctx): Building {
  const g = base(213, k => { k.mass(rect(9, 5.4, 0, -1), 0, 2.8, { floors: 2, c: '#f7f7f4', glass: '#a9c4ea', bay: 1.1, mull: '#1488fc' }); crown(k, null, 'bolt.new', 5, 1.3, '#0b0b0c', '#ffffff', -1.8, 2.9, 1.2) })
  const z = sub(g, k => k.logo('stackblitz', 3.4, .6, '#1488fc', 0, 0, -.3), 2.6, 3, -1), fl = [...Array(4)].map((_, i) => sub(g, k => k.mass(rect(3.4, 2.6), 0, 1.1, { floors: 1, c: '#f7f7f4', glass: '#a9c4ea', bay: 1, para: .08 }), -2.4, 2.86 + i * 1.16, -1.8)), v = kick(2.2)
  return { group: g, tick(dt, t) { const e = v.step(dt), q = 1 - e; z.rotation.y = Math.sin(t * .8) * .5 + e * TAU; fl.forEach((m, i) => { const s = clamp(q * 5 - i); m.scale.set(1, Math.max(.001, s), 1); m.visible = s > .01 && i < 2 || e > 0 && s > .01 }) }, act() { v.go(); ctx.burst(g, 0, 4, 0, 40, ['#1488fc', '#ffffff', '#8fc4ff'], 1.2) } }
}

// ---------- Inference Row
function fireworks(ctx: Ctx): Building {
  const V = '#5019c5', cs = ['#ff5a4a', '#ffb02e', '#a06bff', '#5ad0ff'], g = base(301, k => { k.mass(rect(9.4, 5.8, 0, -.8), 0, 4, { floors: 3, style: 'grid', c: '#f0eef5', glass: '#b9add8', bay: 1.1 }); k.box(8, 1.2, .2, V, 0, 4.2, 1.9); k.lockup('fireworks', '@fireworks-text', 7, .54, .1, 0, 4.53, 2, { c: '#ffffff', mc: '#ffffff' }); P.door(k, 0, 2.15, 1.8, 1.3, '#f0eef5', 0); for (let i = 0; i < 5; i++) k.cyl(.2, .2, 1.1, cs[i % 4], -3.4 + i * .6, 4.1, -2, { seg: 10 }).cyl(.02, .28, .4, '#ffffff', -3.4 + i * .6, 5.2, -2, { seg: 10 }) })
  const s = sub(g, k => { for (let i = 0; i < 26; i++) { const y = 1 - 2 * (i + .5) / 26, r = Math.sqrt(1 - y * y), a = i * 2.4, d = [Math.cos(a) * r, y, Math.sin(a) * r]; k.rod([0, 0, 0], d.map(q => q * 1.5), .05, cs[i % 4], { seg: 4 }).ball(.13, cs[i % 4], ...d.map(q => q * 1.55) as [number, number, number], { detail: 1, to: 'glow' }) } }, 2.4, 7, -1.4); sub(g, k => k.cyl(.06, .08, 1.6, '#555', 2.4, 4.1, -1.4)); const v = kick(4); let nx = 0
  return { group: g, tick(dt, t) { const e = v.step(dt); s.rotation.y = t * .5; s.scale.setScalar(1 + Math.sin(t * 2) * .05 + e * .3); if (e && t > nx) { nx = t + .35; ctx.burst(g, (Math.random() - .5) * 8, 10 + Math.random() * 3, -1, 26, [cs[Math.random() * 4 | 0], '#ffffff'], 1.2) } }, act: () => v.go() }
}
function baseten(ctx: Ctx): Building {
  const G = '#00c56a', g = base(302, k => { k.mass(rect(9.4, 5.8, 0, -.8), 0, 3.6, { floors: 3, c: '#17201b', glass: '#7fb79a', bay: .95, mull: '#0c120f', roof: '#2b352f' }); crown(k, 'baseten', '@baseten-text', 6.2, 1.25, '#0c120f', '#ffffff', -.6, 3.7, 1.7, { mc: G }); P.door(k, 0, 2.15, 1.8, 1.3, '#17201b', 0) })
  const cells = [...Array(10)].map((_, i) => sub(g, k => P.rack(k, 0, 0, 0, 1.4, '#ffffff', .8, .9), -3.6 + (i % 5) * 1.1, 3.7, -2.8 + Math.floor(i / 5) * 1.3)), v = kick(2.6)
  return { group: g, tick(dt, t) { const e = v.step(dt); cells.forEach((c, i) => c.scale.y = 1 + Math.max(0, Math.sin(t * 1.5 + i)) * .3 + Math.abs(Math.sin(e * 10 + i)) * e) }, act() { v.go(); ctx.burst(g, 0, 5, -1, 20, [G, '#ffffff']) } }
}
function together(ctx: Ctx): Building {
  const cs = ['#ef2cc1', '#fc4c02', '#caaef5', '#bdbbff'], g = base(303, k => { k.mass(rect(9.4, 5.8, 0, -.8), 0, 3.8, { floors: 3, style: 'ribbon', wall: 'plain', c: '#f4f1f8', glass: '#b7a9d9', bay: 1 }); crown(k, null, '@together-text', 6, 1.25, '#ffffff', '#16141c', -1, 3.9, 1.7); P.door(k, 0, 2.15, 1.8, 1.3, '#f4f1f8', 0) })
  const b = cs.map((c, i) => sub(g, k => k.ball(.85, c, 0, 0, 0, { detail: 3 }))), v = kick(2.4)
  return { group: g, tick(dt, t) { const e = v.step(dt); b.forEach((m, i) => { const a = i * TAU / 4 + t * .4, r = .86 + Math.sin(e * Math.PI) * 1.6; m.position.set(2.4 + Math.cos(a) * r, 5.9 + (i % 2) * .5, -1.4 + Math.sin(a) * r) }) }, act() { v.go(); ctx.burst(g, 2.4, 6, -1, 26, cs) } }
}
function polymarket(ctx: Ctx): Building {
  const B = '#1652f0', g = base(304, k => { k.mass(rect(11, 6.6, 0, -1), 0, 5.6, { style: 'fins', floors: 5, fins: ['#1a3fc0'], c: '#14329b', glass: '#5b7de8', bay: .6, trim: '#cfd9fb', roof: '#aebfe8' }); P.solar(k, -1.6, 5.7, -1.4, 6, 3); for (let i = 0; i < 3; i++) P.fanbox(k, 3.4, 5.7, -3 + i * 1.3, .95); k.box(10.4, 4, .24, '#0c1018', 0, .9, 2.5).box(10.6, .1, .34, '#cfd9fb', 0, .84, 2.5).box(10.6, .1, .34, '#cfd9fb', 0, 4.88, 2.5); k.text('Polymarket', .62, .12, '#ffffff', 0, 5.9, 2.3); k.box(5.6, 1.1, .16, B, 0, 5.7, 2.2); k.text('AGI', 1.1, .06, '#ffffff', -3, 2.9, 2.62); k.text('this year?', .5, .06, '#ffffff', -3, 1.9, 2.62) })
  const s = put(g, sign('20%', 4.6, 2.6, { bg: '#0c1018', fg: '#35e07a', d: .06 }), 2.4, 2.9, 2.66), v = kick(3); let p = 20, nx = 0
  return { group: g, tick(dt, t) { const e = v.step(dt); if (t > nx) { nx = t + (e ? .12 : 1.6); const q = clamp(p + (Math.random() - .5) * (e ? 40 : 5), 2, 97); const up = q >= p; p = q; s.userData.set(`${Math.round(p)}% ${up ? '▲' : '▼'}`, { fg: up ? '#35e07a' : '#ff5a4a' }) } }, act() { v.go(); ctx.ring(); ctx.burst(g, 0, 6, 2, 30, ['#35e07a', '#ff5a4a', '#ffffff']) } }
}

// ---------- Intellina Row: the parent company and its three brands, side by side
function intellina(ctx: Ctx): Building {
  const R = '#f03b1f', g = base(401, k => { k.mass(rect(9.2, 5.6, 0, -.9), 0, 3.6, { floors: 3, style: 'grid', c: '#f7f4f0', glass: '#c3b8ae', bay: 1.15, roof: '#ddd6cd' }); k.mass(rect(4, 3.6, -2.2, -1.7), 3.6, 3.2, { floors: 3, style: 'fins', fins: [R], c: '#f7f4f0', glass: '#e8b9a8', bay: .6, roof: '#ddd6cd' }); crown(k, null, '@intellina-text', 6.4, 1.3, '#ffffff', '#0a0a0a', 0, 3.6, 1.5); P.door(k, 0, 1.95, 1.8, 1.3, '#f7f4f0', 0)
    // the mast that holds the nursery mobile
    k.cyl(.09, .12, 5.4, '#0a0a0a', 2.3, 3.6, -1.6).ball(.2, R, 2.3, 9.05, -1.6) })
  // one toy per brand, hung from a turning bar
  const kids: [logo: string, bg: string, fg: string][] = [['orchea', '#0a0a0a', '#ffffff'], ['aireadyschool', '#ffffff', '#e01e66'], ['learnia', '#ee2a7b', '#ffffff']]
  const mob = sub(g, k => { for (let i = 0; i < 3; i++) { const a = i * TAU / 3; k.rod([0, 0, 0], [Math.cos(a) * 1.9, 0, Math.sin(a) * 1.9], .05, '#0a0a0a') } }, 2.3, 8.7, -1.6), v = kick(3.4)
  const toys = kids.map(([n, bg, fg], i) => { const a = i * TAU / 3; return sub(mob, k => { k.rod([0, 0, 0], [0, -.9, 0], .025, '#0a0a0a').box(1.3, 1.3, .24, bg, 0, -2.2, 0); for (const s of [0, 1]) k.at(0, 0, 0, s * Math.PI, () => k.logo(n, .86, .06, fg, 0, -1.98, .12)) }, Math.cos(a) * 1.9, 0, Math.sin(a) * 1.9) })
  return { group: g, tick(dt, t) { const e = v.step(dt), a = mob.rotation.y += dt * (.35 + e * 5); toys.forEach((m, i) => { m.rotation.y = -a; m.rotation.z = Math.sin(t * 1.4 + i * 2) * (.05 + e * .3) }) }, act() { v.go(); ctx.ring(); ctx.burst(g, 2.3, 7, -1.6, 28, [R, '#ee2a7b', '#ffc94f', '#0a0a0a']) } }
}
function orchea(ctx: Ctx): Building {
  const S = '#8fb8e6', g = base(402, k => { k.mass(round(9.2, 5.6, .8, 0, -.9), 0, 3.4, { floors: 3, c: '#15171b', glass: S, bay: 1, mull: '#0a0a0a', slab: .14, roof: '#2a2d33' }); crown(k, 'orchea', 'Orchea', 5.4, 1.25, '#0a0a0a', '#ffffff', -1.5, 3.5, 1.5); P.door(k, 0, 1.95, 1.8, 1.3, '#15171b', 0); k.box(1.6, .5, 1, '#15171b', 2.7, 3.4, -1.6) })
  // the twelve-bar mark on the roof, lighting up like the hours of a clock
  const ring = put(g, new THREE.Group(), 2.7, 6, -1.6), bars = [...Array(12)].map((_, i) => { const a = -i * TAU / 12, at = (c: Paint, glow: boolean) => sub(ring, k => k.box(.4, .78, .34, c, 0, 1.2, 0, { to: glow && 'glow' })), m = [at('#3a4048', false), at('#ffffff', true)]; m.forEach(q => q.rotation.z = a); return m })
  const s = put(g, sign('Brief: 08:00', 4, .8, { bg: '#0a0a0a', fg: '#ffffff' }), -.8, .5, 3.2), A = ['Brief: 08:00', '3 things today', 'You promised Dana', 'Go home']; let n = 0; const v = kick(2.4)
  return { group: g, tick(dt, t) { const e = v.step(dt), lit = e ? (1 - e) * 26 % 13 : t * 1.5 % 14; bars.forEach(([off, on], i) => { on.visible = i < lit; off.visible = !on.visible }) }, act() { v.go(); s.userData.set(A[++n % 4]); ctx.ring(); ctx.burst(g, 2.7, 6, -1, 22, ['#ffffff', S, '#0a0a0a']) } }
}
function aireadyschool(ctx: Ctx): Building {
  const R = '#e01e66', Y = '#ffc94f', g = base(403, k => { k.mass(rect(9.2, 5.4, 0, -1), 0, 3, { floors: 2, style: 'punch', wall: 'brick', c: '#d9577f', trim: '#fff6ee', bay: 1.15, band: 1, roof: '#e6d3c8' })
    k.box(4.3, 2.1, .22, '#ffffff', -2, 3.4, 1.4); for (const s of [-1, 1]) k.box(.12, .5, .12, '#4b5058', -2 + s * 1.6, 3, 1.3); k.logo('aireadyschool-text', 1.6, .08, null, -2, 3.65, 1.52, { max: 3.9 }); P.door(k, 0, 1.75, 2, 1.4, '#fff6ee', 0)
    // the bell tower
    k.mass(rect(2, 2, 2.6, -1), 3, 1.5, { style: 'blank', wall: 'brick', c: '#d9577f', trim: '#fff6ee' }); for (const a of [-.85, .85]) for (const b of [-.85, .85]) k.box(.2, 1.5, .2, '#fff6ee', 2.6 + a, 4.5, -1 + b); k.cyl(0, 1.6, 1.2, R, 2.6, 6, -1, { seg: 4, ry: Math.PI / 4 }) })
  const bell = sub(g, k => k.cyl(.12, .46, .7, Y, 0, -.85, 0, { seg: 14, t: 'metal' }).ball(.13, '#8a5a34', 0, -.9, 0), 2.6, 5.95, -1), star = sub(g, k => k.logo('aireadyschool', 1.9, .3, R, 0, -.2, -.15), 2.6, 7.4, -1), v = kick(3)
  return { group: g, tick(dt, t) { const e = v.step(dt); bell.rotation.z = Math.sin(t * 9) * e * .9; star.rotation.y = Math.sin(t * .8) * .5 + e * TAU; star.scale.setScalar(1 + Math.sin(t * 3) * .05 + e * .25) }, act() { v.go(); ctx.ring(); ctx.burst(g, 2.6, 7.6, -1, 30, [R, Y, '#ffffff']) } }
}
function learnia(ctx: Ctx): Building {
  const R = '#ee2a7b', O = '#ff6048', g = base(404, k => { k.mass(round(9.2, 5.6, 1.6, 0, -.9), 0, 3.2, { floors: 3, style: 'ribbon', wall: 'plain', c: '#fff4f2', glass: '#f3a9bd', bay: 1, trim: O, roof: '#f6dcd8' }); k.box(5, 1.5, .22, '#ffffff', -1.5, 3.6, 1.4); for (const s of [-1, 1]) k.box(.12, .6, .12, '#4b5058', -1.5 + s * 1.8, 3.1, 1.3); k.logo('learnia-text', 1, .08, null, -1.5, 3.85, 1.52, { max: 4.3 }); P.door(k, 0, 1.95, 1.8, 1.3, '#fff4f2', 0) })
  // the ring from the logo, coral running into pink
  const c0 = new THREE.Color(O), c1 = new THREE.Color(R), ring = sub(g, k => { for (let i = 0; i < 16; i++) k.tor(1.3, .36, c0.clone().lerp(c1, (1 - Math.cos((i + .5) * TAU / 16 + Math.PI)) / 2), 0, 0, 0, { arc: TAU / 16 + .02, seg: 3, rz: i * TAU / 16 }) }, 2.8, 5, -1.6)
  // a row of lessons with one missing. Click and it drops in
  sub(g, k => { for (let i = 0; i < 5; i++) if (i !== 3) k.box(.9, .9, .9, ['#ffc94f', '#ff8a5c', '#f2577e', '', '#b04a9a'][i], -2.2 + i * .98, .05, 3.3) })
  const gap = sub(g, k => k.box(.9, .9, .9, R, 0, 0, 0)), v = kick(4)
  return { group: g, tick(dt, t) { const e = v.step(dt), q = 1 - e; ring.rotation.z = t * .5 + e * 8; ring.position.y = 5 + Math.sin(t * 1.6) * .1; gap.visible = e > 0; gap.position.set(.74, .05 + (1 - ease(clamp(q * 4))) * 5, 3.3) }, act() { v.go(); ctx.ring(); ctx.burst(g, 0, 2, 3.3, 26, [O, R, '#ffc94f']) } }
}

const c = (id: string, name: string, year: number, make: Company['make'], h: number, line: string, verb: string, status: string): Company => ({ id, name, year, make, h, line, verb, status })
export const DEVS = [
  c('sentry', 'Sentry', 2008.5, sentry, 9, 'A watchtower for your mistakes. It has seen all of them, twice.', 'Throw an error', 'Private. Valued at over $3B, May 2022.'),
  c('docker', 'Docker', 2008.6, docker, 6, 'It worked on their machine, so they shipped the machine.', 'Load a container', 'Private. Reported at $2.1B, 2023.'),
  c('cloudflare', 'Cloudflare', 2009, cloudflare, 9, 'A wall of lava lamps keeps a fifth of the internet safe. Please stop poking it.', 'Shake the lamps', 'Public. Checking that you are human.'),
  c('datadog', 'Datadog', 2010.5, datadog, 7, 'Watches everything you run. The invoice is also a kind of alert.', 'Add one more metric', 'Public. Billing by the glance.'),
  c('figma', 'Figma', 2012, figma, 8, 'Forty people are editing this wall. One of them is your boss.', 'Nudge it 1px', 'Public since 31 July 2025. Adobe once agreed to pay $20B.'),
  c('notion', 'Notion', 2013.5, notion, 7, 'The office is made of blocks. Nobody can find the meeting notes.', 'Reorganise everything', 'Private. Valued at $11B, January 2026.'),
  c('gitlab', 'GitLab', 2014, gitlab, 7, 'A lovely office. Everybody works from home. The handbook explains why.', 'Start a stand-up', 'Public. Nobody is in.'),
  c('postman', 'Postman', 2014.5, postman, 7, 'You send a request. Something always comes back.', 'Send request', 'Private. Valued at $5.6B, August 2021.'),
  c('linear', 'Linear', 2019, linear, 6, 'So tidy that the bugs form an orderly queue.', 'Close two issues', 'Private. Valued at $2.5B, August 2026.'),
  c('baseten', 'Baseten', 2019.5, baseten, 6, 'Runs your model so you can run your mouth.', 'Scale to zero', 'Private. Reported at up to $30B, December 2026.'),
  c('warp', 'Warp', 2020.5, warp, 5, 'A terminal that talks back, usually with good reason.', 'Run a command', 'Private. Reported near $290M, 2023.'),
  c('polymarket', 'Polymarket', 2020.6, polymarket, 7, 'You can bet on every other building on this map. Somebody has.', 'Move the odds', 'Private. Reported at $21B, September 2026.'),
  c('neon', 'Neon', 2021.2, neon, 5, 'Turns itself off when nobody is looking. Supabase is right across the street.', 'Wake it up', 'Bought by Databricks for about $1B, 2025.'),
  c('mintlify', 'Mintlify', 2022.1, mintlify, 7, 'The docs write themselves now. Most of the readers are software too.', 'Update the docs', 'Private. Valued at $500M, April 2026.'),
  c('together', 'Together AI', 2022.5, together, 7, 'Open models, shared warmly. The GPUs are also shared warmly.', 'Come together', 'Private. Valued at $8.3B, July 2026.'),
  c('fireworks', 'Fireworks AI', 2022.6, fireworks, 8, 'Every token is a small celebration. So is every invoice.', 'Light the fuse', 'Private. Valued at $17.5B, July 2026. Reported to be raising higher.'),
  c('aireadyschool', 'AI Ready School', 2023.5, aireadyschool, 8, 'The bell rings and nobody gets up. For once the homework is asking the questions.', 'Ring the bell', 'Private. A division of Intellina, making K-12 schools AI ready.'),
  c('langchain', 'LangChain', 2023.2, langchain, 6, 'Several small buildings, chained together. One link is always a bit loose.', 'Pull the chain', 'Private. Valued at $3B, November 2026.'),
  c('resend', 'Resend', 2023.4, resend, 5, 'Email, but for people who had sworn off email.', 'Fire a newsletter', 'Private. Valuation never published.'),
  c('learnia', 'Learnia', 2025.5, learnia, 7, 'It finds the gap in what you know, then waits politely until you fill it.', 'Fill the gap', 'Private. AI Ready School’s learning platform for K-12.'),
  c('intellina', 'Intellina', 2026.1, intellina, 9, 'The parent company. All three children moved in next door.', 'Spin the mobile', 'Private. Machine Intelligence for Human Growth.'),
  c('orchea', 'Orchea', 2026.2, orchea, 8, 'It has read every meeting, so you can walk in already knowing.', 'Get the brief', 'Private and invite-only. An AI work assistant from Intellina.'),
  c('bolt', 'Bolt', 2024.4, bolt, 6, 'Built in thirty seconds. The door is in the next prompt.', 'Rebuild it', 'Private. Reported at $700M, 2025.'),
]
