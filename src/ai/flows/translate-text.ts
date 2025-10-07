
'use server';
/**
 * @fileoverview A text translation AI agent.
 *
* - translateText - A function that translates text.
* - TranslateTextInput - The input type for the translateText function.
* - TranslateTextOutput - The return type for the translateText function.
*/

import {ai} from '@/ai/genkit';
import {googleAI} from '@/ai/plugin';
import {z} from 'genkit';

const TranslateTextInputSchema = z.object({
  textToTranslate: z.string().describe('The text to be translated.'),
  targetLanguage: z.string().describe('The language to translate the text into.'),
  sourceLanguage: z.string().optional().describe('The source language of the text (optional).'),
  explain: z.boolean().optional().describe('Whether to provide an explanation of the translation.'),
});
export type TranslateTextInput = z.infer<typeof TranslateTextInputSchema>;

const TranslateTextOutputSchema = z.object({
  translatedText: z.string().describe('The translated text.'),
  explanation: z.string().optional().describe('An explanation of the grammar and nuances of the translation.'),
});
export type TranslateTextOutput = z.infer<typeof TranslateTextOutputSchema>;

export async function translateText(
  input: TranslateTextInput
): Promise<TranslateTextOutput> {
  const sourceLang = input.sourceLanguage || 'the auto-detected language';
  const explanationInstruction = input.explain
    ? 'Additionally, provide a brief explanation of the grammar, cultural nuances, and key vocabulary used in the translation.'
    : '';

  const prompt = `Translate the following text from ${sourceLang} to ${input.targetLanguage}:
  '''
  ${input.textToTranslate}
  '''
  
  ${explanationInstruction}
  
  Provide the output in JSON format with keys "translatedText" and, if requested, "explanation".
  `;

  const {output} = await ai.generate({
    model: googleAI.model('gemini-2.5-flash'),
    prompt: prompt,
    output: {
      format: 'json',
      schema: TranslateTextOutputSchema,
    },
  });
  return output;
}
