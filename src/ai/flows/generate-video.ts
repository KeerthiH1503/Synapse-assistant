
'use server';

/**
 * @fileOverview A Genkit flow for generating video from a text prompt.
 * This flow only initiates the video generation and returns the operation.
 * The polling and downloading is handled by the server action.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateVideoInputSchema = z.object({
  prompt: z.string().describe('A description of the video to generate.'),
});

export async function generateVideo(
  input: z.infer<typeof GenerateVideoInputSchema>
) {
  // This flow now only starts the generation and returns the long-running operation.
  // The server action will handle polling and downloading.
  const {operation} = await ai.generate({
    model: 'googleai/veo-2.0-generate-001',
    prompt: input.prompt,
    config: {
      durationSeconds: 5,
      aspectRatio: '16:9',
    },
  });

  if (!operation) {
    throw new Error('The model did not return an operation. Please try again.');
  }

  return operation;
}

    