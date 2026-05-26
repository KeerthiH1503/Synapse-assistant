
'use server';
/**
 * @fileoverview A symptom checking AI agent.
 *
 * - symptomChecker - A function that analyzes symptoms.
 * - SymptomCheckerInput - The input type for the symptomChecker function.
 * - SymptomCheckerOutput - The return type for the symptomChecker function.
 */

import {ai} from '@/ai/genkit';
import {requireOutput} from '@/ai/require-output';
import {z} from 'genkit';

const SymptomCheckerInputSchema = z.object({
  symptoms: z.string().describe("A description of the user's symptoms."),
  age: z.number().describe('The age of the user.'),
  sex: z.enum(['Male', 'Female', 'Other']).describe('The biological sex of the user.'),
});
export type SymptomCheckerInput = z.infer<typeof SymptomCheckerInputSchema>;

const PotentialConditionSchema = z.object({
    name: z.string().describe('The name of the potential condition.'),
    description: z.string().describe('A brief, clear description of the condition and why it might be relevant, formatted in clean Markdown.'),
    likelihood: z.enum(['High', 'Medium', 'Low']).describe('The likelihood of this condition given the symptoms.'),
});

const SymptomCheckerOutputSchema = z.object({
  potentialConditions: z.array(PotentialConditionSchema).describe('A list of potential conditions with their likelihood.'),
  disclaimer: z.string().describe('A mandatory disclaimer that this is not a medical diagnosis.'),
});
export type SymptomCheckerOutput = z.infer<typeof SymptomCheckerOutputSchema>;

export async function symptomChecker(
  input: SymptomCheckerInput
): Promise<SymptomCheckerOutput> {
  const prompt = `As a medical AI assistant, analyze the following symptoms for a ${input.age}-year-old ${input.sex}.
  Symptoms: "${input.symptoms}"

  CRITICAL INSTRUCTIONS:
  1.  **Provide Structured Output:** For each potential condition, provide a name, a brief description in clean Markdown, and a likelihood (High, Medium, or Low).
  2.  **Clear Descriptions:** The description for each condition must be clear, easy to understand, and written in paragraphs and bullet points.
  3.  **Disclaimer is Mandatory:** You MUST provide a disclaimer stating that this tool is for informational purposes only and does not replace professional medical advice.
  `;

  const {output} = await ai.generate({
    model: 'googleai/gemini-2.5-flash',
    prompt: prompt,
    output: {
      schema: SymptomCheckerOutputSchema,
    },
  });
  return requireOutput(output);
}
