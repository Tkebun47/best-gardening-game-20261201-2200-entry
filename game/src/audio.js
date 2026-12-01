// audio.js — every sound is a small WebAudio synth: no audio files, no
// network. Created lazily on the first user gesture so browsers allow it.
export function createAudio() {
  const audio = { ctx: null, muted: false };
  audio.ensure = () => {
    if (!audio.ctx) {
      try { audio.ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { audio.ctx = null; }
    }
    if (audio.ctx && audio.ctx.state === 'suspended') audio.ctx.resume();
    return audio.ctx;
  };
  function tone(freq, dur, type, vol, when = 0, slideTo = 0) {
    if (audio.muted) return;
    const ctx = audio.ensure();
    if (!ctx) return;
    const t0 = ctx.currentTime + when;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.exponentialRampToValueAtTime(vol, t0 + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(gain).connect(ctx.destination);
    osc.start(t0); osc.stop(t0 + dur + 0.02);
  }
  audio.plant = () => tone(520, 0.12, 'sine', 0.12, 0, 780);
  audio.water = () => { tone(900, 0.22, 'sine', 0.07, 0, 320); tone(1200, 0.18, 'sine', 0.05, 0.06, 500); };
  audio.harvest = () => { tone(660, 0.1, 'triangle', 0.14); tone(880, 0.1, 'triangle', 0.14, 0.08); tone(1320, 0.16, 'triangle', 0.12, 0.16); };
  audio.day = () => { tone(392, 0.18, 'sine', 0.1); tone(523, 0.22, 'sine', 0.1, 0.14); };
  audio.season = () => { tone(523, 0.15, 'triangle', 0.12); tone(659, 0.15, 'triangle', 0.12, 0.12); tone(784, 0.3, 'triangle', 0.12, 0.24); };
  audio.error = () => tone(180, 0.14, 'square', 0.06, 0, 140);
  audio.click = () => tone(700, 0.05, 'sine', 0.08);
  audio.toggleMute = () => { audio.muted = !audio.muted; return audio.muted; };
  return audio;
}
