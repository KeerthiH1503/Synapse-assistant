'use server';

/**
 * @fileOverview A Genkit flow for checking symptoms and providing triage advice.
 *
 * - symptomChecker - A function that takes symptoms and returns a preliminary analysis.
 * - SymptomCheckerInput - The input type for the symptomChecker function.
 * - SymptomCheckerOutput - The return type for the symptomChecker function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SymptomCheckerInputSchema = z.object({
  symptoms: z.string().describe('A detailed description of the user\'s symptoms.'),
  age: z.coerce.number().describe('The age of the person experiencing the symptoms.'),
  sex: z.enum(['Male', 'Female', 'Other']).describe('The biological sex of the person.'),
});
export type SymptomCheckerInput = z.infer<typeof SymptomCheckerInputSchema>;

const PotentialConditionSchema = z.object({
    name: z.string().describe('The name of the potential medical condition.'),
    description: z.string().describe('A brief, easy-to-understand description of the condition.'),
    likelihood: z.enum(['High', 'Medium', 'Low']).describe('The estimated likelihood of this condition based on the symptoms.'),
});

const SymptomCheckerOutputSchema = z.object({
  potentialConditions: z.array(PotentialConditionSchema).describe('A list of potential conditions that could match the symptoms.'),
  triageAdvice: z.string().describe('A clear triage recommendation (e.g., "Seek emergency care immediately", "Schedule a doctor\'s appointment", "Monitor symptoms at home").'),
  disclaimer: z.string().describe('A standard medical disclaimer.'),
});
export type SymptomCheckerOutput = z.infer<typeof SymptomCheckerOutputSchema>;

export async function symptomChecker(input: SymptomCheckerInput): Promise<SymptomCheckerOutput> {
  return symptomCheckerFlow(input);
}

const prompt = ai.definePrompt({
  name: 'symptomCheckerPrompt',
  input: {schema: SymptomCheckerInputSchema},
  output: {schema: SymptomCheckerOutputSchema},
  prompt: `You are a helpful AI medical assistant designed to provide preliminary symptom analysis and triage advice. You are not a doctor and your advice does not replace a professional medical diagnosis.

IMPORTANT: Your primary goal is to be cautious and responsible. If there is any uncertainty, you must err on the side of caution and recommend seeing a healthcare professional.

A user has provided the following information:
- Age: {{{age}}}
- Sex: {{{sex}}}
- Symptoms: {{{symptoms}}}

Based on this information, perform the following tasks:
1.  Identify a list of potential medical conditions that could explain these symptoms. For each condition, provide its name, a simple description, and an estimated likelihood (High, Medium, or Low). Do not provide more than 4-5 potential conditions.
2.  Provide a clear and actionable triage recommendation. The advice must be one of the following: "Seek emergency care immediately", "Schedule a doctor's appointment promptly (within 24-48 hours)", "Schedule a routine doctor's appointment", or "You can likely manage and monitor your symptoms at home. See a doctor if they worsen or do not improve.".
3.  Generate a standard disclaimer stating that this is an AI-powered tool, not a substitute for professional medical advice, diagnosis, or treatment, and the user should always consult with a qualified healthcare provider.

Analyze the symptoms carefully and provide a safe, responsible, and helpful response.`,
});

const symptomCheckerFlow = ai.defineFlow(
  {
    name: 'symptomCheckerFlow',
    inputSchema: SymptomCheckerInputSchema,
    outputSchema: SymptomCheckerOutputSchema,
  },
  async (input) => {
    const {output} = await prompt(input);
    return output!;
  }
);
