
'use server';
/**
 * @fileoverview A study notes generation AI agent.
 *
 * - generateStudyNotes - A function that generates study notes from lecture content.
 * - GenerateStudyNotesInput - The input type for the generateStudyNotes function.
 * - GenerateStudyNotesOutput - The return type for the generateStudyNotes function.
 */

import {ai} from '@/ai/genkit';
import {requireOutput} from '@/ai/require-output';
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
  studyNotes: z.string().describe('The generated, well-structured study notes formatted in clean Markdown.'),
});
export type GenerateStudyNotesOutput = z.infer<
  typeof GenerateStudyNotesOutputSchema
>;

export async function generateStudyNotes(
  input: GenerateStudyNotesInput
): Promise<GenerateStudyNotesOutput> {
  const prompt = `Please generate structured study notes from the following lecture content.
  
  CRITICAL INSTRUCTIONS:
  1.  **Format as Clean Markdown:** The output must be well-structured, human-readable Markdown.
  2.  **Identify Key Information:** The notes should clearly identify key concepts, definitions, and important examples.
  3.  **Use Structure:** Use headings (e.g., \`## Main Topic\`), bullet points (\`*\` or \`-\`), and bold text (\`**key term**\`) to organize the information for easy studying. Write in clear paragraphs.

  Lecture Content:
  '''
  ${input.lectureContent}
  '''
  `;
  const {output} = await ai.generate({
    model: 'googleai/gemini-2.5-flash',
    prompt: prompt,
    output: {
      schema: GenerateStudyNotesOutputSchema,
    },
  });
  return requireOutput(output);
}
