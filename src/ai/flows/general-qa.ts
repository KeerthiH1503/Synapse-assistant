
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

const generalQAPrompt = ai.definePrompt({
    name: 'generalQAPrompt',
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
    const response = await ai.generate({
      model: googleAI.model('gemini-1.5-pro-latest'),
      prompt: {
          prompt: generalQAPrompt,
          input: input
      },
      output: { schema: GeneralQAOutputSchema },
    });
    return response.output!;
  }
);
