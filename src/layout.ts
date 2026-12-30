// Who sits where, and how big. Land area follows company value, so the map is also a chart.
// value: approximate $bn, December 2026 (market cap if public, last reported valuation if private).
// Dated history and sources are in history.js. midjourney, yc and resend are guesses (none has a published price); intellina and its three brands are placeholders that only set the size of the lot, and are never shown as a price; github uses its 2018 sale price; yours is a joke.
// plot: 4 = two-by-two blocks, 2 = two blocks deep, 1 = one block, .5 = half a block shared with a neighbour
import type { District, Land, Plot, PlotSize } from './types.ts'

const L: Record<string, number[]> = {
  apple: [5023, 4, 46, 40], nvidia: [3403, 4, 46, 0], google: [3555, 4, -46, 0], microsoft: [3465, 4, -46, 40],
  amazon: [2965, 2, -76, -40], spacexai: [2107, 2, -76, 0], anthropic: [2099, 2, 16, 0], meta: [1883, 2, 76, 0], tesla: [1555, 2, 76, 40], openai: [1250, 2, -16, 0],
  palantir: [502, 1, -36, -50], databricks: [236, 1, -56, -50], stripe: [159, 1, -96, -30], waymo: [126, 1, -56, -30], deepseek: [90, 1, 116, 30], cognition: [78, 1, -76, 70], cursor: [60, 1, -76, 30],
  cerebras: [32, 1, 76, -30], figure: [39, 1, 96, 30], perplexity: [21.2, 1, -36, -30], ssi: [30, 1, -16, 30], sierra: [15.8, 1, -56, -70], mistral: [24, 1, -116, -10], coreweave: [32, 1, 56, -50],
  scale: [29, .5, 60.1, -30], elevenlabs: [22, .5, 20.1, 70], physical: [20.6, .5, 91.9, 50], harvey: [15.5, .5, -40.1, -70], lovable: [13.3, .5, -31.9, 70], supabase: [10.5, .5, -11.9, 70],
  huggingface: [13, .5, 51.9, -30], yc: [5, .5, 11.9, 50], mintlify: [.5, .5, 20.1, 50], thinking: [12, .5, -20.1, 50], github: [7.5, .5, -51.9, 70], vercel: [9.3, .5, -20.1, 70], replit: [9, .5, -40.1, 70], midjourney: [10, .5, 31.9, 70], runway: [5.3, .5, 40.1, 70],
  cloudflare: [142, 1, -76, 50], datadog: [71, 1, -96, 70], figma: [7.6, 1, -96, 50],
  gitlab: [8.8, .5, -60.1, 70], neon: [1, .5, -11.9, 90], postman: [5.6, .5, -20.1, 90], notion: [11, .5, -31.9, 90], linear: [2.5, .5, -40.1, 90], docker: [2.1, .5, -51.9, 90], sentry: [3, .5, -60.1, 90],
  langchain: [3, .5, -71.9, 90], warp: [.29, .5, -80.1, 90], bolt: [.7, .5, -91.9, 90], resend: [.1, .5, -100.1, 90],
  polymarket: [21, 1, 96, -10], fireworks: [17.5, .5, 51.9, 70], baseten: [30, .5, 60.1, 70], together: [8.3, .5, 71.9, 70],
  intellina: [.1, .5, 31.9, 90], orchea: [.1, .5, 40.1, 90], aireadyschool: [.1, .5, 51.9, 90], learnia: [.1, .5, 60.1, 90],
  yours: [.01, 1, 16, 30],
}
// Districts: who owns, rivals or supplies whom decides who lives next door. `signs` are gateways over the street.
export const DISTRICTS: District[] = [
  { name: 'Frontier Avenue', tint: '#f0c25a', ids: ['openai', 'anthropic'], signs: [[0, 25]] },
  { name: 'Lab Row', sub: 'We used to work across the road', tint: '#a9c7c1', ids: ['ssi', 'thinking'], signs: [[-26, 42]] },
  { name: 'Search Quarter', sub: 'Did you mean: answers', tint: '#8fb6ee', ids: ['google', 'waymo', 'perplexity'], signs: [[-46, -26]] },
  { name: 'Developer Street', sub: 'Works on our street', tint: '#9aa5dc', ids: ['microsoft', 'github', 'vercel', 'supabase', 'replit', 'lovable', 'cognition', 'gitlab', 'cloudflare', 'datadog', 'figma', 'notion', 'linear', 'docker', 'postman', 'sentry', 'neon', 'langchain', 'warp', 'bolt', 'resend'], signs: [[-26, 65], [-66, 85]] },
  { name: 'Launch Yard', sub: 'Mind the flame trench', tint: '#b3b8c4', ids: ['spacexai', 'cursor'], signs: [[-66, 25]] },
  { name: 'Poaching Grounds', sub: 'Open season on engineers', tint: '#b9a3e6', ids: ['meta', 'scale'], signs: [[66, 13]] },
  { name: 'Chip Yard', sub: 'Please do not lick the wafers', tint: '#a6d36a', ids: ['nvidia', 'huggingface', 'cerebras', 'coreweave'], signs: [[46, -26]] },
  { name: 'Studio Corner', sub: 'Quiet please, generating', tint: '#f2a3b5', ids: ['apple', 'midjourney', 'runway', 'elevenlabs'], signs: [[26, 65]] },
  { name: 'Robot Row', sub: 'Pedestrians optional', tint: '#ef9079', ids: ['tesla', 'figure', 'physical'], signs: [[86, 26]] },
  { name: 'Enterprise Park', sub: 'Contact sales to enter', tint: '#dcb98c', ids: ['amazon', 'palantir', 'databricks', 'stripe', 'harvey', 'sierra'], signs: [[-66, -33]] },
  { name: 'Startup Corner', sub: 'Rent due Friday', tint: '#f4a259', ids: ['yours', 'yc', 'mintlify'], signs: [[26, 47]] },
  { name: 'Inference Row', sub: 'Tokens while you wait', tint: '#c3a0f0', ids: ['fireworks', 'baseten', 'together'], signs: [[66, 65]] },
  { name: 'Intellina Row', sub: 'Human first, AI next door', tint: '#f03b1f', ids: ['intellina', 'orchea', 'aireadyschool', 'learnia'], signs: [[26, 85]] },
  { name: 'Out of Town', sub: 'Still in the group chat', tint: '#e6dfcb', ids: ['mistral', 'deepseek', 'polymarket'], signs: [[-106, -6], [106, 34]] },
]
export const plotOf = (id: string): Plot => {
  const [value, plot, x, z] = L[id], w = plot === 4 ? 36 : plot === .5 ? 7.6 : 16, d = plot >= 2 ? 36 : 16
  // building scale is on a log curve; most of the difference between companies is land, not height
  const s = plot >= 2 ? 1 : plot === .5 ? .68 + .06 * Math.log10(value) : id === 'yours' ? 1.1 : .98 + .26 * Math.log10(value / 9)
  // buildings stand at the back of their land so the yard in front stays visible
  const at = plot === 4 ? [-7, -7] : plot === 2 ? [0, -9] : plot === .5 ? [0, -2.4] : [0, -2.2]
  return { id, value, plot: plot as PlotSize, x, z, w, d, s, at, district: DISTRICTS.find(q => q.ids.includes(id))!, label: { 4: 'four-block campus', 2: 'two-block campus', 1: 'one block', .5: 'half a block' }[plot as PlotSize] }
}
// The land a company owns right now. Edges always sit on a kerb line, never halfway across a road.
// g 0..1: spreading inside the first block. 2: next block bought and the whole street between them closed. 3: all four.
// `foot` is the building's real footprint at scale 1, so it can be sized and nudged to stay on its own land.
export const SMALL = .45
export function landOf(p: Plot, foot: number[]): Land {
  const W = p.w / 2, D = p.d / 2, big = p.plot >= 2, full = [-W, -D, W, D], one = p.plot === 4 ? [-18, -18, -2, -2] : p.plot === 2 ? [-8, -18, 8, -2] : full
  const regions = p.plot === 4 ? [one, [-18, -18, 18, -2], full] : p.plot === 2 ? [one, full] : [full], top = regions.length
  const place = ([x0, z0, x1, z1]: number[], at: number[], k: number, m = .3) => {
    k = Math.min(k, (x1 - x0 - 2 * m) / (foot[2] - foot[0]), (z1 - z0 - 2 * m) / (foot[3] - foot[1]))
    const nudge = (c: number, lo: number, hi: number, a: number, b: number) => c + Math.max(0, lo + m - c - a * k) - Math.max(0, c + b * k - hi + m)
    return [nudge(at[0], x0, x1, foot[0], foot[2]), nudge(at[1], z0, z1, foot[1], foot[3]), k]
  }
  const mid = (r: number[]) => [(r[0] + r[2]) / 2, (r[1] + r[3]) / 2], c1 = big ? mid(one) : p.at
  const poses = [place(one, c1, p.s * SMALL), place(one, c1, big ? Math.min(p.s, 1.2) : p.s, big ? 1 : .3), ...(p.plot === 4 ? [place(regions[1], [-7, -10], Math.min(p.s, 1.45), .8)] : []), ...(big ? [place(full, p.at, p.s)] : [])]
  const pose = (g: number) => { const i = Math.min(poses.length - 2, Math.floor(g)), f = g - i; return poses[i].map((v, j) => v + (poses[i + 1][j] - v) * f) }
  const [cx, cz, k0] = poses[0], a = [cx + foot[0] * k0 - .7, cz + foot[1] * k0 - .7, cx + foot[2] * k0 + .7, cz + foot[3] * k0 + .7].map((v, i) => i < 2 ? Math.max(one[i], v) : Math.min(one[i], v))
  const level = (g: number) => Math.min(top, g <= 1.12 ? 1 : g <= 2.12 ? 2 : 3), inner = (u: number) => a.map((v, i) => v + (one[i] - v) * u), area = (r: number[]) => (r[2] - r[0]) * (r[3] - r[1])
  const rect = (g: number) => level(g) === 1 ? inner(Math.min(1, g)) : regions[level(g) - 1]
  // blocks (or share of the lot) -> g
  const goal = (n: number) => {
    if (big && n >= 1) return p.plot === 4 ? (n >= 3 ? 3 : n >= 1.5 ? 2 : 1) : n >= 1.5 ? 2 : 1
    let lo = 0, hi = 1; if (n >= 1) return 1; for (let i = 0; i < 18; i++) { const m = (lo + hi) / 2; area(inner(m)) < n * area(one) ? lo = m : hi = m } return hi < 1e-4 ? 0 : hi
  }
  // smallest g at which a box is on company land
  const inside = (r: number[], b: number[]) => b[0] > r[0] - .3 && b[1] > r[1] - .3 && b[2] < r[2] + .3 && b[3] < r[3] + .3
  const need = (...b: number[]) => {
    const h = Math.abs(Math.sin(b[0] * 12.9 + b[1] * 78.2)) * .6; if (big && !inside(one, b)) return p.plot === 4 && !inside(regions[1], b) ? 2.15 + h : 1.15 + h
    return Math.min(.9, Math.max(0, ...b.map((v, i) => { const s = i < 2 ? -1 : 1; return (v - a[i]) * s <= 0 ? 0 : Math.abs(one[i] - a[i]) < .01 ? 1 : (v - a[i]) / (one[i] - a[i]) })))
  }
  return { rect, goal, need, pose, level, regions, top, owned: (g: number) => level(g) > 1 ? (level(g) === 3 ? 4 : 2) : area(inner(Math.min(1, g))) / area(one) * Math.min(1, p.plot) }
}
export const PLOTS = Object.keys(L).map(plotOf)
export const SUPERS = PLOTS.filter(p => p.plot >= 2)
export const inSuper = (x: number, z: number, m = 0) => SUPERS.some(p => Math.abs(x - p.x) < p.w / 2 + m && Math.abs(z - p.z) < p.d / 2 + m)
export const taken = (x: number, z: number) => Object.keys(L).map(id => [id, plotOf(id)] as const).find(([, p]) => Math.abs(x - p.x) < p.w / 2 + (p.plot === .5 ? 1 : 0) && Math.abs(z - p.z) < p.d / 2)
