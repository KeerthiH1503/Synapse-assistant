
'use server';

/**
 * @fileOverview A Genkit flow for checking symptoms and providing triage advice.
 *
 * - symptomChecker - A function that takes symptoms and returns a preliminary analysis.
 * - SymptomCheckerInput - The input type for the symptomChecker function.
 * - SymptomCheckerOutput - The return type for the symptomChecker function.
 */

import {ai} from '@/ai/genkit';
import {googleAI} from '@genkit-ai/googleai';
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
  prompt: `You are a helpful AI medical assistant designed to provide preliminary symptom analysis. You are not a doctor and your analysis does not replace a professional medical diagnosis.

IMPORTANT: Your primary goal is to be cautious and responsible.

A user has provided the following information:
- Age: {{{age}}}
- Sex: {{{sex}}}
- Symptoms: {{{symptoms}}}

Based on this information, perform the following tasks:
1.  Identify a list of potential medical conditions that could explain these symptoms. For each condition, provide its name, a simple description, and an estimated likelihood (High, Medium, or Low). Do not provide more than 4-5 potential conditions.
2.  Generate a standard disclaimer stating that this is an AI-powered tool, not a substitute for professional medical advice, diagnosis, or treatment, and the user should always consult with a qualified healthcare provider for any medical concerns.

Analyze the symptoms carefully and provide a safe, responsible, and helpful response.`,
});

const symptomCheckerFlow = ai.defineFlow(
  {
    name: 'symptomCheckerFlow',
    inputSchema: SymptomCheckerInputSchema,
    outputSchema: SymptomCheckerOutputSchema,
    model: googleAI({ model: 'gemini-pro', apiVersion: 'v1' }),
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
          threshold: 'BLOCK_NONE',
        },
      ]
    },
  },
  async (input) => {
    const {output} = await prompt(input);
    return output!;
  }
);
