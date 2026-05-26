
'use server';
/**
 * @fileoverview A code documentation AI agent.
 *
 * - generateCodeDocumentation - A function that generates documentation for code.
 * - GenerateCodeDocumentationInput - The input type for the generateCodeDocumentation function.
 * - GenerateCodeDocumentationOutput - The return type for the generateCodeDocumentation function.
 */

import {ai} from '@/ai/genkit';
import {requireOutput} from '@/ai/require-output';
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
    .describe('The generated documentation for the code, formatted as clean Markdown.'),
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
  1. Your output MUST be formatted using clean, human-readable Markdown.
  2. **Use Structure:**
     - Start with a high-level summary in its own paragraph.
     - Use headings (e.g., \`## Overview\`, \`### Parameters\`) to create a clear and readable structure.
     - Use bullet points (\`*\` or \`-\`) to detail parameters, return values, and other lists.
     - Use bold text (\`**text**\`) to highlight key terms.
  3. Detail each function, its parameters, and what it returns in separate, well-defined sections.
  4. Explain the overall logic and flow of the code in clear paragraphs. Do not just output a single block of text.
  5. Do not include raw code in your explanation unless it is inside a proper Markdown code block.

  Code:
  '''
  ${input.code}
  '''
  `;
  const {output} = await ai.generate({
    model: 'googleai/gemini-2.5-flash',
    prompt: prompt,
    output: {
      schema: GenerateCodeDocumentationOutputSchema,
    },
  });
  return requireOutput(output);
}
