
'use server';

/**
 * @fileOverview A Genkit flow for translating text and providing explanations.
 *
 * - translateText - A function that translates text and optionally explains it.
 * - TranslateTextInput - The input type for the translateText function
 * - TranslateTextOutput - The return type for the translateText function
 */

import {ai} from '@/ai/genkit';
import {googleAI} from '@genkit-ai/googleai';
import {z} from 'genkit';

const TranslateTextInputSchema = z.object({
  textToTranslate: z.string().describe('The text to be translated.'),
  targetLanguage: z.string().describe('The language to translate the text into (e.g., Spanish, Japanese).'),
  sourceLanguage: z.string().optional().describe('The source language of the text. If not provided, it will be auto-detected.'),
  explain: z.boolean().optional().describe('If true, provide an explanation of the translation, including grammar and nuances. Default is false.'),
});
export type TranslateTextInput = z.infer<typeof TranslateTextInputSchema>;

const TranslateTextOutputSchema = z.object({
  translatedText: z.string().describe('The translated text.'),
  explanation: z.string().optional().describe('An explanation of the grammar and nuances of the translation, if requested.'),
});
export type TranslateTextOutput = z.infer<typeof TranslateTextOutputSchema>;

export async function translateText(input: TranslateTextInput): Promise<TranslateTextOutput> {
  return translateTextFlow(input);
}

const prompt = ai.definePrompt({
  name: 'translateTextPrompt',
  input: {schema: TranslateTextInputSchema},
  output: {schema: TranslateTextOutputSchema},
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
  prompt: `You are an expert linguist and translator. Your task is to translate the provided text into the target language.

Text to Translate:
"{{{textToTranslate}}}"

Target Language: {{{targetLanguage}}}

{{#if sourceLanguage}}
Source Language: {{{sourceLanguage}}}
{{else}}
The source language should be auto-detected.
{{/if}}

First, provide the direct translation.

{{#if explain}}
After the translation, provide a detailed explanation of the translation's grammar, key vocabulary, and any cultural or contextual nuances. This explanation should act as a mini-lesson for a language learner.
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
