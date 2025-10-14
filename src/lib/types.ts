
import { z } from 'zod';

// Define General QA Schemas here to avoid "use server" issues.
export const GeneralQAInputSchema = z.object({
  question: z.string().describe('The question to be answered.'),
  media: z.array(z.object({
    url: z.string().url(),
    contentType: z.string(),
  })).optional().describe('An optional array of media files (images or documents) for context.')
});
export type GeneralQAInput = z.infer<typeof GeneralQAInputSchema>;

export const GeneralQAOutputSchema = z.object({
  answer: z.string().describe('The answer to the question, formatted in clear, readable markdown.'),
});
export type GeneralQAOutput = z.infer<typeof GeneralQAOutputSchema>;
