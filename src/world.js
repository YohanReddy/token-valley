// Geometry kit, signs and title lettering. Everything is procedural: no external models or textures.
import * as THREE from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'

export function rng(seed) {
  return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296 }
}

// ---- geometry kit: accumulates coloured primitives, merges into very few draw calls
const C = new THREE.Color()
export const paint = (g, color) => {
  if (g.index) g = g.toNonIndexed()
  g.deleteAttribute('uv')
  C.set(color)
  const n = g.attributes.position.count, a = new Float32Array(n * 3)
  for (let i = 0; i < n; i++) a.set([C.r, C.g, C.b], i * 3)
  g.setAttribute('color', new THREE.BufferAttribute(a, 3))
  return g
}
export const mats = {
  solid: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.82, flatShading: true }),
  lit: new THREE.MeshStandardMaterial({ color: 0x5f8ea6, roughness: 0.25, metalness: 0.1, emissive: 0xffc56b, emissiveIntensity: 0 }),
  dark: new THREE.MeshStandardMaterial({ color: 0x3b5f74, roughness: 0.25, metalness: 0.1 }),
  glow: new THREE.MeshStandardMaterial({ vertexColors: true, emissive: 0xffffff, emissiveIntensity: 0.05, roughness: 0.6 }),
}
export class Kit {
  constructor(seed = 1) { this.b = { solid: [], lit: [], dark: [], glow: [] }; this.r = rng(seed) }
  add(g, color, x = 0, y = 0, z = 0, o = {}) {
    g = paint(g, color)
    if (o.rx) g.rotateX(o.rx); if (o.rz) g.rotateZ(o.rz); if (o.ry) g.rotateY(o.ry)
    g.translate(x, y, z); this.b[o.to || 'solid'].push(g); return this
  }
  box(w, h, d, c, x = 0, y = 0, z = 0, o) { return this.add(new THREE.BoxGeometry(w, h, d), c, x, y + h / 2, z, o) }
  cyl(r1, r2, h, c, x = 0, y = 0, z = 0, o = {}) { return this.add(new THREE.CylinderGeometry(r1, r2, h, o.seg || 20), c, x, y + h / 2, z, o) }
  ball(r, c, x, y, z, o = {}) { return this.add(new THREE.IcosahedronGeometry(r, o.detail ?? 1), c, x, y, z, o) }
  // window grid on the four sides of a box
  win(w, h, d, x, y, z, rows, cw = 0.95) {
    const rh = h / rows
    const side = (len, off, axis) => {
      const n = Math.max(1, Math.round(len / cw)), s = len / n
      for (let r = 0; r < rows; r++) for (let i = 0; i < n; i++) {
        const u = -len / 2 + s * (i + .5), yy = y + rh * (r + .5)
        const g = axis === 'z' ? new THREE.BoxGeometry(s * .66, rh * .55, .08) : new THREE.BoxGeometry(.08, rh * .55, s * .66)
        g.translate(x + (axis === 'z' ? u : off), yy, z + (axis === 'z' ? off : u))
        this.b[this.r() < .62 ? 'lit' : 'dark'].push(paint(g, '#fff'))
      }
    }
    side(w, d / 2, 'z'); side(w, -d / 2, 'z'); side(d, w / 2, 'x'); side(d, -w / 2, 'x'); return this
  }
  block(w, h, d, c, x, y, z, rows, cw) { this.box(w, h, d, c, x, y, z); this.box(w + .25, .22, d + .25, '#ffffff', x, y + h, z); return this.win(w, h, d, x, y, z, rows, cw) }
  geo(k = 'solid') { return mergeGeometries(this.b[k]) }
  build() {
    const g = new THREE.Group()
    for (const k in this.b) if (this.b[k].length) {
      const m = new THREE.Mesh(this.geo(k), mats[k]); m.castShadow = k === 'solid'; m.receiveShadow = true; g.add(m)
    }
    return g
  }
}

// ---- signs
export const signMats = []
export function drawSign(cv, text, { bg, fg, sub, weight = 700 }) {
  const c = cv.getContext('2d'), W = cv.width, H = cv.height
  c.fillStyle = bg; c.fillRect(0, 0, W, H); c.fillStyle = fg; c.textAlign = 'center'; c.textBaseline = 'middle'
  let s = H * (sub ? .5 : .66); const f = q => `${weight} ${q}px "Bricolage Grotesque Variable", sans-serif`
  c.font = f(s); const m = c.measureText(text).width; if (m > W * .9) s *= W * .9 / m
  c.font = f(s); c.fillText(text, W / 2, H * (sub ? .38 : .54))
  if (sub) { let q = H * .24; c.font = f(q); const k = c.measureText(sub).width; if (k > W * .9) q *= W * .9 / k; c.font = f(q); c.fillText(sub, W / 2, H * .78) }
}
export function sign(text, w, h, o) {
  const cv = document.createElement('canvas'); cv.height = 192; cv.width = Math.round(192 * w / h)
  drawSign(cv, text, o)
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8
  const face = new THREE.MeshStandardMaterial({ map: tex, emissive: 0xffffff, emissiveMap: tex, emissiveIntensity: .12, roughness: .7 })
  signMats.push(face)
  const side = new THREE.MeshStandardMaterial({ color: o.edge || o.bg, roughness: .8 })
  const m = new THREE.Mesh(new THREE.BoxGeometry(w * (o.k || 1), h * (o.k || 1), .25), [side, side, side, side, face, o.both ? face : side])
  m.castShadow = true
  m.userData.set = (t, q) => { drawSign(cv, t, { ...o, ...q }); tex.needsUpdate = true }
  return m
}

// ---- 5x7 pixel glyphs: the title is assembled out of tokens
const G = { T: '1111100100001000010000100001000010', O: '01110100011000110001100011000101110', K: '10001100101010011000101001001010001', E: '11111100001000011110100001000011111', N: '10001110011010110011100011000110001', V: '10001100011000110001100010101000100', A: '01110100011000111111100011000110001', L: '10000100001000010000100001000011111', Y: '10001100010101000100001000010000100' }
G.T = '11111001000010000100001000010000100'
export function titleCells(face, cell = .78) {
  const cells = []
  ;['TOKEN', 'VALLEY'].forEach((text, row) => { const W = text.length * 6 - 1
    ;[...text].forEach((ch, i) => { for (let r = 0; r < 7; r++) for (let c = 0; c < 5; c++) if (G[ch][r * 5 + c] === '1') cells.push(new THREE.Vector3((i * 6 + c - W / 2 + .5) * cell, 16.3 - (r + row * 7.9) * cell, face)) }) })
  return cells
}
