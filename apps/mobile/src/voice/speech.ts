// Speech to text on the phone itself (Whisper). Apple's recognizer sends Croatian to its servers, and a
// child's voice must not leave the phone. The sound is never written to a file or sent anywhere.
import { File, Paths } from 'expo-file-system';
import { TurboModuleRegistry } from 'react-native';

import { clean, join, loudness, RATE } from './pcm';

/** False in Expo Go, which has no Whisper: the microphone button is hidden there. */
export const canListen = TurboModuleRegistry.get('RNWhisper') !== null;

// Multilingual "small" model. The smaller "base" makes too many mistakes in Croatian. Fixed version, so it never changes.
const MODEL_URL =
  'https://huggingface.co/ggerganov/whisper.cpp/resolve/5359861c739e955e79d9a303bcbc70fb988958b1/ggml-small-q5_1.bin';
const MODEL_BYTES = 190085487;
export const MODEL_MB = 190;
// In the cache folder: not in the iCloud backup. If iOS clears it, the app asks to download it again.
const model = () => new File(Paths.cache, 'speech-small-q5_1.bin');

export function hasModel() {
  const file = model();
  return file.exists && file.size === MODEL_BYTES;
}

/** Downloads the model once. `onProgress` gets 0 to 1. */
export async function downloadModel(onProgress: (done: number) => void, signal: AbortSignal) {
  await File.downloadFileAsync(MODEL_URL, model(), {
    idempotent: true, // replaces an unfinished download
    signal,
    onProgress: ({ bytesWritten }) => onProgress(bytesWritten / MODEL_BYTES),
  });
  if (!hasModel()) throw new Error('Incomplete speech model');
}

// Only what is used here: the package ships types that don't compile in this project.
type WhisperContext = {
  transcribeData(sound: ArrayBuffer, options: { language: string; prompt: string }): { promise: Promise<{ result: string }> };
  release(): Promise<void>;
};
type Whisper = { initWhisper(options: { filePath: string }): Promise<WhisperContext> };

let loaded: Promise<WhisperContext> | null = null;

/** Loads the model while the reader is still talking. */
export function warmUp() {
  // required here, not at the top: it needs native code that Expo Go doesn't have
  loaded ??= (require('whisper.rn/index') as Whisper).initWhisper({ filePath: model().uri });
  loaded.catch(() => (loaded = null));
  return loaded;
}

/** Frees the model's memory (a few hundred MB). */
export async function coolDown() {
  const context = loaded;
  loaded = null;
  await (await context?.catch(() => null))?.release();
}

/** The spoken words, or '' if nothing was heard. `hint` helps with names from the book. */
export async function toText(buffers: ArrayBuffer[], rate: number, hint: string) {
  const samples = join(buffers, rate);
  // Whisper makes up sentences when it gets silence.
  if (samples.length < RATE / 2 || loudness(samples) < 0.002) return '';
  const context = await warmUp();
  const { result } = await context.transcribeData(samples.buffer, { language: 'hr', prompt: hint }).promise;
  return clean(result);
}
