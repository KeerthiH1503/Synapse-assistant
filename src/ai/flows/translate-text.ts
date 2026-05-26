
'use server';
/**
 * @fileoverview A text translation AI agent.
 *
 * - translateText - A function that translates text.
 * - TranslateTextInput - The input type for the translateText function
 * - TranslateTextOutput - The return type for the translateText function.
 */

import {ai} from '@/ai/genkit';
import {requireOutput} from '@/ai/require-output';
import {z} from 'genkit';

const TranslateTextInputSchema = z.object({
  textToTranslate: z.string().describe('The text to be translated.'),
  targetLanguage: z.string().describe('The language to translate the text into.'),
  sourceLanguage: z
    .string()
    .optional()
    .describe('The source language of the text. If not provided, it will be auto-detected.'),
  explain: z
    .boolean()
    .optional()
    .describe('Whether to provide an explanation of the translation.'),
});
export type TranslateTextInput = z.infer<typeof TranslateTextInputSchema>;

const TranslateTextOutputSchema = z.object({
  translatedText: z.string().describe('The translated text.'),
  explanation: z
    .string()
    .optional()
    .describe(
      'An explanation of the grammar and nuances of the translation, formatted as clean Markdown.'
    ),
});
export type TranslateTextOutput = z.infer<typeof TranslateTextOutputSchema>;

export async function translateText(
  input: TranslateTextInput
): Promise<TranslateTextOutput> {
  const prompt = `Translate the following text from ${
    input.sourceLanguage || 'auto-detect'
  } to ${input.targetLanguage}.
  Text to Translate: "${input.textToTranslate}"
  
  ${
    input.explain
      ? 'Additionally, provide a detailed explanation of the translation, including grammar points, cultural nuances, and any alternative phrasing. Format this explanation as clean Markdown.'
      : ''
  }
  `;

  const {output} = await ai.generate({
    model: 'googleai/gemini-2.5-flash',
    prompt: prompt,
    output: {
      schema: TranslateTextOutputSchema,
    },
  });
  return requireOutput(output);
}
