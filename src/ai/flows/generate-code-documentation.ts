
'use server';
/**
 * @fileoverview A code documentation AI agent.
 *
 * - generateCodeDocumentation - A function that generates documentation for code.
 * - GenerateCodeDocumentationInput - The input type for the generateCodeDocumentation function.
 * - GenerateCodeDocumentationOutput - The return type for the generateCodeDocumentation function.
 */

import {ai} from '@/ai/genkit';
import {googleAI} from '@/ai/plugin';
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
  The documentation should be clear, concise, and follow best practices for the language.
  Explain the purpose of the code, its parameters (if any), and what it returns.

  Code:
  '''
  ${input.code}
  '''
  
  Provide the output in JSON format with the key: "documentation".
  `;
  const {output} = await ai.generate({
    model: googleAI.model('gemini-2.5-flash'),
    prompt: prompt,
    output: {
      format: 'json',
      schema: GenerateCodeDocumentationOutputSchema,
    },
  });
  return output;
}
