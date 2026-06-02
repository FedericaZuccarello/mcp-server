import { tool } from "@langchain/core/tools";
import { z } from "zod";
import { synthesizeSpeech } from "../../services/elevenlabs-tts.js";
import { playAudioBuffer } from "../../services/audio-playback.js";

export function buildSpeechTools() {
  return [
    tool(
      async ({ text }: { text: string }) => {
        console.error(`[agent:speak_text] called (chars=${text.length})`);
        const { buffer } = await synthesizeSpeech({ text });
        console.error(`[agent:speak_text] synthesized ${buffer.length} bytes`);
        await playAudioBuffer(buffer);
        console.error("[agent:speak_text] playback completed");
        return JSON.stringify({ spoken: true, text });
      },
      {
        name: "speak_text",
        description: "Read text aloud with ElevenLabs TTS.",
        schema: z.object({
          text: z.string().min(1).describe("Text to read aloud"),
        }),
      }
    ),
  ];
}
