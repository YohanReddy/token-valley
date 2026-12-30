import '@fontsource-variable/bricolage-grotesque'
import { step, breathe } from './boot.ts'
import * as THREE from 'three'
import type { Ctx, Firm } from './types.ts'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js'
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js'
import { ShaderPass } from 'three/examples/jsm/postprocessing/ShaderPass.js'
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js'
import { rng, Kit, mat, sign, signMats, shared } from './kit.ts'
import * as PT from './parts.ts'
import * as M from './mascots.ts'
import { buildCity, buildTitle, buildBelt, buildRail, furniture, gateways, makeTraffic, beltPos, crane, Lots, BLOCKS, PARKS, WORKS, COLS, ROWS, NS, EW, SITE, SITE_C, RAIL, inSite, TITLE_H } from './city.ts'
import { GIANTS } from './hq1.ts'
import { LABS } from './hq2.ts'
import { DEVS } from './hq3.ts'
import { AOPass } from './ao.ts'
import { plotOf, landOf, inSuper, taken } from './layout.ts'
import { campus } from './yards.ts'
import { history, dateAt, timeAt, money, UNPRICED } from './history.ts'
import { audio } from './audio.ts'
import { hud } from './hud.ts'

type V3 = [number, number, number]
interface Saved { seen?: boolean; stop?: boolean; sound?: boolean; found?: string[]; name?: string; level?: number }
interface Flight { p0: THREE.Vector3; t0: THREE.Vector3; p: THREE.Vector3; t: THREE.Vector3; k: number; dur: number } // the camera on its way somewhere
interface Tree { x: number; y: number; z: number; gone?: number; s: number; a: number; f?: Firm }
interface Lot { x: number; y: number; z: number; t: number; k: number; a: number; w: number }
interface Particle { x: number; y: number; z: number; vx: number; vy: number; vz: number; l: number; r: number }
declare global { interface Window { valley?: unknown } } // a handle for poking at the city in development
const $ = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T
const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a: number, b: number, t: number) => a + (b - a) * t, ease = (x: number) => x * x * (3 - 2 * x)
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches
// what this visitor has done so far. Private windows may refuse to store anything; the valley works without it
const saved: Saved = (() => { try { return JSON.parse(localStorage.getItem('tokenvalley')!) || {} } catch { return {} } })()
const keep = (o: Saved) => { Object.assign(saved, o); try { localStorage.setItem('tokenvalley', JSON.stringify(saved)) } catch { /* fine */ } }
await Promise.race([document.fonts.load('700 40px "Bricolage Grotesque Variable"'), new Promise(r => setTimeout(r, 2500))])
await step(.26, 'Planting the orchards…')

// ---------- renderer
const canvas = $<HTMLCanvasElement>('c')
let renderer: THREE.WebGLRenderer
try { renderer = new THREE.WebGLRenderer({ canvas, powerPreference: 'high-performance' }) }
catch (e) { $('loadmsg').textContent = 'This needs WebGL. Turn on hardware acceleration in your browser and reload.'; throw e }
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap
renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 1
const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(12, 1, 30, 1600)
scene.background = new THREE.Color(); scene.fog = new THREE.Fog(0, 130, 300)
const sun = new THREE.DirectionalLight(0xffe0b0, 3.2); sun.position.set(-128, 142, 74); sun.castShadow = true
Object.assign(sun.shadow.camera, { left: -125, right: 125, top: 112, bottom: -100, near: 1, far: 460 }); sun.shadow.bias = -.0004; sun.shadow.normalBias = .05; sun.shadow.radius = 1.6
renderer.shadowMap.autoUpdate = false
const sky = new THREE.HemisphereLight(0xcfe2f5, 0x8f8a66, 1); scene.add(sun, sky)
// a painted sky for glass and metal to reflect
{ const e = new THREE.Scene(), q = new THREE.Mesh(new THREE.SphereGeometry(50, 32, 24), new THREE.ShaderMaterial({ side: THREE.BackSide, vertexShader: 'varying vec3 p;void main(){p=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `varying vec3 p;void main(){float h=p.y;vec3 c=h>0.?mix(vec3(.95,.93,.86),vec3(.36,.6,.92),pow(h,.55)):mix(vec3(.62,.6,.52),vec3(.2,.22,.2),pow(-h,.5));float k=sin(p.x*7.+p.z*3.)*sin(p.z*6.-p.x*2.+1.)*smoothstep(.05,.3,h)*smoothstep(.95,.5,h);c+=vec3(.7)*smoothstep(.25,.8,k);c+=vec3(5.,4.2,3.)*smoothstep(.97,.995,dot(p,normalize(vec3(-.62,.68,.36))));gl_FragColor=vec4(c,1.);}` })); e.add(q); const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromScene(e, 0, .1, 100).texture }
const controls = new OrbitControls(camera, canvas)
Object.assign(controls, { enableDamping: true, dampingFactor: .07, minDistance: 55, maxDistance: 440, maxPolarAngle: .97, minPolarAngle: .62, minAzimuthAngle: -.25, maxAzimuthAngle: 1.15, enablePan: true, screenSpacePanning: false, rotateSpeed: .55, mouseButtons: { LEFT: THREE.MOUSE.PAN, MIDDLE: THREE.MOUSE.DOLLY, RIGHT: THREE.MOUSE.ROTATE }, touches: { ONE: THREE.TOUCH.PAN, TWO: THREE.TOUCH.DOLLY_ROTATE } })

const composer = new EffectComposer(renderer, new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: 4, depthTexture: new THREE.DepthTexture(4, 4) }))
composer.addPass(new RenderPass(scene, camera)); const ao = new AOPass(camera); composer.addPass(ao)
// tilt-shift: sells the scale. Sharp band through the middle, soft at top and bottom.
const tilt = (d: string) => new ShaderPass({ uniforms: { tDiffuse: { value: null }, px: { value: new THREE.Vector2() } }, vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `varying vec2 v;uniform sampler2D tDiffuse;uniform vec2 px;void main(){float b=smoothstep(.42,.66,abs(v.y-.54))*1.3;vec4 s=texture2D(tDiffuse,v)*.2;float w=.2;for(float i=1.;i<5.;i++){float k=.2*exp(-i*i*.12);vec2 o=${d}*px*i*b;s+=(texture2D(tDiffuse,v+o)+texture2D(tDiffuse,v-o))*k;w+=2.*k;}gl_FragColor=s/w;}` })
const tx = tilt('vec2(1.,0.)'), ty = tilt('vec2(0.,1.)'); composer.addPass(tx); composer.addPass(ty); composer.addPass(new OutputPass())
const HOME_D = 330
let fit = 1, far = 1
// Four levels of finish. Phones start on the second; anything that cannot keep up moves down until it can.
const TIERS = [{ res: 1, shadow: 4096, aa: 4, hz: 30, sim: 0 }, { res: .87, shadow: 2048, aa: 4, hz: 30, sim: 0 }, { res: .75, shadow: 2048, aa: 2, hz: 15, sim: 1 / 30, flat: true }, { res: .6, shadow: 1024, aa: 0, hz: 8, sim: 1 / 24, flat: true, bare: true }]
const BEST = matchMedia('(pointer: coarse)').matches ? 1 : 0
let tier = BEST
function finish(n: number) {
  tier = n; const q = TIERS[n], s = sun.shadow
  s.mapSize.set(q.shadow, q.shadow); if (s.map) { s.map.dispose(); s.map = null } renderer.shadowMap.needsUpdate = true
  for (const t of [composer.renderTarget1, composer.renderTarget2]) if (t.samples !== q.aa) { t.samples = q.aa; t.dispose() }
  tx.enabled = ty.enabled = !q.flat; ao.enabled = !q.bare; resize()
}
// Judged on the median of about a second of frames, so one hiccup changes nothing. If the lowest level is no faster than
// the first, the browser is holding the frame rate down (battery saver, background window), so the good picture comes back.
let times: number[] = [], spent = 0, wait = 1, before = 0, settled = false
function pace(raw: number) {
  if (settled || raw > 1) return
  times.push(raw); spent += raw; if (times.length < 12 || spent < .9) return
  const m = times.sort((a, b) => a - b)[times.length >> 1]; times = []; spent = 0
  if (wait) return void wait--; if (m < .024) return
  before ||= m
  if (tier < TIERS.length - 1) { finish(tier + 1); wait = 1 } else { settled = true; if (m > before * .85) finish(BEST) }
}
function resize() {
  const w = innerWidth, h = innerHeight, d = Math.max(Math.min(devicePixelRatio, 1.5) * TIERS[tier].res, .75)
  renderer.setPixelRatio(d); renderer.setSize(w, h, false); composer.setPixelRatio(d); composer.setSize(w, h)
  camera.aspect = w / h; camera.updateProjectionMatrix(); tx.uniforms.px.value.set(1 / w, 1 / h); ty.uniforms.px.value.set(1 / w, 1 / h)
  fit = clamp(1.45 / camera.aspect, 1, 1.25); far = clamp(1.4 / camera.aspect, 1, 1.9); controls.maxDistance = Math.max(440 * fit, HOME_D * far)
}
finish(BEST); addEventListener('resize', () => { resize(); if (!focus && !intro) fly(home()) })

// ---------- world
const town = buildCity(scene); await breathe(.32); const belt = buildBelt(scene), { line, train } = buildRail(scene), street = furniture(scene); await step(.38, 'Raising the letters…'); const title = buildTitle(scene, (x, z, h) => crane(scene, x, z, h)); const gates = gateways(); scene.add(gates); await step(.45, 'Moving the companies in…')
const COMPANIES = [...GIANTS, ...LABS, ...DEVS].sort((a, b) => a.year - b.year)
// companies founded in the same year arrive one after another within it
const N = COMPANIES.length, born = COMPANIES.map((c, i) => { const y = Math.floor(c.year), same = COMPANIES.filter(q => Math.floor(q.year) === y); return y + (c.id === 'yours' ? .7 : .05 + .85 * same.indexOf(c) / same.length) })
const tmp = new THREE.Object3D(), v3 = new THREE.Vector3(), col = new THREE.Color(), r = rng(2026)
const m4 = new THREE.Matrix4(), hidden = new THREE.Matrix4().makeScale(0, 0, 0)
const inst = <M extends THREE.Material>(geo: THREE.BufferGeometry, mat: M, n: number, shadow = true) => { const m = new THREE.InstancedMesh(geo, mat, n); m.castShadow = shadow; m.receiveShadow = true; m.frustumCulled = false; scene.add(m); return m }

// particles
const P = inst(new THREE.BoxGeometry(.28, .28, .28), new THREE.MeshStandardMaterial({ roughness: .7 }), 500, false), parts: (Particle | null)[] = []
for (let i = 0; i < 500; i++) P.setMatrixAt(i, hidden), P.setColorAt(i, col.set('#fff'))
let pi = 0
function burst(g: THREE.Object3D, x: number, y: number, z: number, n: number, colors: string[], power = 1) {
  g.localToWorld(v3.set(x, y, z))
  for (let i = 0; i < n; i++) { const a = Math.random() * 6.28, s = (1.5 + Math.random() * 3.5) * power, k = pi++ % 500; parts[k] = { x: v3.x, y: v3.y, z: v3.z, vx: Math.cos(a) * s, vz: Math.sin(a) * s, vy: (3 + Math.random() * 6) * Math.min(power, 1.1), l: 1.5, r: Math.random() * 6 }; P.setColorAt(k, col.set(colors[i % colors.length])) }
  P.instanceColor!.needsUpdate = true
}

// GPU crates on parachutes
const crate = new Kit(8).box(1.1, .9, 1.1, '#76b900', 0, 0, 0).box(1.16, .14, 1.16, '#1d2023', 0, .38, 0).rod([.5, .9, .5], [1, 2.4, .6], .02, '#eee').rod([-.5, .9, .5], [-1, 2.4, .6], .02, '#eee').rod([.5, .9, -.5], [1, 2.4, -.6], .02, '#eee').rod([-.5, .9, -.5], [-1, 2.4, -.6], .02, '#eee').dome(1.35, '#f7f3e8', 0, 2.3, 0); crate.logo('nvidia-color', .4, .04, '#ffffff', 0, .5, .56)
const crates = inst(crate.geo(), mat, N), drops: ({ y: number; l: number } | null)[] = []
for (let i = 0; i < N; i++) crates.setMatrixAt(i, hidden)
const ctx: Ctx = { burst, riff: audio.riff, honk: audio.honk, ring: audio.ring, whoosh: audio.whoosh, airdrop() { firms.forEach((f, i) => { if (f.on && f.id !== 'nvidia') drops[i] = { y: 26 + i * 1.6, l: 1 } }) } }

// the part of a building that touches the ground, at scale 1
function footprint(o: THREE.Object3D) {
  const b = [9, 9, -9, -9], v = new THREE.Vector3(); o.updateMatrixWorld(true)
  o.traverse(q => { const m = q as THREE.InstancedMesh<THREE.BufferGeometry, THREE.Material>, a = m.geometry?.attributes.position; if (!a || m.isInstancedMesh || m.material.transparent) return; for (let i = 0; i < a.count; i++) { v.fromBufferAttribute(a, i).applyMatrix4(m.matrixWorld); if (v.y < 1.6) { b[0] = Math.min(b[0], v.x); b[1] = Math.min(b[1], v.z); b[2] = Math.max(b[2], v.x); b[3] = Math.max(b[3], v.z) } } })
  return b
}
const firms: Firm[] = []
for (const [i, c] of COMPANIES.entries()) {
  await breathe(.45 + .4 * i / N)
  const o = c.make(ctx), p = plotOf(c.id), land = landOf(p, footprint(o.group)), yard = campus(i, c.id, p, land), g = new THREE.Group(), body = o.group, top = c.h * p.s
  g.position.set(p.x, .02, p.z); g.add(yard.group); body.scale.setScalar(p.s); body.position.set(p.at[0], .15, p.at[1])
  g.add(body)
  const tall = p.plot >= 2 ? 5 : top, hit = new THREE.Mesh(new THREE.BoxGeometry(p.w, tall, p.d), new THREE.MeshBasicMaterial({ visible: false })); hit.userData.i = i; g.add(hit)
  g.visible = false; scene.add(g)
  firms.push({ ...c, tick: (dt, t) => { o.tick(dt, t); yard.tick(t) }, act: o.act, h: top, top, p, o, group: g, spot: new THREE.Vector3(p.x + body.position.x, top, p.z + body.position.z), hit, tall, land, yard, body, past: history(c.id, born[i], p.value, p.plot), t: timeAt(born[i]), u: -1, goal: 0, rect: [0, 0, 0, 0], s: 0, v: 0, on: false, hop: 0, found: false })
}
await step(.86, 'Letting the traffic out…')

// apricot orchard: rows of trees that lose the argument with real estate
const tree = PT.tree(new Kit(6), 0, 0, 1, 0, '#6ba53f'); for (let i = 0; i < 9; i++) tree.ball(.1, '#ff9a2e', Math.cos(i * 2.4) * .82, .95 + (i % 4) * .28, Math.sin(i * 2.4) * .82, { detail: 0 })
const spots: Tree[] = [], lots: Lot[] = []
for (const x of COLS) for (const z of ROWS) {
  if (inSuper(x, z)) continue
  const site = inSite(x, z), who = !site && taken(x, z), f = who && firms.find(f => f.id === who[0]), far = Math.abs(x) > 106 || z < -80 || z > 100, open = r()
  // unclaimed land is a mix of orchard, parks and ordinary city
  const orchard = !f && !site && Math.abs(x) < 150 && z > -135 && open < (far ? .36 : .1), t = f ? f.t : orchard ? 9 : .08 + r() * .74, n = lots.length, kind = n % 11 === 5 ? 7 : open > (far ? .82 : .5) ? WORKS[n % WORKS.length] : PARKS[n % 3]
  if (!f && !orchard && !site) lots.push({ x, y: 0, z, t, k: kind, a: Math.floor(r() * 2) * Math.PI / 2, w: 1 })
  if (Math.abs(x) > 150 || z < -135) continue
  for (let a = 0; a < 4; a++) for (let b = 0; b < 4; b++) {
    const sx = x - 5.4 + a * 3.6, sz = z - 5.4 + b * 3.6, grove = f && !firms.some(q => Math.abs(q.p.x - sx) < q.p.w / 2 + .3 && Math.abs(q.p.z - sz) < q.p.d / 2)
    if (site && Math.abs(sx - 11) < 9 && Math.abs(sz + 38) < 7) continue
    spots.push({ x: sx + r() * .4, y: .1, z: sz + r() * .4, gone: grove ? 9 : site ? .825 : t - .02, s: 1.05 + r() * .4, a: r() * 6 })
  }
}
// campuses start out as ordinary orchard blocks with streets between them
for (const f of firms) if (f.p.plot >= 2) for (const x of f.p.plot === 4 ? [-10, 10] : [0]) for (const z of [-10, 10]) for (let a = 0; a < 4; a++) for (let b = 0; b < 4; b++) spots.push({ x: f.p.x + x - 5.7 + a * 3.8 + r() * .4, y: .1, z: f.p.z + z - 5.7 + b * 3.8 + r() * .4, s: 1.05 + r() * .45, a: r() * 6 })
// trees on a company's plot come down when it owns that ground, and grow back when it does not
for (const s of spots) if (s.gone !== 9) { const f = firms.find(f => Math.abs(s.x - f.p.x) < f.p.w / 2 + .3 && Math.abs(s.z - f.p.z) < f.p.d / 2); if (f) s.f = f }
// the land itself: up to three slabs each, one per purchase
const land = new Lots(scene, N * 3, .022, 1.9)
let lands: number[][] = [], paved = false, sold = false
function setLand(f: Firm, u: number) {
  f.u = u; const [bx, bz, k] = f.land.pose(u), q = k / f.p.s; f.body.scale.setScalar(k); f.body.position.set(bx, .15, bz); f.h = f.top * q; f.spot.set(f.p.x + bx, f.h, f.p.z + bz); f.yard.grow(u)
  const [x0, z0, x1, z1] = f.land.rect(u); f.rect = [f.p.x + x0, f.p.z + z0, f.p.x + x1, f.p.z + z1]
  const tall = f.p.plot >= 2 ? Math.max(5, f.h * (1 - u / f.land.top)) : f.h; f.hit.scale.set((x1 - x0) / f.p.w, tall / f.tall, (z1 - z0) / f.p.d); f.hit.position.set((x0 + x1) / 2, tall / 2, (z0 + z1) / 2)
}
for (let z = -70; z > -135; z -= 20) for (let a = 0; a < 8; a++) spots.push({ x: (a % 2 ? 2 : -2) + r() * .5, y: .1, z: z - 6 + (a >> 1) * 4, gone: 9, s: 1 + r() * .3, a: r() * 6 })
// scenery keeps its own list of matrices and only sends the GPU what the camera can see
const frus = new THREE.Frustum(), ball = new THREE.Sphere(), pools: Pool[] = []
class Pool {
  m: THREE.InstancedMesh; items: { x: number; z: number }[]; rad: number; mx: THREE.Matrix4[]; on: boolean[]
  constructor(geo: THREE.BufferGeometry, items: Pool['items'], rad: number) { this.m = inst(geo, mat, Math.max(1, items.length)); this.items = items; this.rad = rad; this.mx = items.map(() => new THREE.Matrix4()); this.on = items.map(() => false); pools.push(this) }
  set(i: number, on: boolean) { this.on[i] = on; if (on) this.mx[i].copy(tmp.matrix) }
  cull() { let n = 0; ball.radius = this.rad; const thin = TIERS[tier].bare && this === trees; this.items.forEach((s, i) => { if (!this.on[i] || thin && i % 3 === 0) return; ball.center.set(s.x, 3, s.z); if (frus.intersectsSphere(ball)) this.m.setMatrixAt(n++, this.mx[i]) }); this.m.count = n; this.m.instanceMatrix.needsUpdate = true }
}
// a campus off screen should not cost anything either, including in the shadow map. The margin leaves room for its shadow
const reach = firms.map(f => Math.hypot(f.p.w, f.p.d) / 2 + f.top * 1.1 + 2)
function look() {
  camera.updateMatrixWorld(); frus.setFromProjectionMatrix(m4.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse))
  firms.forEach((f, i) => { ball.center.set(f.p.x, 2, f.p.z); ball.radius = reach[i]; const v = f.on && frus.intersectsSphere(ball); if (v !== f.group.visible) { f.group.visible = v; renderer.shadowMap.needsUpdate = true } })
}
const inView = (x: number, z: number, r: number) => { ball.center.set(x, 1, z); ball.radius = r; return frus.intersectsSphere(ball) }
const trees = new Pool(tree.geo(), spots, 9)
const cities = BLOCKS.map((f, k) => { const own = lots.filter(p => p.k === k), kit = new Kit(40 + k); f(kit); return { own, m: new Pool(kit.geo(), own, 22) } })
// tower cranes over every building site
const cranes = lots.filter(l => l.k === 7 && Math.abs(l.x) < 130 && Math.abs(l.z) < 110).map(l => ({ ...crane(scene, l.x + 4.6, l.z + (l.a ? -5 : 5.4), 12 + r() * 4), l }))
const nv = firms.find(f => f.id === 'nvidia')!
const tokens = inst(new THREE.CylinderGeometry(.27, .27, .12, 12), new THREE.MeshStandardMaterial({ roughness: .3, metalness: .45, emissive: '#ffab2e', emissiveIntensity: .12 }), 1100)
const tk = [...Array(1100)].map((_, i) => { tokens.setColorAt(i, col.set(['#ffc21a', '#ffc21a', '#ff8a1f', '#fff3c4'][i % 4])); return { s: r(), l: r() * 2 - 1, v: .026 + r() * .015, a: r() * 6 } })

// cars, vans, lorries, robotaxis, buses
const veh: [(k: Kit) => unknown, number][] = [[fn => PT.carBody(fn, '#ffffff', 0), 150], [fn => PT.carBody(fn, '#ffffff', 1), 80], [fn => PT.van(fn, '#ffffff', 0, 0, 0, 0), 34], [fn => PT.robotaxi(fn, 0, 0, 0, 0), 40], [fn => fn.at(0, 0, 0, 0, () => PT.truck(fn, 0, 0, 0, '#2b2f35', '#f4f3ef', q => { q.logo('nvidia-color', .56, .03, '#76b900', -.95, .06, 0); q.logo('nvidia-text', .36, .03, '#16181a', .35, .16, 0, { max: 1.7 }) }, 0), .86), 14], [fn => fn.at(0, 0, 0, 0, () => PT.truck(fn, 0, 0, 0, '#232f3e', '#2f9fd6', q => q.logo('aws', .7, .03, '#ffffff', 0, .05, 0), 0), .86), 12]]
const VN = veh.reduce((a, v) => a + v[1], 0), traffic = makeTraffic(VN), carC = ['#f4f2ec', '#c8372b', '#f4f2ec', '#e3a91c', '#2f66b0', '#50565f', '#d9d6cc', '#2f7d5c', '#23272d'], vm = veh.map(([fn, n], j) => { const k = new Kit(1); fn(k); const m = inst(k.geo(), mat, n); if (j < 3) { m.userData.paint = [...Array(n)].map((_, i) => new THREE.Color(j === 2 ? ['#e3a91c', '#7a4a3a', '#f4f2ec', '#2f66b0'][i % 4] : carC[i % 9])); m.userData.paint.forEach((c: THREE.Color, i: number) => m.setColorAt(i, c)) } return m })
const seat: [number, number][] = []; veh.forEach(([, n], j) => { for (let i = 0; i < n; i++) seat.push([j, i]) }); for (let i = seat.length; i-- > 1;) { const j = Math.floor(r() * (i + 1)); [seat[i], seat[j]] = [seat[j], seat[i]] }
// one lamp cluster per junction arm, recoloured as the phase changes
const junctions = NS.flatMap(x => EW.map(z => [x, z])).filter(([x, z]) => Math.abs(x) < 110 && Math.abs(z) < 105 && !inSite(x, z, 3) && !inSuper(x, z, 1))
const post = inst(new Kit(1).cyl(.04, .05, 2, '#3b3f47', 0, 0, 0, { seg: 5 }).box(.22, .6, .22, '#23262c', 0, 1.9, 0).geo(), mat, junctions.length * 2), bulb = inst(new THREE.BoxGeometry(.26, .17, .26), new THREE.MeshBasicMaterial(), junctions.length * 2, false)
junctions.forEach(([x, z], i) => [[2.75, 2.75], [-2.75, -2.75]].forEach(([a, b], j) => { tmp.rotation.set(0, 0, 0); tmp.scale.setScalar(1); tmp.position.set(x + a, 0, z + b); tmp.updateMatrix(); post.setMatrixAt(i * 2 + j, tmp.matrix); tmp.position.y = j ? 2.35 : 2.05; tmp.updateMatrix(); bulb.setMatrixAt(i * 2 + j, tmp.matrix) }))
let lampState = ''
// people come in six outfits; colour tints only the coat because everything else is already dark
const guys = [0, 1, 2, 3, 4, 5].map(i => { const k = new Kit(20 + i); PT.person(k, 0, 0, ['#39424f', '#c4523f', '#4a8f7d', '#efe9dc', '#6d82b8', '#d9a441'][i], 0, 0); return inst(k.geo(), mat, 90) }), PN = 540
const ps = [...Array(PN)].map(() => { const ns = r() < .5, L = (ns ? [...NS, 7, -7] : EW).filter(q => Math.abs(q) < 125), c = L[Math.floor(r() * L.length)], av = ns && Math.abs(c) === 7; return { ns, c: c + (av ? (r() - .5) * .7 : (r() < .5 ? -1 : 1) * (2.2 + r() * .5)), p: -105 + r() * 215, v: (.35 + r() * .5) * (r() < .5 ? -1 : 1), k: r() } })
// product mascots on their lunch break
const walkers = ([[k => M.clawd(k), .5, 3], [k => M.octocat(k), .5], [k => M.android(k), .5], [k => M.huggy(k), .5], [k => M.kiro(k), .5], [k => M.humanoid(k), .75, 3], [k => M.devin(k), .9, 2], [k => M.tanuki(k), .36], [k => M.bits(k), .5], [k => M.dino(k), .45], [k => M.astro(k), .5]] as [(k: Kit) => Kit, number, number?][]).flatMap(([fn, s, n = 1]) => { const k = new Kit(3); fn(k); const geo = k.geo(); return [...Array(n)].map(() => { const m = new THREE.Mesh(geo, mat); m.castShadow = true; m.scale.setScalar(s); scene.add(m); const ns = r() < .5, L = (ns ? NS : EW).filter(q => Math.abs(q) < 80), c = L[Math.floor(r() * L.length)]; return { m, ns, c: c + (r() < .5 ? -1 : 1) * 2.5, p: -60 + r() * 140, v: (.7 + r() * .5) * (r() < .5 ? -1 : 1), o: r() * 6 } }) })
// gulls
const gull = new Kit(1).plate([[0, 0], [.9, .28], [1.5, .1], [.8, .12], [0, -.12], [-.8, .12], [-1.5, .1], [-.9, .28]], .3, '#ffffff', 0, 0, -.15).box(.14, .12, .8, '#f1efe8', 0, -.1, 0).geo(), birds = inst(gull, mat, 26)

// talent gondola: engineers commute between employers mid-air
const gA = new THREE.Vector3(-23.2, 12, 22.4), gB = new THREE.Vector3(23.2, 12, 22.4), cable = new THREE.QuadraticBezierCurve3(gA, new THREE.Vector3(0, 9.6, 22.4), gB)
const gond = new THREE.Group(); scene.add(gond)
for (const p of [gA, gB]) { const y = 0, k = new Kit(1).cyl(.16, .3, 12, '#d9d5ca', 0, 0, 0, { seg: 10, t: 'conc' }).box(1.7, .26, .5, '#c8372b', 0, 11.9, 0).cyl(.3, .3, .1, '#4b5058', .7, 11.8, .3, { rx: Math.PI / 2 }).build(); k.position.set(p.x, y, p.z); gond.add(k) }
gond.add(new THREE.Mesh(new THREE.TubeGeometry(cable, 30, .05, 5), new THREE.MeshStandardMaterial({ color: '#2b2740' })))
const cabins = [0, 1, 2].map(i => { const c = new Kit(1).box(.07, 1, .07, '#2b2740', 0, -1, 0).box(1.7, 1.2, 1.2, ['#e58a4a', '#46a596', '#8fa3cb'][i], 0, -2.2, 0).box(1.75, .5, 1.25, '#fbf3e4', 0, -1.75, 0).ball(.4, '#7fb77a', 0, -2.75, 0).build(); gond.add(c); return c })
const gsig = sign('Talent transfer', 4, .8, { bg: '#fbf3e4', fg: '#2b2740', both: true }); gsig.position.set(gA.x, 13.2, gA.z); gond.add(gsig)

// the forecast blimp. The forecast does not change.
const blimp = new THREE.Group(); { const e = new THREE.SphereGeometry(1, 24, 14); e.scale(5, 1.9, 1.9); const k = new Kit(1).add(e, '#f4e6cc', 0, 0, 0).box(1.8, .6, .8, '#2b2740', 0, -2.4, 0).box(1.5, 2.8, .15, '#e58a4a', -4.4, -1.4, 0).box(1.5, .15, 2.8, '#e58a4a', -4.4, 0, 0).build(); blimp.add(k); for (const s of [0, 1]) { const b = sign('AGI: 2 years away', 6, 1.35, { bg: '#2b2740', fg: '#ffd98a' }); b.position.z = s ? -1.9 : 1.9; b.rotation.y = s * Math.PI; blimp.add(b) } } scene.add(blimp)
// helicopter with one slung crate
const heli = new Kit(1).ball(.8, '#23272a', 0, 0, 0).box(2.2, .25, .25, '#23272a', -1.5, .1, 0).box(.12, .9, .4, '#8bc34a', -2.5, .1, 0).ball(.5, '#9fd4d8', .45, .05, 0).box(.03, 1.6, .03, '#222', 0, -2.2, 0).box(.9, .7, .9, '#8bc34a', 0, -2.9, 0).build(); const rotor = new Kit(1).box(4.2, .05, .24, '#d8d2c8', 0, .85, 0).box(.24, .05, 4.2, '#d8d2c8', 0, .85, 0).build(); heli.add(rotor); scene.add(heli)

// ---------- state
const back = calm || !!saved.seen // returning visitors land in the present
let T = 0, target = 0, shown = -1, intro = !back, introT = 0, birth = 0, focus = null as number | null, night = 0, nightTo = 0, stopMotion = !!saved.stop, waiting = true, simT = 0, acc = 1 / 12, shade = 1, surge = 0, cam = null as Flight | null, hover = null as number | null
// built for a paper nobody read, idle for five years
const BELT_UP = timeAt(2017), BELT_ON = timeAt(2022.92), BELT_FULL = timeAt(2026)
const ERAS = [[1971, 'Apricot orchards, as far as you can see. The land is worth what the fruit is worth.'], [1975, 'Two hobby projects move in. The farmers are not worried.'], [1993, 'Someone plants a graphics card.'], [1998, 'Search engines, stock options, parking lots.'], [2000.3, 'The bubble pops. The apricots come back.'], [2003, 'Everyone is moving fast. Things are breaking.'], [2008.3, 'Banks fall over. Campuses hand back the good lawn.'], [2010, 'Everything is an API. The orchard is parking.'], [2015, 'A small research non-profit moves in.'], [2017, 'Somebody publishes a paper about attention. Nobody pays any.'], [2021, 'A few people leave to worry about it professionally.'], [2022, 'Interest rates go up. Campuses shrink. The trees get a year off.'], [2022.92, 'The conveyor belt switches on.'], [2023, 'Every company is an AI company. Some of them already were.'], [2024, 'The engineers are now also software.'], [2026.6, 'One lot left. It could be yours.']].map(([y, s]): [number, string] => [timeAt(y as number), s as string]).concat([[.95, matchMedia('(pointer: coarse)').matches ? 'Tap a building. Drag to move, pinch to zoom, twist to turn.' : 'Click a building. Drag to move, scroll to zoom, right-drag to turn.']])
const ISO = new THREE.Vector3(.4, .64, .8).normalize(), HOME_T = new THREE.Vector3(7, 0, -12)
const home = () => ({ p: ISO.clone().multiplyScalar(HOME_D * far).add(HOME_T), t: HOME_T.clone() })
function fly(to: { p: THREE.Vector3; t: THREE.Vector3 }, dur = 1.5) { cam = { p0: camera.position.clone(), t0: controls.target.clone(), ...to, k: 0, dur: calm ? .01 : dur } }

function open(i: number) {
  const f = firms[i]; if (target < f.t + .01) target = Math.min(1, f.t + .03)
  endIntro(); focus = i; props.focus(firms[i]); document.body.classList.add('open')
  $('est').textContent = f.id === 'yours' ? 'Est. any minute now' : `Est. ${Math.floor(f.year)}, ${f.p.district.name}`
  $('name').textContent = f.id === 'yours' ? $<HTMLInputElement>('startup').value.trim() || f.name : f.name; $('line').textContent = f.line; $('status').textContent = f.id === 'yours' ? funding() : f.status; $('act').textContent = f.verb; $('nameit').hidden = $('dm').hidden = f.id !== 'yours'
  worth(); const c = $('card'); if (c.hidden) c.hidden = false
  const small = innerWidth < 700, g = f.land.goal(f.past.land(dateAt(Math.max(target, f.t)))), [bx, bz] = f.land.pose(g), [x0, z0, x1, z1] = f.land.rect(g), tgt = new THREE.Vector3(f.p.x + lerp(bx, (x0 + x1) / 2, .75), f.h * (small ? .1 : f.p.plot >= 2 ? .15 : .35), f.p.z + lerp(bz, (z0 + z1) / 2, .75))
  const dir = ISO, u = g / f.land.top, full = { 4: 2.35, 2: 1.95, 1: 1.2, .5: .85 }[f.p.plot], dist = (small ? 125 : 98) * lerp(Math.min(.95, full), full, u)
  const right = new THREE.Vector3(.8, 0, -.4).normalize(); if (!small) tgt.addScaledVector(right, dist * .04)
  fly({ p: tgt.clone().addScaledVector(dir, dist), t: tgt }, 1.3)
}
// the card and the hover label both follow the timeline
const priced = (f: Firm) => { const d = dateAt(Math.max(T, f.t)); return `${f.past.rough(d) ? 'roughly ' : ''}${money(f.past.value(d))} in ${Math.floor(d)}` }
function worth() { const f = firms[focus!]; $('worth').hidden = !f || f.id === 'yours'; if (!f) return; const n = f.land.owned(Math.max(0, f.u)); $('worth').textContent = `${UNPRICED.includes(f.id) ? 'Valuation never published. On' : `Worth ${priced(f)}, on`} ${n < .95 ? `${Math.max(5, Math.round(n * 20) * 5)}% of a block` : `${n.toFixed(1).replace('.0', '')} block${n >= 1.05 ? 's' : ''}`}` }
const LEVELS = ['Pre-revenue. Pre-product. Pre-seed.', 'Seed round: $4M on a napkin.', 'Series A: $40M. You have a logo now.', 'Series B: $400M. You have a user now.', 'Series C: $3B. The user churned.', 'Series D: $12B. You are an infrastructure company.', 'Series E: $50B. You are a lab.', 'Series F: $200B. You are a utility.', 'Series G: $1T. Nobody remembers the product.']
const mine = firms.find(f => f.id === 'yours')!
const funding = () => LEVELS[mine.o.level!]
function act(i: number) {
  const f = firms[i], lv = f.o.level; f.act(); f.hop = 1; audio.pop(i)
  if (f.id === 'yours') { keep({ level: f.o.level }); $('status').textContent = lv === 8 ? 'Down round. Back to the garage. It was about the journey.' : funding() }
  if (!f.found) { f.found = true; const all = firms.filter(f => f.found); props.found(all.length); keep({ found: all.map(f => f.id) }) }
}
function close() { if (focus === null) return; focus = null; props.focus(null); $('card').hidden = true; document.body.classList.remove('open'); fly(home()) }
let skipped = 0
function setIntro(on: boolean) { intro = on; controls.enabled = !on; document.body.classList.toggle('intro', on); $('playname').textContent = on ? 'Skip' : 'Replay'; $('play').setAttribute('aria-label', on ? 'Skip the intro' : 'Replay the valley’s history') }
function endIntro() { if (intro) { setIntro(false); skipped = performance.now(); keep({ seen: true }) } }
function skip() { endIntro(); target = 1; fly(home()) }
const visit = (d: number) => open(focus === null ? (d > 0 ? 0 : N - 1) : (focus + d + N) % N)

// ---------- controls
$('act').onclick = () => act(focus!); $('next').onclick = () => visit(1); $('close').onclick = () => { close(); canvas.focus() }
$('t').oninput = e => { const was = intro; endIntro(); if (was) fly(home()); target = ((e.target as HTMLInputElement).value as unknown as number) / 1000 }
$('play').onclick = () => { if (intro) return skip(); if (performance.now() - skipped < 700) return /* a double click on Skip */; focus = null; props.focus(null); $('card').hidden = true; document.body.classList.remove('open'); cam = null; T = target = 0; introT = 0; setIntro(true) }
$('night').onclick = e => { nightTo = 1 - nightTo; (e.currentTarget as HTMLElement).setAttribute('aria-pressed', !!nightTo as unknown as string); document.body.classList.toggle('night', !!nightTo) }
$('stop').onclick = e => { stopMotion = !stopMotion; (e.currentTarget as HTMLElement).setAttribute('aria-pressed', stopMotion as unknown as string); keep({ stop: stopMotion }) }; $('stop').setAttribute('aria-pressed', stopMotion as unknown as string)
$('sound').onclick = e => { const on = audio.toggle(); (e.currentTarget as HTMLElement).setAttribute('aria-pressed', on as unknown as string); keep({ sound: on }) }
// sound is on unless they turned it off, but it has to wait for the first click, tap or key
function wakeSound() { const done = audio.wake(); $('sound').setAttribute('aria-pressed', true as unknown as string); return done }
function armSound() {
  const kinds = ['pointerup', 'keydown'], off = () => kinds.forEach(k => removeEventListener(k, go, true))
  const go = (e: Event) => { if ((e.target as Element).closest?.('#sound')) return off(); wakeSound(); setTimeout(() => { if (audio.wake()) off() }, 150) }
  kinds.forEach(k => addEventListener(k, go, true))
}
// just the city: buildings still do their thing when clicked, without a card
let clean = false
function setClean(on: boolean) { if (on) close(); clean = on; document.body.classList.toggle('clean', on); $('show').hidden = !on; (on ? $('show') : $('hide')).focus({ preventScroll: true }) }
$('hide').onclick = () => setClean(true); $('show').onclick = () => setClean(false)
const DM = '1415181839241785349' // @yohannreddy's account number, which X's compose link needs
function christen() { const n = $<HTMLInputElement>('startup').value.trim(); mine.o.name!(n); $<HTMLAnchorElement>('dm').href = `https://x.com/messages/compose?recipient_id=${DM}&text=${encodeURIComponent(`Hi Yohan! I'd like to add ${n || 'my startup'} to Token Valley.\n\nWebsite: \nWhat it does: `)}`; return n }
$<HTMLInputElement>('startup').oninput = () => { const n = christen(); $('name').textContent = n || 'Your startup'; keep({ name: n }) }
addEventListener('keydown', e => { if (waiting || (e.target as HTMLElement).tagName === 'INPUT') return; if (e.key.toLowerCase() === 'h' && !e.metaKey && !e.ctrlKey && !e.altKey) return setClean(!clean); if (clean) { if (e.key === 'Escape') setClean(false); return } if (e.key === 'ArrowRight') visit(1); else if (e.key === 'ArrowLeft') visit(-1); else if (e.key === 'Escape') intro ? skip() : close(); else if ((e.key === 'Enter' || e.key === ' ') && focus !== null && e.target === canvas) { e.preventDefault(); act(focus) } })
const props = hud(firms)
// pick up where they left off
if (Array.isArray(saved.found)) firms.forEach(f => { f.found = saved.found!.includes(f.id) })
if (typeof saved.name === 'string') $<HTMLInputElement>('startup').value = saved.name.slice(0, 16)
if (saved.level! > 0 && saved.level! <= 8) mine.o.level = Math.floor(saved.level!)
christen(); setIntro(intro); props.found(firms.filter(f => f.found).length)

const ray = new THREE.Raycaster(), m2 = new THREE.Vector2(), label = document.createElement('span'); label.hidden = true; $('labels').append(label)
const dam = new THREE.Mesh(new THREE.BoxGeometry(66, TITLE_H, 34), new THREE.MeshBasicMaterial({ visible: false })); dam.position.set(SITE_C[0], TITLE_H / 2, SITE_C[1]); dam.userData.dam = true; scene.add(dam)
const pick = (e: PointerEvent) => { m2.set(e.clientX / innerWidth * 2 - 1, 1 - e.clientY / innerHeight * 2); ray.setFromCamera(m2, camera); return ray.intersectObjects([...firms.filter(f => f.on).map(f => f.hit), dam])[0]?.object.userData }
let down: number[] | null = null
canvas.addEventListener('pointerdown', e => { down = [e.clientX, e.clientY]; if (cam && !intro) cam = null })
canvas.addEventListener('pointermove', e => { if (e.pointerType === 'touch' || e.buttons) return; const h = pick(e); hover = h?.i ?? null; canvas.classList.toggle('hot', !!h) })
canvas.addEventListener('pointerleave', () => { hover = null })
canvas.addEventListener('pointerup', e => {
  if (!down || Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 6) return
  if (intro) return skip()
  const h = pick(e); if (!h) return close()
  if (h.dam) { surge = 4; audio.whoosh(); return }
  if (clean) return act(h.i); if (focus !== h.i) open(h.i); act(h.i)
})

// ---------- simulation (runs at 12 fps when stop motion is on; the camera stays smooth)
const path: [at: number, distance: number, target: V3 | null][] = [[0, 150, [-30, 0, 30]], [.3, 210, [-20, 0, 8]], [.6, 250, [14, 0, 6]], [.8, 230, [8, 0, -20]], [.93, 200, [9, 3, -34]], [1, 0, null]]
function sim(dt: number, t: number) {
  T += clamp(target - T, -dt * 1.1, dt * 1.1)
  firms.forEach((f, i) => {
    const want = T >= f.t ? 1 : 0
    if (want && !f.on) { f.on = true; burst(f.group, 0, .5, 0, 26, ['#ffffff', '#e8e4da', '#ffd23e'], 1.3); audio.pop(i) }
    f.v += ((want - f.s) * 130 - f.v * 11) * Math.min(dt, .05); f.s += f.v * Math.min(dt, .05); if (!want && f.s < .02) { f.s = 0; f.v = 0; f.on = false }
    f.hop = Math.max(0, f.hop - dt * 2.4); const h = Math.sin(f.hop * Math.PI) * .08 + (hover === i ? .03 : 0), s = Math.max(.001, f.s)
    f.group.scale.set(lerp(.8, 1, s) - h * .5, s + h, lerp(.8, 1, s) - h * .5); if (f.on) f.tick(dt, t)
  })
  let moved = false
  // companies ease towards the land they can afford; one that has just arrived simply starts there
  const settleLand = () => firms.forEach(f => { const u = f.on && f.u >= 0 ? f.u + clamp(f.goal - f.u, -dt * 2.4, dt * 2.4) : f.goal; if (Math.abs(u - f.u) > .0005) { setLand(f, u); moved = true } })
  if (Math.abs(T - shown) > .0005) {
    shown = T; const date = dateAt(T)
    firms.forEach(f => { f.goal = f.land.goal(f.past.land(date)) }); moved = true
    tmp.rotation.set(0, 0, 0)
    cities.forEach(({ own, m }) => { own.forEach((s, i) => { const k = clamp((T - s.t) / .03); tmp.position.set(s.x, s.y, s.z); tmp.rotation.set(0, s.a, 0); tmp.scale.set(1, k * (1 + Math.sin(k * 3.14) * .3), 1); tmp.updateMatrix(); m.set(i, k > 0) }) })
    for (const [g, t] of [[belt, BELT_UP], [line, .4], [street, .4]] as [THREE.Object3D, number][]) { const k = clamp((T - t) / .012); g.visible = k > 0; g.scale.y = ease(k) || .001 }
    title.set(clamp((T - .835) / .15)); const p = T > .835; if (p !== paved) { paved = p; town.pave(p) } const b = T > .8; if (b !== sold) { sold = b; title.sell(b) }
    props.time(T)
    const e = ERAS.findLast(e => T >= e[0])![1]; if ($('era').textContent !== e) $('era').textContent = e
  }
  settleLand(); if (moved) { spots.forEach((s, i) => { const q = s.f, k = q ? T < q.t - .02 ? 1 : clamp(Math.max(q.rect[0] - s.x, s.x - q.rect[2], q.rect[1] - s.z, s.z - q.rect[3]) / .9 - .35) : clamp((s.gone! - T) / .025); tmp.position.set(s.x, s.y, s.z); tmp.rotation.set((1 - k) * 1.2, s.a, 0); tmp.scale.setScalar(Math.max(.0001, s.s * k)); tmp.updateMatrix(); trees.set(i, k > 0) }); if (focus !== null) worth() }
  look(); pools.forEach(p => p.cull())
  // one slab per block bought; a new one comes up under the whole street at once, never part of the way across
  firms.forEach((f, i) => f.land.regions.forEach((full, j) => {
    const up = j ? clamp((f.u - j) * 6) : 1, n = i * 3 + j; if (!f.on || !up) return land.hide(n)
    const [a, b, c, d] = j ? full : f.land.rect(Math.min(1, f.u)), s = Math.max(.001, Math.min(1, f.s)), e = f.p.plot === .5 ? .1 : .25, X = f.p.x + (a + c) / 2, Z = f.p.z + (b + d) / 2, w = ((c - a) / 2 + e) * s, l = ((d - b) / 2 + e) * s
    land.set(n, [X - w, Z - l, X + w, Z + l], (up - 1) * .2 + j * .002, j ? 31 : 28, f.p.plot === .5 ? 1.2 : 1.9)
  })); land.done()
  lands = firms.filter(f => f.on && f.land.level(f.u) > 1).map(f => f.rect); lands.push(SITE)
  // tokens: none until the belt switches on, then they pour out of the mint and down the avenue, a flood by 2026
  surge = Math.max(0, surge - dt); const flow = clamp((T - BELT_ON) / (BELT_FULL - BELT_ON)), front = clamp((T - BELT_ON) / .045), live = front && Math.floor(260 + 840 * flow), sp = 1 + flow * .6 + Math.min(surge, 1) * 3
  tokens.count = live || 0; tk.forEach((p, i) => { p.s = (p.s + p.v * dt * sp) % 1; if (i >= live || p.s > front) return tokens.setMatrixAt(i, hidden); beltPos(p.s, p.l, tmp.position); tmp.position.y += Math.min(surge, 1) * Math.abs(Math.sin(t * 9 + p.a)) * .8; tmp.rotation.set(Math.sin(p.a) * .4, p.a, Math.cos(p.a * 3) * .4); tmp.scale.setScalar(1); tmp.updateMatrix(); tokens.setMatrixAt(i, tmp.matrix) }); tokens.instanceMatrix.needsUpdate = true
  tmp.scale.setScalar(1)
  const green = traffic.step(dt, t, lands), key = `${green.z}${green.x}`
  if (key !== lampState) { lampState = key; junctions.forEach((_, i) => { bulb.setColorAt(i * 2, col.set(green.z ? '#2fe07a' : '#ff3b2a')); bulb.setColorAt(i * 2 + 1, col.set(green.x ? '#2fe07a' : '#ff3b2a')) }); bulb.instanceColor!.needsUpdate = true }
  vm.forEach(m => { m.count = 0 }); traffic.cars.forEach((c, i) => { const [j, s] = seat[i], m = vm[j]; if ((i * 37 % VN) / VN > .12 + T || (j > 2 && T < .7) || !inView(c.x, c.z, 4)) return; const q = m.count++; if (j < 3) m.setColorAt(q, m.userData.paint[s]); tmp.position.set(c.x, .02, c.z); tmp.rotation.set(0, c.a, 0); tmp.scale.setScalar(Math.max(.001, c.k)); tmp.updateMatrix(); m.setMatrixAt(q, tmp.matrix) }); vm.forEach((m, j) => { m.instanceMatrix.needsUpdate = true; if (j < 3) m.instanceColor!.needsUpdate = true })
  tmp.scale.setScalar(1)
  cranes.forEach(c => { c.g.visible = T > c.l.t + .02; c.tg.rotation.y = Math.sin(t * .22 + c.o) * 1.5 + c.o })
  title.cranes.forEach((c, i) => { c.tg.rotation.y = Math.sin(t * .25 + i * 2) * 1.2 + (i === 2 ? 2.6 : .3) })
  train.visible = T > .42; train.position.x = (t * 9 % 330) - 165 + 10
  walkers.forEach(w => { w.p += w.v * dt; if (w.p > 90 || w.p < -90) w.v *= -1; const x = w.ns ? w.c : w.p, z = w.ns ? w.p : w.c; w.m.visible = T > .8 && !lands.some(q => x > q[0] && x < q[2] && z > q[1] && z < q[3]); w.m.position.set(x, .12 + Math.abs(Math.sin(t * 6 + w.o)) * .16, z); w.m.rotation.set(0, w.ns ? w.v > 0 ? 0 : Math.PI : w.v > 0 ? Math.PI / 2 : -Math.PI / 2, Math.sin(t * 6 + w.o) * .09) })
  for (let i = 0; i < 26; i++) { const f = i % 2, a = t * (.13 + f * .03) + f * 3 + (i >> 1) * .07, q = (i >> 1) * 1.1; tmp.position.set((f ? 30 : -20) + Math.cos(a) * (52 + q), 27 + Math.sin(i * 7) * 1.6 + f * 5, 10 + Math.sin(a) * (38 + q)); tmp.rotation.set(0, -a, Math.sin(t * 7 + i) * .25); tmp.scale.set(.6, .6 + Math.sin(t * 9 + i) * .5, .6); tmp.updateMatrix(); birds.setMatrixAt(i, tmp.matrix) } birds.instanceMatrix.needsUpdate = true; tmp.scale.setScalar(1)
  guys.forEach(m => { m.count = 0 }); ps.forEach((p, i) => { const m = guys[i % 6]; if (p.k > .06 + T) return; p.p += p.v * dt; if (p.p > 112 || p.p < -108) p.v *= -1; const x = p.ns ? p.c : p.p, z = p.ns ? p.p : p.c; if (!inView(x, z, 2) || lands.some(q => x > q[0] && x < q[2] && z > q[1] && z < q[3])) return; tmp.position.set(x, .11 + Math.abs(Math.sin(t * 7 + i)) * .06, z); tmp.rotation.set(0, p.ns ? p.v > 0 ? 0 : Math.PI : p.v > 0 ? Math.PI / 2 : -Math.PI / 2, Math.sin(t * 7 + i) * .06); tmp.updateMatrix(); m.setMatrixAt(m.count++, tmp.matrix) }); guys.forEach(m => m.instanceMatrix.needsUpdate = true)
  P.count = parts.some(Boolean) ? 500 : 0; parts.forEach((p, i) => { if (!p) return; p.l -= dt; if (p.l <= 0) { parts[i] = null; return P.setMatrixAt(i, hidden) } p.vy -= 13 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; tmp.position.set(p.x, p.y, p.z); tmp.rotation.set(p.r + t * 5, p.r, t * 4); tmp.scale.setScalar(Math.min(1, p.l * 1.5)); tmp.updateMatrix(); P.setMatrixAt(i, tmp.matrix) }); P.instanceMatrix.needsUpdate = true
  crates.count = drops.some(Boolean) ? N : 0; drops.forEach((d, i) => { if (!d) return; const p = firms[i].spot, fl = p.y; d.y = Math.max(fl, d.y - dt * 9); if (d.y === fl) { d.l -= dt * .7; if (d.l > .9 && d.l + dt * .7 >= 1) firms[i].hop = 1 } tmp.position.set(p.x, d.y, p.z + 1); tmp.rotation.set(0, Math.sin(t + i), d.y > fl ? Math.sin(t * 3 + i) * .15 : 0); tmp.scale.setScalar(Math.max(.001, Math.min(1, d.l * 3))); tmp.updateMatrix(); crates.setMatrixAt(i, tmp.matrix); if (d.l <= 0) { drops[i] = null; crates.setMatrixAt(i, hidden) } }); crates.instanceMatrix.needsUpdate = true
  gates.visible = T > .55; gond.visible = T > .4; cabins.forEach((c, i) => { const u = (t * .035 + i / 3) % 1; cable.getPoint(u < .5 ? u * 2 : 2 - u * 2, c.position); c.rotation.z = Math.sin(t * 1.5 + i) * .07 })
  blimp.visible = T > .45; { const a = t * .06 + 1.9; blimp.position.set(10 + Math.cos(a) * 46, 22 + Math.sin(t * .6) * .4, -78 + Math.sin(a) * 6); blimp.rotation.y = -Math.cos(a) * .25 + (Math.sin(a) > 0 ? Math.PI : 0) }
  // delivery run: roof -> customer -> roof
  heli.visible = T > timeAt(2012); { const run = Math.floor(t / 11), u = (t % 11) / 11, live = firms.filter(f => f.on && f.id !== 'nvidia'), a = nv.spot, b = (live[run * 5 % live.length] || nv).spot, k = u < .42 ? ease(u / .42) : u < .55 ? 1 : 1 - ease((u - .55) / .45); const y0 = a.y + 2, y1 = b.y + 5; heli.position.set(lerp(a.x + 3, b.x, k), lerp(y0, y1, k) + Math.sin(k * 3.14) * 6 + Math.sin(t * 2) * .15, lerp(a.z - 2, b.z, k)); const w = Math.atan2(-(b.z - a.z), b.x - a.x) + (u > .5 ? Math.PI : 0); heli.rotation.set(0, w, k > 0 && k < 1 ? -.13 : 0); heli.children[0].visible = true; rotor.rotation.y = t * 21 }
}

const dayC = new THREE.Color('#8fd3f5'), nightC = new THREE.Color('#1c2342'), sunD = new THREE.Color('#ffe2b8'), sunN = new THREE.Color('#7f94e0'), skyD = new THREE.Color('#e4e6e2'), skyN = new THREE.Color('#5a6cb4')
function light() {
  const n = ease(night); (scene.background as THREE.Color).lerpColors(dayC, nightC, n); scene.fog!.color.copy(scene.background as THREE.Color); sun.color.lerpColors(sunD, sunN, n); sun.intensity = lerp(3.7, 1.25, n); sky.color.lerpColors(skyD, skyN, n); sky.intensity = lerp(.95, .95, n); scene.environmentIntensity = lerp(.5, .24, n)
  shared.uNight.value = n * 1.15; shared.uGlow.value = lerp(.12, 1.1, n); signMats.forEach(m => m.emissiveIntensity = lerp(.12, .7, n)); tokens.material.emissiveIntensity = lerp(.12, .9, n)
}
const INTRO = 30
let nightWas = -1, last = performance.now()
if (back) { T = target = 1; firms.forEach(f => { f.s = 1; f.on = true }) }
{ const h = home(); camera.position.copy(h.p); controls.target.copy(h.t) }
function frame() {
  const now = performance.now(), raw = (now - last) / 1000, dt = Math.min(raw, .1)
  last = now; pace(raw); shade += raw; audio.tick(dateAt(T), nightTo); (scene.fog as THREE.Fog).near = 1200 * fit; (scene.fog as THREE.Fog).far = 2600 * fit
  if (intro) {
    if (!waiting) introT += dt / INTRO; target = clamp(introT * 1.06); controls.enabled = false
    const u = clamp(introT); let i = path.findIndex(p => p[0] >= u); i = Math.max(1, i); const a = path[i - 1], b = path[i], k = ease((u - a[0]) / (b[0] - a[0])), h = home(), at = (q: typeof a) => q[2] ? new THREE.Vector3(...q[2]) : h.t
    controls.target.lerpVectors(at(a), at(b), k); camera.position.copy(ISO).multiplyScalar(lerp(a[1] || HOME_D, b[1] || HOME_D, k) * far).add(controls.target); camera.lookAt(controls.target); if (introT >= 1) { target = 1; endIntro() }
  } else {
    if (cam) { cam.k = Math.min(1, cam.k + dt / cam.dur); const k = 1 - (1 - cam.k) ** 3; camera.position.lerpVectors(cam.p0, cam.p, k); controls.target.lerpVectors(cam.t0, cam.t, k); if (cam.k === 1) cam = null }
    controls.maxDistance = focus === null ? Math.max(440 * fit, HOME_D * far) : 270 * fit; controls.update()
    // panning stops well before the last block; the offset moves with it, so the angle never jumps
    if (!cam) { const c = controls.target, room = Math.max(0, 400 - camera.position.distanceTo(c)) * .2, x = clamp(c.x, -92 - room, 88 + room), z = clamp(c.z, -58 - room, 78 + room); camera.position.x += x - c.x; camera.position.z += z - c.z; camera.position.y -= c.y * (focus === null ? 1 : 0); c.set(x, focus === null ? 0 : c.y, z) }
  }
  acc += dt; const st = stopMotion ? 1 / 12 : TIERS[tier].sim; if (acc >= st) { simT += acc; sim(acc, simT); acc = 0; if (shade > 1 / TIERS[tier].hz - .004) { shade = 0; renderer.shadowMap.needsUpdate = true } } else look()
  if (night !== nightTo) night = calm ? nightTo : clamp(night + Math.sign(nightTo - night) * dt * 1.2); if (night !== nightWas) { nightWas = night; light() }
  if (hover !== null && firms[hover].on && focus !== hover) { const f = firms[hover]; v3.copy(f.spot); v3.y += 2; v3.project(camera); label.hidden = false; label.textContent = f.id === 'yours' ? $<HTMLInputElement>('startup').value.trim() || f.name : UNPRICED.includes(f.id) ? f.name : `${f.name}, ${priced(f)}`; label.style.transform = `translate(${(v3.x * .5 + .5) * innerWidth}px,${(.5 - v3.y * .5) * innerHeight}px) translate(-50%,-100%)` } else label.hidden = true
  composer.render()
}
// ---------- opening: compile and draw everything once behind the loading screen, then let people in
await step(.93, 'Switching on the lights…'); try { await renderer.compileAsync(scene, camera) } catch { /* it compiles on first use instead */ }
await step(.97); frame(); await step(1); last = performance.now(); renderer.setAnimationLoop(frame)
function enter() { waiting = false; document.body.classList.remove('loading'); $('load').classList.add('ready', 'gone'); setTimeout(() => { $('load').hidden = true }, 400) }
if (saved.seen) { enter(); if (saved.sound !== false) armSound() }
else {
  $('load').classList.add('ready'); $('lane').hidden = $('loadmsg').hidden = true; $('ready').hidden = false; $('start').focus({ focusVisible: false })
  $('start').onclick = () => { if (!waiting) return; keep({ sound: true }); wakeSound(); enter() }
  $('quiet').onclick = () => { if (!waiting) return; keep({ sound: false }); enter() }
}
if (import.meta.env.DEV) window.valley = { firms, open, act, close, renderer, camera, controls, jump(t: number) { endIntro(); cam = null; T = target = t; const h = home(); camera.position.copy(h.p); controls.target.copy(h.t); for (let i = 0; i < 40; i++) { simT += .05; sim(.05, simT) } }, step(n = 40) { for (let i = 0; i < n; i++) { simT += .05; sim(.05, simT) } renderer.shadowMap.needsUpdate = true; composer.render() }, look(x: number, z: number, d = 90, y = 2) { endIntro(); cam = null; controls.target.set(x, y, z); camera.position.copy(ISO).multiplyScalar(d).add(controls.target); renderer.shadowMap.needsUpdate = true }, scene, sun, sky, ao, composer, frame, finish, get tier() { return tier } }
