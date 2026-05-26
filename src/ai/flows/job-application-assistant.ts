
'use server';
/**
 * @fileoverview A job application assistance AI agent.
 *
 * - jobApplicationAssistant - A function that helps with job applications.
 * - JobApplicationAssistantInput - The input type for the jobApplicationAssistant function.
 * - JobApplicationAssistantOutput - The return type for the jobApplicationAssistant function.
 */

import {ai} from '@/ai/genkit';
import {requireOutput} from '@/ai/require-output';
import {z} from 'genkit';

const JobApplicationAssistantInputSchema = z.object({
  task: z.enum(['tailor_resume', 'generate_cover_letter']).describe('The task to perform.'),
  resume: z.string().describe("The user's current resume."),
  jobDescription: z.string().describe('The job description for the target role.'),
});
export type JobApplicationAssistantInput = z.infer<
  typeof JobApplicationAssistantInputSchema
>;

const JobApplicationAssistantOutputSchema = z.object({
  result: z.string().describe('The generated result, either a tailored resume or a cover letter, formatted as clean Markdown.'),
});
export type JobApplicationAssistantOutput = z.infer<
  typeof JobApplicationAssistantOutputSchema
>;

export async function jobApplicationAssistant(
  input: JobApplicationAssistantInput
): Promise<JobApplicationAssistantOutput> {
  const taskInstruction =
    input.task === 'tailor_resume'
      ? 'Tailor the resume to highlight the most relevant skills and experiences for the job description. Rewrite bullet points to match the language of the job description.'
      : 'Generate a compelling and professional cover letter based on the resume and job description. The cover letter should be tailored to the company and role.';

  const prompt = `${taskInstruction}

  CRITICAL INSTRUCTIONS:
  1.  **Format as Clean Markdown:** The output MUST be in well-structured, human-readable Markdown.
  2.  **Professional Tone:** Maintain a professional and clear writing style.
  3.  **Resume:** For resumes, use clear headings and bullet points for experience.
  4.  **Cover Letter:** For cover letters, use standard letter formatting with paragraphs.

  My Resume:
  '''
  ${input.resume}
  '''

  Job Description:
  '''
  ${input.jobDescription}
  '''
  `;

  const {output} = await ai.generate({
    model: 'googleai/gemini-2.5-flash',
    prompt: prompt,
    output: {
      schema: JobApplicationAssistantOutputSchema,
    },
  });
  return requireOutput(output);
}
