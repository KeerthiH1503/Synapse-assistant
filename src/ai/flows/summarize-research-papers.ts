
'use server';

/**
 * @fileOverview A flow that summarizes a batch of documents and provides a report highlighting key findings and conclusions.
 *
 * - summarizeResearchPapers - A function that handles the summarization process.
 * - SummarizeResearchPapersInput - The input type for the summarizeResearchPapers function.
 * - SummarizeResearchPapersOutput - The return type for the summarizeResearchPapers function.
 */

import {ai} from '@/ai/genkit';
import {googleAI} from '@genkit-ai/googleai';
import {z} from 'genkit';

const SummarizeResearchPapersInputSchema = z.object({
  papers: z
    .array(z.string())
    .describe(
      "An array of research papers, each as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
});
export type SummarizeResearchPapersInput = z.infer<typeof SummarizeResearchPapersInputSchema>;

const SummarizeResearchPapersOutputSchema = z.object({
  summaryReport: z.string().describe('A summary report highlighting key findings and conclusions from the research papers.'),
});
export type SummarizeResearchPapersOutput = z.infer<typeof SummarizeResearchPapersOutputSchema>;

export async function summarizeResearchPapers(
  input: SummarizeResearchPapersInput
): Promise<SummarizeResearchPapersOutput> {
  return summarizeResearchPapersFlow(input);
}

const prompt = ai.definePrompt({
  name: 'summarizeResearchPapersPrompt',
  input: {schema: SummarizeResearchPapersInputSchema},
  output: {schema: SummarizeResearchPapersOutputSchema},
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
  prompt: `You are an expert researcher capable of distilling complex documents into concise summaries.

You will receive a list of documents. For each one, identify the key findings and conclusions.

Compile a summary report that highlights the most important information from all the provided documents.

Documents:
{{#each papers}}
Document {{@index}}:
{{media url=this}}
{{/each}}`,
});

const summarizeResearchPapersFlow = ai.defineFlow(
  {
    name: 'summarizeResearchPapersFlow',
    inputSchema: SummarizeResearchPapersInputSchema,
    outputSchema: SummarizeResearchPapersOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
