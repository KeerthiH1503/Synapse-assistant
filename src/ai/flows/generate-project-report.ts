
'use server';

/**
 * @fileOverview A Genkit flow for generating academic project reports based on a template.
 *
 * - generateProjectReport - A function that generates a report by filling in a template.
 * - GenerateProjectReportInput - The input type for the function.
 * - GenerateProjectReportOutput - The return type for the function.
 */

import {ai} from '@/ai/genkit';
import {googleAI} from '@genkit-ai/googleai';
import {z} from 'genkit';

const GenerateProjectReportInputSchema = z.object({
  projectDetails: z.string().describe('The detailed content of the project, such as an abstract, summary, or key findings.'),
  templateDataUri: z.string().describe("A PDF file of the project report template, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."),
});
export type GenerateProjectReportInput = z.infer<typeof GenerateProjectReportInputSchema>;

const ReportSectionSchema = z.object({
    title: z.string().describe('The title of the report section, as found in the template.'),
    content: z.string().describe('The generated content for the report section, based on the project details.'),
});

const GenerateProjectReportOutputSchema = z.object({
  reportTitle: z.string().describe('A suitable title for the project report.'),
  sections: z.array(ReportSectionSchema).describe('An array of report sections, structured according to the provided template.'),
});
export type GenerateProjectReportOutput = z.infer<typeof GenerateProjectReportOutputSchema>;

export async function generateProjectReport(input: GenerateProjectReportInput): Promise<GenerateProjectReportOutput> {
  return generateProjectReportFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateProjectReportPrompt',
  input: {schema: GenerateProjectReportInputSchema},
  output: {schema: GenerateProjectReportOutputSchema},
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
  prompt: `You are an expert academic writer who helps students complete their project reports using a required template.

A student has provided:
1.  A detailed description of their project.
2.  A PDF template they must follow for their report.

Your task is to act as a writing assistant. You must:
1.  Analyze the structure of the provided PDF template to identify all the section titles (e.g., "Introduction", "Methodology", "Conclusion").
2.  Generate a suitable overall title for the report based on the project details.
3.  For each section in the template, write the full, detailed content that should go there, using the provided project details. The tone should be academic and professional.
4.  Return the completed report, perfectly matching the structure of the template.

Project Details:
{{{projectDetails}}}

Template Document:
{{media url=templateDataUri}}
`,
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
