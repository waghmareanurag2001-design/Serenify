'use server';
/**
 * @fileOverview A flow that curates personalized relaxation techniques based on the user's emotional state.
 *
 * - curatePersonalizedRelaxationTechniques - A function that curates personalized relaxation techniques.
 * - CuratePersonalizedRelaxationTechniquesInput - The input type for the curatePersonalizedRelaxationTechniques function.
 * - CuratePersonalizedRelaxationTechniquesOutput - The return type for the curatePersonalizedRelaxationTechniques function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const CuratePersonalizedRelaxationTechniquesInputSchema = z.object({
  emotionalState: z
    .string()
    .describe('The current emotional state of the user.'),
  userPreferences: z
    .string()
    .optional()
    .describe('The user preferences for relaxation techniques.'),
});

export type CuratePersonalizedRelaxationTechniquesInput = z.infer<
  typeof CuratePersonalizedRelaxationTechniquesInputSchema
>;

const CuratePersonalizedRelaxationTechniquesOutputSchema = z.object({
  techniques: z
    .array(z.string())
    .describe('A list of personalized relaxation techniques.'),
});

export type CuratePersonalizedRelaxationTechniquesOutput = z.infer<
  typeof CuratePersonalizedRelaxationTechniquesOutputSchema
>;

export async function curatePersonalizedRelaxationTechniques(
  input: CuratePersonalizedRelaxationTechniquesInput
): Promise<CuratePersonalizedRelaxationTechniquesOutput> {
  return curatePersonalizedRelaxationTechniquesFlow(input);
}

const prompt = ai.definePrompt({
  name: 'curatePersonalizedRelaxationTechniquesPrompt',
  input: {schema: CuratePersonalizedRelaxationTechniquesInputSchema},
  output: {schema: CuratePersonalizedRelaxationTechniquesOutputSchema},
  prompt: `Based on the user's emotional state of {{emotionalState}}, and preferences of {{userPreferences}}, suggest a list of relaxation techniques tailored to their needs. Return a list of techniques.`,
});

const curatePersonalizedRelaxationTechniquesFlow = ai.defineFlow(
  {
    name: 'curatePersonalizedRelaxationTechniquesFlow',
    inputSchema: CuratePersonalizedRelaxationTechniquesInputSchema,
    outputSchema: CuratePersonalizedRelaxationTechniquesOutputSchema,
  },
  async input => {
    try {
      const {output} = await prompt(input);
      if (!output) {
        throw new Error('AI response was empty.');
      }
      return output;
    } catch (error) {
      console.error('Error in curatePersonalizedRelaxationTechniquesFlow:', error);
      // Return a default set of techniques as a fallback
      return {
        techniques: [
            "Box Breathing: Inhale for 4s, hold for 4s, exhale for 4s, hold for 4s.",
            "Take a short 5-minute walk to clear your head.",
            "Listen to a calming piece of music.",
            "Write down your thoughts in a journal."
        ],
      };
    }
  }
);
