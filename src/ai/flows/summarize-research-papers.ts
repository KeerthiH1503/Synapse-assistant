
'use server';
/**
 * @fileoverview A research paper summarization AI agent.
 *
 * - summarizeResearchPapers - A function that summarizes research papers.
 * - SummarizeResearchPapersInput - The input type for the summarizeResearchPapers function.
 * - SummarizeResearchPapersOutput - The return type for the summarizeResearchPapers function.
 */

import {ai} from '@/ai/genkit';
import {requireOutput} from '@/ai/require-output';
import {z} from 'genkit';

const SummarizeResearchPapersInputSchema = z.object({
  papers: z
    .array(z.string())
    .describe(
      'An array of research papers as data URIs (e.g., PDF, TXT).'
    ),
});
export type SummarizeResearchPapersInput = z.infer<
  typeof SummarizeResearchPapersInputSchema
>;

const SummarizeResearchPapersOutputSchema = z.object({
  summaryReport: z.string().describe('A consolidated summary of all the provided papers.'),
});
export type SummarizeResearchPapersOutput = z.infer<
  typeof SummarizeResearchPapersOutputSchema
>;

export async function summarizeResearchPapers(
  input: SummarizeResearchPapersInput
): Promise<SummarizeResearchPapersOutput> {

  const mediaParts = input.papers.map(url => ({media: {url}}));

  const {output} = await ai.generate({
    model: 'googleai/gemini-2.5-flash',
    prompt: [
        {text: 'Summarize the key findings, methodology, and conclusions from the attached research papers into a single, consolidated report.'},
        ...mediaParts,
    ],
    output: {
      schema: SummarizeResearchPapersOutputSchema,
    },
  });
  return requireOutput(output);
}
