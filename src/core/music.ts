import type { Sound } from './sound'
/** Музыка собирается на ходу из баса, щипков и щёток. Идёт по часам звука, поэтому гибель и новая попытка её не сбивают */
const MINOR = [0, 2, 3, 5, 7, 8, 11], MAJOR = [0, 2, 4, 5, 7, 9, 10]
interface Tune { bpm: number; root: number; scale: number[]; bass: number[]; lead: (number | null)[]; wave: OscillatorType }
const _ = null
/** по мелодии на главу, ступени лада по восьмым */
const TUNES: Tune[] = [
  { bpm: 104, root: 45, scale: MINOR, bass: [0, 4, 0, 4, 3, 0, 4, 6], lead: [0, _, 2, _, 4, 4, _, 2, 3, _, 1, _, 0, _, _, _], wave: 'triangle' },
  { bpm: 96, root: 43, scale: MINOR, bass: [0, 0, 5, 4, 0, 0, 3, 4], lead: [_, 7, _, 6, _, 7, 4, _, _, 5, _, 4, _, 2, 1, _], wave: 'square' },
  { bpm: 112, root: 48, scale: MAJOR, bass: [0, 4, 3, 4, 0, 4, 5, 4], lead: [0, 2, 4, _, 5, 4, _, _, 3, 5, 7, _, 4, _, 2, _], wave: 'triangle' },
  { bpm: 100, root: 41, scale: MINOR, bass: [0, 6, 5, 4, 3, 2, 1, 4], lead: [7, _, 6, _, 5, _, 4, _, 3, _, 4, _, 2, _, _, 1], wave: 'square' },
  { bpm: 118, root: 45, scale: MINOR, bass: [0, 0, 4, 4, 5, 5, 4, 6], lead: [4, _, 4, 5, 4, _, 2, _, 3, _, 3, 4, 3, _, 1, _], wave: 'triangle' },
  { bpm: 108, root: 46, scale: MAJOR, bass: [0, 2, 3, 4, 0, 2, 4, 1], lead: [4, 2, _, 4, 2, _, 5, _, 3, 1, _, 3, 1, _, 4, _], wave: 'square' },
  { bpm: 126, root: 43, scale: MAJOR, bass: [0, 4, 0, 4, 3, 4, 3, 4], lead: [0, 0, 4, 4, 5, 5, 4, _, 3, 3, 2, 2, 1, 1, 0, _], wave: 'triangle' },
  { bpm: 92, root: 40, scale: MINOR, bass: [0, 5, 1, 6, 0, 5, 3, 4], lead: [_, _, 9, _, 8, _, _, 7, _, _, 6, _, 4, _, _, _], wave: 'sine' },
  { bpm: 116, root: 42, scale: MINOR, bass: [0, 0, 0, 6, 5, 5, 5, 4], lead: [7, 7, _, 7, _, 4, 6, _, 5, 5, _, 5, _, 2, 4, _], wave: 'square' },
  { bpm: 122, root: 45, scale: MAJOR, bass: [0, 3, 4, 3, 0, 5, 4, 1], lead: [0, _, 4, _, 7, _, 4, 5, 3, _, 5, _, 4, _, 1, _], wave: 'triangle' },
]
const hz = (t: Tune, deg: number, oct: number) => 440 * 2 ** ((t.root + 12 * (oct + Math.floor(deg / 7)) + t.scale[((deg % 7) + 7) % 7] - 69) / 12)
export class Music {
  private out: GainNode | null = null; private at = 0; private i = 0; private tune = TUNES[0]; private boss = false
  volume = 0.5
  constructor(private s: Sound) {}
  set(chapter: number, boss: boolean) { const t = TUNES[chapter % TUNES.length]; if (t !== this.tune) this.i = 0; this.tune = t; this.boss = boss }
  /** звать каждый кадр: ставит ноты на четверть секунды вперёд */
  tick() {
    const c = this.s.ctx; if (!c || c.state !== 'running' || !this.s.master) return
    if (!this.out) { this.out = c.createGain(); this.out.gain.value = 0; this.out.connect(this.s.master) }
    this.out.gain.setTargetAtTime(this.volume * 0.35, c.currentTime, 0.1); if (this.volume <= 0) return
    if (this.at < c.currentTime) this.at = c.currentTime + 0.05
    const t = this.tune, len = 30 / (t.bpm * (this.boss ? 1.18 : 1))
    while (this.at < c.currentTime + 0.25) {
      const i = this.i++, q = i % 16, bar = Math.floor(i / 16) % 4
      if (q % 2 === 0) this.note(t, t.bass[q / 2], 0, 'triangle', len * 1.5, 0.5)
      const n = t.lead[(q + (bar === 3 ? 8 : 0)) % 16]; if (n !== null && bar !== 1) this.note(t, n, bar === 2 ? 2 : 1, t.wave, len * 0.9, t.wave === 'square' ? 0.1 : 0.22)
      if (q % 4 === 2 || (this.boss && q % 2)) this.hit(7000, 0.04, 0.12); if (this.boss && q % 4 === 0) this.hit(160, 0.12, 0.7)
      this.at += len
    }
  }
  private env(d: number, v: number) { const g = this.s.ctx!.createGain(); g.gain.setValueAtTime(0.0001, this.at); g.gain.exponentialRampToValueAtTime(v, this.at + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, this.at + d); g.connect(this.out!); return g }
  private note(t: Tune, deg: number, oct: number, w: OscillatorType, d: number, v: number) { const o = this.s.ctx!.createOscillator(); o.type = w; o.frequency.value = hz(t, deg, oct); o.connect(this.env(d, v)); o.start(this.at); o.stop(this.at + d) }
  private hit(f: number, d: number, v: number) { const c = this.s.ctx!, n = c.createBufferSource(), b = c.createBiquadFilter(); n.buffer = this.s.noise; b.type = f > 1000 ? 'highpass' : 'lowpass'; b.frequency.value = f; n.connect(b); b.connect(this.env(d, v)); n.start(this.at); n.stop(this.at + d) }
}
