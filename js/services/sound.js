import { PLAYERS } from '../config.js';

let audioContext = null;
let enabled = true;

export function setSoundEnabled(value) {
  enabled = Boolean(value);
}

function getAudioContext() {
  if (audioContext) {
    if (audioContext.state === 'suspended') audioContext.resume().catch(() => {});
    return audioContext;
  }

  const AudioContextClass = window.AudioContext || window.webkitAudioContext;
  if (!AudioContextClass) return null;

  try {
    audioContext = new AudioContextClass();
  } catch {
    audioContext = null;
  }

  return audioContext;
}

/** Synthesises a short tone with the Web Audio API — no audio files needed. */
function playTone({ frequency, duration = 0.12, type = 'sine', volume = 0.14, delay = 0, slideTo = null }) {
  if (!enabled) return;

  const context = getAudioContext();
  if (!context) return;

  const startTime = context.currentTime + delay;
  const endTime = startTime + duration;

  const oscillator = context.createOscillator();
  const gain = context.createGain();

  oscillator.type = type;
  oscillator.frequency.setValueAtTime(frequency, startTime);
  if (slideTo) oscillator.frequency.exponentialRampToValueAtTime(slideTo, endTime);

  gain.gain.setValueAtTime(0.0001, startTime);
  gain.gain.exponentialRampToValueAtTime(volume, startTime + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, endTime);

  oscillator.connect(gain);
  gain.connect(context.destination);

  oscillator.start(startTime);
  oscillator.stop(endTime + 0.02);
}

export const sound = {
  click() {
    playTone({ frequency: 520, duration: 0.05, type: 'triangle', volume: 0.08 });
  },

  move(player) {
    const frequency = player === PLAYERS.X ? 587.33 : 440;
    playTone({ frequency, duration: 0.1, type: 'triangle', volume: 0.16 });
  },

  win() {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((frequency, index) => {
      playTone({ frequency, duration: 0.18, type: 'triangle', volume: 0.14, delay: index * 0.1 });
    });
  },

  draw() {
    playTone({ frequency: 392, duration: 0.16, type: 'sine', volume: 0.12 });
    playTone({ frequency: 311.13, duration: 0.22, type: 'sine', volume: 0.12, delay: 0.14 });
  },
};
