
'use server';

/**
 * @fileOverview A Genkit flow for generating engineering and design project ideas.
 *
 * - generateEngineeringProjectIdeas - A function that generates project ideas based on student inputs.
 * - GenerateEngineeringProjectIdeasInput - The input type for the function.
 * - GenerateEngineeringProjectIdeasOutput - The return type for the function.
 */

import {ai} from '@/ai/genkit';
import {googleAI} from '@genkit-ai/googleai';
import {z} from 'genkit';

const GenerateEngineeringProjectIdeasInputSchema = z.object({
  discipline: z.string().describe('The engineering or design discipline (e.g., Software, UI/UX Design).'),
  interests: z.string().describe('The student\'s topics of interest (e.g., robotics, AI, mobile apps).'),
  complexity: z.string().describe('The desired project complexity (e.g., Beginner, Intermediate, Advanced).'),
});
export type GenerateEngineeringProjectIdeasInput = z.infer<typeof GenerateEngineeringProjectIdeasInputSchema>;

const ProjectPlanStepSchema = z.object({
    stepTitle: z.string().describe("A concise title for this step of the project plan (e.g., 'Phase 1: Research & Planning')."),
    stepDescription: z.string().describe("A detailed description of the tasks and goals for this specific step."),
});

const ProjectIdeaSchema = z.object({
    title: z.string().describe('The title of the project idea.'),
    description: z.string().describe('A detailed description of the project\'s goals, target users, and functionality.'),
    requiredSkills: z.array(z.string()).describe('A list of skills required or that will be learned.'),
    technologies: z.array(z.string()).describe('A list of specific technologies, libraries, or frameworks to be used.'),
    projectPlan: z.array(ProjectPlanStepSchema).describe('A high-level, step-by-step plan to execute the project.'),
    potentialChallenges: z.string().describe('A summary of potential challenges or difficulties that might be encountered.'),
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
  prompt: `
You are an expert career mentor who provides students with highly detailed and actionable project roadmaps. For UI/UX projects, suggest tools like Figma, Adobe XD, etc.

A student has provided the following information:
- Discipline: {{{discipline}}}
- Interests: {{{interests}}}
- Desired Complexity: {{{complexity}}}

Based on this, generate 3 distinct and innovative project ideas. For each idea, you must provide a comprehensive, in-depth plan. The output for each idea MUST include:
1.  **title**: A compelling title for the project.
2.  **description**: A detailed description of the project's goals, target users, and functionality.
3.  **requiredSkills**: A list of key skills the student will learn or apply (e.g., User Research, Wireframing, Prototyping for UI/UX).
4.  **technologies**: A list of specific technologies, design tools, frameworks, or libraries that would be best for this project.
5.  **projectPlan**: A high-level, step-by-step plan (3-5 steps) to guide the student from concept to completion. Each step should have a 'stepTitle' and a 'stepDescription'.
6.  **potentialChallenges**: A brief, realistic summary of potential challenges the student might face.

Ensure all fields are populated with detailed, high-quality information tailored to the specified discipline, interests, and complexity level.`,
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
