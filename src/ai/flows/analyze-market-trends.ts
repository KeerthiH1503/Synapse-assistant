
'use server';

/**
 * @fileOverview Market trend analysis flow for business professionals.
 *
 * - analyzeMarketTrends - Analyzes market data and generates actionable insights.
 * - AnalyzeMarketTrendsInput - The input type for the analyzeMarketTrends function.
 * - AnalyzeMarketTrendsOutput - The return type for the analyzeMarkettrends function.
 */

import {ai} from '@/ai/genkit';
import {googleAI} from '@genkit-ai/googleai';
import {z} from 'genkit';

const AnalyzeMarketTrendsInputSchema = z.object({
  marketData: z
    .string()
    .describe(
      'Market data to analyze. This could be in the form of a CSV string, JSON, or a descriptive text summarizing the data.'
    ),
  reportFormat: z
    .string()
    .default('text')
    .describe(
      'The desired format for the report (e.g., text, PDF, DOCX, PPT, Excel). Defaults to text.'
    ),
  specificGoals: z
    .string()
    .optional()
    .describe(
      'Specific goals or areas to focus on during the market trend analysis.'
    ),
});
export type AnalyzeMarketTrendsInput = z.infer<typeof AnalyzeMarketTrendsInputSchema>;

const AnalyzeMarketTrendsOutputSchema = z.object({
  summary: z
    .string()
    .describe('A concise summary of the market trends identified.'),
  opportunities:
    z.string().describe('Identified opportunities based on the market trends.'),
  actionableInsights:
    z.string().describe('Actionable insights for strategic decision-making.'),
});
export type AnalyzeMarketTrendsOutput = z.infer<typeof AnalyzeMarketTrendsOutputSchema>;

export async function analyzeMarketTrends(
  input: AnalyzeMarketTrendsInput
): Promise<AnalyzeMarketTrendsOutput> {
  return analyzeMarketTrendsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'analyzeMarketTrendsPrompt',
  input: {schema: AnalyzeMarketTrendsInputSchema},
  output: {schema: AnalyzeMarketTrendsOutputSchema},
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
  prompt: `You are an expert market analyst. Analyze the provided market data to identify trends, opportunities, and actionable insights.

Market Data: {{{marketData}}}

Specific Goals (if any): {{{specificGoals}}}

Desired Report Format: {{{reportFormat}}}

Based on your analysis, provide:

*  A concise summary of the market trends.
*  Identified opportunities based on these trends.
*  Actionable insights for strategic decision-making.

Ensure the insights are relevant and can be directly applied to inform business strategies. The report should follow the format specified by the 'reportFormat' field. Focus on providing the most impactful information that can guide strategic decisions.
`,
});

const analyzeMarketTrendsFlow = ai.defineFlow(
  {
    name: 'analyzeMarketTrendsFlow',
    inputSchema: AnalyzeMarketTrendsInputSchema,
    outputSchema: AnalyzeMarketTrendsOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
