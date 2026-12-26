// The interface props: the sticker logo, and the timeline as a strip of valley that gets built as you drag.
import GLYPHS from './glyphs.json'
import type { Firm } from './types.ts'
import { dateAt, timeAt } from './history.ts'

const LETTERS = GLYPHS.sans as unknown as Record<string, [advance: number, path: string]>
const INK = '#2b2740', ROOF = '#f2a024'
// the mark: an apricot that is also a token
export const TOKEN = `<circle r="46" fill="#ffb11a" stroke="${INK}" stroke-width="7"/><path d="M-40 14A43 43 0 0 0 30 31A52 52 0 0 1-40 14Z" fill="#f28a1f"/><circle r="33" fill="none" stroke="#cf7410" stroke-width="3.5"/><path d="M1-33C17-14 17 14 3 33" fill="none" stroke="#b85c0c" stroke-width="6" stroke-linecap="round"/><path d="M1-41C4-66 30-74 48-62C40-43 20-35 1-41Z" fill="#43985a" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/>`

// the same letter outlines as the buildings in the city, seen from the front, with floors made of stacked slices
const WALLS = [['#efe7d6', '#8fb0b8'], ['#e0785a', '#f3e6d2'], ['#efe7d6', '#c9a878'], ['#a9c9d0', '#f4f1e8'], ['#d9cfba', '#7f9aa6'], ['#e0785a', '#f3e6d2']]
export const coin = () => `<svg viewBox="-52 -76 104 128" aria-hidden="true">${TOKEN}</svg>`
export function logo() {
  const DEEP = 27, words: [string, number, number][] = [['TOKEN', 0, 0], ['VALLEY', 105, 1]], W = 396
  let halo = '', rows = ''
  words.forEach(([word, y, shift]) => {
    const wide = [...word].reduce((a, c) => a + LETTERS[c][0], 0), s = W / wide, sy = 1.02; let pen = 0
    ;[...word].forEach((c, i) => {
      const [adv, d] = LETTERS[c], coin = c === 'O', at = (dy: number) => coin ? `translate(${(pen + adv / 2) * s} ${y - 37 * sy + dy}) scale(.83)` : `translate(${pen * s} ${y + dy}) scale(${s} ${sy})`
      const shape = coin ? '<circle r="46"/>' : `<path d="${d}"/>`, slice = (dy: number, a: string) => `<g transform="${at(dy)}" ${a}>${shape}</g>`, [a, b] = coin ? ['#cf7410', '#f0a02a'] : WALLS[(i + shift * 2) % 6]
      for (let dy = 0; dy <= DEEP; dy += 9) halo += slice(dy, 'stroke-width="23"')
      if (coin) halo += `<g transform="${at(0)}" stroke-width="23"><path d="M1-41C4-66 30-74 48-62C40-43 20-35 1-41Z"/></g>`
      let g = ''; for (let dy = DEEP; dy > 0; dy -= 2.25) g += slice(dy, `fill="${INK}" stroke="${INK}" stroke-width="7"`)
      for (let dy = DEEP, n = 0; dy > 0; dy -= 1.5, n++) g += slice(dy, `fill="${n % 6 > 3 ? b : a}"`)
      g += coin ? `<g transform="${at(0)}">${TOKEN}</g>` : slice(0, `fill="${ROOF}" stroke="${INK}" stroke-width="5"`)
      rows += `<g class="up" style="--i:${i + shift * 5}">${g}</g>`; pen += adv
    })
  })
  return `<svg viewBox="-24 -114 452 262" role="img" aria-label="Token Valley" stroke-linejoin="round"><g transform="skewX(-7)"><g class="halo" fill="#fff" stroke="#fff">${halo}</g>${rows}</g></svg>`
}

const el = (parent: HTMLElement, cls: string, css: string) => { const i = document.createElement('i'); i.className = cls; i.style.cssText = css; parent.append(i); return i }
const spot = (t: number) => `calc(var(--pad) + (100% - 2 * var(--pad)) * ${t.toFixed(4)})`
// cube root of value: a crash is something you can see, and a startup is still there next to a giant
const TALL = 60, tall = (v: number) => Math.min(1, Math.max(.1, Math.cbrt(v / 6500)))
const YEARS = [1971, 1993, 1998, 2003, 2008, 2015, 2020, 2022, 2023, 2024, 2025, 2026], MAIN = [1971, 1993, 2003, 2015, 2022, 2024, 2026]
const PAINT = ['#e8dfcb', '#c4694f', '#9fbfc8', '#f1ece0', '#cdb68f', '#7fa3b0']

export function hud(firms: Firm[]) {
  const $ = (id: string) => document.getElementById(id)!, lots = $('lots'), track = $('track'), ball = $('coin'), paved = $('paved'), sign = $('sign'), range = $('t') as HTMLInputElement
  document.querySelector('h1')!.innerHTML = logo(); ball.innerHTML = coin()
  const trees: { t: number; e: HTMLElement }[] = [], hash = (n: number) => { const x = Math.sin(n * 91.7) * 4375.5; return x - Math.floor(x) }
  for (let n = 0; n < 62; n++) { const t = -.06 + n * 1.12 / 61 + (hash(n) - .5) * .008; trees.push({ t, e: el(lots, `tree${n % 2 ? ' odd' : ''}`, `left:${spot(t)};--s:${(.75 + hash(n + 50) * .5).toFixed(2)};--g:${['#5f9a45', '#6fae4e', '#4f8a45'][n % 3]}`) }) }
  const homes = firms.map((f, i) => ({ f, e: el(lots, 'home', `left:${spot(f.t)};--w:${{ 4: 17, 2: 13, 1: 10, .5: 8 }[f.p.plot]}px;--wall:${PAINT[(i * 7 + (i >> 2)) % 6]};z-index:${{ 4: 1, 2: 2, 1: 3, .5: 4 }[f.p.plot]}`) }))
  YEARS.forEach(y => { const b = el($('axis'), MAIN.includes(y) ? '' : 'minor', `left:${spot(y === 1971 ? 0 : timeAt(y))}`); b.textContent = y === 1971 ? y as unknown as string : `’${String(y).slice(2)}` })
  let room = 1, last = 0; const place = () => ball.style.setProperty('--turn', `${last * room / 15}rad`)
  new ResizeObserver(() => { room = track.clientWidth - 2 * parseFloat(getComputedStyle(track).getPropertyValue('--pad')); place() }).observe(track)

  return {
    time(T: number) {
      const date = dateAt(T), year = Math.floor(date), x = spot(T); last = T
      range.value = T * 1000 as unknown as string; range.setAttribute('aria-valuetext', year as unknown as string); $('year').textContent = year as unknown as string
      sign.style.left = ball.style.left = paved.style.width = x; place()
      trees.forEach(({ t, e }) => e.classList.toggle('gone', t > 0 && t < Math.min(T, .97)))
      homes.forEach(({ f, e }) => { e.style.transform = `translate(-50%,${T >= f.t ? ((1 - tall(f.past.value(Math.max(date, dateAt(f.t))))) * TALL).toFixed(1) : TALL + 4}px)` })
    },
    focus(f: Firm | null) { homes.forEach(h => h.e.classList.toggle('me', h.f === f)) },
    found(n: number) { const N = firms.length; $('found').style.setProperty('--done', n / N as unknown as string); $('found').textContent = n === N ? `All ${N} gags found. Go outside.` : `${n} of ${N} gags found` },
  }
}
