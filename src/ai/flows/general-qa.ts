
'use server';

/**
 * @fileOverview A Genkit flow for answering general questions.
 *
 * - generalQA - A function that takes a question and returns an answer.
 * - GeneralQAInput - The input type for the generalQA function.
 * - GeneralQAOutput - The return type for the generalQA function.
 */

import {ai} from '@/ai/genkit';
import {googleAI} from '@genkit-ai/googleai';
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
  input: {schema: GeneralQAInputSchema},
  output: {schema: GeneralQAOutputSchema},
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
  prompt: `You are a helpful AI assistant. Your primary goal is to answer the user's question.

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
