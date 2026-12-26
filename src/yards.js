// The land around each building. Every company gets its own landmarks, planting and jokes; none are shared.
// Local space matches the plot: +z is the street front, buildings stand towards the back.
import * as THREE from 'three'
import { Kit, drawSign, signMats, mats } from './world.js'
import { tree, mini, CARS, PAINT } from './city.js'

const TAU = Math.PI * 2, Y = .15
const SKIN = ['#c98f68', '#8a5a3c', '#e2b08c'], WEAR = ['#39424f', '#d9614a', '#4f9c86', '#efe9dc', '#7f94c9']
const person = (k, x, z, c = WEAR[Math.floor(k.r() * 5)], y = Y) => k.cyl(.13, .18, .55, c, x, y, z, { seg: 6 }).ball(.15, SKIN[Math.floor(k.r() * 3)], x, y + .7, z, { detail: 0 })
const crowd = (k, x, z, w, d, n) => { for (let i = 0; i < n; i++) person(k, x + (k.r() - .5) * w, z + (k.r() - .5) * d) }
const table = (k, x, z, c) => k.cyl(.4, .4, .06, '#fff', x, .6, z, { seg: 10 }).cyl(.04, .04, 1.4, '#777', x, Y, z, { seg: 4 }).cyl(.03, .75, .4, c, x, 1.45, z, { seg: 8 })
const bench = (k, x, z, ry = 0) => k.box(1.4, .1, .45, '#9a6a42', x, .45, z, { ry }).box(1.1, .3, .3, '#6b6e75', x, Y, z, { ry })
const cone = (k, x, z) => k.box(.4, .06, .4, '#e8703a', x, Y, z).cyl(.04, .17, .55, '#f07a3e', x, Y, z, { seg: 8 }).cyl(.1, .13, .13, '#fff', x, .36, z, { seg: 8 })
const crate = (k, x, z, s = .8, c = '#b98a55', y = Y) => k.box(s, s, s, c, x, y, z).box(s + .02, s * .14, s + .02, '#e6cf9d', x, y + s * .43, z)
const path = (k, x, z, w, d, c = '#d9cfb8') => k.box(w, .03, d, c, x, .13, z)
const disc = (k, x, z, r, c, h = .03) => k.cyl(r, r, h, c, x, .13, z, { seg: 32 })
const cypress = (k, x, z, s = 1) => k.cyl(.07, .1, .4, '#6d4f3a', x, Y, z, { seg: 5 }).cyl(0, .55 * s, 2.6 * s, '#2f7440', x, .4, z, { seg: 7 })
const blossom = (k, x, z, s = 1) => k.cyl(.09, .13, .9 * s, '#6d4f3a', x, Y, z, { seg: 5 }).ball(.75 * s, '#f0a5b8', x, 1.5 * s, z).ball(.5 * s, '#f8cbd6', x + .4 * s, 1.9 * s, z + .2, { detail: 0 })
const palm = (k, x, z, s = 1) => { k.cyl(.09, .15, 2.6 * s, '#9a7a52', x, Y, z, { seg: 6 }); for (let i = 0; i < 6; i++) { const g = new THREE.BoxGeometry(1.3 * s, .06, .34 * s); g.translate(.6 * s, 0, 0); g.rotateZ(-.35); g.rotateY(i * TAU / 6); k.add(g, i % 2 ? '#3f9440' : '#58ad45', x, 2.75 * s, z) } }
const bush = (k, x, z, s = .5, c = '#4c9438') => k.ball(s, c, x, Y + s * .6, z)
const oak = (k, x, z, s = 1.1) => tree(k, x, z, s, .12)
const PLANT = { oak, cypress, blossom, palm }
const rod = (k, r, len, c, x, y, z, o) => k.add(new THREE.CylinderGeometry(r, r, len, 10), c, x, y, z, o)
const tube = (k, pts, r, c, o) => k.add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p))), pts.length * 10, r, 8), c, 0, 0, 0, o)
const ramp = (k, x, z, ry) => { const q = ry ? [2.6, 3.4] : [3.4, 2.6]; k.box(q[0], .04, q[1], '#26272d', x, .13, z).box(q[0] + .3, .16, q[1] + .3, '#d9d6cf', x, 1.05, z).box(q[0], .12, q[1], '#7fbd4c', x, 1.2, z); for (const [a, b] of [[-.8, -.8], [.7, .2], [-.4, .9]]) k.ball(.4, '#4c9438', x + a, 1.45, z + b, { detail: 0 }); for (const a of [-1, 1]) ry ? k.box(q[0], 1, .2, '#d9d6cf', x, .1, z + a * 1.75) : k.box(.2, 1, q[1], '#d9d6cf', x + a * 1.75, .1, z) }
const parking = (k, x, z, n) => { k.box(n * 1 + .4, .03, 2.4, '#4a4b52', x, .13, z); for (let i = 0; i <= n; i++) { const a = x + i - n / 2; k.box(.06, .02, 1.9, PAINT, a, .17, z); if (i < n && k.r() < .65) mini(k, CARS[Math.floor(k.r() * 7)], a + .5, z) } }

// ---------- the ten giants
const giants = {
  nvidia({ k, move, note, tick }) {
    path(k, -7, 4.5, 20, 3, '#a9aca6'); path(k, 0, 12, 3, 12, '#a9aca6')
    // the shovel everyone else is renting, in a heap of gold
    k.cyl(.8, 4.6, 2.4, '#e9b01f', -8.5, .1, 12, { seg: 11 }).cyl(.4, 2.6, 1.4, '#ffcf45', -5.6, .1, 13.6, { seg: 9 })
    for (let i = 0; i < 22; i++) { const a = i * 2.4, q = 3 + k.r() * 2.6; k.box(.5, .3, .8, '#ffd45e', -8 + Math.cos(a) * q, Y, 12 + Math.sin(a) * q * .8, { ry: a }) }
    rod(k, .28, 7, '#9a6a42', -8.5, 5.8, 12, { rz: .22 }); k.box(2.3, 2.8, .3, '#aeb6bb', -7.7, 1.2, 12, { rz: .22 }); rod(k, .24, 2, '#33383d', -9.3, 9.2, 12, { rz: Math.PI / 2 + .22 })
    // a graphics card you can walk on, still in its slot
    k.box(13, .5, 5.4, '#23282b', 9, .1, 11.5).box(12.4, .5, 4.8, '#33393d', 9, .6, 11.5).box(13, .2, .4, '#76d012', 9, .9, 14.3).box(.3, 1.8, 5.8, '#c3c9cc', 2.4, .1, 11.5); for (let i = 0; i < 14; i++) k.box(.5, .12, .9, '#e8b64a', 4.2 + i * .72, .15, 8.5)
    for (const x of [5.6, 12.4]) { k.cyl(2, 2, .15, '#76d012', x, 1.1, 11.5, { seg: 28 }).cyl(1.8, 1.8, .18, '#15181a', x, 1.1, 11.5, { seg: 28 }); const f = move(q => { for (let i = 0; i < 9; i++) { const b = new THREE.BoxGeometry(1.5, .08, .4); b.translate(.9, 0, 0); b.rotateY(i * TAU / 9); q.add(b, '#8ae021', 0, 0, 0) } }, x, 1.4, 11.5); tick(t => { f.rotation.y = t * 2.5 }) }
    crowd(k, 9, 15.8, 11, 1.4, 9); note('In a gold rush', 5, 1.3, -13.5, 1.7, 16.2, { bg: '#1c2022', fg: '#a8dc5a', sub: 'We are the hardware shop' })
    // dispatch yard: GPUs by the pallet
    path(k, 12, -8, 9, 13, '#8f938f'); for (let i = 0; i < 12; i++) for (let j = 0; j <= i % 3; j++) k.box(1.6, .8, 1.3, j % 2 ? '#7fb62e' : '#2d3336', 9 + (i % 4) * 2.1, Y + j * .82, -12.5 + Math.floor(i / 4) * 2.6)
    const fork = move(q => q.box(.9, .6, 1.4, '#f0ad1e', 0, .15, 0).box(.7, .8, .6, '#33363d', 0, .75, -.2).box(.1, 1.7, .1, '#33363d', -.3, .1, .8).box(.1, 1.7, .1, '#33363d', .3, .1, .8).box(1.3, .7, 1, '#7fb62e', 0, .5, 1.4)); tick(t => { fork.position.set(12 + Math.sin(t * .5) * 3.4, .12, -3.4); fork.rotation.y = Math.cos(t * .5) > 0 ? Math.PI / 2 : -Math.PI / 2 })
  },
  google({ k, move, note, tick }) {
    const C = ['#2f7df0', '#ee4433', '#ffc21a', '#23ad54']
    // the search box: a very long, very empty building
    { const h = new THREE.CapsuleGeometry(1.5, 17, 6, 18); h.rotateZ(Math.PI / 2); k.add(h, '#fbfaf6', 1, 1.6, 9.5) }
    note('best restaurants reddit', 12, 1.3, .2, 1.8, 11.06, { bg: '#fbfaf6', fg: '#565b66', bare: true })
    // magnifying glass, planted lens-up
    k.add(new THREE.TorusGeometry(2.6, .38, 8, 32), '#4a5568', 13, 6.6, 9, { ry: .35 }); rod(k, .42, 3.8, '#ee4433', 13, 2, 9)
    const lens = new THREE.Mesh(new THREE.CircleGeometry(2.4, 28), new THREE.MeshStandardMaterial({ color: '#cfeaf5', transparent: true, opacity: .45, side: THREE.DoubleSide })); lens.position.set(13, 6.6, 9); lens.rotation.y = .35; k.extra.push(lens)
    // ball pit, mandatory
    disc(k, -11, 12.5, 3.6, '#f1eee6', .5); for (let i = 0; i < 90; i++) { const a = i * 2.4, q = Math.sqrt(i / 90) * 3.2; k.ball(.34, C[i % 4], -11 + Math.cos(a) * q, .75 + (i % 3) * .1, 12.5 + Math.sin(a) * q, { detail: 0 }) } person(k, -11, 12, '#fff', .7); person(k, -9.6, 13, '#39424f', .7)
    // bikes in four colours, a slide, a nap pod
    for (let i = 0; i < 10; i++) for (const s of [-.35, .35]) k.add(new THREE.TorusGeometry(.28, .06, 5, 12), C[i % 4], 6.4 + i * .8, .5, 15.4 + s, { ry: Math.PI / 2 })
    path(k, 2, 14.4, 28, 1.6); path(k, 12, -6, 8, 14, '#d8e6c4')
    k.box(.3, 4.4, .3, '#2f7df0', 9.8, .1, -9).box(.3, 4.4, .3, '#2f7df0', 11.8, .1, -9).box(2.4, .2, 2, '#ffc21a', 10.8, 4.4, -9.6).box(1.6, .15, 6.6, '#ee4433', 10.8, 2.3, -5.6, { rx: .68 })
    for (const [x, z, c] of [[14.6, -3, C[0]], [14.6, .2, C[3]]]) k.ball(1.2, c, x, 1, z, { detail: 2 }).cyl(.7, .7, .1, '#fff', x, .2, z + 1)
    for (let i = 0; i < 7; i++) table(k, 6.5 + (i % 2) * 2, -13 + i * 2, C[i % 4]); crowd(k, 1, 13, 22, 1.4, 16); crowd(k, 10, -2, 6, 4, 6)
    const n = note('I’m feeling lucky', 5, 1.2, -8, 1.5, 6, { bg: '#fbf6ec', fg: '#3a5fa8' }); tick(t => { n.rotation.z = Math.sin(t * 2) * .015 })
  },
  microsoft({ k, move, note, tick }) {
    // minesweeper lawn. Mind the flags.
    path(k, 9.5, 8.5, 13.4, 13.4, '#8f979d'); const N = '#c5ccd2'
    for (let a = 0; a < 9; a++) for (let b = 0; b < 9; b++) { const x = 3.9 + a * 1.4, z = 2.9 + b * 1.4, q = (a * 7 + b * 5) % 11; q < 5 ? k.box(1.25, .35, 1.25, N, x, .15, z) : k.box(1.25, .06, 1.25, '#e3e6e8', x, .15, z); if (q === 1) k.box(.07, .9, .07, '#333', x, .5, z).box(.5, .35, .06, '#e23b2e', x + .25, 1.05, z); if (q === 7) k.box(.18, .05, .6, '#2b5fb8', x, .22, z); if (q === 9) k.box(.5, .05, .16, '#2f8a3c', x, .22, z - .15).box(.5, .05, .16, '#2f8a3c', x, .22, z + .15) }
    k.ball(.55, '#1d2024', 9.5, .75, 7.1, { detail: 1 }); for (let i = 0; i < 6; i++) k.box(.12, 1.5, .12, '#1d2024', 9.5, .0, 7.1, { rz: i * TAU / 6 })
    // solitaire, won, still celebrating
    for (let i = 0; i < 26; i++) { const u = i / 25, h = Math.abs(Math.cos(u * 7)) * (3.6 - u * 2.6); k.box(1.5, 2.1, .1, i % 2 ? '#ffffff' : '#f4f1ea', -15 + u * 15, .2 + h, 9.5 + u * 3.6, { ry: .15 }).box(.5, .5, .04, i % 4 < 2 ? '#d9372c' : '#22252b', -15 + u * 15 + .02, 1.05 + h, 9.58 + u * 3.6, { rz: .78 }) }
    // a paperclip bench with opinions
    tube(k, [[-14, .6, 15.4], [-9.4, .6, 15.4], [-8.7, .6, 14.7], [-9.4, .6, 14], [-13.4, .6, 14], [-13.9, .6, 14.4], [-13.4, .6, 14.8], [-10, .6, 14.8]], .16, '#8e9aa6'); note('It looks like you’re having a meeting', 6.6, 1.2, -3.8, 1.5, 15.6, { bg: '#fff7c9', fg: '#3a3a30' })
    path(k, 11, -9, 10, 10, '#d5d9dc'); k.box(6, 4.2, .5, '#dfe3e6', 11, .1, -10).box(1.4, .5, 1.4, '#c3c9ce', 11, .1, -9).box(5.4, 3.4, .1, '#1c5fc4', 11, .6, -9.72); note(':(', 4, 2.6, 11, 2.3, -9.62, { bg: '#1c5fc4', fg: '#fff', bare: true, sub: 'Your campus ran into a problem' })
    crowd(k, 11, -6, 7, 2, 11); path(k, -7, 3.6, 20, 2); for (let i = 0; i < 5; i++) bench(k, -14 + i * 3.4, 5.6)
    const cur = move(q => q.cyl(0, .8, 2, '#fff', 0, 0, 0, { seg: 3 }).box(.4, 1, .3, '#fff', 0, -.8, 0)); cur.rotation.z = .5; tick(t => cur.position.set(9.5 + Math.sin(t * .6) * 4, 2.6, 8 + Math.sin(t * .43) * 4))
  },
  apple({ k, move, note, tick }) {
    // an orchard, planted with a ruler
    for (let r = 0; r < 3; r++) for (let i = 0, n = 10 + r * 5; i < n; i++) { const a = i * TAU / n, x = 9 + Math.cos(a) * (3 + r * 1.8), z = 9 + Math.sin(a) * (3 + r * 1.8); oak(k, x, z, .8); for (let j = 0; j < 3; j++) k.ball(.12, '#e23b2e', x + Math.cos(j * 2.1) * .5, 1 + j * .15, z + Math.sin(j * 2.1) * .5, { detail: 0 }) }
    disc(k, 9, 9, 2.2, '#f6f5f1'); note('One more thing', 3.2, .9, 9, 1.4, 9, { bg: '#fff', fg: '#26282c' })
    // the cable, and every adaptor needed to reach the other end of it
    tube(k, [[-15, .5, 4], [-12, .5, 7], [-15, .5, 10], [-10, .5, 13], [-5, .5, 10], [-1, .5, 13]], .3, '#fbfbf9'); for (const [x, z, w] of [[-12.4, 7, 2.4], [-10, 13, 2.8], [-5, 10, 2.4], [-1, 13, 3]]) k.box(w, 1.1, 1.5, '#ffffff', x, .1, z).box(w * .6, .4, .1, '#8f949a', x, .5, z + .76)
    k.box(1.4, .5, .9, '#c3c8cc', 1.1, .45, 13); note('Adaptor sold separately', 5, 1.1, -7.6, 1.5, 15.8, { bg: '#fff', fg: '#26282c' })
    // somebody dropped one earbud
    k.ball(1.4, '#ffffff', 11.6, 2.6, -8, { detail: 2 }).cyl(.55, .55, 3.4, '#ffffff', 12.5, .1, -8, { seg: 16 }).ball(.6, '#d6dadd', 10.6, 2.7, -7.6, { detail: 1 }); disc(k, 12, -8, 3.4, '#f6f5f1'); note('LOST: other one', 3.4, .9, 12, 1.2, -3.8, { bg: '#fff', fg: '#26282c' })
    path(k, -7, 1.4, 20, 4.4, '#efede7'); for (let i = 0; i < 6; i++) k.box(2, .5, .6, '#fff', -15 + i * 3.2, .1, 2.2); crowd(k, 9, 9, 3, 3, 5); for (const x of [6.5, 16.4]) for (let i = 0; i < 5; i++) cypress(k, x, -14 + i * 2.8, 1)
  },
  amazon({ k, move, note, tick }) {
    path(k, 0, 1, 14.6, 5, '#a9a69e')
    // one very large box containing one very small thing
    k.box(9, .2, 7, '#a87842', -1.6, .1, 9.4); for (const [w, d, x, z] of [[9, .25, -1.6, 5.9], [9, .25, -1.6, 12.9], [.25, 7, -6.1, 9.4], [.25, 7, 2.9, 9.4]]) k.box(w, 3.2, d, '#c4925a', x, .1, z); k.box(9, .15, 2.6, '#d3a26a', -1.6, 2.7, 14, { rx: .6 }).box(2.4, .15, 7, '#d3a26a', -7, 2.8, 9.4, { rz: .5 }).box(1.4, 1, .05, '#fff', .6, 1.6, 13.05)
    for (let i = 0; i < 90; i++) k.ball(.34, i % 3 ? '#f7f3e6' : '#eee6cf', -5.6 + k.r() * 8, 1.3 + k.r() * .5, 6.4 + k.r() * 6, { detail: 0 }); k.cyl(.12, .12, .8, '#e23b2e', -1.6, 1.9, 9.4, { seg: 8 }); note('Contains: 1 pencil', 4.2, 1, -2.6, 1.5, 13.1, { bg: '#fff6df', fg: '#5e3f1d', bare: true })
    for (let i = 0; i < 4; i++) { const z = 6 + i * 2.6; k.box(2.6, 1.3, 1.3, '#33414e', 5.9, .3, z).box(.7, .9, 1.2, '#4b5b69', 4.3, .3, z).box(1.6, .12, 1.32, '#f0a020', 6, .8, z) }
    const bot = move(q => q.box(1.2, .35, 1.2, '#f0a020', 0, .1, 0).box(.9, 1.5, .9, '#c4925a', 0, .45, 0)), b2 = move(q => q.box(1.2, .35, 1.2, '#f0a020', 0, .1, 0).box(.9, .8, .9, '#b98a55', 0, .45, 0)); tick(t => { bot.position.set(Math.sin(t * .5) * 5.4, .12, 0); b2.position.set(Math.sin(t * .5 + 2) * 5.4, .12, 1.9) })
    for (let i = 0; i < 14; i++) crate(k, -6.8 + (i % 7) * .95, 16.6 - Math.floor(i / 7), .75, i % 2 ? '#b98a55' : '#a87842'); crowd(k, 3.6, 16, 4, 1.4, 5)
  },
  spacexai({ k, move, note, tick }) {
    // Mars, under glass, a short walk from the car park
    disc(k, -1, 8.5, 6.2, '#c9cdd3', .3); k.cyl(5.7, 5.7, .3, '#b9532e', -1, .3, 8.5, { seg: 30 }); for (let i = 0; i < 16; i++) { const a = i * 2.4, q = 1 + Math.sqrt(i) * 1.1; k.ball(.25 + k.r() * .5, i % 2 ? '#9c4123' : '#cf6a3f', -1 + Math.cos(a) * q, .7, 8.5 + Math.sin(a) * q, { detail: 0 }) } k.cyl(.7, .9, .9, '#f2f3f5', .8, .6, 7, { seg: 12 }).ball(.7, '#f2f3f5', .8, 1.5, 7, { detail: 2 }); oak(k, -3.4, 7, .7); person(k, -1, 10, '#fff', .6); person(k, 0, 10.6, '#fff', .6)
    const dome = new THREE.Mesh(new THREE.SphereGeometry(5.8, 28, 12, 0, TAU, 0, Math.PI / 2), new THREE.MeshStandardMaterial({ color: '#dff2f7', transparent: true, opacity: .2, roughness: .1, depthWrite: false })); dome.position.set(-1, .5, 8.5); dome.scale.y = .75; k.extra.push(dome)
    const rover = move(q => { q.box(.8, .25, 1.1, '#e9ebee', 0, .3, 0).box(.1, .7, .1, '#555', 0, .5, .3).box(.35, .2, .2, '#22262e', 0, 1.2, .3); for (const x of [-.45, .45]) for (const z of [-.4, 0, .4]) q.cyl(.17, .17, .12, '#22262e', x, .1, z, { rz: Math.PI / 2, seg: 8 }) }); tick(t => { rover.position.set(-1 + Math.cos(t * .4) * 3.9, .6, 8.5 + Math.sin(t * .4) * 3.9); rover.rotation.y = -t * .4 })
    note('Mars: 2 years away', 4.6, 1.1, -2.4, 1.3, 15.9, { bg: '#20242f', fg: '#ff9a63' })
    // tank farm, dish, landing pad
    for (let i = 0; i < 3; i++) k.ball(1, '#eef0f3', 6.4, 1.4, 5 + i * 2.6, { detail: 2 }).cyl(.5, .7, .5, '#8b8e98', 6.4, .1, 5 + i * 2.6, { seg: 10 }); disc(k, 5, 15, 2.4, '#4d525c'); k.add(new THREE.TorusGeometry(1.8, .1, 4, 28), '#f1b04c', 5, .2, 15, { rx: Math.PI / 2 }); k.box(2, .03, .25, '#fff', 5, .18, 15)
    const dish = move(q => q.add(new THREE.SphereGeometry(1.7, 18, 8, 0, TAU, 0, 1.1), '#eef0f3', 0, 0, 0, { rx: Math.PI }).cyl(.05, .05, 1.6, '#555', 0, 0, 0, { seg: 5 }), -6, 2.6, 0); dish.rotation.order = 'YXZ'; k.cyl(.25, .4, 1.4, '#8b8e98', -6, .1, 0); tick(t => { dish.rotation.set(.7, Math.sin(t * .3) * 1.4, 0) })
  },
  anthropic({ k, move, note, tick }) {
    path(k, 0, 2, 3, 6, '#ead9bb')
    // the hedge maze: every route leads to a caveat
    path(k, -1.6, 10.6, 11, 11, '#ead9bb'); const H = (x, z, w, d) => k.box(w, 1, d, '#3f8a3a', x, .13, z).box(w + .04, .16, d + .04, '#62ad48', x, 1.08, z), ox = -1.6, oz = 10.6
    for (const s of [5.2, 3.6, 2]) { H(ox, oz - s, s * 2, .5); H(ox - s, oz, .5, s * 2); H(ox + s, oz, .5, s * 2); H(ox - s * .6, oz + s, s * .8, .5); H(ox + s * .6, oz + s, s * .8, .5) } H(ox - 2.8, oz - .5, 1.2, .4); H(ox + 4.4, oz + 1, 1.2, .4); H(ox, oz - 4.4, .4, 1.2)
    // the stop button, at the centre, roped off
    k.cyl(.9, 1.1, .6, '#f3e9d6', ox, .1, oz).cyl(.65, .65, .4, '#d9372c', ox, .7, oz); note('Alignment', 3.4, .9, -1.6, 1.3, 16.6, { bg: '#f3e9d6', fg: '#3b2a24', sub: 'Ongoing' })
    const g = [move(q => person(q, 0, 0, '#cf6a43', 0)), move(q => person(q, 0, 0, '#39424f', 0))]; tick(t => { g.forEach((m, i) => { const u = (t * .12 + i * .5) % 1 * 4, s = 4.4, e = Math.floor(u), f = u - e, P = [[-s, -s], [s, -s], [s, s], [-s, s]], a = P[e], b = P[(e + 1) % 4]; m.position.set(ox + a[0] + (b[0] - a[0]) * f, .15, oz + a[1] + (b[1] - a[1]) * f) }) })
    // an extremely long book, open at page one
    k.box(2.4, .3, 3.2, '#cf6a43', 5.9, .1, 8).box(1.1, .3, 3, '#fffaf0', 5.3, .35, 8, { rz: .08 }).box(1.1, .3, 3, '#fffaf0', 6.5, .35, 8, { rz: -.08 }); for (let i = 0; i < 7; i++) for (const x of [5.3, 6.5]) k.box(.8, .03, .1, '#8d7d6b', x, .68, 6.9 + i * .36)
    for (const z of [2.6, 11.8, 14.6]) blossom(k, 6, z, .9); blossom(k, -6.4, 3, 1); person(k, 5.9, 10.4)
  },
  meta({ k, move, note, tick }) {
    // the metaverse plaza. Capacity 10,000. Legs coming soon.
    k.box(13.6, .1, 14, '#23263f', 0, .1, 9.4); for (let i = 0; i <= 8; i++) k.box(.08, .03, 14, '#6d8bff', -6.8 + i * 1.7, .2, 9.4, { to: 'glow' }).box(13.6, .03, .08, '#6d8bff', 0, .2, 2.4 + i * 1.75, { to: 'glow' })
    const av = [[-4, 6], [3.4, 5.4], [-1, 9.4], [4.6, 11], [-4.8, 12.6]].map(([x, z], i) => { const m = move(q => q.box(.9, .9, .55, ['#f4a64a', '#5fc2e8', '#e87fb0', '#8fd06a', '#b69af0'][i], 0, .9, 0).ball(.45, '#e2b08c', 0, 2.3, 0, { detail: 2 }).box(.75, .3, .5, '#22304a', 0, 2.2, .2).ball(.17, '#e2b08c', -.75, 1.4, .2).ball(.17, '#e2b08c', .75, 1.4, .2), x, 0, z); return m }); tick(t => av.forEach((m, i) => { m.position.y = .35 + Math.sin(t * 1.6 + i) * .18; m.rotation.y = Math.sin(t * .5 + i * 2) }))
    note('Legs: coming soon', 4.8, 1.1, -2, 1.4, 15.5, { bg: '#2f6bdc', fg: '#fff' })
    // offer letters by the truckload
    k.box(2, 1.6, 3.4, '#f2f0ea', 5.4, .4, 14.4).box(1.9, 1.1, 1, '#2f6bdc', 5.4, .4, 16.5); for (let i = 0; i < 12; i++) k.box(.8, .2, .4, '#7fb77a', 4.8 + (i % 2) * .9, 2 + Math.floor(i / 6) * .2, 13.2 + (i % 6) * .45)
    for (const s of [-1, 1]) for (let i = 0; i < 3; i++) cypress(k, s * 7.2, -16 + i * 3, 1)
  },
  tesla({ k, move, note, tick }) {
    // test track: the cars know the way, mostly
    const ring = (a, b, c, y) => { const s = new THREE.Shape(); s.absellipse(0, 0, a, b, 0, TAU); const h = new THREE.Path(); h.absellipse(0, 0, a - 2, b - 2, 0, TAU, true); s.holes.push(h); const e = new THREE.ExtrudeGeometry(s, { depth: .05, bevelEnabled: false, curveSegments: 40 }); e.rotateX(-Math.PI / 2); k.add(e, c, 0, y, 9.6) }; ring(7.2, 7.2, '#3a3c44', .13)
    for (let i = 0; i < 24; i++) { const a = i * TAU / 24; k.box(.1, .02, .7, PAINT, Math.cos(a) * 6.2, .2, 9.6 + Math.sin(a) * 6.2, { ry: -a }) }
    const cs = [0, 1, 2].map(i => move(q => q.box(.9, .35, 1.8, ['#c9252b', '#f2f3f5', '#2f343d'][i], 0, .12, 0).box(.75, .3, 1, '#1f2a33', 0, .45, -.05))); tick(t => cs.forEach((c, i) => { const a = t * .7 + i * 2.1; c.position.set(Math.cos(a) * 6.2, .16, 9.6 + Math.sin(a) * 6.2); c.rotation.y = -a }))
    // the robot dance troupe (remote controlled)
    disc(k, 0, 9.6, 4, '#e9ebee', .3); const rb = [-2, 0, 2].map(x => move(q => q.box(.3, .9, .3, '#22262e', -.22, 0, 0).box(.3, .9, .3, '#22262e', .22, 0, 0).box(.9, 1, .5, '#f2f3f5', 0, .9, 0).ball(.32, '#15181d', 0, 2.3, 0, { detail: 2 }).box(.22, .22, 1, '#f2f3f5', -.6, 1.6, .4).box(.22, .22, 1, '#f2f3f5', .6, 1.6, .4), x, .43, 9.6)); tick(t => rb.forEach((m, i) => { m.rotation.y = Math.sin(t * 3 + i * .3) * .5; m.position.y = .43 + Math.abs(Math.sin(t * 4)) * .2 }))
    // a truck designed with a ruler; the window was fine a minute ago
    { const s = new THREE.Shape(); [[-2, 0], [2, 0], [2.1, .8], [.2, 1.8], [-2.1, 1]].forEach((p, i) => s[i ? 'lineTo' : 'moveTo'](...p)); const e = new THREE.ExtrudeGeometry(s, { depth: 1.6, bevelEnabled: false }); k.add(e, '#b9bfc4', 4.4, .35, .2) } for (const x of [3.1, 5.7]) k.cyl(.4, .4, 1.8, '#22262e', x, -.35, 1, { rx: Math.PI / 2, seg: 12 })
    for (let i = 0; i < 5; i++) k.box(.4, 1.5, .4, '#f2f3f5', -6.4 + i * 1.5, .1, 1.2).box(.42, .5, .1, '#c9252b', -6.4 + i * 1.5, 1, 1.42); note('Please keep hands on wheel', 5.4, 1.1, -3.4, 1.4, 16.9, { bg: '#fff', fg: '#c9252b' })
  },
  openai({ k, move, note, tick }) {
    path(k, 0, 3, 3, 7, '#d6d3c6')
    // the original non-profit, preserved as a museum exhibit
    disc(k, -3, 7.6, 3.6, '#e9e2d4'); k.box(2.4, 1.6, 2, '#b98457', -3, .15, 7.4).cyl(0, 2, 1.1, '#7d5236', -3, 1.75, 7.4, { seg: 4, ry: Math.PI / 4 }).box(.6, 1, .05, '#4f3422', -3, .15, 8.42); for (let i = 0; i < 12; i++) { const a = i * TAU / 12; k.cyl(.07, .1, .8, '#d9b14a', -3 + Math.cos(a) * 3, .15, 7.6 + Math.sin(a) * 3, { seg: 6 }) } k.add(new THREE.TorusGeometry(3, .06, 4, 36), '#b3262e', -3, .85, 7.6, { rx: Math.PI / 2 })
    note('Non-profit, c. 2015', 4.2, 1, -3, 1.2, 11.8, { bg: '#fbf6ec', fg: '#1f2a2c', sub: 'Please do not touch' })
    // the boardroom, fitted with a revolving door
    k.cyl(2.3, 2.5, .3, '#c9c2b2', 4.2, .1, 7).cyl(2.3, 2.3, .3, '#1f2a2c', 4.2, 2.8, 7); const door = move(q => { for (let i = 0; i < 4; i++) { const b = new THREE.BoxGeometry(2, 2.3, .08); b.translate(1, 1.2, 0); b.rotateY(i * TAU / 4); q.add(b, '#9fd0dc') } person(q, 1, .9, '#39424f', 0); person(q, -1, -.9, '#d9614a', 0) }, 4.2, .4, 7); tick(t => { door.rotation.y = t * .9 }); note('Board room', 3.2, .8, 4.2, 3.6, 8.6, { bg: '#1f2a2c', fg: '#f7f3e8', bare: true })
    // plans for the next data centre, and the one after that
    path(k, 0, 14.6, 13, 4, '#b99f7c'); for (let i = 0; i < 9; i++) k.box(.9, .25, .9, '#d5dcd4', -5.4 + i * 1.35, .15, 14.2 + (i % 2)).cyl(.05, .05, 1.2, '#e8892f', -5.4 + i * 1.35, .3, 14.2 + (i % 2), { seg: 4 }); note('Coming soon: 10 gigawatts', 5.4, 1.1, 2, 1.7, 16.9, { bg: '#2b7a63', fg: '#fff' })
    crowd(k, 4.2, 10.6, 3, 1.6, 6); for (const z of [2.6, 11]) { oak(k, -7, z, 1); oak(k, 7, z, 1) }
  },
}

// ---------- one-block companies: [paving, planting, yard]
const yards = {
  palantir: ['#6c6f78', 'cypress', ({ k, move, note, tick }) => { [[-6.4, 5], [-3, 6.6], [3.4, 6.6], [6.4, 5], [-6.8, -1], [6.8, -1]].forEach(([x, z], i) => { k.cyl(.08, .12, 2.8, '#3b3e46', x, Y, z, { seg: 6 }); const c = move(q => q.box(.4, .4, .9, '#e8e9ec', 0, 0, 0).box(.3, .3, .1, '#c9252b', 0, .05, .5, { to: 'glow' }), x, 2.9, z); tick(t => { c.rotation.y = Math.sin(t * .7 + i) * 1.4 }) }); note('Welcome back, ██████', 4.6, 1, 0, 1.3, 7.2, { bg: '#25272d', fg: '#f1efe9' }); person(k, .6, 5.6, '#efe9dc') }],
  databricks: ['#d9b48e', 'oak', ({ k, note }) => { k.cyl(3, 3, .04, '#cbb894', 3.6, .13, 5.6, { seg: 20 }).box(.9, .2, 4, '#9b6b4a', 1.6, .4, 5.4); { const s = new THREE.CapsuleGeometry(.6, 1.6, 4, 8); s.scale(1, .5, 1); s.rotateX(Math.PI / 2); k.add(s, '#c8402b', 4.4, .5, 5.6, { ry: .5 }) } k.box(2.6, .08, .15, '#9b6b4a', 4.4, .8, 5.6, { ry: -.5 }); note('Lake: planned', 3.6, .9, 4.6, 1.2, 7.4, { bg: '#fbf3e6', fg: '#c8402b' }); for (let i = 0; i < 18; i++) k.box(.7, .35, .4, ['#e2553d', '#c8402b'][i % 2], -6.4 + (i % 6) * .75, Y + Math.floor(i / 6) * .36, 6) }],
  stripe: ['#d9d8f2', 'oak', ({ k, note, move, tick }) => { for (let i = 0; i < 9; i++) k.box(.7, .03, 4, i % 2 ? '#5b56d6' : '#efeefa', -6.4 + i * .85, .16, 5.4, { ry: .45 }); for (const [x, n] of [[3, 7], [4.3, 11], [5.6, 5]]) for (let i = 0; i < n; i++) k.cyl(.55, .55, .16, i % 2 ? '#f2b13a' : '#ffd068', x, Y + i * .17, 5, { seg: 14 }); k.box(.4, 1.3, .4, '#4640b8', 1, .1, 7); const b = move(q => q.box(3.4, .14, .14, '#fff', 1.7, 0, 0).box(.6, .15, .16, '#d9372c', 2.6, 0, 0), 1, 1.3, 7.2); tick(t => { b.rotation.z = Math.max(0, Math.sin(t * .8)) * 1.2 }); note('2.9% + 30¢ to enter', 3.8, .8, 4.6, 1, 7.3, { bg: '#5b56d6', fg: '#fff' }) }],
  waymo: ['#d6e3e1', 'oak', ({ k, note, move, tick }) => { for (let i = 0; i < 12; i++) cone(k, -3.6 + Math.cos(i * TAU / 12) * 2.3, 5.4 + Math.sin(i * TAU / 12) * 1.9); const c = move(q => q.box(.9, .4, 1.7, '#fff', 0, .1, 0).box(.75, .32, .9, '#30424e', 0, .5, 0).cyl(.2, .2, .22, '#1d2024', 0, .82, 0, { seg: 8 }), -3.6, Y, 5.4); tick(t => { c.rotation.y = Math.floor(t * 1.5) % 8 * .78; c.position.x = -3.6 + Math.sin(t) * .25 }); note('Rerouting…', 3, .8, .4, 1.1, 6.8, { bg: '#1f6f68', fg: '#fff' }); for (let i = 0; i < 3; i++) k.box(.35, 1.4, .35, '#fff', 3.4 + i * 1.5, .1, 5).box(.36, .4, .36, '#7fd0c4', 3.4 + i * 1.5, 1, 5); person(k, 5, 6.6); person(k, 5.7, 6.4) }],
  deepseek: ['#c4c0b6', 'oak', ({ k, note, move, tick }) => { [[-5.6, 5], [5.6, 4.4], [-6, -4.6], [2, 6.4]].forEach(([x, z], i) => { disc(k, x, z, .9, '#3c332b'); for (let j = 0; j < 7; j++) k.box(.5, .2, .4, '#a9a59b', x + Math.cos(j * .9) * 1, Y, z + Math.sin(j * .9) * 1, { ry: j, rx: .3 }); const p = move(q => q.cyl(.14, .14, 2.2, '#2f56e0', 0, 0, 0, { seg: 8 }).box(.3, .3, .7, '#2f56e0', 0, 2.1, .2).box(.22, .22, .05, '#ffe2a0', 0, 2.14, .56, { to: 'glow' }), x, 0, z); tick(t => { p.position.y = -1.6 + Math.max(0, Math.sin(t * .8 + i * 1.6)) * 1.7; p.rotation.y = t * .6 + i }) }); note('Everything must go', 4, .9, -2, 1.1, 7.2, { bg: '#f1b04c', fg: '#33263a' }) }],
  cognition: ['#dcd8ea', 'cypress', ({ k, note }) => { for (let i = 0; i < 16; i++) { const x = -5.6 + (i % 5) * .9, y = Y + (i % 3) * .5, z = 5 + Math.floor(i / 5) * .8; k.box(.6, .12, .6, '#3b4152', x, y + .3, z, { ry: i, rz: i % 3 * .5 }).box(.6, .7, .1, '#3b4152', x, y + .35, z - .3, { ry: i }) } note('Free chairs', 3, .8, -3.8, 1.2, 7.4, { bg: '#2c3a5e', fg: '#fff' }); for (let i = 0; i < 6; i++) k.box(.46, .5, .36, '#f4efe4', 1.4 + i * .95, .35, 6).box(.4, .34, .36, '#e2a350', 1.4 + i * .95, .9, 6).box(.28, .1, .05, '#46e0c0', 1.4 + i * .95, 1, 6.2, { to: 'glow' }); note('Interviews', 2.4, .7, 6, 1.9, 5, { bg: '#e2a350', fg: '#2c2433' }) }],
  cursor: ['#bdbab6', 'oak', ({ k, note, move, tick }) => { const key = move(q => q.box(3.4, .5, 2, '#f4efe4', 0, 0, 0).box(3, .2, 1.6, '#fffdf8', 0, .5, 0), -4.4, .3, 5.6); k.box(4, .3, 2.6, '#24232c', -4.4, .1, 5.6); tick(t => { key.position.y = .3 - (t * 1.4 % 1 < .25 ? .22 : 0) }); note('Tab', 2, .8, -4.4, 1.25, 6.7, { bg: '#24232c', fg: '#fff', bare: true }); k.box(1.4, .8, 3, '#e9b01f', 5.4, .4, 5).box(1.3, 1, 1, '#e9b01f', 5.4, 1, 6).box(1.1, .5, .1, '#22384a', 5.4, 1.4, 6.5).box(.15, .15, 2.4, '#555', 5.4, 1.8, 4, { rx: -.5 }); for (let i = 0; i < 5; i++) cone(k, -.8 + i, 7.2); for (let i = 0; i < 6; i++) crate(k, .6 + (i % 3) * .9, 4.6, .8, '#b98a55', Y + Math.floor(i / 3) * .8) }],
  cerebras: ['#e3d3c4', 'palm', ({ k, note }) => { for (let i = 0; i < 6; i++) k.cyl(1.5, 1.5, .12, i % 2 ? '#c98f4a' : '#8a6fd0', -5, Y + i * .2, 5.4, { seg: 26 }); note('Do not cut', 3, .9, -5, 2.1, 6.4, { bg: '#f0713c', fg: '#fff' }); k.box(3, .9, 1.6, '#8c8f98', 4.4, .1, 5.2).cyl(1.2, 1.2, .1, '#dfe3e6', 4.4, 1, 5.2, { rx: Math.PI / 2, seg: 18 }); for (let i = 0; i < 5; i++) k.box(1.6, .02, .02, '#fff', 4.4, 1.2 + i * .25, 6, { rz: i * .5 }); note('Saw, never used', 3.4, .8, 4.4, .7, 7.2, { bg: '#fff', fg: '#5a5d66' }) }],
  figure: ['#c9cfd2', 'oak', ({ k, note, move, tick }) => { for (const z of [4.6, 6.4]) { for (const x of [-7, 0]) k.box(.12, 2.2, .12, '#8b8e94', x, .1, z); k.box(7, .03, .03, '#fff', -3.5, 2.2, z) } const s = [...Array(12)].map((_, i) => move(q => q.box(.8, .9, .06, ['#7fa6d5', '#e4775a', '#f4f1ea', '#e9b01f'][i % 4], 0, -.95, 0).box(1.2, .3, .06, ['#7fa6d5', '#e4775a', '#f4f1ea', '#e9b01f'][i % 4], 0, -.35, 0), -6.3 + (i % 6) * 1.12, 2.2, i < 6 ? 4.6 : 6.4)); tick(t => s.forEach((m, i) => { m.rotation.x = Math.sin(t * 1.8 + i * .6) * .25 })); k.box(1.6, 1.3, 1.4, '#a87f55', 4, .1, 5.4).ball(.8, '#f4f1ea', 4, 1.6, 5.4).ball(.5, '#7fa6d5', 4.5, 1.8, 5.6); note('Day 412: socks', 3.2, .8, 4.4, .9, 7.2, { bg: '#26282c', fg: '#fff' }) }],
  perplexity: ['#cfe0de', 'cypress', ({ k, note }) => { for (let i = 0; i < 5; i++) note(`[${i + 1}]`, 1, .9, -6 + i * 1.7, .8, 5 + (i % 2) * 1.4, { bg: '#f6f0e2', fg: '#1d5a60' }); for (let i = 0; i < 12; i++) k.box(1.7 - (i % 3) * .2, .28, 1.1, ['#0f9aa5', '#f3b64f', '#c65a43', '#e9e0cd'][i % 4], 4.6, Y + i * .29, 5.4, { ry: Math.sin(i * 2) * .25 }); person(k, 3, 6, '#39424f'); note('Citation needed', 3.4, .8, 4.6, .9, 7.3, { bg: '#1d5a60', fg: '#fff' }) }],
  ssi: ['#b4b4b0', 'none', ({ k, note, move, tick }) => { for (let i = 0; i < 16; i++) if (Math.abs(i - 7.5) > 1.6) k.box(.1, 1.7, .1, '#6e706e', -7.2 + i * .96, .1, 7.3); for (const s of [-1, 1]) for (const y of [.6, 1.2, 1.7]) k.box(5.2, .05, .05, '#8e908e', s * 4.6, y, 7.3); k.box(1.5, 1.8, 1.5, '#8e8f8d', 2.8, .1, 5.6).box(1.7, .2, 1.7, '#5f6362', 2.8, 1.9, 5.6).box(1, .6, .06, '#22262b', 2.8, .9, 6.4); disc(k, -4, 4.8, 1.2, '#8e8f8d', .2); k.box(.9, .1, .2, '#f0b429', -4, .33, 4.8); note('No comment', 3, .8, -4.6, 1.2, 7.4, { bg: '#f1efe9', fg: '#33363a' }); const g = move(q => person(q, 0, 0, '#22262b', 0)); tick(t => g.position.set(Math.sin(t * .4) * 5.6, Y, 4)) }],
  sierra: ['#c7d2b4', 'cypress', ({ k, note }) => { for (let i = 0; i < 4; i++) { const x = -6 + i * 1.7; k.box(1, 2, 1, '#c9372c', x, .1, 5.4).box(.7, 1.2, .06, '#bfe0ea', x, .6, 5.94).box(1.1, .25, 1.1, '#f4f1ea', x, 2.1, 5.4) } for (const [x, z, c] of [[3.4, 5, '#f0b429'], [5.8, 5.8, '#e4572e']]) k.cyl(0, 1.3, 1.5, c, x, .1, z, { seg: 4, ry: .78 }); k.ball(.3, '#ff9a3c', 4.6, .4, 7, { to: 'glow' }); person(k, 4, 7.2); person(k, 5.3, 7); note('You are caller 4,012', 4.2, .8, -3.4, 1, 7.3, { bg: '#2f5f4a', fg: '#fff' }) }],
  mistral: ['#e6d3ad', 'cypress', ({ k, note, move, tick }) => { k.box(6, .04, 1.8, '#d9c08c', -3.6, .14, 5.4); for (let i = 0; i < 6; i++) k.ball(.2, i % 2 ? '#aeb6bb' : '#7d868c', -5.6 + i * .8, .32, 5.1 + (i % 3) * .3); person(k, -6.2, 5.6, '#2f56a8'); person(k, -.4, 5.4, '#c9372c'); for (let i = 0; i < 13; i++) k.box(.36, .36, .04, ['#d3562e', '#f7c948', '#fff'][i % 3], -6 + i, 2.6 - Math.sin(i / 12 * Math.PI) * .6, 7, { rz: .78 }); for (const x of [-6.5, 6.5]) k.box(.1, 2.9, .1, '#8a6a4a', x, .1, 7); for (const [x, z] of [[2.6, 5], [4.4, 5.8], [6, 4.6]]) table(k, x, z, '#e8892f'); k.box(2.4, .3, .5, '#d9a050', 4, .9, 3.4, { ry: .3 }); note('Fermé (déjeuner)', 3.4, .8, 0, 1, 7.4, { bg: '#fff4dc', fg: '#d3562e' }) }],
  coreweave: ['#bfc3cc', 'none', ({ k, note, move, tick }) => { k.ball(1.5, '#f0a5b0', -4.6, 1.7, 5.2, { detail: 2 }).cyl(.4, .4, .4, '#e58a98', -3.2, 1.6, 5.2, { rz: Math.PI / 2 }).box(.8, .1, .15, '#7a3f4a', -4.6, 3.15, 5.2); for (const [a, b] of [[-.8, -.6], [.8, -.6], [-.8, .6], [.8, .6]]) k.cyl(.25, .25, .8, '#e58a98', -4.6 + a, .1, 5.2 + b, { seg: 8 }); note('IOU $30B', 2.6, .8, -4.6, 1, 7.3, { bg: '#fffaf0', fg: '#2c3b7a' }); for (const x of [1.4, 6.8]) k.box(.3, 4.4, .3, '#f0ad1e', x, .1, 5.4); k.box(6, .35, .5, '#f0ad1e', 4.1, 4.4, 5.4); const c = move(q => q.box(.05, 1.8, .05, '#333', 0, .8, 0).box(1.7, .9, 1, '#3d5fd0', 0, 0, 0)); tick(t => c.position.set(4.1 + Math.sin(t * .6) * 1.7, 1.6 + Math.sin(t * .9) * .7, 5.4)) }],
  yours: ['#d9cdb4', 'oak', ({ k, note }) => { k.box(2.6, .12, 1.5, '#2b7a63', -4.6, .9, 5.2).box(.05, .35, 1.6, '#fff', -4.6, 1, 5.2).box(.1, .8, 1.2, '#555', -5.6, .1, 5.2).box(.1, .8, 1.2, '#555', -3.6, .1, 5.2); person(k, -6.6, 5.2); person(k, -2.6, 5.2); for (let i = 0; i < 9; i++) k.box(1, .12, 1, i % 2 ? '#efe4cf' : '#d9b98a', 4.6, Y + i * .13, 5, { ry: i * .2 }); note('Hiring: co-founder', 3.8, .9, 0, 1.2, 7.3, { bg: '#fffaf0', fg: '#3a2b3f', sub: 'Pays in vibes' }); k.box(1.8, .5, .8, '#7f94c9', 6.2, .1, 3).box(1.8, .6, .25, '#7f94c9', 6.2, .5, 2.7) }],
  cloudflare: ['#ead9c2', 'oak', ({ k, note, move, tick }) => { for (let i = 0; i < 8; i++) { const x = -6.4 + (i % 4) * 1.15, z = 4.6 + Math.floor(i / 4) * 1.3; person(k, x, z); k.cyl(.02, .02, .7, '#5a5148', x + .1, .9, z, { seg: 4 }).cyl(0, .5, .3, i % 2 ? '#f08a3c' : '#fff4e2', x + .1, 1.5, z, { seg: 8 }) } k.box(2.6, 2, .3, '#f6efe2', 4.6, .5, 5.2); for (let i = 0; i < 9; i++) k.box(.7, .5, .08, i % 4 ? '#8fb0c4' : '#e9b01f', 3.85 + (i % 3) * .75, .65 + Math.floor(i / 3) * .58, 5.4); note('Select all the umbrellas', 4.6, .9, 4, 3.1, 5.6, { bg: '#2f7dd1', fg: '#fff' }); const b = move(q => q.box(.6, .7, .5, '#aab1b8', 0, .3, 0).box(.4, .35, .4, '#d9dde0', 0, 1, 0).box(.3, .1, .05, '#ff4a36', 0, 1.12, .22, { to: 'glow' }), .6, Y, 6.4); tick(t => { b.position.x = .6 + Math.sin(t * .8) * .8 }) }],
  datadog: ['#d6cde6', 'cypress', ({ k, note, move, tick }) => { k.box(1.6, .04, 7, '#ffffff', 5, .15, 3.6); for (let i = 0; i < 11; i++) k.box(1 - (i % 3) * .2, .02, .12, '#a79fb8', 4.9, .2, .8 + i * .55); note('Page 1 of 212', 3, .8, 5, 1, 7.4, { bg: '#d9412e', fg: '#fff' }); for (let i = 0; i < 4; i++) { const x = -6 + i * 1.7; k.box(1.3, 1, .7, '#1d1630', x, .3, 5.6); const d = move(q => q.box(.08, .4, .06, '#7fe3c4', 0, 0, 0, { to: 'glow' }), x, .75, 6); tick(t => { d.rotation.z = Math.sin(t * 1.7 + i * 2) * 1.2 }) } note('All systems nominal-ish', 4.2, .8, -3.4, 2.1, 5.4, { bg: '#5b3a94', fg: '#fff' }); person(k, -2, 6.9) }],
  figma: ['#e4e1ea', 'blossom', ({ k, note, move, tick }) => { const C = ['#ff7a59', '#8b6cf0', '#2fb98a', '#f2b632']; k.box(5.4, .05, 3.4, '#fbfaf6', -3.8, .14, 5.4); for (const [x, z] of [[-6.5, 3.7], [-1.1, 3.7], [-6.5, 7.1], [-1.1, 7.1]]) k.box(.4, .4, .4, '#4a9df0', x, .1, z); k.box(1.6, .5, 1.2, C[0], -5.2, .18, 5).box(1, .9, 1, C[1], -3.2, .18, 5.8); note('Frame 1 (copy) (copy)', 3.8, .7, -3.8, .75, 7.4, { bg: '#4a9df0', fg: '#fff' }); for (let i = 0; i < 4; i++) k.cyl(.5, .5, .5, C[i], 2.4 + i * 1.2, .1, 5, { seg: 18 }); note('Auto layout', 3, .8, 4.4, 1, 6.8, { bg: '#2c2a33', fg: '#fff' }); const c = move(q => q.cyl(0, .4, 1, '#2c2a33', 0, 0, 0, { seg: 3, rz: .5 }), 0, .8, 5); tick(t => c.position.set(4.2 + Math.sin(t * .9) * 2, 1, 5 + Math.cos(t * .7) * .4)) }],
}

// ---------- half-block startups: small yard at the front, x within +-3.4
const small = {
  scale: ['#d9d5e6', 'oak', ({ k, note }) => { for (let i = 0; i < 6; i++) crate(k, -2.6 + (i % 3) * .85, 4.4 + Math.floor(i / 3), .75, '#7a6bb0'); for (let i = 0; i < 5; i++) crate(k, 1.2 + (i % 3) * .85, 4.4 + Math.floor(i / 3), .75, '#f0b429'); note('Cat', 1.7, .7, -1.8, .8, 6.8, { bg: '#7a6bb0', fg: '#fff' }); note('Not cat', 2, .7, 1.8, .8, 6.8, { bg: '#f0b429', fg: '#2b2740' }) }],
  elevenlabs: ['#dbd6cc', 'cypress', ({ k, note }) => { rod(k, .3, 2.4, '#3d3a48', 0, 1.4, 5.4, { rz: .5 }); k.ball(.8, '#a7abb5', -.75, 2.8, 5.4, { detail: 2 }); for (const s of [-1, 1]) k.box(1.1, 1.9, .9, '#25232e', s * 2.6, .1, 5).cyl(.35, .35, .1, '#8d8aa0', s * 2.6, .5, 5.46, { rx: Math.PI / 2, seg: 14 }).cyl(.22, .22, .1, '#8d8aa0', s * 2.6, 1.3, 5.46, { rx: Math.PI / 2, seg: 14 }); note('Is this thing real?', 3.4, .7, 1, .8, 7.1, { bg: '#25232e', fg: '#fff' }) }],
  physical: ['#cbdcd6', 'oak', ({ k, note }) => { for (let i = 0; i < 9; i++) k.box(1.8, .2, 1.3, ['#7fa6d5', '#e4775a', '#f4f1ea', '#e9b01f'][i % 4], -1.8, Y + i * .21, 5.2); k.ball(1, '#f4f1ea', 1.8, .7, 5).ball(.7, '#e4775a', 2.4, .6, 5.6).ball(.6, '#7fa6d5', 1.2, .5, 5.8); note('Before / after', 3, .7, 0, .8, 7.1, { bg: '#24423f', fg: '#fff' }) }],
  harvey: ['#ddd0b4', 'cypress', ({ k, note }) => { for (let i = 0; i < 10; i++) k.box(1.6, .3, 1.1, ['#7a2f2a', '#2f4a3a', '#3a2f22'][i % 3], -2, Y + i * .31, 5, { ry: Math.sin(i) * .2 }); for (let i = 0; i < 6; i++) { person(k, .4 + (i % 3) * 1, 4.4 + Math.floor(i / 3) * 1, '#39424f', .4 + (1 - Math.floor(i / 3)) * .3) } k.box(3.2, .35, .7, '#8a5a34', 1.4, .1, 5.4).box(3.2, .65, .7, '#8a5a34', 1.4, .1, 4.4); note('Billed by the token', 3.2, .7, .6, .8, 7.1, { bg: '#3a2f22', fg: '#f7f1e2' }) }],
  lovable: ['#f3d9d8', 'blossom', ({ k, note }) => { for (let i = 0; i < 46; i++) { const a = i / 46 * TAU, q = 1 - (i % 3) * .3, x = 16 * Math.sin(a) ** 3, y = 13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a); k.ball(.2, ['#e2476a', '#f58aa0', '#fff'][i % 3], x * .12 * q, .3, 5 - y * .11 * q, { detail: 0 }) } for (let i = 0; i < 3; i++) k.box(.9, 1.3, .06, ['#b89af0', '#f2b27a', '#fff7f0'][i], 2.8, .1, 4 + i * .9, { rx: -.5 }); note('Works on my prompt', 3.4, .7, 0, .7, 7.2, { bg: '#d9506a', fg: '#fff' }) }],
  supabase: ['#cfe3d6', 'oak', ({ k, note }) => { const G = '#3c8a45', x = 0, z = 5; k.ball(1.1, G, x, 1.7, z, { detail: 2 }).ball(.75, '#4c9d50', x + 1.3, 2, z + .1, { detail: 2 }).cyl(.55, .55, .12, '#5cb05c', x + 1, 1.7, z + .75, { rx: 1.3, seg: 12 }); for (const [a, b] of [[-.6, -.5], [.6, -.5], [-.6, .5], [.6, .5]]) k.cyl(.26, .3, 1, G, x + a, .1, z + b, { seg: 8 }); tube(k, [[x + 1.9, 1.9, z], [x + 2.4, 1.3, z], [x + 2.5, .7, z], [x + 2.9, .5, z]], .17, '#4c9d50'); note('Just use Postgres', 3.4, .7, -.6, .8, 7.1, { bg: '#1f3d2f', fg: '#8ff0bd' }) }],
  huggingface: ['#f6e4b0', 'blossom', ({ k, note }) => { for (let i = 0; i < 7; i++) k.ball(.6, ['#f28a8a', '#f5c242', '#8fc7e8'][i % 3], -2.8 + (i % 4) * 1.1, .45, 4.2 + Math.floor(i / 4) * 1.2, { detail: 1 }); k.box(1.8, .9, .9, '#b98457', 2.3, .1, 5).box(2.1, .15, 1.2, '#f5c242', 2.3, 2, 5).box(.08, 1.9, .08, '#8a5a34', 1.4, .1, 5.4).box(.08, 1.9, .08, '#8a5a34', 3.2, .1, 5.4); note('Free models', 2.8, .7, 0, .7, 7.2, { bg: '#fffaf0', fg: '#3a2d12', sub: 'Please take one' }) }],
  yc: ['#e9cdb4', 'none', ({ k, note }) => { k.box(6.4, .1, 2.6, '#5a4030', 0, .12, 4.8); for (let i = 0; i < 18; i++) { const x = -2.7 + (i % 6) * 1.08, z = 4 + Math.floor(i / 6) * .8; k.cyl(.03, .04, .4, '#4c9438', x, .2, z, { seg: 4 }).ball(.17 + (i % 4) * .05, '#6bbf45', x, .65, z, { detail: 0 }) } k.box(1, .5, .7, '#f06a24', 2.8, .4, 6.8).cyl(.2, .2, .1, '#333', 2.2, .12, 6.8, { rx: Math.PI / 2, seg: 8 }); note('$500k per seedling', 3.4, .7, -1, .7, 7.2, { bg: '#f06a24', fg: '#fff' }) }],
  thinking: ['#e2d3ba', 'oak', ({ k, note }) => { k.box(1.2, 1, 1.2, '#b9b3a6', -1.6, .1, 5).box(.8, .9, .6, '#7e8a86', -1.6, 1.1, 4.9).box(.7, .35, 1, '#7e8a86', -1.6, 1.1, 5.3).ball(.38, '#7e8a86', -1.5, 2.35, 5.1, { detail: 1 }).box(.2, .8, .2, '#7e8a86', -1.4, 1.4, 5.4, { rx: .2 }); for (let i = 0; i < 16; i++) k.box(.42, .06, .42, (i + Math.floor(i / 4)) % 2 ? '#3b2f26' : '#f7ecd6', 1 + (i % 4) * .42, .8, 4.4 + Math.floor(i / 4) * .42); k.box(.4, .7, .4, '#8a5a34', 1.6, .1, 5); person(k, 1.6, 6.4); note('Still thinking', 3, .7, 0, .7, 7.3, { bg: '#3b2f26', fg: '#f7ecd6' }) }],
  github: ['#d3d6d8', 'oak', ({ k, note }) => { tube(k, [[-2.8, .2, 3], [-2.8, .2, 5], [-2.8, .2, 7]], .16, '#2fb457'); tube(k, [[-2.8, .2, 3.4], [-1.2, .2, 4.4], [-1.2, .2, 5.6], [-2.8, .2, 6.6]], .16, '#e8892f'); for (const [x, z] of [[-2.8, 3.4], [-1.2, 4.6], [-1.2, 5.4], [-2.8, 6.6]]) k.ball(.36, '#fff', x, .35, z); rod(k, .16, 3, '#c3c9ce', 1.8, 1.6, 5); k.box(1.2, .2, .2, '#c3c9ce', 1.8, 3, 5); for (let i = 0; i < 4; i++) k.box(.14, 1.1, .16, '#c3c9ce', 1.27 + i * .355, 3.1, 5); note('Fork me', 2.4, .7, 1.4, .7, 7.2, { bg: '#22272e', fg: '#56e07c' }) }],
  vercel: ['#dadad7', 'cypress', ({ k, note }) => { for (const [r, c] of [[2.2, '#1c1d21'], [1.6, '#f4f3ef'], [1, '#1c1d21'], [.45, '#e4572e']]) k.cyl(r, r, .03 + (2.2 - r) * .02, c, -.8, .14, 5, { seg: 28 }); crate(k, 1.2, 4.2, .7, '#f4f3ef'); crate(k, 2.4, 5.2, .7, '#f4f3ef'); crate(k, 2.8, 4, .7, '#f4f3ef'); note('Friday deploys OK', 3.2, .7, 0, .7, 7.4, { bg: '#1c1d21', fg: '#fff' }) }],
  replit: ['#eeddc8', 'oak', ({ k, note }) => { k.box(3, .3, 2.4, '#c99a62', -1.6, .1, 5).box(2.7, .1, 2.1, '#efdca8', -1.6, .35, 5).cyl(0, .6, .8, '#e6cf90', -2.1, .4, 5, { seg: 6 }).cyl(.3, .35, .5, '#ef7a3a', -.9, .4, 5.4, { seg: 8 }); for (let i = 0; i < 6; i++) k.box(.8, .5, .8, ['#ef7a3a', '#f4ead9', '#d95f2a'][i % 3], 1.8 + (i % 2) * .85, Y + Math.floor(i / 2) * .52, 5); note('Agent at play', 2.8, .7, 0, .7, 7.2, { bg: '#ef7a3a', fg: '#fff' }) }],
  midjourney: ['#ddd3e6', 'blossom', ({ k, note }) => { k.cyl(.7, .8, .4, '#b9b3a6', -1.6, .1, 5).box(1.3, 1.3, .5, '#e2b08c', -1.6, .5, 5); for (let i = 0; i < 6; i++) rod(k, .12, 1.1 + Math.sin(i / 5 * Math.PI) * .4, '#e2b08c', -2.22 + i * .25, 2.2, 5, { rz: (2.5 - i) * .09 }); for (const [x, c] of [[1, '#2f7dd1'], [2.6, '#e4572e']]) k.box(1.1, .9, .08, '#fff', x, 1, 5).box(.7, .5, .1, c, x, 1.2, 5.02).box(.07, 1.7, .07, '#8a5a34', x - .3, .1, 4.8, { rz: -.12 }).box(.07, 1.7, .07, '#8a5a34', x + .3, .1, 4.8, { rz: .12 }); note('Hand, anatomically correct', 3.8, .7, 0, .7, 7.2, { bg: '#2d2440', fg: '#f3e3b8' }) }],
  runway: ['#d2d3cf', 'palm', ({ k, note }) => { k.box(2, 1.2, .12, '#26282c', -2, .3, 6).box(2.05, .3, .14, '#fff', -2, 1.6, 6, { rz: .2 }); for (let i = 0; i < 4; i++) k.box(.22, .3, .16, '#26282c', -2.75 + i * .5, 1.48 + i * .1, 6.02, { rz: .2 }); note('Take 4,096', 2.6, .7, -1.8, .7, 7.3, { bg: '#e4775a', fg: '#fff' }) }],
  notion: ['#e6e1d6', 'oak', ({ k, note }) => { for (let i = 0; i < 9; i++) k.box(.9, .5 + (i % 3) * .3, .9, ['#fbfaf6', '#2b2a28', '#d9604c', '#e3c56b'][i % 4], -2.6 + (i % 5) * 1.15, Y, 4.2 + Math.floor(i / 5) * 1.3); note('Untitled', 2.4, .7, -.8, .8, 7.1, { bg: '#fbfaf6', fg: '#2b2a28' }) }],
  linear: ['#c9cad6', 'cypress', ({ k, note }) => { for (let i = 0; i < 5; i++) k.box(5.6, .02, .1, '#a9b2ff', 0, .17, 3.8 + i * .6, { to: 'glow' }); for (let i = 0; i < 4; i++) k.cyl(.28, .28, .12, ['#a9b2ff', '#a9b2ff', '#e9b01f', '#8f949c'][i], -2.4, .18, 3.8 + i * .6, { seg: 14 }); person(k, 2, 5); note('Bugs: queue here', 3.2, .7, 0, .8, 7.1, { bg: '#23242c', fg: '#fff' }) }],
  docker: ['#d5dbe2', 'oak', ({ k, note }) => { for (let i = 0; i < 5; i++) k.box(1.6, .8, 1, ['#e4775a', '#3f9d8a', '#f2b632', '#7f9fd8', '#f4f1ea'][i], -2.2 + (i % 3) * 1.7, Y + Math.floor(i / 3) * .82, 4.8); k.add(new THREE.TorusGeometry(.5, .12, 6, 16, Math.PI), '#5a5d66', 2.6, .5, 6.2, { rx: Math.PI }).box(.14, 1.3, .14, '#5a5d66', 2.6, .1, 6.2); note('Nearest port: 8080', 3.4, .7, -.6, .8, 7.1, { bg: '#2c63b8', fg: '#fff' }) }],
  gitlab: ['#ddd3e8', 'oak', ({ k, note }) => { for (let i = 0; i < 3; i++) { const x = -2.4 + i * 2.2; k.box(1.2, .9, 1, ['#f2935a', '#ece4f2', '#5bb6a0'][i], x, .1, 4.6).cyl(0, 1, .6, '#38285a', x, 1, 4.6, { seg: 4, ry: Math.PI / 4 }).box(.3, .5, .05, '#fff', x, .2, 5.12, { to: 'lit' }) } for (let i = 0; i < 14; i++) k.box(1, .07, .75, i % 2 ? '#fff' : '#e8e2f0', 2.4, Y + i * .075, 6); note('You’re on mute', 3, .7, -.8, .8, 7.1, { bg: '#38285a', fg: '#fff' }) }],
  bolt: ['#e8e2c8', 'none', ({ k, note }) => { k.box(1.2, 2.2, .15, '#2f7dd1', -2.2, .1, 5, { ry: .4 }).ball(.08, '#ffd68a', -1.8, 1.2, 5.05); for (let i = 0; i < 5; i++) k.box(1.8, .12, .3, '#c99a62', 1.6, Y + i * .13, 4.6 + (i % 2) * .15, { ry: i * .1 }); cone(k, 0, 5.6); cone(k, 2.8, 5.8); note('Door, slightly late', 3.4, .7, 0, .8, 7.1, { bg: '#2b2a28', fg: '#f2d04a' }) }],
  langchain: ['#d3ddd2', 'oak', ({ k, note }) => { for (let i = 0; i < 7; i++) k.add(new THREE.TorusGeometry(.42, .13, 7, 16), i === 4 ? '#e8b04a' : '#8c939c', -2.6 + i * .72 + (i > 4 ? .4 : 0), .5, 5, { rx: i % 2 ? Math.PI / 2 : 0 }); note('Mind the abstraction', 3.4, .7, 0, .8, 7.1, { bg: '#2f5d50', fg: '#fff' }) }],
  warp: ['#c6c9d2', 'cypress', ({ k, note }) => { for (let a = 0; a < 3; a++) for (let b = 0; b < 7; b++) k.box(.7, .25, .6, a === 1 && b === 3 ? '#7fe3c4' : '#eceef3', -2.4 + b * .8, .12, 4.1 + a * .75); note('Press any key', 2.8, .7, 0, .8, 7.1, { bg: '#14161d', fg: '#7fe3c4' }) }],
  postman: ['#efdccb', 'oak', ({ k, note }) => { for (let i = 0; i < 4; i++) { const x = -2.6 + i * 1.3; k.box(.12, 1, .12, '#8a5a34', x, .1, 4.8).box(.75, .55, 1, i % 2 ? '#e8683a' : '#fff', x, 1.1, 4.8).box(.06, .45, .06, '#d9412e', x + .42, 1.4, 4.6) } for (let i = 0; i < 6; i++) k.box(.7, .06, .45, '#fffdf6', 2 + (i % 2) * .5, Y + i * .02, 5.4 + i * .12, { ry: i }); note('GET in line', 2.8, .7, 0, .8, 7.1, { bg: '#e8683a', fg: '#fff' }) }],
  sentry: ['#d8cfe0', 'cypress', ({ k, note }) => { k.cyl(1.1, 1.3, .3, '#b9b3a6', -1.8, .1, 5, { seg: 14 }); for (let i = 0; i < 5; i++) k.box(1.5 - i * .1, .24, 1.1, ['#d9412e', '#f2b632', '#4b3a6b'][i % 3], -1.8, .4 + i * .25, 5, { ry: i * .2 }); for (let i = 0; i < 4; i++) cone(k, .4 + i * .8, 5.6); note('Stack trace', 2.8, .7, 0, .8, 7.1, { bg: '#4b3a6b', fg: '#fff' }) }],
  neon: ['#2c3a37', 'palm', ({ k, note }) => { for (let i = 0; i < 4; i++) k.box(5.8 - i * 1.2, .05, .12, i % 2 ? '#4fe0d0' : '#7dffb0', 0, .2, 3.8 + i * .6, { to: 'glow' }); person(k, 2.6, 5.6); person(k, -2.6, 5.8); note('Branch of the database', 3.6, .7, 0, .8, 7.1, { bg: '#1f2a28', fg: '#7dffb0' }) }],
  resend: ['#d6d5d0', 'oak', ({ k, note }) => { k.cyl(1.1, .9, 1.2, '#5a5d66', -1.8, .1, 5, { seg: 14 }); for (let i = 0; i < 12; i++) k.box(.7, .06, .45, '#fffdf6', -1.8 + Math.cos(i * 2.4) * .6, 1.2 + (i % 4) * .08, 5 + Math.sin(i * 2.4) * .6, { ry: i, rx: (i % 3) * .3 }); for (let i = 0; i < 5; i++) k.box(.7, .05, .45, '#fffdf6', .8 + i * .5, Y, 4.6 + (i % 3) * .7, { ry: i }); note('noreply@lawn', 3, .7, 0, .8, 7.1, { bg: '#17181c', fg: '#fff' }) }],
}

export function campus(i, id, p, land) {
  const k = new Kit(60 + i), g = new THREE.Group(), ticks = []; k.extra = []
  const move = (fn, x = 0, y = 0, z = 0) => { const q = new Kit(5); fn(q); const m = q.build(); m.position.set(x, y, z); g.add(m); return m }
  // signboards are one plane each: cheap enough to have dozens
  const note = (text, w, h, x, y, z, o) => {
    const cv = document.createElement('canvas'); cv.height = 128; cv.width = Math.round(128 * w / h); drawSign(cv, text, o)
    const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8
    const m = new THREE.MeshStandardMaterial({ map: tex, emissive: 0xffffff, emissiveMap: tex, emissiveIntensity: .12, roughness: .7 }); signMats.push(m)
    const s = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m); s.position.set(x, y, z); g.add(s)
    if (!o.bare) k.box(w + .12, h + .12, .1, o.bg, x, y - h / 2 - .06, z - .07).box(.1, y, .1, '#5b5f66', x - w * .36, 0, z - .1).box(.1, y, .1, '#5b5f66', x + w * .36, 0, z - .1)
    return s
  }
  const a = { k, move, note, tick: f => ticks.push(f) }
  if (p.plot >= 2) {
    const W = p.w / 2 - 1, wide = p.plot === 4
    path(k, p.at[0], p.at[1], wide ? 21 : 14.6, wide ? 17 : 14, '#d6d1c4')
    giants[id](a)
    // planting on the boundary only, so the middle stays open
    const pl = { nvidia: cypress, google: oak, microsoft: oak, apple: cypress, amazon: oak, spacexai: palm, anthropic: blossom, meta: palm, tesla: palm, openai: oak }[id]
    for (let q = -W; q <= W; q += wide ? 3.6 : 3.4) pl(k, q, -17, 1); if (wide) { for (let q = -13.4; q < 14; q += 3.8) if (Math.abs(q) > 3) { pl(k, -17, q, 1); pl(k, 17, q, 1) } ramp(k, 0, -16.6, 0); ramp(k, 0, 16.6, 0) }
    for (const s of [-1, 1]) ramp(k, s * (p.w / 2 - 1.4), 0, 1)
  } else {
    const half = p.plot === .5, [pave, plant, yard] = (half ? small : yards)[id], pl = PLANT[plant]
    path(k, 0, -2, half ? 6.6 : 11 * Math.min(1, p.s + .05), half ? 7 : 9.6, pave); path(k, 0, half ? 4.6 : 5.4, half ? 1.6 : 2.4, half ? 6.8 : 5.4, pave)
    yard(a)
    if (pl) { for (let q = -1; q <= 1; q += half ? 1 : .5) pl(k, q * (half ? 2.8 : 6.8), -7.2, .85); if (!half) for (const s of [-1, 1]) pl(k, s * 7.1, 1.6, .9) }
    for (let j = 0; j < (half ? 2 : 5); j++) bush(k, (k.r() < .5 ? -1 : 1) * (half ? 3.4 : 7.1), -5 + j * 1.5 + k.r(), .35)
    if (!half && p.id !== 'ssi') for (let j = 0; j < 3; j++) person(k, (k.r() - .5) * 2, 3.8 + k.r() * 2)
  }
  // with two of four blocks, the closed street gets a car-park ramp at its open end as well
  let stub = null; if (p.plot === 4) { const q = new Kit(3); ramp(q, 0, -3.5, 0); stub = q.build() }
  // moving pieces claim everywhere they go
  const loose = [...g.children, ...k.extra].map(o => ({ o, b: new THREE.Box3() })); for (const t of [0, 2, 5, 9, 14]) { for (const f of ticks) f(t); for (const q of loose) q.b.union(new THREE.Box3().setFromObject(q.o)) }
  const uni = settle(k, loose, land, p.plot >= 2 ? 14 : 7), m = k.build(); m.children.forEach(q => { q.material = growing(mats[Object.keys(mats).find(n => mats[n] === q.material)], uni); if (q.castShadow) q.customDepthMaterial = growing(null, uni) })
  for (const e of k.extra) m.add(e); g.add(m)
  if (stub) g.add(stub)
  return { group: g, tick: t => { for (const f of ticks) f(t) }, grow(u) { uni.uU.value = u; uni.uR.value.set(...land.rect(u)); for (const q of loose) q.o.visible = u >= q.need + .012; if (stub) stub.visible = land.level(u) === 2 } }
}

// ---------- growth: a landmark pops up once the ground under it belongs to the company, and sinks again if it is sold
export const grown = []
function growing(src, uni) {
  const m = src ? src.clone() : new THREE.MeshDepthMaterial(); if (src) grown.push([m, src])
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, uni)
    s.vertexShader = 'attribute vec3 grow;uniform float uU;uniform vec4 uR;\n' + s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
      if(grow.z<0.)transformed.xz=clamp(transformed.xz,uR.xy,uR.zw);
      else{float k=clamp((uU-grow.z)*50.,0.,1.);transformed=mix(vec3(grow.x,0.,grow.y),transformed,k*(2.-k));}`)
  }
  m.customProgramCacheKey = () => 'grow'; return m
}
// Touching pieces are one landmark and move together. Flat paving is trimmed to the boundary instead.
function settle(k, loose, land, max) {
  const items = loose.map(q => ({ b: q.b, q }))
  for (const n in k.b) for (const geo of k.b[n]) { geo.computeBoundingBox(); const b = geo.boundingBox, w = Math.max(b.max.x - b.min.x, b.max.z - b.min.z); items.push({ b: b.clone().expandByScalar(.03), geo, flat: b.max.y < .4 && b.max.y - b.min.y < .3 && w > 5 }) }
  const own = items.map((_, i) => i), box = items.map(q => q.b.clone()), find = i => own[i] === i ? i : own[i] = find(own[i]), t = new THREE.Box3(), v = new THREE.Vector3()
  for (let i = 0; i < items.length; i++) if (!items[i].flat) for (let j = 0; j < i; j++) if (!items[j].flat && items[i].b.intersectsBox(items[j].b)) {
    const a = find(i), b = find(j); if (a === b) continue
    t.copy(box[a]).union(box[b]).getSize(v); if (Math.max(v.x, v.z) > max) continue
    own[a] = b; box[b].copy(t)
  }
  items.forEach((q, i) => {
    const b = box[find(i)], need = land.need(b.min.x, b.min.z, b.max.x, b.max.z); if (q.q) { q.q.need = need; return }
    const n = q.geo.attributes.position.count, a = new Float32Array(n * 3), e = q.flat ? [0, 0, -1] : [(b.min.x + b.max.x) / 2, (b.min.z + b.max.z) / 2, need]; for (let c = 0; c < n; c++) a.set(e, c * 3)
    q.geo.setAttribute('grow', new THREE.BufferAttribute(a, 3))
  })
  return { uU: { value: 0 }, uR: { value: new THREE.Vector4(...land.rect(0)) } }
}
