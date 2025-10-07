
'use server';
/**
 * @fileoverview A code generation AI agent.
 *
 * - generateCode - A function that generates code from a prompt.
 * - GenerateCodeInput - The input type for the generateCode function.
 * - GenerateCodeOutput - The return type for the generateCode function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateCodeInputSchema = z.object({
  prompt: z.string().describe('The prompt describing the code to be generated.'),
});
export type GenerateCodeInput = z.infer<typeof GenerateCodeInputSchema>;

const GenerateCodeOutputSchema = z.object({
  code: z.string().describe('The generated code snippet.'),
  language: z.string().describe('The programming language of the generated code.'),
});
export type GenerateCodeOutput = z.infer<typeof GenerateCodeOutputSchema>;

export async function generateCode(
  input: GenerateCodeInput
): Promise<GenerateCodeOutput> {
  const {output} = await ai.generate({
    model: 'googleai/gemini-2.5-flash',
    prompt: `Generate a code snippet based on the following prompt: "${input.prompt}". 
    
    IMPORTANT:
    - Your response MUST be a well-formatted code snippet.
    - Use appropriate indentation, spacing, and line breaks.
    - Identify the programming language.
    `,
    output: {
      format: 'json',
      schema: GenerateCodeOutputSchema,
    },
  });
  return output;
}
