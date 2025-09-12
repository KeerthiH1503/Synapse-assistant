'use server';

/**
 * @fileOverview A Genkit flow for translating text and providing explanations.
 *
 * - translateText - A function that translates text and optionally explains it.
 * - TranslateTextInput - The input type for the translateText function.
 * - TranslateTextOutput - The return type for the translateText function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const TranslateTextInputSchema = z.object({
  textToTranslate: z.string().describe('The text to be translated.'),
  targetLanguage: z.string().describe('The language to translate the text into (e.g., Spanish, Japanese).'),
  sourceLanguage: z.string().optional().describe('The source language of the text. If not provided, the AI will attempt to detect it.'),
  explain: z.boolean().optional().default(false).describe('If true, provide an explanation of the translation, including grammar or cultural nuances.')
});
export type TranslateTextInput = z.infer<typeof TranslateTextInputSchema>;

const TranslateTextOutputSchema = z.object({
  translatedText: z.string().describe('The translated text.'),
  explanation: z.string().optional().describe('An explanation of the translation, if requested.'),
});
export type TranslateTextOutput = z.infer<typeof TranslateTextOutputSchema>;

export async function translateText(input: TranslateTextInput): Promise<TranslateTextOutput> {
  return translateTextFlow(input);
}

const prompt = ai.definePrompt({
  name: 'translateTextPrompt',
  model: 'googleai/gemini-1.5-flash-latest',
  input: {schema: TranslateTextInputSchema},
  output: {schema: TranslateTextOutputSchema},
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
    ]
  },
  prompt: `You are an expert translator and linguist. Your task is to translate the given text accurately.

Text to translate: {{{textToTranslate}}}
Target Language: {{{targetLanguage}}}
{{#if sourceLanguage}}Source Language: {{{sourceLanguage}}}{{/if}}

First, provide the direct translation.

{{#if explain}}
Then, if the 'explain' flag is true, provide a brief "tutor" explanation. This could include:
-   Key grammar points in the translation.
-   Cultural nuances or context.
-   Alternative ways to phrase the same idea.
Keep the explanation concise and easy to understand.
{{/if}}
`,
});

const translateTextFlow = ai.defineFlow(
  {
    name: 'translateTextFlow',
    inputSchema: TranslateTextInputSchema,
    outputSchema: TranslateTextOutputSchema,
  },
  async (input) => {
    const {output} = await prompt(input);
    return output!;
  }
);
