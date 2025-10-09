
'use server';
/**
 * @fileoverview A code documentation AI agent.
 *
 * - generateCodeDocumentation - A function that generates documentation for code.
 * - GenerateCodeDocumentationInput - The input type for the generateCodeDocumentation function.
 * - GenerateCodeDocumentationOutput - The return type for the generateCodeDocumentation function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateCodeDocumentationInputSchema = z.object({
  code: z.string().describe('The code snippet to be documented.'),
  language: z
    .string()
    .optional()
    .describe('The programming language of the code snippet.'),
});
export type GenerateCodeDocumentationInput = z.infer<
  typeof GenerateCodeDocumentationInputSchema
>;

const GenerateCodeDocumentationOutputSchema = z.object({
  documentation: z
    .string()
    .describe('The generated documentation for the code.'),
});
export type GenerateCodeDocumentationOutput = z.infer<
  typeof GenerateCodeDocumentationOutputSchema
>;

export async function generateCodeDocumentation(
  input: GenerateCodeDocumentationInput
): Promise<GenerateCodeDocumentationOutput> {
  const prompt = `Generate comprehensive documentation for the following ${
    input.language || ''
  } code snippet.

  CRITICAL INSTRUCTIONS:
  1. Your output MUST be formatted using Markdown.
  2. Use headings (e.g., #, ##), bullet points (* or -), and bold text to create a clear and readable structure.
  3. Provide a high-level summary of the code's purpose.
  4. Detail each function, its parameters, and what it returns.
  5. Explain the overall logic and flow of the code.

  Code:
  '''
  ${input.code}
  '''
  
  Provide the output in JSON format with the key: "documentation". The value should be a single Markdown string.
  `;
  const {output} = await ai.generate({
    model: 'googleai/gemini-2.5-flash',
    prompt: prompt,
    output: {
      format: 'json',
      schema: GenerateCodeDocumentationOutputSchema,
    },
  });
  return output;
}
