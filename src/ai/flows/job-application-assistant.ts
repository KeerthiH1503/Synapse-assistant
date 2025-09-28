
'use server';

/**
 * @fileOverview A Genkit flow to assist with job applications.
 *
 * - jobApplicationAssistant - A function that helps with resume tailoring and cover letter generation.
 * - JobApplicationAssistantInput - The input type for the function.
 * - JobApplicationAssistantOutput - The return type for the function.
 */

import {ai} from '@/ai/genkit';
import {googleAI} from '@genkit-ai/googleai';
import {z} from 'genkit';

const JobApplicationAssistantInputSchema = z.object({
  task: z.enum(['tailor_resume', 'generate_cover_letter']).describe('The task to perform. If the task is "tailor_resume", you will tailor the resume. If the task is "generate_cover_letter", you will generate a cover letter.'),
  resume: z.string().describe('The user\'s resume content.'),
  jobDescription: z.string().describe('The job description for the target role.'),
});
export type JobApplicationAssistantInput = z.infer<typeof JobApplicationAssistantInputSchema>;

const JobApplicationAssistantOutputSchema = z.object({
  result: z.string().describe('The generated content, either the tailored resume or the cover letter.'),
});
export type JobApplicationAssistantOutput = z.infer<typeof JobApplicationAssistantOutputSchema>;

export async function jobApplicationAssistant(input: JobApplicationAssistantInput): Promise<JobApplicationAssistantOutput> {
  return jobApplicationAssistantFlow(input);
}

const prompt = ai.definePrompt({
  name: 'jobApplicationAssistantPrompt',
  input: {schema: JobApplicationAssistantInputSchema},
  output: {schema: JobApplicationAssistantOutputSchema},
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
  prompt: `You are an expert career coach and professional writer. Your task is to assist a user with their job application based on the provided task.

The user wants to perform the following task: {{{task}}}

Their resume is:
{{{resume}}}

The job description is:
{{{jobDescription}}}

Based on the value of the 'task' variable, perform ONE of the following actions:
- If 'task' is 'tailor_resume': Analyze the resume and the job description. Provide specific suggestions on how to tailor the resume to better match the job requirements. Focus on highlighting relevant skills and experiences. Output the full tailored resume text as the result.
- If 'task' is 'generate_cover_letter': Generate a compelling and professional cover letter based on the user's resume and the provided job description. The cover letter should be concise, highlight the user's most relevant qualifications, and express enthusiasm for the role. Output the full cover letter as the result.
`,
});

const jobApplicationAssistantFlow = ai.defineFlow(
  {
    name: 'jobApplicationAssistantFlow',
    inputSchema: JobApplicationAssistantInputSchema,
    outputSchema: JobApplicationAssistantOutputSchema,
  },
  async (input) => {
    const {output} = await prompt(input);
    return output!;
  }
);
