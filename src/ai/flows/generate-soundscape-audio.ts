
'use server';
/**
 * @fileOverview A flow for generating audio soundscapes using text-to-speech.
 *
 * - generateSoundscapeAudio - A function that takes text and returns an audio data URL.
 */

import { ai } from '@/ai/genkit';
import { googleAI } from '@genkit-ai/google-genai';
import { z } from 'genkit';
import wav from 'wav';

async function toWav(
  pcmData: Buffer,
  channels = 1,
  rate = 24000,
  sampleWidth = 2
): Promise<string> {
  return new Promise((resolve, reject) => {
    const writer = new wav.Writer({
      channels,
      sampleRate: rate,
      bitDepth: sampleWidth * 8,
    });

    const bufs: any[] = [];
    writer.on('error', reject);
    writer.on('data', function (d) {
      bufs.push(d);
    });
    writer.on('end', function () {
      resolve(Buffer.concat(bufs).toString('base64'));
    });

    writer.write(pcmData);
    writer.end();
  });
}

const generateSoundscapeAudioFlow = ai.defineFlow(
  {
    name: 'generateSoundscapeAudioFlow',
    inputSchema: z.string(),
    outputSchema: z.string().nullable(),
  },
  async (prompt) => {
    const { media } = await ai.generate({
        model: googleAI.model('gemini-2.5-flash-preview-tts'),
        config: {
          responseModalities: ['AUDIO'],
          speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: { voiceName: 'Algenib' }, // A calm, neutral voice
            },
          },
        },
        prompt,
      });

      if (!media?.url) {
        throw new Error('No media returned from TTS model.');
      }
  
      const audioBuffer = Buffer.from(
        media.url.substring(media.url.indexOf(',') + 1),
        'base64'
      );

      const wavBase64 = await toWav(audioBuffer);
      
      return `data:audio/wav;base64,${wavBase64}`;
  }
);


export async function generateSoundscapeAudio(prompt: string): Promise<string | null> {
    return generateSoundscapeAudioFlow(prompt);
}
