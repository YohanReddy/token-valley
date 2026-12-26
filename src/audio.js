// Small synth. Everything is generated live; the background tune is a random walk on a pentatonic scale.
let ac, master, on = false, next = 0, step = 4
const scale = [0, 3, 5, 7, 10, 12, 15, 17, 19, 22]
const hz = n => 220 * 2 ** (n / 12)
function pluck(f, when = 0, v = .12, type = 'triangle', len = .45) {
  if (!on) return
  const t = ac.currentTime + when, o = ac.createOscillator(), g = ac.createGain()
  o.type = type; o.frequency.value = f; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .008); g.gain.exponentialRampToValueAtTime(.0001, t + len)
  o.connect(g).connect(master); o.start(t); o.stop(t + len + .05)
}
export const audio = {
  toggle() { if (!ac) { ac = new AudioContext(); master = ac.createGain(); master.gain.value = .7; master.connect(ac.destination) } on = !on; ac.resume(); next = ac.currentTime + .05; return on },
  tick() { if (!on) return; while (next < ac.currentTime + .15) { step = Math.max(0, Math.min(9, step + Math.floor(Math.random() * 5) - 2)); const w = next - ac.currentTime; if (Math.random() < .72) pluck(hz(scale[step]), w, .045, 'triangle', .6); if (Math.random() < .25) pluck(hz(scale[step % 5] - 12), w, .06, 'sine', .9); next += .21 } },
  pop(i = 0) { pluck(hz(scale[i % 10] + 12), 0, .12, 'square', .09); pluck(hz(scale[(i + 2) % 10]), .05, .12) },
  riff() { for (let i = 0; i < 11; i++) pluck(hz(scale[(i * 3) % 10] + 12), i * .08, .1, 'sawtooth', .22) },
  honk() { for (let i = 0; i < 7; i++) { pluck(370 + (i % 3) * 40, i * .16, .07, 'square', .14); pluck(466 + (i % 3) * 40, i * .16, .07, 'square', .14) } },
  ring() { for (let i = 0; i < 16; i++) pluck(i % 2 ? 880 : 1100, i * .06, .07, 'sine', .07) },
  whoosh() { if (!on) return; const n = ac.sampleRate * 3, b = ac.createBuffer(1, n, ac.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 1.5; const s = ac.createBufferSource(), f = ac.createBiquadFilter(); s.buffer = b; f.type = 'lowpass'; f.frequency.value = 500; s.connect(f).connect(master); s.start() },
}
