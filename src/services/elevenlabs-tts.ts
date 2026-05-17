import { ElevenLabsClient } from "@elevenlabs/elevenlabs-js";
import { TextToSpeechOutputFormatEnum } from "@elevenlabs/elevenlabs-js/api/types/TextToSpeechOutputFormatEnum.js";

/** Default voice from ElevenLabs examples (multilingual-friendly). */
export const DEFAULT_ELEVENLABS_VOICE_ID = "JBFqnCBsd6RMkjVDRZzb";

export const DEFAULT_TTS_MODEL_ID = "eleven_multilingual_v2";

export type TtsOutputFormat = (typeof TextToSpeechOutputFormatEnum)[keyof typeof TextToSpeechOutputFormatEnum];

export const DEFAULT_TTS_OUTPUT_FORMAT: TtsOutputFormat = TextToSpeechOutputFormatEnum.Mp344100128;

export type SynthesizeSpeechParams = {
  text: string;
  voiceId?: string;
  modelId?: string;
  /** Must be a supported ElevenLabs `output_format` value (see API docs). */
  outputFormat?: TtsOutputFormat | string;
};

export type SynthesizeSpeechResult = {
  buffer: Buffer;
  mimeType: string;
  voiceId: string;
  modelId: string;
  outputFormat: string;
};

async function readableStreamToBuffer(stream: ReadableStream<Uint8Array>): Promise<Buffer> {
  const reader = stream.getReader();
  const chunks: Uint8Array[] = [];
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      if (value) chunks.push(value);
    }
  } finally {
    reader.releaseLock();
  }
  return Buffer.concat(chunks);
}

function mimeTypeForOutputFormat(outputFormat: string): string {
  if (outputFormat.startsWith("mp3")) return "audio/mpeg";
  if (outputFormat.startsWith("pcm")) return "audio/pcm";
  if (outputFormat.startsWith("opus")) return "audio/opus";
  if (outputFormat.startsWith("ulaw") || outputFormat.startsWith("alaw")) return "audio/basic";
  return "application/octet-stream";
}

/**
 * Text-to-speech via ElevenLabs HTTP API. Uses `ELEVENLABS_API_KEY` when no key is passed.
 */
export async function synthesizeSpeech(
  params: SynthesizeSpeechParams,
  options?: { apiKey?: string }
): Promise<SynthesizeSpeechResult> {
  const apiKey = options?.apiKey?.trim() || process.env.ELEVENLABS_API_KEY?.trim();
  if (!apiKey) {
    throw new Error("Missing ELEVENLABS_API_KEY (set in environment or pass apiKey).");
  }

  const voiceId = params.voiceId?.trim() || DEFAULT_ELEVENLABS_VOICE_ID;
  const modelId = params.modelId?.trim() || DEFAULT_TTS_MODEL_ID;
  const outputFormat = (params.outputFormat?.trim() || DEFAULT_TTS_OUTPUT_FORMAT) as TtsOutputFormat;

  const client = new ElevenLabsClient({ apiKey });
  const stream = await client.textToSpeech.convert(voiceId, {
    text: params.text,
    modelId,
    outputFormat,
  });

  const buffer = await readableStreamToBuffer(stream);
  return {
    buffer,
    mimeType: mimeTypeForOutputFormat(outputFormat),
    voiceId,
    modelId,
    outputFormat,
  };
}
