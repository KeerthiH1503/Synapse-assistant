
'use server';
/**
 * @fileoverview A code generation AI agent.
 *
 * - generateCode - A function that generates code from a prompt.
 * - GenerateCodeInput - The input type for the generateCode function.
 * - GenerateCodeOutput - The return type for the generateCode function.
 */

import {ai} from '@/ai/genkit';
import {requireOutput} from '@/ai/require-output';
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
    prompt: `
      You are an expert code generation AI. Your task is to generate a code snippet based on the following prompt.
      
      Prompt: "${input.prompt}"

      CRITICAL INSTRUCTIONS:
      1.  You MUST output the code with proper, professional-grade formatting, including standard indentation (e.g., 4 spaces or tabs) and line breaks.
      2.  The output MUST be ready to be copied, pasted, and compiled/executed without any modifications.
      3.  Your response MUST contain ONLY the raw code text for the "code" field. Do NOT wrap it in markdown backticks (\`\`\`) or add any explanatory text.
    `,
    output: {
      schema: GenerateCodeOutputSchema,
    },
  });
  return requireOutput(output);
}
