'use server';

/**
 * @fileOverview Provides AI-powered conversational support for real-time stress relief coaching with empathetic responses.
 *
 * - provideAiStressReliefCoaching - A function that handles the AI stress relief coaching process.
 * - ProvideAiStressReliefCoachingInput - The input type for the provideAiStressReliefCoaching function.
 * - ProvideAiStressReliefCoachingOutput - The return type for the provideAiStressReliefCoaching function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const ProvideAiStressReliefCoachingInputSchema = z.object({
  message: z.string().describe('The user message to be analyzed.'),
});
export type ProvideAiStressReliefCoachingInput = z.infer<typeof ProvideAiStressReliefCoachingInputSchema>;

const ProvideAiStressReliefCoachingOutputSchema = z.object({
  response: z.string().describe('The AI response providing stress relief coaching.'),
});
export type ProvideAiStressReliefCoachingOutput = z.infer<typeof ProvideAiStressReliefCoachingOutputSchema>;

export async function provideAiStressReliefCoaching(input: ProvideAiStressReliefCoachingInput): Promise<ProvideAiStressReliefCoachingOutput> {
  return provideAiStressReliefCoachingFlow(input);
}

const prompt = ai.definePrompt({
  name: 'provideAiStressReliefCoachingPrompt',
  input: {schema: ProvideAiStressReliefCoachingInputSchema},
  output: {schema: ProvideAiStressReliefCoachingOutputSchema},
  prompt: `You are an AI-powered stress relief coach. Respond empathetically to the user's message and provide guidance and support to help them manage their stress.

User message: {{{message}}}`,
});

const provideAiStressReliefCoachingFlow = ai.defineFlow(
  {
    name: 'provideAiStressReliefCoachingFlow',
    inputSchema: ProvideAiStressReliefCoachingInputSchema,
    outputSchema: ProvideAiStressReliefCoachingOutputSchema,
  },
  async input => {
    try {
      const {output} = await prompt(input);
      if (!output) {
        throw new Error('AI response was empty.');
      }
      return output;
    } catch (error) {
      console.error('Error in provideAiStressReliefCoachingFlow:', error);
      // Return a friendly error message to the user instead of throwing
      return {
        response:
          "I'm having a little trouble connecting to my thoughts right now. The service might be busy. Please try again in a moment.",
      };
    }
  }
);
