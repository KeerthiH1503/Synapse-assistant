
'use server';
/**
 * @fileoverview A patient education material generation AI agent.
 *
 * - generatePatientEducationMaterial - A function that generates patient education materials.
 * - GeneratePatientEducationMaterialInput - The input type for the generatePatientEducationMaterial function.
 * - GeneratePatientEducationMaterialOutput - The return type for the generatePatientEducationMaterial function.
 */

import {ai} from '@/ai/genkit';
import {requireOutput} from '@/ai/require-output';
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
    .describe('The generated educational material, formatted in clear, readable Markdown.'),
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
  
  CRITICAL INSTRUCTIONS:
  1.  **Format as Clean Markdown:** Your output must be well-structured and human-readable.
  2.  **Use Clear Structure:**
      - Use headings (e.g., \`## What is it?\`, \`## Symptoms\`) to organize information into sections.
      - Use paragraphs to explain concepts. Do not write one single block of text.
      - Use bullet points (\`*\` or \`-\`) for lists of symptoms, treatments, or tips.
      - Use bold text (\`**text**\`) for important terms.
  3.  **Empathetic Tone:** The tone should be empathetic, clear, and easy to understand.
  4.  **Disclaimer:** Include a brief, friendly disclaimer stating this is for informational purposes and not a substitute for professional medical advice.
  `;
  const {output} = await ai.generate({
    model: 'googleai/gemini-2.5-flash',
    prompt: prompt,
    output: {
      schema: GeneratePatientEducationMaterialOutputSchema,
    },
  });
  return requireOutput(output);
}
