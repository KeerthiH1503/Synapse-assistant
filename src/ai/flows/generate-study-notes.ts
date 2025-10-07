
'use server';
/**
 * @fileoverview A study notes generation AI agent.
 *
 * - generateStudyNotes - A function that generates study notes from lecture content.
 * - GenerateStudyNotesInput - The input type for the generateStudyNotes function.
 * - GenerateStudyNotesOutput - The return type for the generateStudyNotes function.
 */

import {ai} from '@/ai/genkit';
import {googleAI} from '@/ai/plugin';
import {z} from 'genkit';

const GenerateStudyNotesInputSchema = z.object({
  lectureContent: z
    .string()
    .describe('The transcript or content of the lecture.'),
});
export type GenerateStudyNotesInput = z.infer<
  typeof GenerateStudyNotesInputSchema
>;

const GenerateStudyNotesOutputSchema = z.object({
  studyNotes: z.string().describe('The generated, well-structured study notes.'),
});
export type GenerateStudyNotesOutput = z.infer<
  typeof GenerateStudyNotesOutputSchema
>;

export async function generateStudyNotes(
  input: GenerateStudyNotesInput
): Promise<GenerateStudyNotesOutput> {
  const prompt = `Please generate structured study notes from the following lecture content.
  The notes should identify key concepts, definitions, and important examples.
  Use headings, bullet points, and bold text to organize the information for easy studying.

  Lecture Content:
  '''
  ${input.lectureContent}
  '''
  
  Provide the output in JSON format with the key: "studyNotes".
  `;
  const {output} = await ai.generate({
    model: googleAI.model('gemini-2.5-flash'),
    prompt: prompt,
    output: {
      format: 'json',
      schema: GenerateStudyNotesOutputSchema,
    },
  });
  return output;
}
