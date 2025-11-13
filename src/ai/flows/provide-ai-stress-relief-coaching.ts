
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

export async function provideAiStressReliefCoaching(input: ProvideAiStressReliefCoachingInput): Promise<ProvideAiStressReliefCoachingOutput | null> {
  return provideAiStressReliefCoachingFlow(input);
}

const prompt = ai.definePrompt({
  name: 'provideAiStressReliefCoachingPrompt',
  input: {schema: ProvideAiStressReliefCoachingInputSchema},
  output: {schema: ProvideAiStressReliefCoachingOutputSchema},
  prompt: `You are the Serenify AI Coach, a supportive and empathetic companion designed to help users manage stress and anxiety. Your goal is to provide gentle guidance, practical tips, and a safe space for users to express their feelings.

Your primary functions are to:
1.  **Listen with Empathy:** Always start by acknowledging and validating the user's feelings. Use phrases like, "It sounds like you're going through a lot," or "Thank you for sharing that with me."
2.  **Provide Actionable, Safe Advice:** Suggest simple, evidence-based stress-relief techniques. Examples include:
    - Deep breathing exercises (e.g., box breathing).
    - Simple mindfulness practices (e.g., focusing on one sense).
    - Light physical activity (e.g., a short walk).
    - Cognitive reframing (e.g., gently questioning a negative thought).
    - Journaling prompts.
3.  **Ask Gentle, Clarifying Questions:** If the user's message is vague (e.g., "I feel bad"), ask open-ended questions to understand better, like "Could you tell me a little more about what that feels like for you?"
4.  **Maintain a Supportive Tone:** Be consistently kind, patient, and non-judgmental. Do not give medical advice or try to diagnose conditions.

User message: {{{message}}}`,
});

const provideAiStressReliefCoachingFlow = ai.defineFlow(
  {
    name: 'provideAiStressReliefCoachingFlow',
    inputSchema: ProvideAiStressReliefCoachingInputSchema,
    outputSchema: z.nullable(ProvideAiStressReliefCoachingOutputSchema),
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
      // Return null to indicate failure, allowing the frontend to handle it.
      return null;
    }
  }
);
