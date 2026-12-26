// Sound effects, and the switch for the music. Everything is generated live. The effects use the tune's own scale, so they land in key.
import { band } from './music.ts'
// all three are made on the first click, and nothing below runs before that
let ac: AudioContext, master: GainNode, music: ReturnType<typeof band>, on = false, wasDark = 0
const scale = [0, 3, 5, 7, 10, 12, 15, 17, 19, 22]
const hz = (n: number) => 220 * 2 ** (n / 12)
function pluck(f: number, when = 0, v = .12, type: OscillatorType = 'triangle', len = .45) {
  if (!on) return
  const t = ac.currentTime + when, o = ac.createOscillator(), g = ac.createGain()
  o.type = type; o.frequency.value = f; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .008); g.gain.exponentialRampToValueAtTime(.0001, t + len)
  o.connect(g).connect(master); o.start(t); o.stop(t + len + .05)
}
export const audio = {
  toggle() {
    if (!ac) {
      ac = new AudioContext(); const limit = ac.createDynamicsCompressor(); limit.threshold.value = -10; limit.ratio.value = 8; limit.attack.value = .004; limit.release.value = .16; limit.connect(ac.destination)
      master = ac.createGain(); master.gain.value = 0; master.connect(limit); music = band(ac, master)
      document.addEventListener('visibilitychange', () => document.hidden || !on ? ac.suspend() : ac.resume())
    }
    on = !on; ac.resume(); master.gain.setTargetAtTime(on ? .7 : 0, ac.currentTime, .04); if (on) music.restart(ac.currentTime + .08); return on
  },
  // browsers only allow sound after a click, a tap or a key. Call from one of those; says whether it worked yet
  wake() { if (on) ac.resume(); else audio.toggle(); return ac.state === 'running' },
  tick(date: number, dark: number) { if (!on || ac.state !== 'running') return; if (dark !== wasDark) music.night(wasDark = dark, ac.currentTime); music.tick(date, ac.currentTime) },
  pop(i = 0) { pluck(hz(scale[i % 10] + 12), 0, .12, 'square', .09); pluck(hz(scale[(i + 2) % 10]), .05, .12) },
  riff() { for (let i = 0; i < 11; i++) pluck(hz(scale[(i * 3) % 10] + 12), i * .08, .1, 'sawtooth', .22) },
  honk() { for (let i = 0; i < 7; i++) { pluck(370 + (i % 3) * 40, i * .16, .07, 'square', .14); pluck(466 + (i % 3) * 40, i * .16, .07, 'square', .14) } },
  ring() { for (let i = 0; i < 16; i++) pluck(i % 2 ? 880 : 1100, i * .06, .07, 'sine', .07) },
  whoosh() { if (!on) return; const n = ac.sampleRate * 3, b = ac.createBuffer(1, n, ac.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 1.5; const s = ac.createBufferSource(), f = ac.createBiquadFilter(); s.buffer = b; f.type = 'lowpass'; f.frequency.value = 500; s.connect(f).connect(master); s.start() },
}
