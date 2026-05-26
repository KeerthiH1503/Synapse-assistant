
'use server';
/**
 * @fileoverview A business analysis AI agent.
 *
 * - analyzeMarketTrends - A function that handles market analysis.
 * - AnalyzeMarketTrendsInput - The input type for the analyzeMarketTrends function.
 * - AnalyzeMarketTrendsOutput - The return type for the analyzeMarketrends function.
 */

import {ai} from '@/ai/genkit';
import {requireOutput} from '@/ai/require-output';
import {z} from 'genkit';

const AnalyzeMarketTrendsInputSchema = z.object({
  marketData: z
    .string()
    .describe('The raw market data, which could be in formats like CSV, JSON, or a textual summary.'),
  specificGoals: z
    .string()
    .optional()
    .describe('Any specific questions or goals the user has for this analysis.'),
  reportFormat: z
    .enum(['text', 'json', 'bullet-points'])
    .describe('The desired format for the output report.'),
});
export type AnalyzeMarketTrendsInput = z.infer<
  typeof AnalyzeMarketTrendsInputSchema
>;

const AnalyzeMarketTrendsOutputSchema = z.object({
  summary: z.string().describe('A high-level summary of the market trends found in the data, formatted as clean Markdown.'),
  opportunities: z.string().describe('A list of potential opportunities identified from the analysis, formatted as clean Markdown.'),
  actionableInsights: z.string().describe('Specific, actionable insights for the business, formatted as clean Markdown.'),
});
export type AnalyzeMarketTrendsOutput = z.infer<
  typeof AnalyzeMarketTrendsOutputSchema
>;

export async function analyzeMarketTrends(
  input: AnalyzeMarketTrendsInput
): Promise<AnalyzeMarketTrendsOutput> {
  const prompt = `Analyze the following market data and generate a report.
  Market Data:
  '''
  ${input.marketData}
  '''
  
  Specific Goals: ${input.specificGoals || 'None'}
  
  Report Format: ${input.reportFormat}
  
  CRITICAL INSTRUCTIONS:
  1.  **Structure the Output:** Your analysis for each field (summary, opportunities, actionableInsights) MUST be formatted in clean, human-readable Markdown.
  2.  **Use Paragraphs and Lists:** Break down complex points into clear paragraphs. For lists of opportunities or insights, you MUST use bullet points (\`*\` or \`-\`).
  3.  **Use Formatting:** Use bold text (\`**text**\`) to highlight key findings.
  4.  **Clarity is Key:** Ensure the language is professional, clear, and direct.

  Your analysis should include:
  1. A summary of the key trends.
  2. A list of potential business opportunities.
  3. Actionable insights based on the data.
  `;

  const {output} = await ai.generate({
    model: 'googleai/gemini-2.5-flash',
    prompt: prompt,
    output: {
      schema: AnalyzeMarketTrendsOutputSchema,
    },
  });
  return requireOutput(output);
}
