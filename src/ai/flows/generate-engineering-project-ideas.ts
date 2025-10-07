
'use server';
/**
 * @fileoverview An engineering project idea generation AI agent.
 *
 * - generateEngineeringProjectIdeas - A function that generates project ideas.
 * - GenerateEngineeringProjectIdeasInput - The input type for the generateEngineeringProjectIdeas function.
 * - GenerateEngineeringProjectIdeasOutput - The return type for the generateEngineeringProjectIdeas function.
 */

import {ai} from '@/ai/genkit';
import {googleAI} from '@/ai/plugin';
import {z} from 'genkit';

const GenerateEngineeringProjectIdeasInputSchema = z.object({
  discipline: z.string().describe('The engineering discipline (e.g., Software, Mechanical).'),
  interests: z.string().describe('A list of topics or areas of interest.'),
  complexity: z.enum(['Beginner', 'Intermediate', 'Advanced']).describe('The desired project complexity.'),
});
export type GenerateEngineeringProjectIdeasInput = z.infer<
  typeof GenerateEngineeringProjectIdeasInputSchema
>;

const ProjectIdeaSchema = z.object({
    title: z.string().describe('The title of the project idea.'),
    description: z.string().describe('A brief description of the project.'),
    projectPlan: z.array(z.object({
        stepTitle: z.string().describe('The title of the project plan step.'),
        stepDescription: z.string().describe('A description of the project plan step.'),
    })).describe('A step-by-step plan to execute the project.'),
    requiredSkills: z.array(z.string()).describe('A list of skills required for the project.'),
    technologies: z.array(z.string()).describe('A list of technologies that could be used.'),
    potentialChallenges: z.string().describe('Potential challenges that may be encountered.'),
});

const GenerateEngineeringProjectIdeasOutputSchema = z.object({
  projectIdeas: z.array(ProjectIdeaSchema).describe('A list of generated project ideas.'),
});
export type GenerateEngineeringProjectIdeasOutput = z.infer<
  typeof GenerateEngineeringProjectIdeasOutputSchema
>;

export async function generateEngineeringProjectIdeas(
  input: GenerateEngineeringProjectIdeasInput
): Promise<GenerateEngineeringProjectIdeasOutput> {
  const prompt = `Generate 3 detailed engineering project ideas based on the following criteria:
  Discipline: ${input.discipline}
  Interests: ${input.interests}
  Complexity: ${input.complexity}

  For each idea, provide a title, a description, a high-level project plan with steps (stepTitle, stepDescription), required skills, potential technologies, and potential challenges.
  
  Provide the output in JSON format with the key "projectIdeas", containing an array of objects.
  `;

  const {output} = await ai.generate({
    model: googleAI.model('gemini-2.5-flash'),
    prompt: prompt,
    output: {
      format: 'json',
      schema: GenerateEngineeringProjectIdeasOutputSchema,
    },
  });
  return output;
}
