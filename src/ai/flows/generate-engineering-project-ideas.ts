'use server';

/**
 * @fileOverview A Genkit flow for generating engineering project ideas.
 *
 * - generateEngineeringProjectIdeas - A function that generates project ideas based on student inputs.
 * - GenerateEngineeringProjectIdeasInput - The input type for the function.
 * - GenerateEngineeringProjectIdeasOutput - The return type for the function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateEngineeringProjectIdeasInputSchema = z.object({
  discipline: z.string().describe('The engineering discipline (e.g., Software, Mechanical, Electrical).'),
  interests: z.string().describe('The student\'s topics of interest (e.g., robotics, AI, sustainable energy).'),
  complexity: z.string().describe('The desired project complexity (e.g., Beginner, Intermediate, Advanced).'),
});
export type GenerateEngineeringProjectIdeasInput = z.infer<typeof GenerateEngineeringProjectIdeasInputSchema>;

const ProjectIdeaSchema = z.object({
    title: z.string().describe('The title of the project idea.'),
    description: z.string().describe('A detailed description of the project idea.'),
    requiredSkills: z.array(z.string()).describe('A list of skills required or that will be learned.')
});

const GenerateEngineeringProjectIdeasOutputSchema = z.object({
  projectIdeas: z.array(ProjectIdeaSchema).describe('A list of generated project ideas.'),
});
export type GenerateEngineeringProjectIdeasOutput = z.infer<typeof GenerateEngineeringProjectIdeasOutputSchema>;

export async function generateEngineeringProjectIdeas(input: GenerateEngineeringProjectIdeasInput): Promise<GenerateEngineeringProjectIdeasOutput> {
  return generateEngineeringProjectIdeasFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateEngineeringProjectIdeasPrompt',
  input: {schema: GenerateEngineeringProjectIdeasInputSchema},
  output: {schema: GenerateEngineeringProjectIdeasOutputSchema},
  prompt: `You are an expert engineering professor who inspires students with creative and practical project ideas.

A student has provided the following information:
- Discipline: {{{discipline}}}
- Interests: {{{interests}}}
- Desired Complexity: {{{complexity}}}

Based on this, generate 3 distinct and innovative project ideas. For each idea, provide a compelling title, a detailed description of the project, and a list of key skills the student will learn or need to apply. Ensure the ideas are tailored to the specified discipline, interests, and complexity level.`,
});

const generateEngineeringProjectIdeasFlow = ai.defineFlow(
  {
    name: 'generateEngineeringProjectIdeasFlow',
    inputSchema: GenerateEngineeringProjectIdeasInputSchema,
    outputSchema: GenerateEngineeringProjectIdeasOutputSchema,
  },
  async (input) => {
    const {output} = await prompt(input);
    return output!;
  }
);
