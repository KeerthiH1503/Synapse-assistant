
'use server';

/**
 * @fileOverview This file defines a Genkit flow for generating concise study notes from lecture transcripts or notes.
 *
 * The flow takes lecture content as input and returns study notes containing key concepts, definitions, and examples.
 *
 * @example
 * // Example usage:
 * const notes = await generateStudyNotes({ lectureContent: '...' });
 *
 * @exports {
 *   generateStudyNotes,
 *   GenerateStudyNotesInput,
 *   GenerateStudyNotesOutput
 * }
 */

import {ai} from '@/ai/genkit';
import {googleAI} from '@genkit-ai/googleai';
import {z} from 'genkit';

/**
 * Input schema for the generateStudyNotes flow.
 */
const GenerateStudyNotesInputSchema = z.object({
  lectureContent: z
    .string()
    .describe('The content of the lecture transcript or notes.'),
});

/**
 * Type definition for the input of the generateStudyNotes flow.
 */
export type GenerateStudyNotesInput = z.infer<typeof GenerateStudyNotesInputSchema>;

/**
 * Output schema for the generateStudyNotes flow.
 */
const GenerateStudyNotesOutputSchema = z.object({
  studyNotes: z
    .string()
    .describe('Concise study notes, including key concepts, definitions, and examples.'),
});

/**
 * Type definition for the output of the generateStudyNotes flow.
 */
export type GenerateStudyNotesOutput = z.infer<typeof GenerateStudyNotesOutputSchema>;

/**
 * Async function to generate study notes from lecture content.
 * @param input The input containing the lecture content.
 * @returns A promise resolving to the generated study notes.
 */
export async function generateStudyNotes(input: GenerateStudyNotesInput): Promise<GenerateStudyNotesOutput> {
  return generateStudyNotesFlow(input);
}

/**
 * Prompt definition for generating study notes.
 */
const generateStudyNotesPrompt = ai.definePrompt({
  name: 'generateStudyNotesPrompt',
  input: {schema: GenerateStudyNotesInputSchema},
  output: {schema: GenerateStudyNotesOutputSchema},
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
  prompt: `You are an expert study assistant. Generate concise study notes from the following lecture content, including key concepts, definitions, and examples.\n\nLecture Content: {{{lectureContent}}}`,
});

/**
 * Genkit flow definition for generating study notes.
 */
const generateStudyNotesFlow = ai.defineFlow(
  {
    name: 'generateStudyNotesFlow',
    inputSchema: GenerateStudyNotesInputSchema,
    outputSchema: GenerateStudyNotesOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
