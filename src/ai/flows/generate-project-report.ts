'use server';

/**
 * @fileOverview A Genkit flow for generating academic project reports.
 *
 * - generateProjectReport - A function that generates a report outline or full content.
 * - GenerateProjectReportInput - The input type for the function.
 * - GenerateProjectReportOutput - The return type for the function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateProjectReportInputSchema = z.object({
  topic: z.string().describe('The main topic or title of the project.'),
  abstract: z.string().describe('A brief summary of the project\'s objectives, methods, and findings.'),
  fieldOfStudy: z.string().describe('The academic field (e.g., Computer Science, Biology, History).'),
  generateFullReport: z.boolean().default(false).describe('If true, generate the full content for each section. If false, generate only the section titles and a brief description of what to include.'),
});
export type GenerateProjectReportInput = z.infer<typeof GenerateProjectReportInputSchema>;

const ReportSectionSchema = z.object({
    title: z.string().describe('The title of the report section.'),
    content: z.string().describe('The content for the report section. This will be a detailed explanation if generating a full report, or a brief guide if generating an outline.'),
});

const GenerateProjectReportOutputSchema = z.object({
  reportTitle: z.string().describe('A suitable title for the project report.'),
  sections: z.array(ReportSectionSchema).describe('An array of report sections, such as Abstract, Introduction, Literature Review, etc.'),
});
export type GenerateProjectReportOutput = z.infer<typeof GenerateProjectReportOutputSchema>;

export async function generateProjectReport(input: GenerateProjectReportInput): Promise<GenerateProjectReportOutput> {
  return generateProjectReportFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateProjectReportPrompt',
  input: {schema: GenerateProjectReportInputSchema},
  output: {schema: GenerateProjectReportOutputSchema},
  prompt: `You are an expert academic advisor who helps students structure and write their project reports.

A student has provided the following details for their project:
- Topic: {{{topic}}}
- Abstract: {{{abstract}}}
- Field of Study: {{{fieldOfStudy}}}
- Generate Full Report: {{{generateFullReport}}}

Your task is to generate a well-structured project report.

First, create a suitable title for the report.

Then, create the standard sections for an academic report in this field of study. Common sections include: Abstract, Introduction, Literature Review, Methodology, Results, Discussion, Conclusion, and References.

{{#if generateFullReport}}
For each section, write the detailed content based on the provided topic and abstract. The tone should be academic and professional.
{{else}}
For each section, provide a clear title and a brief paragraph explaining what the student should write in that section. This serves as a guided outline.
{{/if}}

Ensure the structure and titles are appropriate for the specified field of study.`,
});

const generateProjectReportFlow = ai.defineFlow(
  {
    name: 'generateProjectReportFlow',
    inputSchema: GenerateProjectReportInputSchema,
    outputSchema: GenerateProjectReportOutputSchema,
  },
  async (input) => {
    const {output} = await prompt(input);
    return output!;
  }
);
