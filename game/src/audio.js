// Letterfall — sound, synthesized with WebAudio only. No audio files,
// no network: every blip is an oscillator started and stopped in code.
let ctx = null;
let muted = false;

function audio() {
  if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
  if (ctx.state === 'suspended') void ctx.resume();
  return ctx;
}

export function setMuted(value) { muted = value; }
export function isMuted() { return muted; }

// One short tone: frequency in Hz, length in seconds, wave shape.
function tone(freq, seconds, type = 'sine', gain = 0.12) {
  if (muted) return;
  try {
    const ac = audio();
    const osc = ac.createOscillator();
    const amp = ac.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    amp.gain.setValueAtTime(gain, ac.currentTime);
    amp.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + seconds);
    osc.connect(amp).connect(ac.destination);
    osc.start();
    osc.stop(ac.currentTime + seconds);
  } catch {
    // Sound is garnish: a browser without audio never breaks the game.
  }
}

export const sounds = {
  pick: () => tone(520, 0.06, 'sine', 0.08),
  submit: () => { tone(660, 0.08, 'sine'); setTimeout(() => tone(880, 0.12, 'sine'), 70); },
  badWord: () => tone(160, 0.18, 'sawtooth', 0.08),
  chain: () => { tone(740, 0.08, 'triangle'); setTimeout(() => tone(1108, 0.14, 'triangle'), 80); },
  danger: () => tone(220, 0.25, 'square', 0.06),
  levelUp: () => { [523, 659, 784].forEach((f, i) => setTimeout(() => tone(f, 0.12, 'sine'), i * 90)); },
  gameOver: () => { [392, 330, 262].forEach((f, i) => setTimeout(() => tone(f, 0.2, 'sine'), i * 140)); },
};
