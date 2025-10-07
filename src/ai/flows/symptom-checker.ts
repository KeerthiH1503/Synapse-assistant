
'use server';
/**
 * @fileoverview A symptom checking AI agent.
 *
 * - symptomChecker - A function that analyzes symptoms.
 * - SymptomCheckerInput - The input type for the symptomChecker function.
 * - SymptomCheckerOutput - The return type for the symptomChecker function.
 */

import {ai} from '@/ai/genkit';
import {googleAI} from '@/ai/plugin';
import {z} from 'genkit';

const SymptomCheckerInputSchema = z.object({
  symptoms: z.string().describe("A description of the user's symptoms."),
  age: z.number().describe('The age of the user.'),
  sex: z.enum(['Male', 'Female', 'Other']).describe('The biological sex of the user.'),
});
export type SymptomCheckerInput = z.infer<typeof SymptomCheckerInputSchema>;

const PotentialConditionSchema = z.object({
    name: z.string().describe('The name of the potential condition.'),
    description: z.string().describe('A brief description of the condition and why it might be relevant.'),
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

  Based on the symptoms, provide a list of potential conditions. For each condition, provide a name, a brief description, and a likelihood (High, Medium, or Low).
  
  Also provide a disclaimer stating that this tool is for informational purposes only and does not replace professional medical advice.
  
  Provide the output in JSON format with keys "potentialConditions" and "disclaimer".
  `;

  const {output} = await ai.generate({
    model: googleAI.model('gemini-2.5-flash'),
    prompt: prompt,
    output: {
      format: 'json',
      schema: SymptomCheckerOutputSchema,
    },
  });
  return output;
}
