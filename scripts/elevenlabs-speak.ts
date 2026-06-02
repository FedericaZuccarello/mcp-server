import "dotenv/config";
import { synthesizeSpeech } from "../src/services/elevenlabs-tts.js";
import { playAudioBuffer } from "../src/services/audio-playback.js";

/**
 * CLI: synthesize text and play audio.
 * - If `ffplay` is on PATH: plays in-process (FFmpeg).
 * - Otherwise: writes a temp MP3 and opens it with your default app (Windows: no FFmpeg required).
 *
 * Usage: npm run speak -- "Your sentence here"
 */
async function main(): Promise<void> {
  const text = process.argv.slice(2).join(" ").trim();
  if (!text) {
    console.error("Please add the text to read aloud as an argument.");
    process.exit(1);
  }

  console.error("Generating speech…");
  const { buffer } = await synthesizeSpeech({ text });

  console.error("Playing audio…");
  await playAudioBuffer(buffer);
}

main().catch((err: unknown) => {
  console.error(err instanceof Error ? err.message : err);
  process.exit(1);
});
