
'use server';

/**
 * @fileOverview A Genkit flow for generating code documentation.
 *
 * - generateCodeDocumentation - A function that takes code and returns documentation.
 * - GenerateCodeDocumentationInput - The input type for the function.
 * - GenerateCodeDocumentationOutput - The return type for the function.
 */

import {ai} from '@/ai/genkit';
import {googleAI} from '@genkit-ai/googleai';
import {z} from 'genkit';

const GenerateCodeDocumentationInputSchema = z.object({
  code: z.string().describe('The code snippet to be documented.'),
  language: z.string().optional().describe('The programming language of the code. (e.g., Python, JavaScript)'),
});
export type GenerateCodeDocumentationInput = z.infer<typeof GenerateCodeDocumentationInputSchema>;

const GenerateCodeDocumentationOutputSchema = z.object({
  documentation: z.string().describe('The comprehensive, well-structured documentation for the provided code.'),
});
export type GenerateCodeDocumentationOutput = z.infer<typeof GenerateCodeDocumentationOutputSchema>;

export async function generateCodeDocumentation(input: GenerateCodeDocumentationInput): Promise<GenerateCodeDocumentationOutput> {
  return generateCodeDocumentationFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateCodeDocumentationPrompt',
  input: {schema: GenerateCodeDocumentationInputSchema},
  output: {schema: GenerateCodeDocumentationOutputSchema},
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
  prompt: `You are an expert technical writer specializing in creating clear, concise, and comprehensive software documentation.

Your task is to analyze the provided code snippet and generate professional-grade documentation for it.

{{#if language}}
The code is written in: {{{language}}}
{{/if}}

Code to Document:
\`\`\`
{{{code}}}
\`\`\`

Please generate documentation that includes the following sections:
1.  **High-Level Summary:** A brief overview of what the code does.
2.  **Functions/Classes/Components:** For each major block, describe its purpose, parameters (including their types and what they do), and return values.
3.  **Usage Example:** Provide a clear example of how to use the code.
4.  **Dependencies:** List any external libraries or modules the code depends on.

The final output should be well-formatted, easy to read, and ready to be included in a project's README or documentation files. Use Markdown for formatting.
`,
});

const generateCodeDocumentationFlow = ai.defineFlow(
  {
    name: 'generateCodeDocumentationFlow',
    inputSchema: GenerateCodeDocumentationInputSchema,
    outputSchema: GenerateCodeDocumentationOutputSchema,
  },
  async (input) => {
    const {output} = await prompt(input);
    return output!;
  }
);
