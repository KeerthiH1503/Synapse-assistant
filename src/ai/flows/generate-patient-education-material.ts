
'use server';
/**
 * @fileoverview A patient education material generation AI agent.
 *
 * - generatePatientEducationMaterial - A function that generates patient education materials.
 * - GeneratePatientEducationMaterialInput - The input type for the generatePatientEducationMaterial function.
 * - GeneratePatientEducationMaterialOutput - The return type for the generatePatientEducationMaterial function.
 */

import {ai} from '@/ai/genkit';
import {googleAI} from '@/ai/plugin';
import {z} from 'genkit';

const GeneratePatientEducationMaterialInputSchema = z.object({
  condition: z.string().describe('The medical condition to explain.'),
  patientAge: z.number().describe('The age of the patient.'),
  readingLevel: z
    .enum(['elementary', 'middle school', 'high school'])
    .describe('The target reading level for the material.'),
});
export type GeneratePatientEducationMaterialInput = z.infer<
  typeof GeneratePatientEducationMaterialInputSchema
>;

const GeneratePatientEducationMaterialOutputSchema = z.object({
  educationalMaterial: z
    .string()
    .describe('The generated educational material.'),
  disclaimer: z
    .string()
    .describe(
      'A disclaimer that the content is for informational purposes only.'
    ),
});
export type GeneratePatientEducationMaterialOutput = z.infer<
  typeof GeneratePatientEducationMaterialOutputSchema
>;

export async function generatePatientEducationMaterial(
  input: GeneratePatientEducationMaterialInput
): Promise<GeneratePatientEducationMaterialOutput> {
  const prompt = `Generate patient education material for the condition: "${input.condition}".
  The material should be tailored for a patient who is ${input.patientAge} years old and has a ${input.readingLevel} reading level.
  The tone should be empathetic, clear, and easy to understand.
  Include a brief, friendly disclaimer that this is for informational purposes and not a substitute for professional medical advice.
  
  Provide the output in JSON format with the keys: "educationalMaterial" and "disclaimer".
  `;
  const {output} = await ai.generate({
    model: googleAI.model('gemini-2.5-flash'),
    prompt: prompt,
    output: {
      format: 'json',
      schema: GeneratePatientEducationMaterialOutputSchema,
    },
  });
  return output;
}
