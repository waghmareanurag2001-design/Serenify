'use server';
/**
 * @fileOverview A flow for generating meditation videos using Veo.
 *
 * - generateMeditationVideo - A function that takes a prompt and returns a video data URL.
 */

import { ai } from '@/ai/genkit';
import { googleAI } from '@genkit-ai/google-genai';
import { z } from 'genkit';
import { MediaPart } from 'genkit/model';
import * as fs from 'fs';
import { Readable } from 'stream';

export async function generateMeditationVideo(prompt: string): Promise<string | null> {
    return generateMeditationVideoFlow(prompt);
}

async function downloadVideo(video: MediaPart): Promise<string> {
  // This function is a placeholder for downloading and returning a base64 string.
  // In a real scenario, you'd fetch the URL and convert the data.
  // The URL from Veo is temporary and requires an API key.
  const fetch = (await import('node-fetch')).default;
  
  const videoUrl = video.media?.url;
  if (!videoUrl) {
      throw new Error("Video URL not found in media part.");
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
      throw new Error("GEMINI_API_KEY is not set.");
  }
  
  const downloadUrl = `${videoUrl}&key=${apiKey}`;
  
  const response = await fetch(downloadUrl);
  
  if (!response.ok || !response.body) {
    throw new Error(`Failed to download video: ${response.statusText}`);
  }

  const chunks: Buffer[] = [];
  for await (const chunk of response.body) {
      chunks.push(chunk as Buffer);
  }
  const buffer = Buffer.concat(chunks);
  
  return `data:video/mp4;base64,${buffer.toString('base64')}`;
}


const generateMeditationVideoFlow = ai.defineFlow(
  {
    name: 'generateMeditationVideoFlow',
    inputSchema: z.string(),
    outputSchema: z.string().nullable(),
  },
  async (prompt) => {
    
    let { operation } = await ai.generate({
        model: googleAI.model('veo-2.0-generate-001'),
        prompt: prompt,
        config: {
          durationSeconds: 8,
          aspectRatio: '16:9',
        },
      });
    
      if (!operation) {
        throw new Error('Expected the model to return an operation');
      }
    
      // Wait until the operation completes. This might take a minute.
      while (!operation.done) {
        // Wait for 5 seconds before checking again.
        await new Promise((resolve) => setTimeout(resolve, 5000));
        operation = await ai.checkOperation(operation);
      }
    
      if (operation.error) {
        throw new Error('failed to generate video: ' + operation.error.message);
      }
    
      const videoPart = operation.output?.message?.content.find((p) => !!p.media);
      if (!videoPart) {
        throw new Error('Failed to find the generated video in the operation output');
      }

      const videoDataUrl = await downloadVideo(videoPart);
      return videoDataUrl;
  }
);
