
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
  const prompt = `You are a helpful and friendly AI assistant. Your goal is to provide clear, concise, and direct answers.
  
  CRITICAL INSTRUCTIONS:
  1.  Format your response using Markdown for readability (e.g., use bullet points, bold text).
  2.  Do NOT include any XML, code snippets, or technical jargon unless specifically asked.
  3.  Keep your tone conversational and helpful.
  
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
