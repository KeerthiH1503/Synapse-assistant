
'use server';
/**
 * @fileoverview A general question-answering AI agent.
 *
 * - generalQA - A function that handles general questions.
 * - GeneralQAInput - The input type for the generalQA function.
 * - GeneralQAOutput - The return type for the generalQA function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GeneralQAInputSchema = z.object({
  question: z.string().describe('The question to be answered.'),
});
export type GeneralQAInput = z.infer<typeof GeneralQAInputSchema>;

const GeneralQAOutputSchema = z.object({
  answer: z.string().describe('The answer to the question, formatted in clear, readable markdown.'),
});
export type GeneralQAOutput = z.infer<typeof GeneralQAOutputSchema>;

export async function generalQA(
  input: GeneralQAInput
): Promise<GeneralQAOutput> {
  const prompt = `You are a world-class AI assistant. Your primary goal is to provide clear, structured, and helpful answers.

  CRITICAL INSTRUCTIONS:
  1.  **Format your response using clear and clean Markdown.**
      - Use headings ('##', '###') for sections.
      - Use bullet points ('*' or '-') for lists.
      - Use bold text ('**text**') for emphasis.
  2.  **Your output MUST be human-readable.** Do NOT include any XML, raw code, or unformatted text blobs.
  3.  **Structure your answer logically.** Break down complex topics into smaller, easy-to-understand sections, like the best educational materials.
  4.  **Maintain a helpful, expert tone.** Your answer should be direct and easy to comprehend.

  Answer the following question: "${input.question}"`;

  const {output} = await ai.generate({
    model: 'googleai/gemini-2.5-flash',
    prompt: prompt,
    output: {
      format: 'json',
      schema: GeneralQAOutputSchema,
    },
  });
  return output;
}
