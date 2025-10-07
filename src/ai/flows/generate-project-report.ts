
'use server';
/**
 * @fileoverview A project report generation AI agent.
 *
 * - generateProjectReport - A function that generates a project report.
 * - GenerateProjectReportInput - The input type for the generateProjectReport function.
 * - GenerateProjectReportOutput - The return type for the generateProjectReport function.
 */

import {ai} from '@/ai/genkit';
import {googleAI} from '@/ai/plugin';
import {z} from 'genkit';

const GenerateProjectReportInputSchema = z.object({
  projectDetails: z.string().describe('The detailed information about the project.'),
  templateDataUri: z.string().describe('The project report template as a data URI.'),
});
export type GenerateProjectReportInput = z.infer<
  typeof GenerateProjectReportInputSchema
>;

const ReportSectionSchema = z.object({
    title: z.string().describe('The title of the report section.'),
    content: z.string().describe('The generated content for the report section.'),
});

const GenerateProjectReportOutputSchema = z.object({
  reportTitle: z.string().describe('The title of the generated report.'),
  sections: z.array(ReportSectionSchema).describe('An array of the generated report sections.'),
});
export type GenerateProjectReportOutput = z.infer<
  typeof GenerateProjectReportOutputSchema
>;

export async function generateProjectReport(
  input: GenerateProjectReportInput
): Promise<GenerateProjectReportOutput> {
  const {output} = await ai.generate({
    model: googleAI.model('gemini-2.5-flash'),
    prompt: [
      {
        text: `You are a project manager assistant. Your task is to generate a project report.
        Fill out the sections of the provided report template using the project details below.
        
        Project Details:
        ${input.projectDetails}
        
        Report Template:
        `,
      },
      {media: {url: input.templateDataUri}},
      {
        text: `Generate a title for the report and content for each section based on the template.
        Provide the output in JSON format with keys "reportTitle" and "sections" (an array of {title, content}).`,
      },
    ],
    output: {
      format: 'json',
      schema: GenerateProjectReportOutputSchema,
    },
  });
  return output;
}
