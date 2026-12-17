/* Synthesizes a loud, seamless-looping restaurant order alert ringtone WAV
 * at public/audio/admin-order-alarm.wav (44.1 kHz, 16-bit PCM).
 */
const fs = require("node:fs");
const path = require("node:path");

const SAMPLE_RATE = 44100;
const DURATION_SECONDS = 2.0;
const NUM_SAMPLES = Math.floor(SAMPLE_RATE * DURATION_SECONDS);
const OUTPUT_PATH = path.resolve(__dirname, "../public/audio/admin-order-alarm.wav");

function softClip(x) {
  return Math.tanh(x * 1.45) / Math.tanh(1.45);
}

function envelope(localT, burstDuration) {
  if (localT < 0 || localT > burstDuration) return 0;
  const attack = 0.008;
  const release = 0.025;
  if (localT < attack) return localT / attack;
  if (localT > burstDuration - release) return Math.max(0, (burstDuration - localT) / release);
  return 1;
}

function synthTone(t) {
  // 2.0s seamless urgent dual-tone ring loop: 4 crisp high-energy pulses (no dead silence gap)
  // Pulse schedule inside 2.0s: [0.00-0.38], [0.44-0.82], [0.92-1.30], [1.38-1.92]
  const pulses = [
    { start: 0.0, dur: 0.38, f1: 1174.66, f2: 1567.98 }, // D6 + G6
    { start: 0.44, dur: 0.38, f1: 1318.51, f2: 1760.0 }, // E6 + A6
    { start: 0.92, dur: 0.38, f1: 1174.66, f2: 1567.98 }, // D6 + G6
    { start: 1.38, dur: 0.54, f1: 1567.98, f2: 2093.0 }, // G6 + C7 (urgent peak)
  ];

  let sample = 0;
  for (const p of pulses) {
    const localT = t - p.start;
    const env = envelope(localT, p.dur);
    if (env <= 0) continue;
    // Slight FM shimmer + odd harmonics cut cleanly through noisy kitchens & phone speakers
    const vibrato = 1 + 0.012 * Math.sin(2 * Math.PI * 16 * localT);
    const fundamental =
      Math.sin(2 * Math.PI * p.f1 * vibrato * localT) * 0.52 +
      Math.sin(2 * Math.PI * p.f2 * vibrato * localT) * 0.48;
    const harmonic =
      Math.sin(2 * Math.PI * p.f1 * 2 * localT) * 0.18 +
      Math.sin(2 * Math.PI * p.f2 * 1.5 * localT) * 0.14;
    sample += env * (fundamental + harmonic);
  }
  return softClip(sample) * 0.96;
}

const dataSize = NUM_SAMPLES * 2;
const buffer = Buffer.alloc(44 + dataSize);

// RIFF/WAVE header
buffer.write("RIFF", 0);
buffer.writeUInt32LE(36 + dataSize, 4);
buffer.write("WAVE", 8);
buffer.write("fmt ", 12);
buffer.writeUInt32LE(16, 16); // PCM chunk size
buffer.writeUInt16LE(1, 20); // AudioFormat = PCM
buffer.writeUInt16LE(1, 22); // Mono
buffer.writeUInt32LE(SAMPLE_RATE, 24);
buffer.writeUInt32LE(SAMPLE_RATE * 2, 28); // ByteRate
buffer.writeUInt16LE(2, 32); // BlockAlign
buffer.writeUInt16LE(16, 34); // BitsPerSample
buffer.write("data", 36);
buffer.writeUInt32LE(dataSize, 40);

for (let i = 0; i < NUM_SAMPLES; i++) {
  const t = i / SAMPLE_RATE;
  const val = Math.max(-1, Math.min(1, synthTone(t)));
  buffer.writeInt16LE(Math.round(val * 32767), 44 + i * 2);
}

fs.mkdirSync(path.dirname(OUTPUT_PATH), { recursive: true });
fs.writeFileSync(OUTPUT_PATH, buffer);
console.log(`Generated ${OUTPUT_PATH} (${buffer.length} bytes, ${DURATION_SECONDS}s loop)`);
