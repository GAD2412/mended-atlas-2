// Every sound is synthesised with WebAudio: no audio files, nothing loaded.
let audio = null;
let muted = false;

function ctx() {
  if (!audio) audio = new AudioContext();
  if (audio.state === 'suspended') audio.resume();
  return audio;
}

function tone(freq, start, dur, type = 'sine', gain = 0.18) {
  const a = ctx();
  const osc = a.createOscillator();
  const g = a.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, a.currentTime + start);
  g.gain.setValueAtTime(0, a.currentTime + start);
  g.gain.linearRampToValueAtTime(gain, a.currentTime + start + 0.01);
  g.gain.exponentialRampToValueAtTime(0.0001, a.currentTime + start + dur);
  osc.connect(g).connect(a.destination);
  osc.start(a.currentTime + start);
  osc.stop(a.currentTime + start + dur + 0.05);
}

function noise(dur, gain = 0.2) {
  const a = ctx();
  const buf = a.createBuffer(1, Math.floor(a.sampleRate * dur), a.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length) ** 2;
  const src = a.createBufferSource();
  const g = a.createGain();
  g.gain.value = gain;
  src.buffer = buf;
  src.connect(g).connect(a.destination);
  src.start();
}

export const sound = {
  setMuted(v) { muted = v; },
  get muted() { return muted; },
  mend(n) {
    if (muted) return;
    const base = 523 * 2 ** ((n % 7) / 12);
    tone(base, 0, 0.5, 'triangle', 0.16);
    tone(base * 1.5, 0.08, 0.6, 'sine', 0.1);
  },
  miss() { if (!muted) tone(110, 0, 0.25, 'square', 0.08); },
  spread() { if (!muted) { noise(0.6, 0.25); tone(70, 0, 0.7, 'sawtooth', 0.08); } },
  hint() { if (!muted) tone(880, 0, 0.3, 'sine', 0.08); },
  complete() {
    if (muted) return;
    [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.12, 0.7, 'triangle', 0.14));
  },
};
