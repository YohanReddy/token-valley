import '@fontsource-variable/bricolage-grotesque'
import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js'
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js'
import { ShaderPass } from 'three/examples/jsm/postprocessing/ShaderPass.js'
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js'
import { titleCells, rng, Kit, mats, sign, signMats } from './world.js'
import { buildCity, furniture, gateways, makeTraffic, beltPos, BLOCKS, PARKS, GRASS, COLS, ROWS, NS, EW, DC, inDC } from './city.js'
import { COMPANIES as FIRST } from './companies.js'
import { MORE } from './companies2.js'
import { DEVS } from './companies3.js'
import { plotOf, landOf, inSuper, taken } from './layout.js'
import { campus, grown } from './yards.js'
import { history, dateAt, timeAt, money } from './history.js'
import { audio } from './audio.js'

const $ = id => document.getElementById(id)
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, t) => a + (b - a) * t, ease = x => x * x * (3 - 2 * x)
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches
await Promise.race([document.fonts.load('700 40px "Bricolage Grotesque Variable"'), new Promise(r => setTimeout(r, 2500))])

// ---------- renderer
const canvas = $('c')
let renderer
try { renderer = new THREE.WebGLRenderer({ canvas, powerPreference: 'high-performance' }) }
catch (e) { $('era').textContent = 'This needs WebGL. Turn on hardware acceleration in your browser and reload.'; throw e }
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap
renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 1
const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(12, 1, 10, 1600)
scene.background = new THREE.Color(); scene.fog = new THREE.Fog(0, 130, 300)
const sun = new THREE.DirectionalLight(0xffe0b0, 3.2); sun.position.set(-108, 149, 88); sun.castShadow = true
sun.shadow.mapSize.set(4096, 4096); Object.assign(sun.shadow.camera, { left: -125, right: 125, top: 112, bottom: -100, near: 1, far: 460 }); sun.shadow.bias = -.0004; sun.shadow.normalBias = .06
const sky = new THREE.HemisphereLight(0xdff1ff, 0xa9b87a, 1.5); scene.add(sun, sky)
const controls = new OrbitControls(camera, canvas)
Object.assign(controls, { enableDamping: true, dampingFactor: .07, minDistance: 60, maxDistance: 440, maxPolarAngle: .97, minPolarAngle: .62, minAzimuthAngle: -.25, maxAzimuthAngle: 1.15, enablePan: true, screenSpacePanning: false, rotateSpeed: .55, mouseButtons: { LEFT: THREE.MOUSE.PAN, MIDDLE: THREE.MOUSE.DOLLY, RIGHT: THREE.MOUSE.ROTATE }, touches: { ONE: THREE.TOUCH.PAN, TWO: THREE.TOUCH.DOLLY_ROTATE } })

const composer = new EffectComposer(renderer, new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: 4 }))
composer.addPass(new RenderPass(scene, camera))
// tilt-shift: sells the scale. Sharp band through the middle, soft at top and bottom.
const tilt = d => new ShaderPass({ uniforms: { tDiffuse: { value: null }, px: { value: new THREE.Vector2() } }, vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `varying vec2 v;uniform sampler2D tDiffuse;uniform vec2 px;void main(){float b=smoothstep(.4,.62,abs(v.y-.56))*1.6;vec4 s=texture2D(tDiffuse,v)*.2;float w=.2;for(float i=1.;i<5.;i++){float k=.2*exp(-i*i*.12);vec2 o=${d}*px*i*b;s+=(texture2D(tDiffuse,v+o)+texture2D(tDiffuse,v-o))*k;w+=2.*k;}gl_FragColor=s/w;}` })
const tx = tilt('vec2(1.,0.)'), ty = tilt('vec2(0.,1.)'); composer.addPass(tx); composer.addPass(ty); composer.addPass(new OutputPass())
let fit = 1, quality = 1, slow = 0
function resize() {
  const w = innerWidth, h = innerHeight, d = Math.min(devicePixelRatio, 2) * quality
  renderer.setPixelRatio(d); renderer.setSize(w, h, false); composer.setPixelRatio(d); composer.setSize(w, h)
  camera.aspect = w / h; camera.updateProjectionMatrix(); tx.uniforms.px.value.set(1 / w, 1 / h); ty.uniforms.px.value.set(1 / w, 1 / h)
  fit = clamp(1.45 / camera.aspect, 1, 1.25); controls.maxDistance = 440 * fit
}
resize(); addEventListener('resize', () => { resize(); if (!focus && !intro) fly(home()) })

// ---------- world
buildCity(scene); furniture(scene); const gates = gateways(); scene.add(gates)
const COMPANIES = [...FIRST, ...MORE, ...DEVS].sort((a, b) => a.year - b.year)
// companies founded in the same year arrive one after another within it
const N = COMPANIES.length, born = COMPANIES.map((c, i) => { const y = Math.floor(c.year), same = COMPANIES.filter(q => Math.floor(q.year) === y); return y + (c.id === 'yours' ? .7 : .05 + .85 * same.indexOf(c) / same.length) })
const tmp = new THREE.Object3D(), v3 = new THREE.Vector3(), col = new THREE.Color(), r = rng(2026)
const hidden = new THREE.Matrix4().makeScale(0, 0, 0)
const inst = (geo, mat, n, shadow = true) => { const m = new THREE.InstancedMesh(geo, mat, n); m.castShadow = shadow; m.receiveShadow = true; m.frustumCulled = false; scene.add(m); return m }

// particles
const P = inst(new THREE.BoxGeometry(.28, .28, .28), new THREE.MeshStandardMaterial({ roughness: .7 }), 500, false), parts = []
for (let i = 0; i < 500; i++) P.setMatrixAt(i, hidden), P.setColorAt(i, col.set('#fff'))
let pi = 0
function burst(g, x, y, z, n, colors, power = 1) {
  g.localToWorld(v3.set(x, y, z))
  for (let i = 0; i < n; i++) { const a = Math.random() * 6.28, s = (1.5 + Math.random() * 3.5) * power, k = pi++ % 500; parts[k] = { x: v3.x, y: v3.y, z: v3.z, vx: Math.cos(a) * s, vz: Math.sin(a) * s, vy: (3 + Math.random() * 6) * Math.min(power, 1.1), l: 1.5, r: Math.random() * 6 }; P.setColorAt(k, col.set(colors[i % colors.length])) }
  P.instanceColor.needsUpdate = true
}

// GPU crates on parachutes
const crate = new Kit(8).box(1, .8, 1, '#8bc34a', 0, 0, 0).box(1.06, .16, 1.06, '#23272a', 0, .3, 0).cyl(.03, .03, 1.6, '#eee', .3, .8, 0, { seg: 4, rz: .3 }).cyl(.03, .03, 1.6, '#eee', -.3, .8, 0, { seg: 4, rz: -.3 }).add(new THREE.SphereGeometry(1.3, 12, 6, 0, 6.29, 0, 1.35), '#fbf3e4', 0, 1.6, 0).geo()
const crates = inst(crate, mats.solid, N), drops = []
for (let i = 0; i < N; i++) crates.setMatrixAt(i, hidden)
const ctx = { burst, riff: audio.riff, honk: audio.honk, ring: audio.ring, whoosh: audio.whoosh, airdrop() { firms.forEach((f, i) => { if (f.on && f.id !== 'nvidia') drops[i] = { y: 26 + i * 1.6, l: 1 } }) } }

// the part of a building that touches the ground, at scale 1
function footprint(o) {
  const b = [9, 9, -9, -9], v = new THREE.Vector3(); o.updateMatrixWorld(true)
  o.traverse(m => { const a = m.geometry?.attributes.position; if (!a || m.isInstancedMesh || m.material.transparent) return; for (let i = 0; i < a.count; i++) { v.fromBufferAttribute(a, i).applyMatrix4(m.matrixWorld); if (v.y < 1.6) { b[0] = Math.min(b[0], v.x); b[1] = Math.min(b[1], v.z); b[2] = Math.max(b[2], v.x); b[3] = Math.max(b[3], v.z) } } })
  return b
}
const firms = COMPANIES.map((c, i) => {
  const o = c.make(ctx), p = plotOf(c.id), land = landOf(p, footprint(o.group)), yard = campus(i, c.id, p, land), g = new THREE.Group(), body = o.group, top = c.h * p.s
  g.position.set(p.x, .02, p.z); g.add(yard.group); body.scale.setScalar(p.s); body.position.set(p.at[0], .14, p.at[1])
  // the name board grows on small buildings, so everyone can be read from the air
  const board = body.children.find(m => m.userData.set), P = board?.geometry.parameters
  if (board && p.plot < 2) { const q = clamp((p.plot === .5 ? 6.8 : 8.2) / (P.width * p.s), 1, 1.75); board.scale.setScalar(q); board.position.y += P.height * (q - 1) * .4; board.position.z += .15 }
  const b0 = board && { y: board.position.y, k: board.scale.x, h: P.height }
  g.add(body)
  const tall = p.plot >= 2 ? 5 : top, hit = new THREE.Mesh(new THREE.BoxGeometry(p.w, tall, p.d), new THREE.MeshBasicMaterial({ visible: false })); hit.userData.i = i; g.add(hit)
  g.visible = false; scene.add(g)
  return { ...c, tick: (dt, t) => { o.tick(dt, t); yard.tick(t) }, act: o.act, h: top, top, p, o, group: g, spot: new THREE.Vector3(p.x + body.position.x, top, p.z + body.position.z), hit, tall, land, yard, body, board, b0, past: history(c.id, born[i], p.value, p.plot), t: timeAt(born[i]), u: -1, goal: 0, rect: [0, 0, 0, 0], s: 0, v: 0, on: false, hop: 0, found: false }
})

// apricot orchard: rows of trees that lose the argument with real estate
const tree = new Kit(6).cyl(.1, .15, .7, '#7a5a45', 0, 0, 0, { seg: 6 }).ball(.72, '#2f8f2c', 0, 1.15, 0).ball(.5, '#4fb336', .3, 1.55, .1, { detail: 0 })
for (let i = 0; i < 4; i++) tree.ball(.11, '#ff9a2e', Math.cos(i * 2.4) * .66, 1 + Math.sin(i * 1.7) * .45, Math.sin(i * 2.4) * .66, { detail: 0 })
const spots = [], lots = []
for (const x of COLS) for (const z of ROWS) {
  if (inDC(x, z) || (x === 36 && (z === -30 || z === -50))) continue
  if (inSuper(x, z)) continue
  const who = taken(x, z), f = who && firms.find(f => f.id === who[0]), far = Math.abs(x) > 106 || z < -80 || z > 100, open = r()
  // most unclaimed land stays open: orchard, park or courts, with a low building now and then
  const orchard = !f && open < (far ? .72 : .3), t = f ? f.t : orchard ? 9 : .08 + r() * .74, kind = open > .86 ? [1, 3, 8, 4][lots.length % 4] : lots.length % 9 === 4 ? 7 : PARKS[lots.length % 3 ? 0 : 1]
  if (!f && !orchard) lots.push({ x, y: .06, z, t, k: kind, a: Math.floor(r() * 2) * Math.PI / 2, h: 1, w: PARKS.includes(kind) ? 1.45 : 1.1 })
  for (let a = 0; a < 4; a++) for (let b = 0; b < 4; b++) {
    const sx = x - 5.7 + a * 3.8, sz = z - 5.7 + b * 3.8, grove = f && !firms.some(q => Math.abs(q.p.x - sx) < q.p.w / 2 + .3 && Math.abs(q.p.z - sz) < q.p.d / 2)
    spots.push({ x: sx + r() * .4, y: .1, z: sz + r() * .4, gone: grove ? 9 : t - .02, s: 1.05 + r() * .45, a: r() * 6 })
  }
}
// campuses start out as ordinary orchard blocks with streets between them
for (const f of firms) if (f.p.plot >= 2) for (const x of f.p.plot === 4 ? [-10, 10] : [0]) for (const z of [-10, 10]) for (let a = 0; a < 4; a++) for (let b = 0; b < 4; b++) spots.push({ x: f.p.x + x - 5.7 + a * 3.8 + r() * .4, y: .1, z: f.p.z + z - 5.7 + b * 3.8 + r() * .4, s: 1.05 + r() * .45, a: r() * 6 })
// trees on a company's plot come down when it owns that ground, and grow back when it does not
for (const s of spots) if (s.gone !== 9) { const f = firms.find(f => Math.abs(s.x - f.p.x) < f.p.w / 2 + .3 && Math.abs(s.z - f.p.z) < f.p.d / 2); if (f) s.f = f }
// the land itself: a kerb in the district colour with grass on top
const slab = new THREE.BoxGeometry(1, 1, 1); slab.translate(0, .5, 0)
const kerbs = inst(slab, new THREE.MeshStandardMaterial({ roughness: .82 }), N * 3, false), lawns = inst(slab, new THREE.MeshStandardMaterial({ color: GRASS, roughness: .82 }), N * 3, false); for (let i = 0; i < N * 3; i++) kerbs.setMatrixAt(i, hidden), lawns.setMatrixAt(i, hidden); firms.forEach((f, i) => { for (let j = 0; j < 3; j++) kerbs.setColorAt(i * 3 + j, col.set(f.p.district.tint)) })
let lands = []
function setLand(f, u) {
  f.u = u; const [bx, bz, k] = f.land.pose(u), q = k / f.p.s; f.body.scale.setScalar(k); f.body.position.set(bx, .14, bz); f.h = f.top * q; f.spot.set(f.p.x + bx, f.h, f.p.z + bz); f.yard.grow(u)
  // a small company's sign shrinks less than its building
  if (f.board) { const e = Math.min(1.6, q ** -.55); f.board.scale.setScalar(f.b0.k * e); f.board.position.y = f.b0.y + f.b0.h * f.b0.k * (e - 1) * .5 }
  const [x0, z0, x1, z1] = f.land.rect(u); f.rect = [f.p.x + x0, f.p.z + z0, f.p.x + x1, f.p.z + z1]
  const tall = f.p.plot >= 2 ? Math.max(5, f.h * (1 - u / f.land.top)) : f.h; f.hit.scale.set((x1 - x0) / f.p.w, tall / f.tall, (z1 - z0) / f.p.d); f.hit.position.set((x0 + x1) / 2, tall / 2, (z0 + z1) / 2)
}
const trees = inst(tree.geo(), mats.solid, spots.length)
const cities = BLOCKS.map((f, k) => { const kit = new Kit(40 + k); f(kit); const own = lots.filter(p => p.k === k); return { own, m: Object.keys(kit.b).filter(b => kit.b[b].length).map(b => inst(kit.geo(b), mats[b], own.length, b === 'solid')) } })
// slewing tower cranes over every building site
const cranes = lots.filter(l => l.k === 7 && Math.abs(l.x) < 110 && Math.abs(l.z) < 90).map(l => {
  const k = new Kit(1); for (const a of [-.35, .35]) for (const b of [-.35, .35]) k.box(.1, 11, .1, '#f0ad1e', a, 0, b); for (let i = 0; i < 12; i++) k.box(.8, .07, .07, '#f0ad1e', 0, i * .9, .35).box(.07, .07, .8, '#f0ad1e', .35, i * .9 + .4, 0)
  const mast = k.build(), top = new Kit(1).box(.9, 1, .9, '#f7f3e8', 0, 11, 0).box(.6, .5, .1, '#28404f', .2, 11.3, .46).box(9, .12, .12, '#f0ad1e', 3.4, 12, .3).box(9, .12, .12, '#f0ad1e', 3.4, 12, -.3).box(9, .12, .12, '#f0ad1e', 3.4, 12.6, 0).box(1.3, 1, .9, '#6b6e75', -2, 11.4, 0).box(.04, 5, .04, '#222', 6, 7, 0).box(1.3, .3, .5, '#b9b6ae', 6, 6.7, 0); for (let i = 0; i < 12; i++) top.box(.08, .65, .08, '#f0ad1e', -.8 + i * .75, 12, 0, { rz: 0 })
  const g = new THREE.Group(), tg = top.build(); g.add(mast, tg); g.position.set(l.x + (l.a ? 2.6 : 2.9), 0, l.z + (l.a ? -3 : -3)); g.visible = false; scene.add(g); return { g, tg, l, o: r() * 6 }
})
// cooling-tower steam
const steam = inst(new THREE.IcosahedronGeometry(1, 1), new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 1, flatShading: true, transparent: true, opacity: .82 }), 22, false)

const nv = firms.find(f => f.id === 'nvidia')
// title: cubes leave the conveyor and climb the data centre
const cells = titleCells(DC.face + .2), title = inst(new THREE.BoxGeometry(.72, .72, .6), new THREE.MeshStandardMaterial({ color: '#ffc21a', emissive: '#ffab2e', emissiveIntensity: .25, roughness: .45 }), cells.length)
const tokens = inst(new THREE.BoxGeometry(.42, .42, .42), new THREE.MeshStandardMaterial({ roughness: .4, emissive: '#ffab2e', emissiveIntensity: .12 }), 1100)
const tk = [...Array(1100)].map((_, i) => { tokens.setColorAt(i, col.set(['#ffc21a', '#ffc21a', '#ff8a1f', '#fff3c4'][i % 4])); return { s: r(), l: r() * 2 - 1, v: .026 + r() * .015, a: r() * 6 } })

// cars, people, clouds
const car = new Kit(1).box(.75, .36, 1.5, '#ffffff', 0, .14, 0).box(.62, .3, .8, '#5d7f90', 0, .5, -.05).cyl(.12, .12, .16, '#2b2740', 0, .8, 0, { seg: 8 }).box(.8, .2, .28, '#2b2740', 0, .04, .45).box(.8, .2, .28, '#2b2740', 0, .04, -.45).geo()
const traffic = makeTraffic(330), cars = inst(car, mats.solid, 290), vans = inst(new Kit(1).box(.8, .95, 1.9, '#ffffff', 0, .16, -.15).box(.76, .6, .5, '#ffffff', 0, .16, 1.02).box(.7, .28, .3, '#22384a', 0, .55, 1.15).box(.86, .2, .3, '#222', 0, .04, .8).box(.86, .2, .3, '#222', 0, .04, -.7).geo(), mats.solid, 40)
const carC = ['#f4f2ec', '#d9412e', '#f4f2ec', '#e9b01f', '#3373c4', '#5a606b', '#f4f2ec', '#2f9a72']
traffic.cars.forEach((c, i) => i < 290 ? cars.setColorAt(i, col.set(carC[i % 8])) : vans.setColorAt(i - 290, col.set(['#e9b01f', '#8a5a3c', '#f4f2ec', '#2f7dd1'][i % 4])))
// one lamp cluster per junction arm, recoloured as the phase changes
const junctions = NS.flatMap(x => EW.map(z => [x, z])).filter(([x, z]) => Math.abs(x) < 110 && Math.abs(z) < 105 && !inDC(x, z) && !inSuper(x, z, 1))
const post = inst(new Kit(1).cyl(.04, .05, 2, '#3b3f47', 0, 0, 0, { seg: 5 }).box(.22, .6, .22, '#23262c', 0, 1.9, 0).geo(), mats.solid, junctions.length * 2), bulb = inst(new THREE.BoxGeometry(.26, .17, .26), new THREE.MeshBasicMaterial(), junctions.length * 2, false)
junctions.forEach(([x, z], i) => [[1.75, 1.75], [-1.75, -1.75]].forEach(([a, b], j) => { tmp.rotation.set(0, 0, 0); tmp.scale.setScalar(1); tmp.position.set(x + a, 0, z + b); tmp.updateMatrix(); post.setMatrixAt(i * 2 + j, tmp.matrix); tmp.position.y = j ? 2.35 : 2.05; tmp.updateMatrix(); bulb.setMatrixAt(i * 2 + j, tmp.matrix) }))
let lampState = ''
const guy = new Kit(1).cyl(.12, .16, .45, '#ffffff', 0, 0, 0, { seg: 7 }).ball(.13, '#d9a07a', 0, .58, 0).geo()
const people = inst(guy, mats.solid, 420), ps = [...Array(420)].map((_, i) => { people.setColorAt(i, col.set(['#4b5468', '#e58b6d', '#7fb5a5', '#fff', '#8fa3cb', '#f0b46a'][i % 6])); const ns = r() < .5, L = (ns ? [...NS, 5, -5] : EW).filter(q => Math.abs(q) < 105); const c = L[Math.floor(r() * L.length)]; return { ns, c: c + (r() < .5 ? -1 : 1) * (Math.abs(c) === 5 && ns ? 0 : 1.78) + (Math.abs(c) === 5 && ns ? Math.sign(c) * 1.4 : 0), p: -95 + r() * 190, v: (.3 + r() * .5) * (r() < .5 ? -1 : 1), k: r() } })

// talent gondola: engineers commute between employers mid-air
const gA = new THREE.Vector3(-23.2, 12, 22.4), gB = new THREE.Vector3(23.2, 12, 22.4), cable = new THREE.QuadraticBezierCurve3(gA, new THREE.Vector3(0, 9.6, 22.4), gB)
const gond = new THREE.Group(); scene.add(gond)
for (const p of [gA, gB]) { const y = 0, k = new Kit(1).box(.7, 12 - y, .7, '#e9dcc4', 0, 0, 0).box(2.4, .4, .9, '#e58a4a', 0, 12 - y - .1, 0).build(); k.position.set(p.x, y, p.z); gond.add(k) }
gond.add(new THREE.Mesh(new THREE.TubeGeometry(cable, 30, .05, 5), new THREE.MeshStandardMaterial({ color: '#2b2740' })))
const cabins = [0, 1, 2].map(i => { const c = new Kit(1).box(.07, 1, .07, '#2b2740', 0, -1, 0).box(1.7, 1.2, 1.2, ['#e58a4a', '#46a596', '#8fa3cb'][i], 0, -2.2, 0).box(1.75, .5, 1.25, '#fbf3e4', 0, -1.75, 0).ball(.4, '#7fb77a', 0, -2.75, 0).build(); gond.add(c); return c })
const gsig = sign('Talent transfer', 4, .8, { bg: '#fbf3e4', fg: '#2b2740', both: true }); gsig.position.set(gA.x, 13.2, gA.z); gond.add(gsig)

// the forecast blimp. The forecast does not change.
const blimp = new THREE.Group(); { const e = new THREE.SphereGeometry(1, 24, 14); e.scale(5, 1.9, 1.9); const k = new Kit(1).add(e, '#f4e6cc', 0, 0, 0).box(1.8, .6, .8, '#2b2740', 0, -2.4, 0).box(1.5, 2.8, .15, '#e58a4a', -4.4, -1.4, 0).box(1.5, .15, 2.8, '#e58a4a', -4.4, 0, 0).build(); blimp.add(k); for (const s of [0, 1]) { const b = sign('AGI: 2 years away', 6, 1.35, { bg: '#2b2740', fg: '#ffd98a' }); b.position.z = s ? -1.9 : 1.9; b.rotation.y = s * Math.PI; blimp.add(b) } } scene.add(blimp)
// helicopter with one slung crate
const heli = new Kit(1).ball(.8, '#23272a', 0, 0, 0).box(2.2, .25, .25, '#23272a', -1.5, .1, 0).box(.12, .9, .4, '#8bc34a', -2.5, .1, 0).ball(.5, '#9fd4d8', .45, .05, 0).box(.03, 1.6, .03, '#222', 0, -2.2, 0).box(.9, .7, .9, '#8bc34a', 0, -2.9, 0).build(); const rotor = new Kit(1).box(4.2, .05, .24, '#d8d2c8', 0, .85, 0).box(.24, .05, 4.2, '#d8d2c8', 0, .85, 0).build(); heli.add(rotor); scene.add(heli)

// ---------- state
let T = 0, target = 0, shown = -1, intro = !calm, introT = 0, focus = null, night = 0, nightTo = 0, stopMotion = !calm, simT = 0, acc = 0, surge = 0, cam = null, hover = null
const ERAS = [[1971, 'Apricot orchards, as far as you can see. The land is worth what the fruit is worth.'], [1975, 'Two hobby projects move in. The farmers are not worried.'], [1993, 'Someone plants a graphics card.'], [1998, 'Search engines, stock options, parking lots.'], [2000.3, 'The bubble pops. The apricots come back.'], [2003, 'Everyone is moving fast. Things are breaking.'], [2008.3, 'Banks fall over. Campuses hand back the good lawn.'], [2010, 'Everything is an API. The orchard is parking.'], [2015, 'A small research non-profit moves in.'], [2017, 'Somebody publishes a paper about attention. Nobody pays any.'], [2021, 'A few people leave to worry about it professionally.'], [2022, 'Interest rates go up. Campuses shrink. The trees get a year off.'], [2022.92, 'The conveyor belt switches on.'], [2023, 'Every company is an AI company. Some of them already were.'], [2024, 'The engineers are now also software.'], [2026.6, 'One lot left. It could be yours.']].map(([y, s]) => [timeAt(y), s]).concat([[.95, matchMedia('(pointer: coarse)').matches ? 'Tap a building. Drag to move, pinch to zoom, twist to turn.' : 'Click a building. Drag to move, scroll to zoom, right-drag to turn.']])
const ISO = new THREE.Vector3(.4, .64, .8).normalize(), HOME_T = new THREE.Vector3(0, 0, 7)
const home = () => ({ p: ISO.clone().multiplyScalar(440 * fit).add(HOME_T), t: HOME_T.clone() })
function fly(to, dur = 1.5) { cam = { p0: camera.position.clone(), t0: controls.target.clone(), ...to, k: 0, dur: calm ? .01 : dur } }

function open(i) {
  const f = firms[i]; if (target < f.t + .01) target = Math.min(1, f.t + .03)
  endIntro(); focus = i; document.body.classList.add('open')
  $('est').textContent = f.id === 'yours' ? 'Est. any minute now' : `Est. ${Math.floor(f.year)}, ${f.p.district.name}`
  $('name').textContent = f.id === 'yours' ? $('startup').value.trim() || f.name : f.name; $('line').textContent = f.line; $('status').textContent = f.id === 'yours' ? funding() : f.status; $('act').textContent = f.verb; $('nameit').hidden = f.id !== 'yours'
  worth(); const c = $('card'); if (c.hidden) c.hidden = false
  const small = innerWidth < 700, g = f.land.goal(f.past.land(dateAt(Math.max(target, f.t)))), [bx, bz] = f.land.pose(g), [x0, z0, x1, z1] = f.land.rect(g), tgt = new THREE.Vector3(f.p.x + lerp(bx, (x0 + x1) / 2, .75), f.h * (small ? .1 : f.p.plot >= 2 ? .15 : .35), f.p.z + lerp(bz, (z0 + z1) / 2, .75))
  const dir = ISO, u = g / f.land.top, full = { 4: 2.35, 2: 1.95, 1: 1.2, .5: .85 }[f.p.plot], dist = (small ? 125 : 98) * lerp(Math.min(.95, full), full, u)
  const right = new THREE.Vector3(.8, 0, -.4).normalize(); if (!small) tgt.addScaledVector(right, dist * .04)
  fly({ p: tgt.clone().addScaledVector(dir, dist), t: tgt }, 1.3)
}
// the card and the hover label both follow the timeline
const priced = f => { const d = dateAt(Math.max(T, f.t)); return `${f.past.rough(d) ? 'roughly ' : ''}${money(f.past.value(d))} in ${Math.floor(d)}` }
function worth() { const f = firms[focus]; $('worth').hidden = !f || f.id === 'yours'; if (!f) return; const n = f.land.owned(Math.max(0, f.u)); $('worth').textContent = `Worth ${priced(f)}, on ${n < .95 ? `${Math.max(5, Math.round(n * 20) * 5)}% of a block` : `${n.toFixed(1).replace('.0', '')} block${n >= 1.05 ? 's' : ''}`}` }
const LEVELS = ['Pre-revenue. Pre-product. Pre-seed.', 'Seed round: $4M on a napkin.', 'Series A: $40M. You have a logo now.', 'Series B: $400M. You have a user now.', 'Series C: $3B. The user churned.', 'Series D: $12B. You are an infrastructure company.', 'Series E: $50B. You are a lab.', 'Series F: $200B. You are a utility.', 'Series G: $1T. Nobody remembers the product.']
const funding = () => LEVELS[firms.at(-1).o.level]
function act(i) {
  const f = firms[i], lv = f.o.level; f.act(); f.hop = 1; audio.pop(i)
  if (f.id === 'yours') { $('status').textContent = lv === 8 ? 'Down round. Back to the garage. It was about the journey.' : funding() }
  if (!f.found) { f.found = true; const n = firms.filter(f => f.found).length; $('found').textContent = n === N ? `All ${N} gags found. Go outside.` : `${n} of ${N} gags found` }
}
function close() { if (focus === null) return; focus = null; $('card').hidden = true; document.body.classList.remove('open'); fly(home()) }
function endIntro() { if (intro) { intro = false; controls.enabled = true } }
const visit = d => open(focus === null ? (d > 0 ? 0 : N - 1) : (focus + d + N) % N)

// ---------- controls
$('act').onclick = () => act(focus); $('next').onclick = () => visit(1); $('close').onclick = () => { close(); canvas.focus() }
$('t').oninput = e => { const was = intro; endIntro(); if (was) fly(home()); target = e.target.value / 1000 }
$('play').onclick = () => { focus = null; $('card').hidden = true; document.body.classList.remove('open'); cam = null; T = target = 0; introT = 0; intro = true }
$('night').onclick = e => { nightTo = 1 - nightTo; e.currentTarget.setAttribute('aria-pressed', !!nightTo); document.body.classList.toggle('night', !!nightTo) }
$('stop').onclick = e => { stopMotion = !stopMotion; e.currentTarget.setAttribute('aria-pressed', stopMotion) }; $('stop').setAttribute('aria-pressed', stopMotion)
$('sound').onclick = e => e.currentTarget.setAttribute('aria-pressed', audio.toggle())
$('startup').oninput = e => { const n = e.target.value.trim(); firms.at(-1).o.name(n); $('name').textContent = n || 'Your startup' }
addEventListener('keydown', e => { if (e.target.tagName === 'INPUT') return; if (e.key === 'ArrowRight') visit(1); else if (e.key === 'ArrowLeft') visit(-1); else if (e.key === 'Escape') close(); else if ((e.key === 'Enter' || e.key === ' ') && focus !== null && e.target === canvas) { e.preventDefault(); act(focus) } })
$('found').textContent = `0 of ${N} gags found`
firms.forEach(f => { const i = document.createElement('i'); i.style.left = `calc(11px + (100% - 22px) * ${f.t})`; $('ticks').append(i) })

const ray = new THREE.Raycaster(), m2 = new THREE.Vector2(), label = document.createElement('span'); label.hidden = true; $('labels').append(label)
const dam = new THREE.Mesh(new THREE.BoxGeometry(DC.w, DC.h, DC.d), new THREE.MeshBasicMaterial({ visible: false })); dam.position.set(0, DC.h / 2, DC.z); dam.userData.dam = true; scene.add(dam)
const pick = e => { m2.set(e.clientX / innerWidth * 2 - 1, 1 - e.clientY / innerHeight * 2); ray.setFromCamera(m2, camera); return ray.intersectObjects([...firms.filter(f => f.on).map(f => f.hit), dam])[0]?.object.userData }
let down = null
canvas.addEventListener('pointerdown', e => { down = [e.clientX, e.clientY]; if (cam && !intro) cam = null })
canvas.addEventListener('pointermove', e => { if (e.pointerType === 'touch' || e.buttons) return; const h = pick(e); hover = h?.i ?? null; canvas.classList.toggle('hot', !!h) })
canvas.addEventListener('pointerleave', () => { hover = null })
canvas.addEventListener('pointerup', e => {
  if (!down || Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 6) return
  if (intro) { endIntro(); target = 1; fly(home()); return }
  const h = pick(e); if (!h) return close()
  if (h.dam) { surge = 4; audio.whoosh(); return }
  if (focus !== h.i) open(h.i); act(h.i)
})

// ---------- simulation (runs at 12 fps when stop motion is on; the camera stays smooth)
const path = [[0, 170, [-30, 0, 30]], [.3, 230, [-20, 0, 8]], [.6, 260, [14, 0, 10]], [.8, 220, [2, 3, 0]], [.93, 170, [0, 7, -22]], [1, 0, null]]
function sim(dt, t) {
  T += clamp(target - T, -dt * 1.1, dt * 1.1)
  firms.forEach((f, i) => {
    const want = T >= f.t ? 1 : 0
    if (want && !f.on) { f.on = true; burst(f.group, 0, .5, 0, 26, ['#ffffff', '#e8e4da', '#ffd23e'], 1.3); audio.pop(i) }
    f.v += ((want - f.s) * 130 - f.v * 11) * Math.min(dt, .05); f.s += f.v * Math.min(dt, .05); if (!want && f.s < .02) { f.s = 0; f.v = 0; f.on = false }
    f.hop = Math.max(0, f.hop - dt * 2.4); const h = Math.sin(f.hop * Math.PI) * .08 + (hover === i ? .03 : 0), s = Math.max(.001, f.s)
    f.group.visible = f.on; f.group.scale.set(lerp(.8, 1, s) - h * .5, s + h, lerp(.8, 1, s) - h * .5); if (f.on) f.tick(dt, t)
  })
  let moved = false
  // companies ease towards the land they can afford; one that has just arrived simply starts there
  const settleLand = () => firms.forEach(f => { const u = f.on && f.u >= 0 ? f.u + clamp(f.goal - f.u, -dt * 2.4, dt * 2.4) : f.goal; if (Math.abs(u - f.u) > .0005) { setLand(f, u); moved = true } })
  if (Math.abs(T - shown) > .0005) {
    shown = T; const date = dateAt(T)
    firms.forEach(f => { f.goal = f.land.goal(f.past.land(date)) }); moved = true
    tmp.rotation.set(0, 0, 0)
    cities.forEach(({ own, m }) => { own.forEach((s, i) => { const k = clamp((T - s.t) / .03); tmp.position.set(s.x, s.y, s.z); tmp.rotation.set(0, s.a, 0); tmp.scale.set(s.w, k * (1 + Math.sin(k * 3.14) * .3) * s.w, s.w); if (!k) tmp.scale.setScalar(.0001); tmp.updateMatrix(); m.forEach(q => q.setMatrixAt(i, tmp.matrix)) }); m.forEach(q => q.instanceMatrix.needsUpdate = true) })
    const q = clamp((T - .84) / .15)
    cells.forEach((c, i) => { const k = ease(clamp(q * 2.2 - (c.x + 14) / 28 * 1.1)), a = i * 2.4; tmp.position.set(lerp(Math.sin(a), c.x, k), lerp(3, c.y, k) + Math.sin(k * 3.14) * 5, lerp(-19 + (i % 9), c.z, k) + Math.sin(k * 3.14) * 5); tmp.rotation.set((1 - k) * a, (1 - k) * a, 0); tmp.scale.setScalar(k ? 1 : .0001); tmp.updateMatrix(); title.setMatrixAt(i, tmp.matrix) }); title.instanceMatrix.needsUpdate = true
    $('t').value = T * 1000; $('year').textContent = Math.floor(date); $('year').style.left = `calc(11px + (100% - 22px) * ${T})`
    const e = ERAS.findLast(e => T >= e[0])[1]; if ($('era').textContent !== e) $('era').textContent = e
  }
  settleLand(); if (moved) { spots.forEach((s, i) => { const q = s.f, k = q ? T < q.t - .02 ? 1 : clamp(Math.max(q.rect[0] - s.x, s.x - q.rect[2], q.rect[1] - s.z, s.z - q.rect[3]) / .9 - .35) : clamp((s.gone - T) / .025); tmp.position.set(s.x, s.y, s.z); tmp.rotation.set((1 - k) * 1.2, s.a, 0); tmp.scale.setScalar(Math.max(.0001, s.s * k)); tmp.updateMatrix(); trees.setMatrixAt(i, tmp.matrix) }); trees.instanceMatrix.needsUpdate = true; if (focus !== null) worth() }
  // one slab per block bought; a new one comes up under the whole street at once, never part of the way across
  firms.forEach((f, i) => f.land.regions.forEach((full, j) => {
    const up = j ? clamp((f.u - j) * 6) : 1, n = i * 3 + j; if (!f.on || !up) { kerbs.setMatrixAt(n, hidden); lawns.setMatrixAt(n, hidden); return }
    const [a, b, c, d] = j ? full : f.land.rect(Math.min(1, f.u)), s = Math.max(.001, Math.min(1, f.s)), e = f.p.plot === .5 ? .55 : 1.1, w = c - a, l = d - b, y = (up - 1) * .2 + j * .003
    tmp.rotation.set(0, 0, 0); tmp.position.set(f.p.x + (a + c) / 2, y, f.p.z + (b + d) / 2); tmp.scale.set((w + e) * s, .132, (l + e) * s); tmp.updateMatrix(); kerbs.setMatrixAt(n, tmp.matrix); tmp.scale.set((w - .5) * s, .142, (l - .5) * s); tmp.updateMatrix(); lawns.setMatrixAt(n, tmp.matrix)
  })); kerbs.instanceMatrix.needsUpdate = lawns.instanceMatrix.needsUpdate = true
  lands = firms.filter(f => f.on && f.land.level(f.u) > 1).map(f => f.rect)
  // tokens: a trickle in 1993, a flood by 2026
  surge = Math.max(0, surge - dt); const flow = clamp((T - .05) / .7) ** 1.6, live = Math.floor(50 * (T > .06) + 1050 * flow), sp = 1 + flow * .6 + Math.min(surge, 1) * 3
  tk.forEach((p, i) => { p.s = (p.s + p.v * dt * sp) % 1; if (i >= live) return tokens.setMatrixAt(i, hidden); beltPos(p.s, p.l, tmp.position); tmp.position.y += Math.min(surge, 1) * Math.abs(Math.sin(t * 9 + p.a)) * .8; tmp.rotation.set(0, p.a, 0); tmp.scale.setScalar(1); tmp.updateMatrix(); tokens.setMatrixAt(i, tmp.matrix) }); tokens.instanceMatrix.needsUpdate = true
  tmp.scale.setScalar(1)
  const green = traffic.step(dt, t, lands), key = `${green.z}${green.x}`
  if (key !== lampState) { lampState = key; junctions.forEach((_, i) => { bulb.setColorAt(i * 2, col.set(green.z ? '#2fe07a' : '#ff3b2a')); bulb.setColorAt(i * 2 + 1, col.set(green.x ? '#2fe07a' : '#ff3b2a')) }); bulb.instanceColor.needsUpdate = true }
  traffic.cars.forEach((c, i) => { const m = i < 290 ? cars : vans, q = i < 290 ? i : i - 290; if ((i * 37 % 330) / 330 > .12 + T) return m.setMatrixAt(q, hidden); tmp.position.set(c.x, .02, c.z); tmp.rotation.set(0, c.a, 0); tmp.scale.setScalar(Math.max(.001, c.k)); tmp.updateMatrix(); m.setMatrixAt(q, tmp.matrix) }); cars.instanceMatrix.needsUpdate = vans.instanceMatrix.needsUpdate = true
  tmp.scale.setScalar(1)
  cranes.forEach(c => { c.g.visible = T > c.l.t + .02; c.tg.rotation.y = Math.sin(t * .22 + c.o) * 1.5 + c.o })
  for (let i = 0; i < 22; i++) { const q = (t * .07 + i / 11) % 1, b = i < 11; tmp.position.set((b ? 33.6 : 38.5) + q * 3 + Math.sin(i * 5) * .4, 8.6 + q * 9, (b ? -31.6 : -28.6) + Math.cos(i * 3) * .4); tmp.rotation.set(i, t * .1, 0); tmp.scale.setScalar(T < .1 ? .0001 : (.7 + q * 1.5) * Math.min(1, (1 - q) * 3)); tmp.updateMatrix(); steam.setMatrixAt(i, tmp.matrix) } steam.instanceMatrix.needsUpdate = true; tmp.scale.setScalar(1)
  ps.forEach((p, i) => { if (p.k > .06 + T) return people.setMatrixAt(i, hidden); p.p += p.v * dt; if (Math.abs(p.p) > 100) p.v *= -1; const px = p.ns ? p.c : p.p, pz = p.ns ? p.p : p.c; if (inDC(px, pz) || lands.some(q => px > q[0] && px < q[2] && pz > q[1] && pz < q[3])) return people.setMatrixAt(i, hidden); tmp.position.set(px, .02 + Math.abs(Math.sin(t * 7 + i)) * .08, pz); tmp.rotation.set(0, 0, Math.sin(t * 7 + i) * .08); tmp.updateMatrix(); people.setMatrixAt(i, tmp.matrix) }); people.instanceMatrix.needsUpdate = true
  parts.forEach((p, i) => { if (!p) return; p.l -= dt; if (p.l <= 0) { parts[i] = null; return P.setMatrixAt(i, hidden) } p.vy -= 13 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; tmp.position.set(p.x, p.y, p.z); tmp.rotation.set(p.r + t * 5, p.r, t * 4); tmp.scale.setScalar(Math.min(1, p.l * 1.5)); tmp.updateMatrix(); P.setMatrixAt(i, tmp.matrix) }); P.instanceMatrix.needsUpdate = true
  drops.forEach((d, i) => { if (!d) return; const p = firms[i].spot, fl = p.y; d.y = Math.max(fl, d.y - dt * 9); if (d.y === fl) { d.l -= dt * .7; if (d.l > .9 && d.l + dt * .7 >= 1) firms[i].hop = 1 } tmp.position.set(p.x, d.y, p.z + 1); tmp.rotation.set(0, Math.sin(t + i), d.y > fl ? Math.sin(t * 3 + i) * .15 : 0); tmp.scale.setScalar(Math.max(.001, Math.min(1, d.l * 3))); tmp.updateMatrix(); crates.setMatrixAt(i, tmp.matrix); if (d.l <= 0) { drops[i] = null; crates.setMatrixAt(i, hidden) } }); crates.instanceMatrix.needsUpdate = true
  gates.visible = T > .55; gond.visible = T > .4; cabins.forEach((c, i) => { const u = (t * .035 + i / 3) % 1; cable.getPoint(u < .5 ? u * 2 : 2 - u * 2, c.position); c.rotation.z = Math.sin(t * 1.5 + i) * .07 })
  blimp.visible = T > .45; { const a = t * .06 + 1.9; blimp.position.set(Math.cos(a) * 24, 25 + Math.sin(t * .6) * .4, -30 + Math.sin(a) * 6); blimp.rotation.y = -Math.cos(a) * .25 + (Math.sin(a) > 0 ? Math.PI : 0) }
  // delivery run: roof -> customer -> roof
  heli.visible = T > timeAt(2012); { const run = Math.floor(t / 11), u = (t % 11) / 11, live = firms.filter(f => f.on && f.id !== 'nvidia'), a = nv.spot, b = (live[run * 5 % live.length] || nv).spot, k = u < .42 ? ease(u / .42) : u < .55 ? 1 : 1 - ease((u - .55) / .45); const y0 = a.y + 2, y1 = b.y + 5; heli.position.set(lerp(a.x + 3, b.x, k), lerp(y0, y1, k) + Math.sin(k * 3.14) * 6 + Math.sin(t * 2) * .15, lerp(a.z - 2, b.z, k)); const w = Math.atan2(-(b.z - a.z), b.x - a.x) + (u > .5 ? Math.PI : 0); heli.rotation.set(0, w, k > 0 && k < 1 ? -.13 : 0); heli.children[0].visible = true; rotor.rotation.y = t * 21 }
}

const dayC = new THREE.Color('#8fd3f5'), nightC = new THREE.Color('#1c2342'), sunD = new THREE.Color('#fff0d2'), sunN = new THREE.Color('#7f94e0')
function light() {
  const n = ease(night); scene.background.lerpColors(dayC, nightC, n); scene.fog.color.copy(scene.background); sun.color.lerpColors(sunD, sunN, n); sun.intensity = lerp(2.7, .75, n); sky.intensity = lerp(2.1, .6, n)
  mats.lit.emissiveIntensity = n * .85; queueMicrotask(() => grown.forEach(([m, src]) => m.emissiveIntensity = src.emissiveIntensity)); mats.glow.emissiveIntensity = lerp(.05, .75, n); signMats.forEach(m => m.emissiveIntensity = lerp(.12, .7, n)); title.material.emissiveIntensity = lerp(.25, 1.1, n); tokens.material.emissiveIntensity = lerp(.12, .8, n)
}
const clock = new THREE.Clock(), INTRO = 30
let nightWas = -1
if (calm) { T = target = 1; firms.forEach(f => { f.s = 1; f.on = true }) }
{ const h = home(); camera.position.copy(h.p); controls.target.copy(h.t) }
function frame() {
  const raw = clock.getDelta(), dt = Math.min(raw, .1)
  // drop resolution on slower GPUs instead of dropping frames (long gaps are a hidden tab, not a slow one)
  if (raw < .25) { slow = raw > .024 ? slow + 1 : Math.max(0, slow - 2); if (slow > 45 && quality > .5) { quality -= .17; slow = 0; resize() } }
   audio.tick(); scene.fog.near = 1200 * fit; scene.fog.far = 2600 * fit
  if (intro) {
    introT += dt / INTRO; target = clamp(introT * 1.06); controls.enabled = false
    const u = clamp(introT); let i = path.findIndex(p => p[0] >= u); i = Math.max(1, i); const a = path[i - 1], b = path[i], k = ease((u - a[0]) / (b[0] - a[0])), h = home(), at = q => q[2] ? new THREE.Vector3(...q[2]) : h.t
    controls.target.lerpVectors(at(a), at(b), k); camera.position.copy(ISO).multiplyScalar(lerp(a[1] || 440, b[1] || 440, k) * fit).add(controls.target); camera.lookAt(controls.target); if (introT >= 1) { target = 1; endIntro() }
  } else {
    if (cam) { cam.k = Math.min(1, cam.k + dt / cam.dur); const k = 1 - (1 - cam.k) ** 3; camera.position.lerpVectors(cam.p0, cam.p, k); controls.target.lerpVectors(cam.t0, cam.t, k); if (cam.k === 1) cam = null }
    controls.maxDistance = (focus === null ? 440 : 270) * fit; controls.update()
    // panning stops well before the last block; the offset moves with it, so the angle never jumps
    if (!cam) { const c = controls.target, room = Math.max(0, 440 - camera.position.distanceTo(c)) * .2, x = clamp(c.x, -80 - room, 62 + room), z = clamp(c.z, -42 - room, 72 + room); camera.position.x += x - c.x; camera.position.z += z - c.z; camera.position.y -= c.y * (focus === null ? 1 : 0); c.set(x, focus === null ? 0 : c.y, z) }
  }
  acc += dt; const st = stopMotion ? 1 / 12 : 0; if (acc >= st) { simT += acc; sim(acc, simT); acc = 0 }
  if (night !== nightTo) night = calm ? nightTo : clamp(night + Math.sign(nightTo - night) * dt * 1.2); if (night !== nightWas) { nightWas = night; light() }
  if (hover !== null && firms[hover].on && focus !== hover) { const f = firms[hover]; v3.copy(f.spot); v3.y += 2; v3.project(camera); label.hidden = false; label.textContent = f.id === 'yours' ? $('startup').value.trim() || f.name : `${f.name}, ${priced(f)}`; label.style.transform = `translate(${(v3.x * .5 + .5) * innerWidth}px,${(.5 - v3.y * .5) * innerHeight}px) translate(-50%,-100%)` } else label.hidden = true
  composer.render()
}
renderer.setAnimationLoop(frame)
if (import.meta.env.DEV) window.valley = { firms, open, act, close, renderer, camera, controls, jump(t) { endIntro(); cam = null; T = target = t; const h = home(); camera.position.copy(h.p); controls.target.copy(h.t); for (let i = 0; i < 40; i++) { simT += .05; sim(.05, simT) } }, step(n = 40) { for (let i = 0; i < n; i++) { simT += .05; sim(.05, simT) } composer.render() }, frame }
