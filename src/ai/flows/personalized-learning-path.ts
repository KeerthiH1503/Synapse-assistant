
'use server';

/**
 * @fileOverview This file defines a Genkit flow for creating personalized learning paths.
 *
 * - createPersonalizedLearningPath - A function that generates a personalized learning path based on user input.
 * - PersonalizedLearningPathInput - The input type for the createPersonalizedLearningPath function.
 * - PersonalizedLearningPathOutput - The return type for the createPersonalizedLearningPath function.
 */

import {ai} from '@/ai/genkit';
import {googleAI} from '@genkit-ai/googleai';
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

const ResourceSchema = z.object({
  type: z.string().describe("The type of resource (e.g., 'book', 'website', 'tutorial')."),
  title: z.string().describe('The title of the resource.'),
  url: z.string().url().describe('The URL to the resource.'),
  author: z.string().optional().describe('The author of the resource, if applicable.'),
});

const LearningStepSchema = z.object({
  step: z.number().describe('The step number in the learning path.'),
  title: z.string().describe('A concise title for this learning step.'),
  description: z.string().describe('A detailed description of what to learn in this step.'),
  resources: z.array(ResourceSchema).describe('A list of recommended resources for this step.'),
});

const PersonalizedLearningPathOutputSchema = z.object({
  learningPath: z.array(LearningStepSchema).describe('The personalized learning path for the student, broken down into structured steps.'),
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
  input: {schema: PersonalizedLearningPathInputSchema},
  output: {schema: PersonalizedLearningPathOutputSchema},
  model: googleAI.model('gemini-1.5-flash-latest'),
  config: {
    safetySettings: [
      {
        category: 'HARM_CATEGORY_DANGEROUS_CONTENT',
        threshold: 'BLOCK_ONLY_HIGH',
      },
      {
        category: 'HARM_CATEGORY_HATE_SPEECH',
        threshold: 'BLOCK_ONLY_HIGH',
      },
      {
        category: 'HARM_CATEGORY_HARASSMENT',
        threshold: 'BLOCK_ONLY_HIGH',
      },
      {
        category: 'HARM_CATEGORY_SEXUALLY_EXPLICIT',
        threshold: 'BLOCK_ONLY_HIGH',
      },
    ],
  },
  prompt: `You are an expert learning path creator. You take into account a student's learning goals, current level, topics of interest, and preferred learning style to create a personalized learning path that adapts to their progress and keeps them engaged.

Learning Goals: {{{learningGoals}}}
Current Level: {{{currentLevel}}}
Topics of Interest: {{{topicsOfInterest}}}
Preferred Learning Style: {{{preferredLearningStyle}}}

Create a personalized learning path for the student. The learning path should be detailed, and include specific resources (e.g., books, websites, videos, tutorials). It should be broken into multiple steps.

Your output must follow the structured format defined in the output schema.
`,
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
