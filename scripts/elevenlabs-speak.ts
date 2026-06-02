import "dotenv/config";
import { spawn } from "node:child_process";
import { writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import commandExists from "command-exists";
import { synthesizeSpeech } from "../src/services/elevenlabs-tts.js";

/** Same anchor as the `## FFmpeg and ffplay (optional)` heading in README.md */
const FFPLAY_INSTALL_DOC =
  "https://github.com/FedericaZuccarello/mcp-server/blob/main/README.md#ffmpeg-and-ffplay-optional";

function formatFfplayMissingMessage(): string {
  return [
    "ffplay was not found on your PATH (it ships with FFmpeg).",
    `How to install: ${FFPLAY_INSTALL_DOC}`,
    "After installing, close and reopen this terminal, then run: ffplay -version",
  ].join("\n");
}

/**
 * CLI: synthesize text and play audio.
 * - If `ffplay` is on PATH: plays in-process (FFmpeg).
 * - Otherwise: writes a temp MP3 and opens it with your default app (Windows: no FFmpeg required).
 *
 * Usage: npm run speak -- "Your sentence here"
 */
async function playWithFfplay(buffer: Buffer): Promise<void> {
  const ffplay = spawn("ffplay", ["-autoexit", "-nodisp", "-hide_banner", "-loglevel", "error", "-f", "mp3", "-"], {
    stdio: ["pipe", "ignore", "pipe"],
  });

  const stderr: Buffer[] = [];
  ffplay.stderr.on("data", (c: Buffer) => stderr.push(c));

  ffplay.stdin.write(buffer);
  ffplay.stdin.end();

  await new Promise<void>((resolve, reject) => {
    ffplay.on("error", (err: NodeJS.ErrnoException) => {
      if (err.code === "ENOENT") {
        reject(new Error(`${formatFfplayMissingMessage()}\n\n(Underlying error: ${err.message})`));
        return;
      }
      reject(err);
    });
    ffplay.on("close", (code) => {
      if (code === 0) resolve();
      else reject(new Error(`ffplay exited with code ${code}. ${Buffer.concat(stderr).toString()}`));
    });
  });
}

function openFileWithOsDefault(filePath: string): void {
  const platform = process.platform;
  if (platform === "win32") {
    spawn("cmd.exe", ["/c", "start", "", filePath], { detached: true, stdio: "ignore", windowsHide: true }).unref();
    return;
  }
  if (platform === "darwin") {
    spawn("open", [filePath], { detached: true, stdio: "ignore" }).unref();
    return;
  }
  spawn("xdg-open", [filePath], { detached: true, stdio: "ignore" }).unref();
}

async function playViaDefaultApp(buffer: Buffer): Promise<void> {
  const filePath = path.join(tmpdir(), `elevenlabs-speak-${Date.now()}.mp3`);
  await writeFile(filePath, buffer);
  openFileWithOsDefault(filePath);
}

async function main(): Promise<void> {
  const text = process.argv.slice(2).join(" ").trim();
  if (!text) {
    console.error('Plase, add the text to read aloud as an argument');
    process.exit(1);
  }

  console.error("Generating speech…");
  const { buffer } = await synthesizeSpeech({ text });

  const hasFfplay = commandExists.sync("ffplay");
  if (hasFfplay) {
    console.error("Playing with ffplay…");
    await playWithFfplay(buffer);
    return;
  }

  console.error(formatFfplayMissingMessage());
  console.error("\nPlaying via your default app instead (temporary MP3 in your temp folder).");
  await playViaDefaultApp(buffer);
}

main().catch((err: unknown) => {
  console.error(err instanceof Error ? err.message : err);
  process.exit(1);
});
