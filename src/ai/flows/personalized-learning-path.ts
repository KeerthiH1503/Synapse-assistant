
'use server';
/**
 * @fileoverview A personalized learning path generation AI agent.
 *
 * - createPersonalizedLearningPath - A function that creates a learning path.
 * - PersonalizedLearningPathInput - The input type for the createPersonalizedLearningPath function.
 * - PersonalizedLearningPathOutput - The return type for the createPersonalizedLearningPath function.
 */

import {ai} from '@/ai/genkit';
import {googleAI} from '@/ai/plugin';
import {z} from 'genkit';

const PersonalizedLearningPathInputSchema = z.object({
  learningGoals: z.string().describe("The user's learning objectives."),
  currentLevel: z.enum(['beginner', 'intermediate', 'advanced']).describe("The user's current skill level."),
  topicsOfInterest: z.string().describe('Topics the user is interested in.'),
  preferredLearningStyle: z.enum(['visual', 'auditory', 'kinesthetic', 'reading/writing']).describe("The user's preferred learning style."),
});
export type PersonalizedLearningPathInput = z.infer<
  typeof PersonalizedLearningPathInputSchema
>;

const LearningResourceSchema = z.object({
    type: z.enum(['book', 'video', 'tutorial', 'website', 'course']).describe('The type of resource.'),
    title: z.string().describe('The title of the resource.'),
    author: z.string().optional().describe('The author or creator of the resource.'),
    url: z.string().url().describe('A URL to the resource.'),
});

const LearningStepSchema = z.object({
    step: z.number().describe('The step number in the learning path.'),
    title: z.string().describe('The title of the learning step.'),
    description: z.string().describe('A description of what to learn in this step.'),
    resources: z.array(LearningResourceSchema).describe('A list of recommended resources for this step.'),
});

const PersonalizedLearningPathOutputSchema = z.object({
  learningPath: z.array(LearningStepSchema).describe('The personalized learning path, broken down into steps.'),
});
export type PersonalizedLearningPathOutput = z.infer<
  typeof PersonalizedLearningPathOutputSchema
>;

export async function createPersonalizedLearningPath(
  input: PersonalizedLearningPathInput
): Promise<PersonalizedLearningPathOutput> {
  const prompt = `Create a personalized learning path based on the following user profile:
  - Learning Goals: ${input.learningGoals}
  - Current Skill Level: ${input.currentLevel}
  - Topics of Interest: ${input.topicsOfInterest}
  - Preferred Learning Style: ${input.preferredLearningStyle}

  The learning path should be broken down into sequential steps. Each step should have a title, a description, and a list of 3-5 recommended resources (e.g., books, videos, tutorials, websites).
  
  For each resource, provide its type, title, author (if applicable), and a URL.
  
  Provide the output in JSON format with the key "learningPath", which should be an array of objects.
  `;

  const {output} = await ai.generate({
    model: googleAI.model('gemini-2.5-flash'),
    prompt: prompt,
    output: {
      format: 'json',
      schema: PersonalizedLearningPathOutputSchema,
    },
  });
  return output;
}
