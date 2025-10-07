
'use server';
/**
 * @fileoverview A business analysis AI agent.
 *
 * - analyzeMarketTrends - A function that handles market analysis.
 * - AnalyzeMarketTrendsInput - The input type for the analyzeMarketTrends function.
 * - AnalyzeMarketTrendsOutput - The return type for the analyzeMarketrends function.
 */

import {ai} from '@/ai/genkit';
import {googleAI} from '@/ai/plugin';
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
  summary: z.string().describe('A high-level summary of the market trends found in the data.'),
  opportunities: z.string().describe('Potential opportunities identified from the analysis.'),
  actionableInsights: z.string().describe('Specific, actionable insights for the business.'),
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
  
  Your analysis should include:
  1. A summary of the key trends.
  2. A list of potential business opportunities.
  3. Actionable insights based on the data.
  
  Please provide the output in JSON format with the keys: "summary", "opportunities", and "actionableInsights".
  `;

  const {output} = await ai.generate({
    model: googleAI.model('gemini-2.5-flash'),
    prompt: prompt,
    output: {
      format: 'json',
      schema: AnalyzeMarketTrendsOutputSchema,
    },
  });
  return output;
}
