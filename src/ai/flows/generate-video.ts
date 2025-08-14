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
import { MediaPart } from 'genkit';

const GenerateVideoInputSchema = z.object({
  prompt: z.string().describe('A description of the video to generate.'),
});
export type GenerateVideoInput = z.infer<typeof GenerateVideoInputSchema>;

const GenerateVideoOutputSchema = z.object({
  videoDataUri: z.string().describe('The generated video as a data URI.'),
});
export type GenerateVideoOutput = z.infer<typeof GenerateVideoOutputSchema>;

async function downloadVideo(video: MediaPart): Promise<string> {
    const fetch = (await import('node-fetch')).default;
    // The API key is required to access the temporary video URL.
    const videoDownloadUrl = `${video.media!.url}&key=${process.env.GEMINI_API_KEY}`;
    
    try {
        const videoDownloadResponse = await fetch(videoDownloadUrl);
        if (!videoDownloadResponse.ok) {
            const errorBody = await videoDownloadResponse.text();
            throw new Error(`Failed to fetch video. Status: ${videoDownloadResponse.status}, Body: ${errorBody}`);
        }

        const buffer = await videoDownloadResponse.arrayBuffer();
        const base64 = Buffer.from(buffer).toString('base64');
        return `data:video/mp4;base64,${base64}`;

    } catch (error) {
        console.error('Error downloading video:', error);
        throw new Error('Could not download the generated video file. Please ensure your GEMINI_API_KEY is set correctly in your .env.local file.');
    }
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
            throw new Error(`Video generation failed: ${operation.error.message}. This can happen during high demand. Please try again later.`);
        }

        const video = operation.output?.message?.content.find(p => !!p.media);
        if (!video) {
        throw new Error('The generation operation completed, but no video was found in the output.');
        }
        
        const videoDataUri = await downloadVideo(video);
        
        return { videoDataUri };

    } catch (e: any) {
        console.error("An unexpected error occurred in the video generation flow:", e);
        // Re-throw the specific error message to be displayed in the UI
        throw new Error(e.message || 'An unknown error occurred during video generation.');
    }
  }
);
