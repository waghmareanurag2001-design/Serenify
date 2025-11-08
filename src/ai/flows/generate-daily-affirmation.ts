'use server';
/**
 * @fileOverview A flow that generates a daily affirmation.
 *
 * - generateDailyAffirmation - A function that generates a new daily affirmation.
 * - DailyAffirmationOutput - The return type for the generateDailyAffirmation function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const DailyAffirmationOutputSchema = z.object({
  affirmation: z.string().describe('A short, positive daily affirmation.'),
});
export type DailyAffirmationOutput = z.infer<
  typeof DailyAffirmationOutputSchema
>;

export async function generateDailyAffirmation(): Promise<DailyAffirmationOutput> {
  return generateDailyAffirmationFlow();
}

const prompt = ai.definePrompt({
  name: 'generateDailyAffirmationPrompt',
  output: {schema: DailyAffirmationOutputSchema},
  prompt: `Generate a single, short, positive daily affirmation focused on calm, self-kindness, and mindfulness.`,
});

const generateDailyAffirmationFlow = ai.defineFlow(
  {
    name: 'generateDailyAffirmationFlow',
    outputSchema: DailyAffirmationOutputSchema,
  },
  async () => {
    const {output} = await prompt();
    return output!;
  }
);
