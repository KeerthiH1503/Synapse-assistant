import { z } from 'zod';

// Define General QA Schemas here to avoid "use server" issues.
export const GeneralQAInputSchema = z.object({
  question: z.string().describe('The question to be answered.'),
});
export type GeneralQAInput = z.infer<typeof GeneralQAInputSchema>;

export const GeneralQAOutputSchema = z.object({
  answer: z.string().describe('The answer to the question, formatted in clear, readable markdown.'),
});
export type GeneralQAOutput = z.infer<typeof GeneralQAOutputSchema>;
