// Tiny synth engine for quiz SFX. No audio files — everything is generated
// with oscillators on a shared AudioContext.

let ctx = null;

function getCtx() {
  if (!ctx) {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    ctx = new AudioCtx();
  }
  if (ctx.state === "suspended") ctx.resume();
  return ctx;
}

function tone({ freq, duration, type = "sine", startGain = 0.18, delay = 0 }) {
  const audio = getCtx();
  const osc = audio.createOscillator();
  const gain = audio.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, audio.currentTime + delay);
  gain.gain.setValueAtTime(startGain, audio.currentTime + delay);
  gain.gain.exponentialRampToValueAtTime(0.0001, audio.currentTime + delay + duration);
  osc.connect(gain);
  gain.connect(audio.destination);
  osc.start(audio.currentTime + delay);
  osc.stop(audio.currentTime + delay + duration);
}

export function playTick() {
  tone({ freq: 880, duration: 0.05, type: "square", startGain: 0.05 });
}

export function playSelect() {
  tone({ freq: 520, duration: 0.08, type: "square", startGain: 0.1 });
}

export function playCorrect() {
  tone({ freq: 660, duration: 0.12, type: "square" });
  tone({ freq: 880, duration: 0.14, type: "square", delay: 0.1 });
  tone({ freq: 1180, duration: 0.18, type: "square", delay: 0.2 });
}

export function playWrong() {
  tone({ freq: 220, duration: 0.22, type: "sawtooth", startGain: 0.16 });
  tone({ freq: 160, duration: 0.28, type: "sawtooth", startGain: 0.14, delay: 0.08 });
}

// The end-of-quiz buzzer — harsh, arcade "game over" style.
export function playBuzzer() {
  const audio = getCtx();
  const osc = audio.createOscillator();
  const gain = audio.createGain();
  osc.type = "sawtooth";
  osc.frequency.setValueAtTime(140, audio.currentTime);
  osc.frequency.exponentialRampToValueAtTime(80, audio.currentTime + 0.9);
  gain.gain.setValueAtTime(0.22, audio.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.0001, audio.currentTime + 0.9);
  osc.connect(gain);
  gain.connect(audio.destination);
  osc.start();
  osc.stop(audio.currentTime + 0.9);
}

// Victory fanfare — short ascending arcade riff, played when the quiz is passed.
export function playVictory() {
  const notes = [523, 659, 784, 1046];
  notes.forEach((freq, i) => {
    tone({ freq, duration: 0.22, type: "square", startGain: 0.15, delay: i * 0.12 });
  });
}