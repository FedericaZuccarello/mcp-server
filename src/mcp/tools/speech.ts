import { z } from "zod";
import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import {
  DEFAULT_ELEVENLABS_VOICE_ID,
  DEFAULT_TTS_MODEL_ID,
  DEFAULT_TTS_OUTPUT_FORMAT,
  synthesizeSpeech,
} from "../../services/elevenlabs-tts.js";

export function registerSpeechTool(server: McpServer): void {
  server.registerTool(
    "textToSpeech",
    {
      description:
        "Convert text to speech with ElevenLabs (returns MP3 by default as MCP audio + metadata). Requires ELEVENLABS_API_KEY on the server.",
      inputSchema: z.object({
        text: z.string().min(1).describe("Plain text to speak"),
        voiceId: z
          .string()
          .optional()
          .describe(`ElevenLabs voice_id (default: ${DEFAULT_ELEVENLABS_VOICE_ID})`),
        modelId: z
          .string()
          .optional()
          .describe(`TTS model (default: ${DEFAULT_TTS_MODEL_ID})`),
        outputFormat: z
          .string()
          .optional()
          .describe(`API output_format, e.g. mp3_44100_128 (default: ${DEFAULT_TTS_OUTPUT_FORMAT})`),
      }),
    },
    async ({
      text,
      voiceId,
      modelId,
      outputFormat,
    }: {
      text: string;
      voiceId?: string;
      modelId?: string;
      outputFormat?: string;
    }) => {
      try {
        const { buffer, mimeType, voiceId: usedVoice, modelId: usedModel, outputFormat: usedFormat } =
          await synthesizeSpeech({ text, voiceId, modelId, outputFormat });

        return {
          content: [
            {
              type: "audio" as const,
              data: buffer.toString("base64"),
              mimeType,
            },
            {
              type: "text" as const,
              text: JSON.stringify({
                voiceId: usedVoice,
                modelId: usedModel,
                outputFormat: usedFormat,
                byteLength: buffer.length,
                mimeType,
              }),
            },
          ],
        };
      } catch (err) {
        return {
          isError: true,
          content: [
            {
              type: "text" as const,
              text: err instanceof Error ? err.message : String(err),
            },
          ],
        };
      }
    }
  );
}
