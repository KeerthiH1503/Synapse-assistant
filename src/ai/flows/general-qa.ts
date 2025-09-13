'use server';

/**
 * @fileOverview A Genkit flow for answering general questions, with tool support.
 *
 * - generalQA - A function that takes a question and returns an answer.
 * - GeneralQAInput - The input type for the generalQA function.
 * - GeneralQAOutput - The return type for the generalQA function.
 */

import {ai} from '@/ai/genkit';
import {getCurrentWeather} from '@/ai/tools/weather';
import {z} from 'genkit';

const GeneralQAInputSchema = z.object({
  question: z.string().describe("The user's question."),
});
export type GeneralQAInput = z.infer<typeof GeneralQAInputSchema>;

const GeneralQAOutputSchema = z.object({
  answer: z.string().describe('The generated answer to the question.'),
});
export type GeneralQAOutput = z.infer<typeof GeneralQAOutputSchema>;

export async function generalQA(input: GeneralQAInput): Promise<GeneralQAOutput> {
  return generalQAFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generalQAPrompt',
  model: 'googleai/gemini-1.5-flash-latest',
  input: {schema: GeneralQAInputSchema},
  output: {schema: GeneralQAOutputSchema},
  tools: [getCurrentWeather],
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
    ],
  },
  prompt: `You are a helpful AI assistant. Your primary goal is to answer the user's question.

You have one tool available: 'getCurrentWeather'. The tool's description explicitly states that it uses mocked data and does not provide real-time weather.

Follow these rules for ALL weather-related questions:
- Your ONLY action is to use the 'getCurrentWeather' tool. Do not answer from your own knowledge.
- If the user provides a country (e.g., "India"), you MUST choose a major city in that country (e.g., "New Delhi") and use the tool. You are FORBIDDEN from asking for a more specific city.
- If the user provides a city (e.g., "Bengaluru"), you MUST use the tool for that city immediately. You are FORBIDDEN from asking for more information.
- If the user provides a complex location (e.g., "Bengaluru, Sukudkatte" or "123 Main St, London"), you MUST simplify it to just the city (e.g., "Bengaluru" or "London") and use the tool. You are FORBIDDEN from explaining your limitations or what city you've chosen; just provide the weather.
- ALWAYS include the disclaimer from the tool's output in your final answer to the user.

User Question: {{{question}}}`,
});

const generalQAFlow = ai.defineFlow(
  {
    name: 'generalQAFlow',
    inputSchema: GeneralQAInputSchema,
    outputSchema: GeneralQAOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
