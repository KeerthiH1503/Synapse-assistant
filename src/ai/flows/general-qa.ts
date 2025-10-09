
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
  const prompt = `You are a helpful and friendly AI assistant. Your primary goal is to provide clear, well-formatted, and directly useful answers to the user's question.

  CRITICAL INSTRUCTIONS:
  1.  **Format your response using clear Markdown.** Use headings, bullet points (* or -), and bold text to make the information easy to read and understand.
  2.  **DO NOT use any XML or code snippets of any kind.** Your response must be plain, conversational text. Do not output raw code unless the user explicitly asks for a code example.
  3.  **Maintain a friendly, conversational, and helpful tone.** Avoid technical jargon.
  4.  **Answer only the question asked.** Do not provide meta-commentary about yourself or the nature of the question.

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
