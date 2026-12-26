// The Token Valley theme: an original tune, played live by a few synths. Slow, swung and fuzzy, in A minor.
// The arrangement follows the calendar, so scrubbing the timeline is also scrubbing the song.
type Mood = 'orchard' | 'garage' | 'groove' | 'boom'
type Vowel = 'ow' | 'ee' | 'wa'
type Voice = [type: OscillatorType, hz: number, cents?: number]
interface Shape { attack?: number; release?: number; from?: number; sway?: boolean }
const STEP = 60 / 88 / 4, SWING = STEP * .17
const hz = (n: number) => 220 * 2 ** (n / 12)

// date -> who is playing
const moodAt = (d: number): Mood => d < 1975 ? 'orchard' : d < 2000.3 ? 'garage' : d < 2003 ? 'orchard' : d < 2022 ? 'groove' : d < 2022.92 ? 'orchard' : 'boom'
// the tape grinds to a halt on these
const CRASHES = [2000.3, 2008.3, 2022]

// semitones from A3. Eight bars of tune, then eight bars of room for the talking synth
const CHORDS = [[0, 3, 7], [0, 3, 7], [3, 7, 10], [-2, 2, 5], [0, 3, 7], [0, 3, 7], [5, 8, 12], [1, 5, 8], [-4, 0, 3], [-2, 2, 5], [0, 3, 7], [0, 3, 7], [-4, 0, 3], [-2, 2, 5], [1, 5, 8], [-5, -1, 2]]
// [step, note, length in steps]
const HOOK = [
  [[0, 12, 3], [3, 15, 2], [6, 12, 2], [8, 19, 5], [14, 17, 2]],
  [[0, 15, 3], [3, 14, 1], [4, 12, 4], [10, 7, 2], [12, 10, 3]],
  [[0, 15, 3], [3, 19, 2], [6, 15, 2], [8, 22, 5], [14, 19, 2]],
  [[0, 17, 3], [3, 14, 3], [8, 10, 5]],
  [[0, 12, 3], [3, 15, 2], [6, 12, 2], [8, 19, 5], [14, 17, 2]],
  [[0, 15, 3], [3, 14, 1], [4, 12, 4], [10, 15, 2], [12, 19, 3]],
  [[0, 17, 3], [3, 20, 2], [6, 17, 2], [8, 24, 5], [14, 20, 2]],
  [[0, 22, 3], [3, 20, 1], [4, 17, 3], [8, 13, 7]],
]
// [step, semitones above the root, length]
const BASS = [[[0, 0, 3], [3, 0, 1], [6, 12, 1], [7, 0, 2], [10, 0, 2], [13, 7, 1], [14, 10, 2]], [[0, 0, 3], [3, 0, 1], [6, 12, 1], [8, 0, 1], [10, 7, 1], [11, 0, 3]]]
const TALK: [step: number, note: number, length: number, vowel: Vowel][][] = [[[2, 12, 2, 'ow'], [5, 12, 1, 'ee'], [8, 15, 4, 'wa']], [[2, 10, 2, 'ow'], [5, 10, 1, 'ee'], [10, 7, 4, 'wa']]]
const VOWEL = { ow: [[750, 1200], [360, 800]], ee: [[320, 2100], [300, 2300]], wa: [[340, 750], [780, 1300]] }

export function band(ac: AudioContext, out: AudioNode) {
  const gain = (v: number, to?: AudioNode) => { const g = ac.createGain(); g.gain.value = v; if (to) g.connect(to); return g }
  const filter = (type: BiquadFilterType, f: number, q: number, to: AudioNode) => { const b = ac.createBiquadFilter(); b.type = type; b.frequency.value = f; b.Q.value = q; b.connect(to); return b }
  const fuzz = (k: number, to: AudioNode) => { const s = ac.createWaveShaper(), c = new Float32Array(1025); for (let i = 0; i < 1025; i++) { const x = i / 512 - 1; c[i] = Math.tanh(k * x + .12) - Math.tanh(.12) } s.curve = c; s.oversample = '2x'; s.connect(to); return s }
  const lfo = (f: number, depth: number, ...to: AudioParam[]) => { const o = ac.createOscillator(), g = gain(depth); o.frequency.value = f; o.connect(g); to.forEach(p => g.connect(p)); o.start(); return g }
  const noise = ac.createBuffer(1, ac.sampleRate, ac.sampleRate), nd = noise.getChannelData(0); for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1

  // everything runs through one worn tape: slow wow, a little flutter, soft top end
  const tone = filter('lowpass', 7500, .5, out), hush = gain(1, tone), tape = ac.createDelay(1); tape.delayTime.value = .012; tape.connect(hush)
  lfo(.55, .0016, tape.delayTime); lfo(6.3, .00005, tape.delayTime)
  const mix = gain(1, tape), pump = gain(1, mix)
  const echo = ac.createDelay(1), back = gain(.32, echo); echo.delayTime.value = STEP * 3; const echoTone = filter('lowpass', 1500, .5, back); echo.connect(echoTone); echoTone.connect(gain(.5, pump))
  // small speakers never hear the bottom octave, so the bass lives in its overtones
  const bassBody = filter('peaking', 260, .8, filter('lowpass', 1900, .8, gain(.21, pump))), bassBus = fuzz(4.5, filter('highpass', 75, .6, bassBody))
  bassBody.gain.value = 7
  const leadTone = filter('lowpass', 2300, 2.5, gain(.36, pump)), leadBus = fuzz(2.6, leadTone); leadTone.connect(gain(.1, echo)); lfo(.13, 700, leadTone.frequency)
  const kickBus = fuzz(1.8, gain(.27, mix)), vibrato = lfo(5.4, 11)

  // one note: an envelope, and any number of oscillators under it
  function note(to: AudioNode, t: number, len: number, v: number, voices: Voice[], { attack = .006, release = .06, from, sway }: Shape = {}) {
    const g = gain(0, to), p = g.gain; p.setValueAtTime(0, t); p.linearRampToValueAtTime(v, t + attack); p.setTargetAtTime(v * .7, t + attack, .12); p.setTargetAtTime(0, t + len, release / 3)
    voices.forEach(([type, f, cents = 0], i) => {
      const o = ac.createOscillator(); o.type = type; o.detune.value = cents; o.connect(g)
      if (from) { o.frequency.setValueAtTime(f * from, t); o.frequency.exponentialRampToValueAtTime(f, t + .055) } else o.frequency.value = f
      if (sway) vibrato.connect(o.detune)
      o.start(t); o.stop(t + len + release * 2); o.onended = () => { if (sway) vibrato.disconnect(o.detune); o.disconnect(); if (!i) g.disconnect() }
    })
  }
  function hiss(t: number, len: number, v: number, type: BiquadFilterType, f: number, q = .7) { const s = ac.createBufferSource(), g = gain(0, mix), b = filter(type, f, q, g); s.buffer = noise; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0001, t + len); s.connect(b); s.start(t, Math.random() * .5); s.stop(t + len); s.onended = () => { b.disconnect(); g.disconnect() } }

  function kick(t: number, v = 1) {
    const o = ac.createOscillator(), g = gain(0, kickBus); o.frequency.setValueAtTime(165, t); o.frequency.exponentialRampToValueAtTime(47, t + .1); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + .34); o.connect(g); o.start(t); o.stop(t + .35); o.onended = () => g.disconnect()
    pump.gain.setTargetAtTime(1 - .45 * v, t, .006); pump.gain.setTargetAtTime(1, t + .06, .09)
  }
  function snare(t: number, v = 1) { hiss(t, .19, .55 * v, 'bandpass', 1700); hiss(t + .011, .09, .2 * v, 'highpass', 3800); note(mix, t, .05, .2 * v, [['triangle', 185]], { attack: .001 }) }
  const hat = (t: number, v: number, open?: boolean | number) => hiss(t, open ? .16 : .045, v, 'highpass', 7000)
  const bass = (t: number, n: number, len: number) => note(bassBus, t, len, .5, [['sawtooth', hz(n - 24)], ['square', hz(n - 24), -9], ['sine', hz(n - 24)]], { release: .05 })
  const chip = (t: number, n: number, v: number) => note(pump, t, .07, v, [['square', hz(n + 12)]], { release: .05 })
  const organ = (t: number, chord: number[], len: number, v: number) => note(pump, t, len, v, chord.flatMap((n): Voice[] => [['triangle', hz(n), 5], ['sine', hz(n + 12), -6]]), { attack: .05, release: .5 })
  const tine = (t: number, n: number, v: number) => note(mix, t, .05, v, [['triangle', hz(n + 12)], ['sine', hz(n + 24), 7]], { release: .7 })
  let last = 12
  const lead = (t: number, n: number, len: number, high: boolean) => { note(leadBus, t, len, .3, [['sawtooth', hz(n), -8], ['sawtooth', hz(n), 9], ['square', hz(n - 12)], ...(high ? [['sawtooth', hz(n + 12), 4] as Voice] : [])], { from: hz(last) / hz(n), sway: true, release: .08 }); last = n }
  function talk(t: number, n: number, len: number, vowel: Vowel) {
    const [a, b] = VOWEL[vowel], sum = gain(2.2, pump); sum.connect(gain(.5, echo))
    const mouths = [0, 1].map(i => { const f = filter('bandpass', a[i], 7, sum); f.frequency.setValueAtTime(a[i], t); f.frequency.exponentialRampToValueAtTime(b[i], t + len * .8); return f })
    const throat = gain(1); mouths.forEach(m => throat.connect(m)); note(throat, t, len, .3, [['sawtooth', hz(n - 12)], ['sawtooth', hz(n - 12), 12]], { release: .07 })
  }

  function play(mood: Mood | null, bar: number, s: number, t: number) {
    const b16 = bar % 16, chord = CHORDS[b16], root = chord[0] > 4 ? chord[0] - 12 : chord[0], tune = b16 < 8, beat = mood !== 'orchard', fill = bar % 8 === 7
    if (!beat) { if (s === 0) organ(t, chord, STEP * 15, .085); if (s % 3 === 0 && s < 15) tine(t, chord[(s / 3 + bar) % 3] + (s === 9 ? 12 : 0), .16); return }

    const thin = mood === 'garage'
    if (s === 0 || s === 7 || s === 10 && !fill) kick(t, s === 7 ? .75 : 1)
    if (s === 4 || s === 12) snare(t, thin ? .6 : 1)
    if (fill && s > 12) snare(t, .35 + (s - 12) * .15)
    if (s % 2 === 0) hat(t, s % 4 ? .16 : .09, s === 14 && bar % 2); else if (!thin && (s === 3 || s === 11)) hat(t, .06)
    // chips: busy in the garage, a glint behind the tune later on
    if (thin || s % 2 === 0 && !(mood === 'boom' && tune && s % 4 === 0)) { const run = [0, 1, 2, 1, 0, 2, 1, 2]; chip(t, chord[run[(thin ? s : s / 2) % 8]] + (s % 8 > 5 ? 12 : 0), thin ? .11 : .04) }
    if (thin) { if (s === 0 || s === 8) note(pump, t, STEP * 3, .4, [['triangle', hz(root - 12)]]); return }

    BASS[bar % 2].forEach(([at, n, l]) => { if (at === s) bass(t, root + (n === 10 && ![0, 5].includes(root) ? 7 : n), l * STEP * .85) })
    if (s === 0) organ(t, chord, STEP * 13, tune ? .022 : .045)
    if (mood !== 'boom') return
    if (tune) HOOK[b16].forEach(([at, n, l]) => { if (at === s) lead(t, n, l * STEP * .9, bar % 32 > 15) })
    else TALK[bar % 2].forEach(([at, n, l, v]) => { if (at === s) talk(t, chord[n === 15 ? 1 : 0] + 12, l * STEP, v) })
  }

  let next = 0, at = 0, mood = null as Mood | null, was = null as number | null
  // tape stop: a delay that keeps growing plays back slower and slower
  function halt(t: number) {
    const d = tape.delayTime, h = hush.gain; d.cancelScheduledValues(t); d.setValueCurveAtTime(Float32Array.from({ length: 32 }, (_, i) => .012 + .5 * (i / 31) ** 2), t, .75); d.setValueAtTime(.012, t + .8)
    h.cancelScheduledValues(t); h.setValueAtTime(1, t + .45); h.linearRampToValueAtTime(0, t + .74); h.setValueAtTime(1, t + .84)
    next = t + .86; at = 0
  }

  return {
    restart(t: number) { next = t; at = 0; mood = was = null },
    night(k: number, t: number) { tone.frequency.setTargetAtTime(k ? 1100 : 7500, t, .35) },
    // call often; queues everything due in the next moment
    tick(date: number, t: number) {
      if (next < t - .05) next = t + .05
      if (was !== null && date > was && date - was < 3 && CRASHES.some(c => was! < c && date >= c)) halt(t)
      was = date
      while (next < t + .2) {
        const s = at % 16
        if (s % 4 === 0) { const m = moodAt(date); if (m !== mood) { mood = m; at = 0 } }
        play(mood, Math.floor(at / 16), at % 16, next + (at % 2 ? SWING : 0)); at++; next += STEP
      }
    },
  }
}
