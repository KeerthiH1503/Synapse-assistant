
'use server';

/**
 * @fileOverview A Genkit flow for generating video from a text prompt.
 *
 * - generateVideo - A function that takes a prompt and returns a video data URI.
 * - GenerateVideoInput - The input type for the generateVideo function.
 * - GenerateVideoOutput - The return type for the generateVideo function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';
import type {MediaPart} from 'genkit';

const GenerateVideoInputSchema = z.object({
  prompt: z.string().describe('A description of the video to generate.'),
});
export type GenerateVideoInput = z.infer<typeof GenerateVideoInputSchema>;

const GenerateVideoOutputSchema = z.object({
  videoDataUri: z.string().describe('The generated video as a data URI.'),
});
export type GenerateVideoOutput = z.infer<typeof GenerateVideoOutputSchema>;

// Helper function to download the video from the temporary URL
async function downloadVideoAsDataUri(videoPart: MediaPart): Promise<string> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is not configured on the server. Please check your .env file.');
  }

  if (!videoPart.media?.url) {
    throw new Error('No video URL provided in the media part.');
  }

  // The URL from the model does not contain the API key, so we add it.
  const fetchUrl = `${videoPart.media.url}&key=${apiKey}`;

  const response = await fetch(fetchUrl);
  if (!response.ok) {
    const errorBody = await response.text();
    console.error(
      `Failed to download video. Status: ${response.status}, Body: ${errorBody}`
    );
    throw new Error(
      `Failed to download video file from the provider. Status: ${response.status}. Please ensure your API key is valid and has the necessary permissions.`
    );
  }

  const buffer = await response.arrayBuffer();
  const base64 = Buffer.from(buffer).toString('base64');
  const contentType = videoPart.media.contentType || 'video/mp4';

  return `data:${contentType};base64,${base64}`;
}


export async function generateVideo(
  input: GenerateVideoInput
): Promise<GenerateVideoOutput> {
  return generateVideoFlow(input);
}

const generateVideoFlow = ai.defineFlow(
  {
    name: 'generateVideoFlow',
    inputSchema: GenerateVideoInputSchema,
    outputSchema: GenerateVideoOutputSchema,
  },
  async ({prompt}) => {
    try {
      let {operation} = await ai.generate({
        model: 'googleai/veo-2.0-generate-001',
        prompt: prompt,
        config: {
          durationSeconds: 5,
          aspectRatio: '16:9',
        },
      });

      if (!operation) {
        throw new Error('The model did not return an operation. Please try again.');
      }

      // Wait until the operation completes.
      while (!operation.done) {
        await new Promise(resolve => setTimeout(resolve, 5000)); // Check every 5 seconds
        operation = await ai.checkOperation(operation);
      }

      if (operation.error) {
        console.error('Video generation operation failed:', operation.error);
        throw new Error(
          `Video generation failed: ${operation.error.message}. This can happen during high demand. Please try again later.`
        );
      }

      const videoPart = operation.output?.message?.content.find(p => !!p.media);
      if (!videoPart) {
        throw new Error(
          'The generation operation completed, but no video was found in the output.'
        );
      }

      const videoDataUri = await downloadVideoAsDataUri(videoPart);

      return {videoDataUri: videoDataUri};
    } catch (e: any) {
      console.error(
        'An unexpected error occurred in the video generation flow:',
        e
      );
      // Re-throw the specific error message to be displayed in the UI
      throw new Error(
        e.message || 'An unknown error occurred during video generation.'
      );
    }
  }
);
