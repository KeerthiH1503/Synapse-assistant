'use server';

/**
 * @fileOverview A Genkit flow for generating presentation outlines.
 *
 * - generatePresentationOutline - A function that generates a presentation outline based on user inputs.
 * - GeneratePresentationOutlineInput - The input type for the function.
 * - GeneratePresentationOutlineOutput - The return type for the function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GeneratePresentationOutlineInputSchema = z.object({
  topic: z.string().describe('The main topic of the presentation.'),
  audience: z.string().describe('The target audience for the presentation (e.g., technical experts, general public, executives).'),
  durationInMinutes: z.coerce.number().describe('The desired length of the presentation in minutes.'),
});
export type GeneratePresentationOutlineInput = z.infer<typeof GeneratePresentationOutlineInputSchema>;

const SlideSchema = z.object({
    title: z.string().describe('The title of the slide.'),
    talkingPoints: z.array(z.string()).describe('A list of key talking points or content for the slide.'),
});

const GeneratePresentationOutlineOutputSchema = z.object({
  presentationTitle: z.string().describe('A compelling title for the overall presentation.'),
  slides: z.array(SlideSchema).describe('An array of slides making up the presentation outline.'),
});
export type GeneratePresentationOutlineOutput = z.infer<typeof GeneratePresentationOutlineOutputSchema>;

export async function generatePresentationOutline(input: GeneratePresentationOutlineInput): Promise<GeneratePresentationOutlineOutput> {
  return generatePresentationOutlineFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generatePresentationOutlinePrompt',
  input: {schema: GeneratePresentationOutlineInputSchema},
  output: {schema: GeneratePresentationOutlineOutputSchema},
  prompt: `You are an expert presentation creator. A user needs an outline for a presentation.

User's Input:
- Topic: {{{topic}}}
- Audience: {{{audience}}}
- Desired Duration: {{{durationInMinutes}}} minutes

Based on this, generate a compelling title for the presentation and a slide-by-slide outline. Each slide should have a clear title and a list of key talking points. The number of slides and the depth of the talking points should be appropriate for the requested duration. Ensure the tone and content are tailored to the specified audience.`,
});

const generatePresentationOutlineFlow = ai.defineFlow(
  {
    name: 'generatePresentationOutlineFlow',
    inputSchema: GeneratePresentationOutlineInputSchema,
    outputSchema: GeneratePresentationOutlineOutputSchema,
  },
  async (input) => {
    const {output} = await prompt(input);
    return output!;
  }
);
