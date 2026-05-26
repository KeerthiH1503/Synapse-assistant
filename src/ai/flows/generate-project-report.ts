'use server';
/**
 * @fileoverview A project report generation AI agent.
 *
 * - generateProjectReport - A function that generates a project report from project details and a PDF template.
 * - GenerateProjectReportInput - The input type for the generateProjectReport function.
 * - GenerateProjectReportOutput - The return type for the generateProjectReport function.
 */

import {ai} from '@/ai/genkit';
import {requireOutput} from '@/ai/require-output';
import {z} from 'genkit';

const GenerateProjectReportInputSchema = z.object({
  projectDetails: z
    .string()
    .describe('Detailed project information, including objectives, methods, findings, and conclusions.'),
  templateDataUri: z
    .string()
    .describe('A PDF report template as a data URI.'),
});
export type GenerateProjectReportInput = z.infer<typeof GenerateProjectReportInputSchema>;

const ReportSectionSchema = z.object({
  title: z.string().describe('The section heading.'),
  content: z.string().describe('The complete section body.'),
});

const GenerateProjectReportOutputSchema = z.object({
  reportTitle: z.string().describe('A clear title for the generated project report.'),
  sections: z
    .array(ReportSectionSchema)
    .min(1)
    .describe('The report sections in the order they should appear.'),
});
export type GenerateProjectReportOutput = z.infer<typeof GenerateProjectReportOutputSchema>;

export async function generateProjectReport(
  input: GenerateProjectReportInput
): Promise<GenerateProjectReportOutput> {
  const {output} = await ai.generate({
    model: 'googleai/gemini-2.5-flash',
    prompt: [
      {
        text: `You are an expert academic and engineering report writer.

Use the uploaded PDF as the report template/style reference, then generate a polished project report from the project details.

CRITICAL INSTRUCTIONS:
1. Follow the template structure where possible.
2. Create practical, complete sections suitable for a project submission.
3. Keep the content professional, specific, and readable.
4. Do not invent measurements, citations, or personal details that are not supported by the input.

Project details:
${input.projectDetails}`,
      },
      {
        media: {
          url: input.templateDataUri,
          contentType: 'application/pdf',
        },
      },
    ],
    output: {
      schema: GenerateProjectReportOutputSchema,
    },
  });

  return requireOutput(output);
}
