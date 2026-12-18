// Whisper wants 16 kHz mono samples as 16-bit integers.
export const RATE = 16000;

/** Joins microphone buffers into one recording; resamples when the phone's microphone runs at another rate. */
export function join(buffers: ArrayBuffer[], rate: number): Int16Array<ArrayBuffer> {
  const parts = buffers.map((b) => new Int16Array(b));
  const all = new Int16Array(parts.reduce((n, p) => n + p.length, 0));
  let at = 0;
  for (const p of parts) {
    all.set(p, at);
    at += p.length;
  }
  if (rate === RATE) return all;
  const out = new Int16Array(Math.floor((all.length * RATE) / rate));
  for (let i = 0; i < out.length; i++) {
    const x = (i * rate) / RATE;
    const left = Math.floor(x);
    const next = all[Math.min(left + 1, all.length - 1)];
    out[i] = all[left] + (next - all[left]) * (x - left);
  }
  return out;
}

/** How loud a piece of sound is, 0 to 1. */
export function loudness(samples: Int16Array) {
  let sum = 0;
  for (const s of samples) sum += s * s;
  return samples.length ? Math.sqrt(sum / samples.length) / 32768 : 0;
}

/** Whisper writes sounds as [glazba] or (smijeh); only words go into the message. */
export function clean(text: string) {
  return text
    .replace(/\[[^\]]*\]|\([^)]*\)|\*[^*]*\*/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}
