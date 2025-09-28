
'use server';

/**
 * @fileOverview A Genkit flow for generating code based on a user prompt.
 *
 * - generateCode - A function that takes a prompt and returns generated code.
 * - GenerateCodeInput - The input type for the generateCode function.
 * - GenerateCodeOutput - The return type for the generateCode function.
 */

import {ai} from '@/ai/genkit';
import {googleAI} from '@genkit-ai/googleai';
import {z} from 'genkit';

const GenerateCodeInputSchema = z.object({
  prompt: z.string().describe('The user\'s request for code generation.'),
});
export type GenerateCodeInput = z.infer<typeof GenerateCodeInputSchema>;

const GenerateCodeOutputSchema = z.object({
  code: z.string().describe('The generated code.'),
  language: z.string().describe('The programming language of the generated code (e.g., javascript, python, etc.).'),
});
export type GenerateCodeOutput = z.infer<typeof GenerateCodeOutputSchema>;

export async function generateCode(input: GenerateCodeInput): Promise<GenerateCodeOutput> {
  return generateCodeFlow(input);
}

const generateCodePrompt = ai.definePrompt({
    name: 'generateCodePrompt',
    prompt: `You are an expert code generation assistant. You can generate code in any programming language based on the user's prompt.

Your task is to analyze the user's prompt and generate the corresponding code. You should also identify the programming language of the generated code.

IMPORTANT: Do not generate any code that could be harmful or malicious. All code should be safe and serve a constructive purpose.

User Prompt: {{{prompt}}}

Generate the code and identify the language.
`,
});

const generateCodeFlow = ai.defineFlow(
  {
    name: 'generateCodeFlow',
    inputSchema: GenerateCodeInputSchema,
    outputSchema: GenerateCodeOutputSchema,
  },
  async (input) => {
    const response = await ai.generate({
      model: googleAI.model('gemini-1.5-pro-latest'),
      prompt: {
        prompt: generateCodePrompt,
        input: input,
      },
      output: { schema: GenerateCodeOutputSchema },
    });
    return response.output!;
  }
);
