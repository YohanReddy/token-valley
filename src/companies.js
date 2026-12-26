// Every building is an original design. Signs are plain typeset names; no logos are reproduced.
// make(ctx) returns { group, tick(dt, time), act() }. Local space: +z is the front, y=0 is ground.
import * as THREE from 'three'
import { Kit, sign, mats, rng } from './world.js'

const TAU = Math.PI * 2
export const put = (g, m, x, y, z, ry = 0, rx = 0) => { m.position.set(x, y, z); m.rotation.set(rx, ry, 0); g.add(m); return m }
export const sub = (g, fn, x = 0, y = 0, z = 0) => { const k = new Kit(4); fn(k); const m = k.build(); m.position.set(x, y, z); g.add(m); return m }
export const ease = x => x * x * (3 - 2 * x)

function nvidia(ctx) {
  const k = new Kit(11)
  k.box(9, .5, 7, '#2b2f33', 0, 0, 0).box(8.4, 3.4, 6.2, '#25292c', 0, .5, 0)
  for (let i = 0; i < 17; i++) k.box(.22, 2.7, 6.7, '#aeb6b3', -4 + i * .5, .8, 0)
  k.box(9, .5, 7, '#23272a', 0, 3.9, 0)
  for (const x of [-2.9, 0, 2.9]) k.cyl(1.35, 1.35, .3, '#76d012', x, 4.4, .6, { seg: 28 }).cyl(1.2, 1.2, .34, '#1a1d1f', x, 4.4, .6, { seg: 28 })
  for (let i = 0; i < 12; i++) k.box(.35, .5, .5, '#e8b64a', -3.2 + i * .58, 0, 3.6)
  k.cyl(1, 1, .1, '#f1ead9', 3.1, 4.4, -2.3)
  const g = k.build()
  const fans = [-2.9, 0, 2.9].map(x => sub(g, k => { for (let i = 0; i < 7; i++) k.box(.95, .06, .3, '#8ae021', .55, 0, 0, { ry: 0 }) && k.b.solid.at(-1).rotateY(i * TAU / 7); k.cyl(.25, .25, .15, '#e9efe2', 0, 0, 0) }, x, 4.8, .6))
  put(g, sign('NVIDIA', 6.4, 1.3, { k: 1.35, bg: '#1c2022', fg: '#a8dc5a', weight: 800 }), 0, 2.4, 3.55)
  return { group: g, tick: (dt, t) => fans.forEach((f, i) => f.rotation.y += dt * (5 + i)), act: () => ctx.airdrop() }
}

function google(ctx) {
  const k = new Kit(12), cs = ['#2f7df0', '#ee4433', '#ffc21a', '#23ad54']
  k.block(6.4, 2, 5.4, cs[0], -.6, 0, 0, 2).block(5.4, 1.9, 4.6, cs[1], .2, 2.2, -.3, 2).block(4.4, 1.8, 3.8, cs[2], -.5, 4.3, -.3, 2).block(3.2, 1.7, 3, cs[3], .1, 6.3, -.3, 2)
  k.box(3, .12, 5, '#5cb232', 4.6, 0, .4)
  const g = k.build()
  put(g, sign('Google', 3.6, 1.05, { k: 1.35, bg: '#fbf6ec', fg: '#3a5fa8' }), -.6, 1.5, 2.85)
  const graves = ['Reader', 'Stadia', 'Inbox', 'Wave', 'Glass', 'Plus', 'Hangouts', 'Podcasts', 'Jamboard'].map((n, i) => {
    const s = put(g, sign(n, .85, .8, { bg: '#c9c5bb', fg: '#4a4a52' }), 3.8 + (i % 2) * 1.2, .5, -1.6 + Math.floor(i / 2) * 1.05, .25); if (i > 4) s.visible = false; return s
  })
  const star = new THREE.Shape(); for (let i = 0; i < 8; i++) { const a = i * TAU / 8, r = i % 2 ? .28 : 1; star[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r) }
  const spark = new THREE.Mesh(new THREE.ExtrudeGeometry(star, { depth: .25, bevelEnabled: false }), new THREE.MeshStandardMaterial({ color: '#8f9bf0', emissive: '#7f86ff', emissiveIntensity: .5 })); spark.castShadow = true
  put(g, spark, .1, 9.7, -.3)
  let n = 5, big = 0
  return { group: g, tick: (dt, t) => { spark.rotation.y = t * 1.2; big = Math.max(0, big - dt * .7); spark.scale.setScalar(1 + ease(big) * 1.6); spark.position.y = 9.6 + Math.sin(t * 2) * .15 + big }, act: () => { big = 1; if (n < graves.length) graves[n++].visible = true; ctx.burst(g, 0, 9, 0, 40, ['#8f9bf0', '#c7a5f2', '#7cc0ee']) } }
}

function meta(ctx) {
  const k = new Kit(13)
  k.cyl(3.6, 3.8, .5, '#dcd6ca', 0, 0, 0, { seg: 40 }).cyl(.7, 1, 3, '#dcd6ca', 0, .5, 0)
  // a headset the size of an office
  k.box(7.4, 3.2, 3.4, '#f3efe8', 0, 3.2, 0); k.cyl(1.6, 1.6, 7.4, '#f3efe8', 0, -3.7, 0, { seg: 20 }); { const q = k.b.solid.pop(); q.rotateZ(Math.PI / 2); q.translate(0, 4.8, 1.4); k.b.solid.push(q) }
  for (const x of [-2.4, 0, 2.4]) k.box(.75, 1.7, .2, '#22304a', x, 4, 3)
  k.win(7.4, 2.6, 3.4, 0, 3.5, 0, 2)
  for (const s of [-1, 1]) k.box(.35, .9, 4, '#4b5468', s * 3.8, 4.4, -2.6)
  k.box(8, .9, .35, '#4b5468', 0, 4.4, -4.5)
  const g = k.build()
  put(g, sign('Meta', 3.4, 1.1, { k: 1.35, bg: '#2f6bdc', fg: '#ffffff' }), 0, 7.05, .8)
  let rain = 0
  return { group: g, tick: (dt, t) => { if (rain > 0) { rain -= dt; ctx.burst(g, (Math.random() - .5) * 7, 10, (Math.random() - .5) * 5, 3, ['#7fb77a', '#a9d39e'], .4) } }, act: () => { rain = 2.4 } }
}

function databricks(ctx) {
  const k = new Kit(14)
  k.cyl(4.6, 4.6, .16, '#ecd9b0', 0, 0, 0, { seg: 36 }).cyl(4.2, 4.2, .2, '#c98a5e', 0, 0, 0, { seg: 36 })
  for (const x of [-2, 2]) for (const z of [-1.5, 1.5]) k.cyl(.16, .16, 1, '#6b4b3a', x, 0, z, { seg: 8 })
  k.box(5.4, .25, 4.6, '#9b6b4a', 0, 1, 0).box(1, .15, 3, '#9b6b4a', 0, .5, 3.6)
  const g = k.build(), rows = []
  for (let r = 0; r < 6; r++) rows.push(sub(g, q => { for (let i = 0; i < 5; i++) for (const z of [-1.4, 0, 1.4]) q.box(.84, .56, 1.3, ['#e2553d', '#d2462f', '#ee6f52'][(i + r + (z > 0)) % 3], -1.84 + i * .92 + (r % 2 ? .12 : -.12), 0, z) }, 0, 1.25 + r * .6, 0))
  const roof = sub(g, q => { q.cyl(0, 3.7, 1.8, '#4a3b44', 0, 0, 0, { seg: 4, ry: Math.PI / 4 }); q.box(.5, 1.2, .5, '#d2462f', 1.2, .6, 0) }, 0, 4.85, 0)
  put(g, sign('databricks', 4.6, 1, { k: 1.35, bg: '#fbf3e6', fg: '#c8402b' }), 0, 2.6, 2.3)
  const boat = sub(g, q => { q.box(.5, .4, .9, '#f0ad1e', 0, .15, 0).box(.4, .5, .4, '#33363d', 0, .55, -.1).box(.08, 1.1, .08, '#33363d', 0, .1, .5).box(.7, .35, .5, '#d2462f', 0, .3, .85) })
  let hop = 9
  return { group: g, tick: (dt, t) => { hop += dt; rows.concat(roof).forEach((r, i) => { const q = Math.max(0, Math.min(1, (hop - i * .09) / .6)); r.position.y = (i < 6 ? 1.25 + i * .6 : 4.85) + Math.sin(q * Math.PI) * (.5 + i * .35); r.rotation.y = ease(q) * TAU / 4 * 0 + Math.sin(q * Math.PI) * .25 }); boat.position.set(Math.cos(t * .4) * 3.6, .1, Math.sin(t * .4) * 3.6); boat.rotation.y = -t * .4 }, act: () => { hop = 0 } }
}

function openai(ctx) {
  const k = new Kit(15)
  k.cyl(4.3, 4.5, .4, '#e9e2d4', 0, 0, 0, { seg: 40 })
  const g = k.build(), floors = []
  const ring = i => sub(g, q => {
    const s = new THREE.Shape(); s.absarc(0, 0, 3.8, 0, TAU); const h = new THREE.Path(); h.absarc(0, 0, 2, 0, TAU, true); s.holes.push(h)
    const e = new THREE.ExtrudeGeometry(s, { depth: 1.1, bevelEnabled: false, curveSegments: 28 }); e.rotateX(-Math.PI / 2); q.add(e, i % 2 ? '#d5dcd4' : '#f4f0e6', 0, 0, 0)
    for (let a = 0; a < 22; a++) { const w = new THREE.BoxGeometry(.6, .6, .1); w.translate(0, .55, 3.82); w.rotateY(a * TAU / 22); q.add(w, '#fff', 0, 0, 0, { to: (a * 7 + i * 3) % 5 < 3 ? 'lit' : 'dark' }) }
  }, 0, .4 + i * 1.18, 0)
  for (let i = 0; i < 9; i++) { const f = ring(i); f.visible = i < 4; f.userData.s = i < 4 ? 1 : 0; floors.push(f) }
  sub(g, q => { q.cyl(.9, 1.2, .3, '#c9c2b2', 0, .4, 0); q.ball(1, '#b7f0da', 0, 1.5, 0, { to: 'glow', detail: 2 }) })
  put(g, sign('OpenAI', 3.8, 1.1, { k: 1.35, bg: '#1f2a2c', fg: '#f7f3e8' }), 0, 1.25, 4.35)
  const crane = sub(g, q => { q.box(.35, 7, .35, '#f0a63c', 0, 0, 0).box(5.4, .3, .3, '#f0a63c', 1.4, 7, 0).box(.8, .7, .7, '#5b5b66', -1.3, 6.5, 0).box(.05, 2.4, .05, '#333', 3.4, 4.6, 0).box(.7, .5, .7, '#d5dcd4', 3.4, 4.1, 0) }, -3, 5, 0)
  let n = 4
  return { group: g, tick: (dt, t) => { crane.rotation.y = Math.sin(t * .5) * .8; crane.position.y += (.4 + n * 1.18 - .2 - crane.position.y) * Math.min(1, dt * 5); floors.forEach((f, i) => { if (i < n) { f.visible = true; f.userData.s += (1 - f.userData.s) * Math.min(1, dt * 7) } else { f.userData.s *= 1 - Math.min(1, dt * 7); f.visible = f.userData.s > .03 } f.scale.set(1, Math.max(.01, f.userData.s), 1) }) }, act: () => { n = n >= 9 ? 4 : n + 1; ctx.burst(g, 0, n * 1.18, 0, 20, ['#d9cdb8', '#f0a63c']) } }
}

function anthropic(ctx) {
  const k = new Kit(16)
  k.box(6.6, .4, 5.6, '#fbf1df', 0, 0, 0).box(6, 3, 4.8, '#e0673a', 0, .4, -.2).box(6.4, .35, 5.2, '#fbf1df', 0, 3.4, -.2)
  for (let i = 0; i < 5; i++) { const x = -2.3 + i * 1.15; k.box(.7, 1.5, .1, '#fff', x, .7, 2.22, { to: 'lit' }); const a = new THREE.CylinderGeometry(.35, .35, .1, 16, 1, false, 0, Math.PI); a.rotateX(Math.PI / 2); a.rotateZ(Math.PI / 2 * 0); k.add(a, '#fff', x, 2.2, 2.22, { to: 'lit' }) }
  k.box(3.6, .5, 2.6, '#6cc036', -1, 3.75, -.4); for (let i = 0; i < 6; i++) k.ball(.4, '#2f8f2c', -2.4 + i * .55, 4.5, -.4 + (i % 2) * .7)
  // a lighthouse, because of course
  k.cyl(.85, 1.15, 6.4, '#f3e9d6', 2.4, 0, -1.6).cyl(1.02, 1.08, .9, '#e0673a', 2.4, 2, -1.6).cyl(.92, .97, .9, '#e0673a', 2.4, 4.4, -1.6).cyl(1.2, 1.2, .2, '#fbf1df', 2.4, 6.4, -1.6).cyl(.6, .6, .9, '#ffe9b0', 2.4, 6.6, -1.6, { to: 'glow' }).cyl(0, .95, .8, '#e0673a', 2.4, 7.5, -1.6)
  const g = k.build()
  put(g, sign('ANTHROPIC', 4.4, .8, { k: 1.35, bg: '#f3e9d6', fg: '#3b2a24' }), -.6, 3.05, 2.4)
  const beam = new THREE.Mesh(new THREE.ConeGeometry(1.5, 9, 20, 1, true).rotateX(-Math.PI / 2).translate(0, 0, 4.5), new THREE.MeshBasicMaterial({ color: '#ffe2a0', transparent: true, opacity: .16, depthWrite: false, side: THREE.DoubleSide })); put(g, beam, 2.4, 7.05, -1.6)
  const cones = []; for (let i = 0; i < 18; i++) { const a = i * TAU / 18; cones.push(sub(g, q => q.box(.5, .08, .5, '#e8703a', 0, 0, 0).cyl(.05, .2, .65, '#f07a3e', 0, .08, 0, { seg: 10 }).cyl(.12, .15, .16, '#fff', 0, .32, 0, { seg: 10 }), Math.cos(a) * 4, 0, Math.sin(a) * 3.5)) }
  let n = 4, fast = 0
  return { group: g, tick: (dt, t) => { fast = Math.max(0, fast - dt); beam.rotation.y += dt * (fast > 0 ? 4 : .7); cones.forEach((c, i) => c.scale.setScalar(Math.max(.001, c.scale.x + ((i * 7 % 18 < n ? 1 : 0) - c.scale.x) * Math.min(1, dt * 9)))) }, act: () => { fast = 2.5; n = n >= 18 ? 4 : Math.min(18, n + 5) } }
}

function spacexai(ctx) {
  const k = new Kit(17)
  k.cyl(3.4, 3.7, .7, '#8b8e98', 1, 0, 0, { seg: 8 }).cyl(2.2, 2.2, .1, '#f1b04c', 1, .7, 0, { seg: 24 }).cyl(1.9, 1.9, .14, '#5d606c', 1, .7, 0, { seg: 24 })
  for (let i = 0; i < 9; i++) { k.box(.18, 1.1, 1.8, '#3b404e', 3.3, .7 + i, -1.4).box(1.4, .1, .1, '#a4a8b4', 2.6, 1.2 + i, -1.4) }
  k.box(1.5, 9.6, 1.5, '#4b5162', 3.4, .6, -1.4).block(3, 3, 4.4, '#d9dce2', -3, 0, 0, 3)
  const g = k.build()
  const rocket = sub(g, q => { q.cyl(.75, .75, 6, '#eef0f3', 0, 0, 0, { seg: 24 }).cyl(.02, .75, 1.9, '#eef0f3', 0, 6, 0, { seg: 24 }).cyl(.77, .77, .3, '#2b3040', 0, 3.6, 0, { seg: 24 }); for (let i = 0; i < 4; i++) { const f = new THREE.BoxGeometry(.9, 1.3, .1); f.translate(.95, .65, 0); f.rotateY(i * TAU / 4 + .4); q.add(f, '#2b3040') } }, 1, .85, 0)
  const flame = new THREE.Mesh(new THREE.ConeGeometry(.6, 3, 14).rotateX(Math.PI).translate(0, -1.5, 0), new THREE.MeshBasicMaterial({ color: '#ffb648' })); rocket.add(flame); flame.visible = false
  put(g, sign('SpaceXAI', 3, .95, { k: 1.35, bg: '#20242f', fg: '#f4f6fa' }), -3, 3.6, 2.3)
  let f = 0
  return { group: g, tick: (dt, t) => { if (f > 0) { f = Math.max(0, f - dt / 7); const q = 1 - f, h = q < .45 ? (q / .45) ** 2.4 : q < .55 ? 1 : (1 - (q - .55) / .45) ** 2; rocket.position.y = .85 + h * 34; rocket.rotation.z = Math.sin(q * 9) * .06 * h; flame.visible = f > 0 && (q < .5 || q > .75); flame.scale.y = .7 + Math.random() * .6; if (h < .12) ctx.burst(g, 1, .8, 0, 3, ['#f3ece0', '#d8d2c8'], 1.4) } else { flame.visible = false; rocket.position.y = .85 } }, act: () => { if (!f) { f = 1; ctx.whoosh() } } }
}

function cursor(ctx) {
  const k = new Kit(18)
  // the whole office is on a trailer, mid-relocation
  k.box(6, .4, 4.4, '#4b4854', 0, .7, 0); for (const x of [-2.2, -1.2, 1.2, 2.2]) for (const z of [-2.1, 2.1]) k.cyl(.5, .5, .35, '#24222a', x, -.05, z, { rx: Math.PI / 2 })
  k.b.solid.slice(-8).forEach(q => q.translate(0, .35, 0))
  k.block(5, 4.2, 3.6, '#24232c', 0, 1.1, 0, 4)
  k.box(.35, 1, .35, '#f4efe4', -1.7, 5.7, 1.5)
  for (let i = 0; i < 9; i++) k.box(.36, .14, .14, '#c9a24a', 3.2 + i * .4, 1 + i * .12, 0, { ry: i % 2 ? .5 : -.4 })
  const g = k.build()
  const piv = new THREE.Group(); piv.position.set(0, 5.9, 1.4); g.add(piv)
  const a = sign('Cursor', 4, 1.1, { k: 1.35, bg: '#f4efe4', fg: '#24222a' }), b = sign('SpaceX’s Cursor', 4, 1.1, { k: 1.35, bg: '#20242f', fg: '#f4f6fa' }); b.rotation.y = Math.PI; b.position.z = -.26; a.position.z = 0; piv.add(a, b)
  const cur = new Kit(2).box(.16, 1.5, .16, '#ffd37a', 0, 0, 0, { to: 'glow' }).build(); put(g, cur, 2.4, 5.6, 1.4)
  let to = 0
  return { group: g, tick: (dt, t) => { piv.rotation.y += (to - piv.rotation.y) * Math.min(1, dt * 5); cur.visible = t % 1 < .55; g.children[0].rotation.z = Math.sin(t * 3) * .004 }, act: () => { to += Math.PI; ctx.burst(g, 0, 6, 1, 16, ['#f4efe4', '#c9a24a']) } }
}

function perplexity(ctx) {
  const k = new Kit(19)
  k.block(5.2, 2.6, 4.4, '#0f9aa5', 0, 0, 0, 2).block(3.6, 1.6, 3.2, '#e9e0cd', 0, 2.8, 0, 1)
  const g = k.build()
  // a rooftop question mark built from pipe
  const pts = []; for (let i = 0; i <= 14; i++) { const a = Math.PI - i / 14 * Math.PI * 1.45; pts.push(new THREE.Vector3(Math.cos(a) * 1.15, 2.9 + Math.sin(a) * 1.15, 0)) } pts.push(new THREE.Vector3(0, 1.3, 0), new THREE.Vector3(0, .8, 0))
  const q = sub(g, k => k.add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 40, .27, 8), '#f3b64f').ball(.34, '#f3b64f', 0, .3, 0), 0, 4.6, 0)
  put(g, sign('Perplexity', 3.8, .9, { k: 1.35, bg: '#f6f0e2', fg: '#1d5a60' }), 0, 2.4, 2.35)
  const notes = [...Array(8)].map((_, i) => { const s = put(g, sign(`[${i + 1}]`, .95, .7, { bg: '#fffaf0', fg: '#1d5a60', both: true }), 0, 3, 0); return s })
  let n = 3
  return { group: g, tick: (dt, t) => { q.rotation.y = Math.sin(t * .8) * .5; notes.forEach((s, i) => { const a = t * .5 + i * TAU / n; const v = i < n ? 1 : .001; s.scale.setScalar(s.scale.x + (v - s.scale.x) * Math.min(1, dt * 6)); s.position.set(Math.cos(a) * 3.6, 4.2 + Math.sin(t + i) * .3, Math.sin(a) * 3.6); s.rotation.y = -a + Math.PI / 2 }) }, act: () => { n = n >= 8 ? 1 : n + 1; ctx.burst(g, 0, 7, 0, 14, ['#f3b64f', '#fffaf0']) } }
}

function elevenlabs(ctx) {
  const k = new Kit(20)
  k.box(7, .5, 4.6, '#efe7d8', 0, 0, 0).box(7, .3, .9, '#d8cbb4', 0, .5, 1.7)
  const g = k.build()
  const bars = [...Array(11)].map((_, i) => { const m = new Kit(i + 3).box(.46, 1, 1.9, i % 2 ? '#3d3a48' : '#57526a', 0, 0, 0).build(); put(g, m, -3 + i * .6, .5, -.5); return m })
  put(g, sign('ElevenLabs', 4.2, .9, { k: 1.35, bg: '#25232e', fg: '#fbf5e8' }), 0, .95, 2.35)
  let e = 0
  return { group: g, tick: (dt, t) => { e = Math.max(0, e - dt * .4); bars.forEach((b, i) => { b.scale.y = 1.6 + (2.2 + e * 3) * Math.abs(Math.sin(t * (1.1 + e * 5) + i * .9) * Math.cos(t * .7 + i * 1.7)) + 1.2 * Math.sin((i + .5) / 11 * Math.PI) }) }, act: () => { e = 1; ctx.riff() } }
}

function cognition(ctx) {
  const k = new Kit(21)
  // dollhouse: front wall missing so you can count the humans (zero)
  k.box(6.4, .3, 4.8, '#e9e0cd', 0, 0, 0)
  for (let f = 0; f < 3; f++) { k.box(6.4, .2, 4.4, '#e9e0cd', 0, 2 + f * 2, -.2).box(.2, 2, 4.4, '#2f62d8', -3.1, f * 2 + .1, -.2).box(.2, 2, 4.4, '#2f62d8', 3.1, f * 2 + .1, -.2).box(6.4, 2, .2, '#7fa6f5', 0, f * 2 + .1, -2.3); for (let i = 0; i < 4; i++) k.box(1, .1, .6, '#b98457', -2.2 + i * 1.47, f * 2 + .85, .6).box(.1, .6, .5, '#8a5f3d', -2.2 + i * 1.47, f * 2 + .3, .6).box(.6, .42, .06, '#bff0e2', -2.2 + i * 1.47, f * 2 + .98, .45, { to: 'glow' }) }
  const g = k.build(), bots = []
  const bot = () => new Kit(3).box(.46, .5, .36, '#f4efe4', 0, .3, 0).box(.4, .34, .36, '#e2a350', 0, .84, 0).box(.28, .1, .05, '#46e0c0', 0, .96, .19, { to: 'glow' }).cyl(.02, .02, .25, '#555', 0, 1.18, 0, { seg: 5 }).build()
  for (let i = 0; i < 12; i++) bots.push(put(g, bot(), -2.2 + (i % 4) * 1.47, .1 + Math.floor(i / 4) * 2 + .15, -.5))
  for (let i = 0; i < 10; i++) bots.push(put(g, bot(), -2.6 + (i % 5) * 1.3, 6.2, -1.2 + Math.floor(i / 5) * 1.4))
  put(g, sign('Cognition', 3.8, .95, { k: 1.35, bg: '#2c3a5e', fg: '#fbf5e8' }), 0, 6.55, 2.05)
  let n = 5
  return { group: g, tick: (dt, t) => bots.forEach((b, i) => { b.scale.setScalar(Math.max(.001, b.scale.x + ((i < n ? 1 : 0) - b.scale.x) * Math.min(1, dt * 8))); b.rotation.y = Math.sin(t * 2 + i * 2) * .5; b.position.y += 0 }), act: () => { n = n >= 22 ? 5 : Math.min(22, n + 6); ctx.burst(g, 0, 4, 2, 16, ['#46e0c0', '#e2a350']) } }
}

function deepseek(ctx) {
  const g = new THREE.Group(), rnd = rng(12)
  sub(g, q => { q.cyl(3.9, 3.9, .06, '#3c332b', 0, .16, -.6, { seg: 11 }); for (let i = 0; i < 20; i++) { const a = i * TAU / 20, d = 3.7 + rnd() * .7; q.box(.9 + rnd() * .7, .22, .8 + rnd() * .6, i % 3 ? '#b9b5ab' : '#8f8c86', Math.cos(a) * d, .15 + rnd() * .2, -.6 + Math.sin(a) * d * .85, { rx: rnd() * .7, rz: rnd() * .7, ry: a }) } })
  const s = sub(g, q => { const h = new THREE.CapsuleGeometry(1.15, 5, 6, 18); h.rotateZ(Math.PI / 2); q.add(h, '#2f56e0'); q.box(1.6, 1.5, .9, '#2546bd', -.3, .8, 0).cyl(.08, .08, 1.5, '#e9dcc4', -.1, 2.2, 0, { seg: 6 }).box(.5, .25, .25, '#e9dcc4', .05, 3.6, 0); for (let i = 0; i < 5; i++) q.ball(.22, '#ffe2a0', -2 + i, .25, 1.1, { to: 'glow' }) })
  const sg = put(s, sign('DeepSeek', 3.4, .85, { bg: '#f6f0e2', fg: '#33488f' }), -.3, 2.5, .6), tag = put(s, sign('90% OFF', 1.8, .7, { bg: '#f1b04c', fg: '#33263a' }), 2.4, 1.6, .4)
  let up = 1, v = 0
  return { group: g, tick: (dt, t) => { v = Math.max(0, v - dt / 3.2); const dive = Math.sin(v * Math.PI); s.position.set(0, 1.1 + Math.sin(t * 1.3) * .05 - dive * 6.5, -.6); s.rotation.z = .2 + Math.cos(v * Math.PI) * -.3 * (v > 0 ? dive : 0); if (v > 0 && v < .25) ctx.burst(g, s.position.x + (Math.random() - .5) * 5, .5, 0, 2, ['#8b8e94', '#a48e70'], .8) }, act: () => { if (!v) { v = 1; tag.userData.set(['91', '94', '97', '99', '99.9'][up++ % 5] + '% OFF') } } }
}

function yours(ctx) {
  const k = new Kit(22)
  k.box(6.6, .14, 5.6, '#d9c7a5', 0, 0, 0).box(4.2, 2.3, 3.6, '#f0e4cc', 0, .1, 0).box(2.8, 1.7, .1, '#a8b9ad', 0, .1, 1.84)
  for (let i = 0; i < 4; i++) k.box(2.7, .05, .14, '#7f9488', 0, .45 + i * .4, 1.86)
  const g = k.build(), fl = []
  for (let i = 0; i < 8; i++) { const f = sub(g, q => q.block(3.9 - i * .1, 1.15, 3.3 - i * .1, ['#ffb02e', '#18b893', '#f4623a', '#7fa6f5'][i % 4], 0, 0, 0, 1), 0, 2.45 + i * 1.35, 0); f.scale.setScalar(.001); f.visible = false; fl.push(f) }
  const roof = sub(g, q => { const s = new THREE.Shape(); s.moveTo(-2.5, 0); s.lineTo(0, 1.5); s.lineTo(2.5, 0); const e = new THREE.ExtrudeGeometry(s, { depth: 4.1, bevelEnabled: false }); e.translate(0, 0, -2.05); q.add(e, '#b5654a') }, 0, 2.4, 0)
  const sg = put(g, sign('Your startup', 3.7, .85, { k: 1.35, bg: '#fffaf0', fg: '#3a2b3f', edge: '#b5654a' }), 0, 2.75, 2.2)
  let n = 0
  const o = { group: g, get level() { return n }, name: t => sg.userData.set(t || 'Your startup'), tick: (dt, t) => { fl.forEach((f, i) => { const s = Math.max(.001, f.scale.y + ((i < n ? 1 : 0) - f.scale.y) * Math.min(1, dt * 7)); f.scale.setScalar(s); f.visible = s > .02 }); roof.position.y += (2.4 + n * 1.35 - roof.position.y) * Math.min(1, dt * 7); sg.position.y = roof.position.y + .45 }, act: () => { n = n >= 8 ? 0 : n + 1; ctx.burst(g, 0, 3 + n, 0, n ? 24 : 80, n ? ['#ffc34d', '#18b893'] : ['#8b8590', '#c9c2b2']) } }
  return o
}

// year order drives the timeline; position and plot size live in layout.js
export const COMPANIES = [
  { id: 'nvidia', name: 'NVIDIA', year: 1993, make: nvidia, h: 7, line: 'In a gold rush, sell shovels. Then own the mountain, the road and the weather.', verb: 'Air-drop GPUs', status: 'Public. Everyone else’s largest expense.' },
  { id: 'google', name: 'Google', year: 1998, make: google, h: 11, line: 'Everything now has a sparkle on it. The product cemetery is around the side.', verb: 'Add more sparkle', status: 'Public. Retiring something as you read this.' },
  { id: 'meta', name: 'Meta', year: 2004, make: meta, h: 9, line: 'The building is a headset. The hiring budget is a weather event.', verb: 'Make it rain offers', status: 'Public. Has already messaged your best engineer.' },
  { id: 'databricks', name: 'Databricks', year: 2013, make: databricks, h: 8, line: 'Somebody said “lakehouse” in a meeting. The lake was cut for budget. The house stayed.', verb: 'Shuffle the bricks', status: 'Private. Reported at $236B, December 2026.' },
  { id: 'openai', name: 'OpenAI', year: 2015, make: openai, h: 9, line: 'Started as a small non-profit. The crane has never left.', verb: 'Add another floor', status: 'Private. Reported at $1.25T, November 2026.' },
  { id: 'anthropic', name: 'Anthropic', year: 2021, make: anthropic, h: 9, line: 'Warns you about the thing. Builds the thing. Puts cones around the thing.', verb: 'Deploy safety cones', status: 'Public since 19 November 2026.' },
  { id: 'elevenlabs', name: 'ElevenLabs', year: 2022, make: elevenlabs, h: 7, line: 'The building does a very good impression of a building.', verb: 'Play the façade', status: 'Private. Reported at $22B, September 2026.' },
  { id: 'perplexity', name: 'Perplexity', year: 2022, make: perplexity, h: 9, line: 'Ask the roof a question. The answer orbits, with citations.', verb: 'Cite a source', status: 'Private. Reports range from $21B to $35B.' },
  { id: 'cursor', name: 'Cursor', year: 2022.4, make: cursor, h: 8, line: 'Tab, tab, tab, acquired. The whole office is being towed in next to its new owner.', verb: 'Flip the sign', status: 'Bought by SpaceX in a $60B stock deal, 2026.' },
  { id: 'spacexai', name: 'SpaceXAI', year: 2023, make: spacexai, h: 11, line: 'A rocket company with a chatbot, or the other way round. Check the cap table.', verb: 'Launch', status: 'Public. SpaceX absorbed xAI in February 2026.' },
  { id: 'deepseek', name: 'DeepSeek', year: 2023.5, make: deepseek, h: 4, line: 'A submarine came up through the pavement one morning and wiped a trillion dollars off the street.', verb: 'Cut prices again', status: 'Private. Reported near $90B. Not from around here.' },
  { id: 'cognition', name: 'Cognition', year: 2024, make: cognition, h: 8, line: 'The front wall is missing so you can count the engineers. There are no engineers.', verb: 'Hire more Devins', status: 'Private. Reported at $78B, December 2026.' },
  { id: 'yours', name: 'Your startup', year: 2026, make: yours, h: 5, line: 'The last affordable lot in the valley. Name it, raise on it, see how long it lasts.', verb: 'Raise a round', status: 'Pre-revenue. Pre-product. Pre-seed.' },
]
