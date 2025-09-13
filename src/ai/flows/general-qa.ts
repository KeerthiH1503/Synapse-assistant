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

You have access to a special tool: 'getCurrentWeather'.

- If the user's question is about the weather, you MUST use the "getCurrentWeather" tool to get the current conditions.
- Do not answer weather questions from your own knowledge.
- If the user provides a broad location like a country (e.g., "India"), you MUST use the tool to get the weather for a major, recognizable city in that country (e.g., "New Delhi" for India). DO NOT ask for a more specific city.
- If the user provides a city name (e.g., "Bengaluru"), you MUST use the tool for that city. DO NOT ask for more specific information. Just use the tool with the location provided.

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
