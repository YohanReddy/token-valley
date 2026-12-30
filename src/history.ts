// What every company was worth, and when. Land on the map follows these numbers through time.
// [date, $bn] pairs; values between dates are interpolated on a log scale. 2022.98 means the end of 2022.
// Year-end market caps: companiesmarketcap.com; Google before 2014 and Cerebras: stockanalysis.com.
// Private rounds: Wikipedia and sacra.com, plus the sources named on a line. All read December 2026.
// A third entry of 1 marks a figure nobody has confirmed; the cards say "roughly" for those and for years before the first known figure.
import type { Past } from './types.ts'

const ends = (from: number, ...v: number[]) => v.map((x, i) => [from + i + .98, x])
const H: Record<string, number[][]> = {
  microsoft: [[1986.2, .78], [1995, 35], [1995.5, 50], ...ends(1996, 99, 157, 348, 604, 231, 358, 277, 295, 291, 272, 292, 332, 173, 269, 235, 218, 224, 311, 382, 440, 483, 660, 780, 1200, 1681, 2522, 1787, 2794, 3200, 3625, 3465)],
  apple: [[1980.95, 1.8], ...ends(1996, 2.6, 1.7, 5.5, 16.6, 5.1, 7.7, 5.2, 7.9, 26, 61, 73, 174, 76, 191, 297, 378, 500, 501, 643, 584, 609, 861, 746, 1287, 2255, 2901, 2066, 2994, 3766, 3997, 5023)],
  amazon: ends(1997, 1.4, 17, 26, 5.5, 4, 7.3, 21, 18, 19.6, 16.3, 38.5, 22, 60, 81, 79, 114, 183, 144, 318, 356, 564, 737, 920, 1634, 1691, 857, 1570, 2352, 2485, 2965),
  nvidia: ends(1999, .96, 2.2, 6.4, 1.2, 2.5, 3.9, 6.3, 13, 19, 4.3, 10.4, 8.9, 8.5, 7.7, 9.1, 10.9, 17.7, 57.5, 117, 81, 144, 323, 735, 364, 1223, 3288, 4638, 3403),
  google: [[2004.63, 23], ...ends(2004, 53, 123, 141, 217, 97, 197, 190, 209, 232, 375, 360, 528, 539, 729, 724, 921, 1185, 1917, 1145, 1756, 2365, 3802, 3555)],
  meta: [[2006.5, 2], [2007.8, 15], [2009.4, 10], [2011.1, 50], [2012.38, 104], ...ends(2012, 63, 139, 217, 297, 332, 513, 374, 585, 778, 922, 320, 910, 1514, 1671, 1883)],
  tesla: ends(2010, 2.5, 3, 3.9, 18.5, 28, 31.5, 34.4, 52, 57, 76, 669, 1061, 389, 790, 1385, 1580, 1555),
  palantir: [[2013.95, 9], [2014.9, 15], [2015.95, 20], ...ends(2020, 44, 36.5, 13.4, 37.4, 180, 450, 502)],
  coreweave: [[2023.4, 2], [2024.4, 19], [2025.24, 27], [2025.42, 78], [2025.98, 38], [2026.98, 32]],
  openai: [[2019.6, 1, 1], [2021.5, 14], [2023.05, 29], [2024.1, 80], [2024.8, 157], [2025.3, 300], [2025.8, 500], [2026.2, 852]],
  anthropic: [[2023.4, 4.1], [2024.1, 18.4], [2025.2, 61.5], [2025.7, 183], [2026.1, 380], [2026.4, 965]],
  spacexai: [[2024.4, 24], [2024.95, 50], [2025.2, 80], [2026.08, 250], [2026.1, 1250], [2026.45, 1770]],
  stripe: [[2012.1, .1], [2012.5, .5], [2014.05, 1.75], [2015.55, 5], [2016.9, 9], [2018.7, 20], [2021.2, 95], [2022.55, 74], [2023.2, 50], [2024.5, 70], [2025.15, 91.5], [2026.1, 159]],
  databricks: [[2019.1, 2.75], [2019.8, 6.2], [2021.1, 28], [2021.65, 38], [2023.7, 43], [2024.95, 62], [2025.65, 100], [2025.95, 134], [2026.5, 188]],
  waymo: [[2020.2, 30], [2024.8, 45], [2026.1, 126]],
  scale: [[2019.6, 1], [2021.5, 7], [2024.2, 13], [2024.4, 14], [2025.45, 29]],
  perplexity: [[2024, .52], [2024.3, 1], [2024.95, 9], [2025.45, 14], [2025.7, 20], [2026.1, 21.2]],
  elevenlabs: [[2023.45, .1], [2024.05, 1.1], [2025.05, 3.3], [2025.7, 6.6], [2026.1, 11], [2026.7, 22]],
  mistral: [[2023.45, .27], [2023.95, 2], [2024.45, 6.2], [2025.7, 14], [2026.7, 24]],
  huggingface: [[2023.65, 4.5], [2026.7, 12.9]],
  cursor: [[2024.6, .4], [2024.95, 2.5], [2025.45, 9.9], [2025.9, 29.3], [2026.6, 60]],
  cognition: [[2024.1, .35], [2024.3, 2], [2025.2, 4], [2025.7, 10], [2026.4, 26], [2026.95, 78]],
  figure: [[2024.15, 2.6], [2025.7, 39]], ssi: [[2024.7, 5], [2025.2, 30]],
  lovable: [[2025.5, 1.8], [2025.95, 6.6], [2026.6, 13.3]], runway: [[2022.95, .5], [2023.45, 1.5], [2025.3, 3], [2026.1, 5.3]],

  github: [[2012.5, .75], [2015.55, 2], [2018.45, 7.5]], vercel: [[2024.4, 3.25], [2025.75, 9.3]], replit: [[2023.3, 1.2], [2025.7, 3], [2026.2, 9]], supabase: [[2025.3, 2], [2025.75, 5], [2026.45, 10.5]],
  harvey: [[2023.95, .72], [2024.55, 1.5], [2025.1, 3], [2025.45, 5], [2025.95, 8], [2026.2, 11], [2026.7, 15.5]], sierra: [[2024.8, 4.5], [2025.7, 10], [2026.4, 15.8]], cerebras: [[2019.9, 2.4], [2021.9, 4], [2025.75, 8.1], [2026.37, 39.8]], physical: [[2024.85, 2.4], [2025.9, 5.6]], thinking: [[2025.5, 12]], 
  cloudflare: ends(2019, 5.1, 23.4, 42.3, 14.9, 28, 38, 70.9, 142), datadog: ends(2019, 11.2, 30, 55.6, 23.3, 39.9, 49.6, 48.5, 71), gitlab: [[2019.7, 2.7], [2020.9, 6], ...ends(2021, 12.6, 6.8, 9.8, 9.4, 6.4, 8.8)],
  figma: [[2020.3, 2], [2021.4, 10], [2022.7, 20], [2023.95, 9], [2025.58, 56.3], [2025.98, 19.1], [2026.98, 7.6]], notion: [[2020.05, 2], [2021.8, 10], [2026.05, 11]], linear: [[2025.45, 1.25], [2026.65, 2.5]],
  docker: [[2015.3, 1], [2023.5, 2.1]], postman: [[2021.6, 5.6]], sentry: [[2022.4, 3]], langchain: [[2023.3, .2], [2025.8, 1.25], [2026.87, 3]], warp: [[2023.5, .29]], neon: [[2025.4, 1]], bolt: [[2025.05, .7]], mintlify: [[2026.29, .5]],
  fireworks: [[2024.5, .55], [2025.8, 4], [2026.55, 17.5]], baseten: [[2025.1, .83], [2025.7, 2.15], [2026.1, 5]], together: [[2023.9, .5], [2024.2, 1.25], [2025.1, 3.3], [2026.5, 8.3]], polymarket: [[2025.5, 1], [2025.77, 9], [2026.3, 15], [2026.68, 21]],
  deepseek: [[2026.45, 50], [2026.8, 89]],
}
export const NOW = 2026.98
// timeline position <-> calendar date: quiet decades go fast, busy years get room
const KNOTS = [[0, 1971], [.05, 1975], [.12, 1993], [.18, 1998], [.23, 2000], [.29, 2003], [.36, 2008], [.4, 2010], [.49, 2015], [.57, 2020], [.65, 2022], [.72, 2023], [.79, 2024], [.86, 2025], [.9, 2026], [.94, NOW], [1, NOW]]
const run = (a: number[][], x: number, i: number, j: number) => { let n = 1; while (n < a.length - 1 && x > a[n][i]) n++; const p = a[n - 1], q = a[n]; return p[j] + (q[j] - p[j]) * Math.min(1, Math.max(0, (x - p[i]) / (q[i] - p[i] || 1))) }
export const dateAt = (t: number) => run(KNOTS, t, 0, 1), timeAt = (d: number) => run(KNOTS.slice(0, -1), d, 1, 0)

// blocks of land for a given value. Steepest between $100bn and $3tn, so a crash is something you can see.
const LAND = [[.01, .08], [1, .2], [10, .42], [100, .7], [300, 1], [700, 1.8], [1500, 2.6], [3300, 4]].map(([v, a]) => [Math.log(v), a])
const blocks = (v: number) => run(LAND, Math.log(v), 0, 1)

// nobody outside has ever put a price on these
const GUESS = ['midjourney', 'yc', 'resend']
// no figure exists at all, so the cards say so instead of printing one
export const UNPRICED = ['intellina', 'orchea', 'aireadyschool', 'learnia']
export function history(id: string, born: number, now: number, plot: number): Past {
  const known = (H[id] || []).filter(e => e[0] > born), h = [[born, .01, 1], ...known, [NOW, now, GUESS.includes(id) || UNPRICED.includes(id) ? 1 : 0]].map(([d, v, g]) => [d, Math.log(v), g]).filter((e, i, a) => i === a.length - 1 || e[0] < NOW - .005)
  const value = (d: number) => Math.exp(run(h, d, 0, 1)), cap = (v: number) => Math.min(plot, blocks(v)), peak = Math.max(...h.map(e => cap(Math.exp(e[1]))))
  // campuses count whole blocks; smaller companies fill a share of the one lot they have
  return { value, land: d => plot >= 2 ? cap(value(d)) : cap(value(d)) / peak, rough: d => { const i = h.findIndex(e => e[0] >= d); return !!(h[i < 0 ? h.length - 1 : i][2] || h[Math.max(0, i - 1)][2]) } }
}
export const money = (v: number) => v >= 1000 ? `$${(v / 1000).toFixed(1)}T` : v >= 10 ? `$${Math.round(v)}B` : v >= 1 ? `$${v.toFixed(1)}B` : `$${Math.max(10, Math.round(v * 100) * 10)}M`
