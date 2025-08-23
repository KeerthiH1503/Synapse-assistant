'use server';

/**
 * @fileOverview This file defines a Genkit flow for creating personalized learning paths.
 *
 * - createPersonalizedLearningPath - A function that generates a personalized learning path based on user input.
 * - PersonalizedLearningPathInput - The input type for the createPersonalizedLearningPath function.
 * - PersonalizedLearningPathOutput - The return type for the createPersonalizedLearningPath function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const PersonalizedLearningPathInputSchema = z.object({
  learningGoals: z
    .string()
    .describe('The learning goals of the student. What do they want to learn?'),
  currentLevel: z
    .string()
    .describe(
      'The current level of the student (e.g., beginner, intermediate, advanced). Default to beginner if unknown.'
    ),
  topicsOfInterest: z
    .string()
    .describe('The topics of interest to the student.'),
  preferredLearningStyle: z
    .string()
    .describe(
      'The preferred learning style of the student (e.g., visual, auditory, kinesthetic).'
    ),
});
export type PersonalizedLearningPathInput = z.infer<
  typeof PersonalizedLearningPathInputSchema
>;

const PersonalizedLearningPathOutputSchema = z.object({
  learningPath: z.string().describe('The personalized learning path for the student.'),
});
export type PersonalizedLearningPathOutput = z.infer<
  typeof PersonalizedLearningPathOutputSchema
>;

export async function createPersonalizedLearningPath(
  input: PersonalizedLearningPathInput
): Promise<PersonalizedLearningPathOutput> {
  return personalizedLearningPathFlow(input);
}

const prompt = ai.definePrompt({
  name: 'personalizedLearningPathPrompt',
  model: 'googleai/gemini-1.5-flash-latest',
  input: {schema: PersonalizedLearningPathInputSchema},
  output: {schema: PersonalizedLearningPathOutputSchema},
  prompt: `You are an expert learning path creator. You take into account a student's learning goals, current level, topics of interest, and preferred learning style to create a personalized learning path that adapts to their progress and keeps them engaged.

Learning Goals: {{{learningGoals}}}
Current Level: {{{currentLevel}}}
Topics of Interest: {{{topicsOfInterest}}}
Preferred Learning Style: {{{preferredLearningStyle}}}

Create a personalized learning path for the student. The learning path should be detailed, and include specific resources (e.g., books, websites, videos, tutorials). It should be broken into multiple steps.

Output the learning path in a structured format.`,
});

const personalizedLearningPathFlow = ai.defineFlow(
  {
    name: 'personalizedLearningPathFlow',
    inputSchema: PersonalizedLearningPathInputSchema,
    outputSchema: PersonalizedLearningPathOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
