
'use server';
/**
 * @fileoverview An image generation AI agent.
 *
 * - generateImage - A function that generates an image from a text prompt.
 * - GenerateImageInput - The input type for the generateImage function.
 * - GenerateImageOutput - The return type for the generateImage function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateImageInputSchema = z.object({
  prompt: z.string().describe('The text prompt to generate an image from.'),
});
export type GenerateImageInput = z.infer<typeof GenerateImageInputSchema>;

const GenerateImageOutputSchema = z.object({
  imageDataUri: z.string().describe('The generated image as a data URI.'),
});
export type GenerateImageOutput = z.infer<typeof GenerateImageOutputSchema>;

export async function generateImage(
  input: GenerateImageInput
): Promise<GenerateImageOutput> {
  const {media} = await ai.generate({
    model: 'googleai/imagen-4.0-fast-generate-001',
    prompt: `Generate an image of: ${input.prompt}`,
  });

  if (!media) {
    throw new Error('Image generation did not return media.');
  }

  return {
    imageDataUri: media.url,
  };
}
