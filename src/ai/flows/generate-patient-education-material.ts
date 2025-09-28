
'use server';

/**
 * @fileOverview Generates patient-friendly educational materials about a specific medical condition.
 *
 * - generatePatientEducationMaterial - A function that generates educational material for patients.
 * - GeneratePatientEducationMaterialInput - The input type for the generatePatientEducationMaterial function.
 * - GeneratePatientEducationMaterialOutput - The return type for the generatePatientEducationMaterial function.
 */

import {ai} from '@/ai/genkit';
import {googleAI} from '@genkit-ai/googleai';
import {z} from 'genkit';

const GeneratePatientEducationMaterialInputSchema = z.object({
  condition: z.string().describe('The medical condition to generate educational material about.'),
  patientAge: z.number().describe('The age of the patient the material is for.'),
  readingLevel: z
    .string()
    .describe(
      'The desired reading level of the educational material (e.g., elementary, middle school, high school).' /* enum: elementary, middle school, high school */
    ),
});

export type GeneratePatientEducationMaterialInput = z.infer<
  typeof GeneratePatientEducationMaterialInputSchema
>;

const GeneratePatientEducationMaterialOutputSchema = z.object({
  educationalMaterial: z.string().describe('The generated patient-friendly educational material.'),
  disclaimer: z.string().describe('A standard medical disclaimer.'),
});

export type GeneratePatientEducationMaterialOutput = z.infer<
  typeof GeneratePatientEducationMaterialOutputSchema
>;

export async function generatePatientEducationMaterial(
  input: GeneratePatientEducationMaterialInput
): Promise<GeneratePatientEducationMaterialOutput> {
  return generatePatientEducationMaterialFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generatePatientEducationMaterialPrompt',
  input: {schema: GeneratePatientEducationMaterialInputSchema},
  output: {schema: GeneratePatientEducationMaterialOutputSchema},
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
  prompt: `You are a medical expert specializing in creating patient-friendly educational materials.

You will use the following information to generate educational material about a specific medical condition for a patient.

Condition: {{{condition}}}
Patient Age: {{{patientAge}}}
Reading Level: {{{readingLevel}}}

Generate patient-friendly educational materials that the medical professional can share to improve patient understanding and adherence.

Finally, generate a standard disclaimer stating that this is an AI-powered tool, not a substitute for professional medical advice, diagnosis, or treatment, and the user should always consult with a qualified healthcare provider.`,
});

const generatePatientEducationMaterialFlow = ai.defineFlow(
  {
    name: 'generatePatientEducationMaterialFlow',
    inputSchema: GeneratePatientEducationMaterialInputSchema,
    outputSchema: GeneratePatientEducationMaterialOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
