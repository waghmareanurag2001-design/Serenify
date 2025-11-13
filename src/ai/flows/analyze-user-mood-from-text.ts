'use server';
/**
 * @fileOverview Analyzes user mood from text input and provides personalized relaxation recommendations.
 *
 * - analyzeUserMood - A function that analyzes user mood from text.
 * - AnalyzeUserMoodInput - The input type for the analyzeUserMood function.
 * - AnalyzeUserMoodOutput - The return type for the analyzeUserMood function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const AnalyzeUserMoodInputSchema = z.object({
  text: z.string().describe('The text to analyze for mood.'),
});
export type AnalyzeUserMoodInput = z.infer<typeof AnalyzeUserMoodInputSchema>;

const AnalyzeUserMoodOutputSchema = z.object({
  mood: z.string().describe('The analyzed mood from the text.'),
  recommendation: z
    .string()
    .describe('A personalized relaxation recommendation based on the mood.'),
});
export type AnalyzeUserMoodOutput = z.infer<typeof AnalyzeUserMoodOutputSchema>;

export async function analyzeUserMood(input: AnalyzeUserMoodInput): Promise<AnalyzeUserMoodOutput> {
  return analyzeUserMoodFlow(input);
}

const prompt = ai.definePrompt({
  name: 'analyzeUserMoodPrompt',
  input: {schema: AnalyzeUserMoodInputSchema},
  output: {schema: AnalyzeUserMoodOutputSchema},
  prompt: `You are an AI that analyzes the mood of a user from their text input and provides a personalized relaxation recommendation.

Analyze the following text for the user's mood:

Text: {{{text}}}

Based on the mood, provide a personalized relaxation recommendation.

Mood: 
Recommendation: `,
});

const analyzeUserMoodFlow = ai.defineFlow(
  {
    name: 'analyzeUserMoodFlow',
    inputSchema: AnalyzeUserMoodInputSchema,
    outputSchema: AnalyzeUserMoodOutputSchema,
  },
  async input => {
    try {
      const {output} = await prompt(input);
      if (!output) {
        throw new Error('AI response was empty.');
      }
      return output;
    } catch (error) {
      console.error('Error in analyzeUserMoodFlow:', error);
      // Instead of throwing, return a friendly error message to be displayed in the UI.
      // This makes the app more resilient to temporary service outages.
      return {
        mood: 'Analysis Unavailable',
        recommendation:
          "I'm sorry, I'm having trouble connecting to my analysis service right now. It might be busy. Please try again in a few moments.",
      };
    }
  }
);
