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
  generateSlides: z.boolean().optional().default(false).describe('If true, generate the full content for each slide, not just talking points.'),
});
export type GeneratePresentationOutlineInput = z.infer<typeof GeneratePresentationOutlineInputSchema>;

const SlideSchema = z.object({
    title: z.string().describe('The title of the slide.'),
    content: z.string().describe('The full written content for the slide. If the user only requested an outline, this will be a list of talking points.'),
});

const GeneratePresentationOutlineOutputSchema = z.object({
  presentationTitle: z.string().describe('A compelling title for the overall presentation.'),
  slides: z.array(SlideSchema).describe('An array of slides making up the presentation.'),
});
export type GeneratePresentationOutlineOutput = z.infer<typeof GeneratePresentationOutlineOutputSchema>;

export async function generatePresentationOutline(input: GeneratePresentationOutlineInput): Promise<GeneratePresentationOutlineOutput> {
  return generatePresentationOutlineFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generatePresentationOutlinePrompt',
  input: {schema: GeneratePresentationOutlineInputSchema},
  output: {schema: GeneratePresentationOutlineOutputSchema},
  prompt: `You are an expert presentation creator. A user needs help with a presentation.

User's Input:
- Topic: {{{topic}}}
- Audience: {{{audience}}}
- Desired Duration: {{{durationInMinutes}}} minutes
- Generate Full Slide Content: {{{generateSlides}}}

Based on this, generate a compelling title for the presentation and a slide-by-slide structure.

For each slide, provide a clear title and its content.
{{#if generateSlides}}
- The 'content' for each slide should be the fully written-out text that would appear on the slide or be spoken by the presenter. It should be detailed, well-structured, and tailored to the audience and topic.
{{else}}
- The 'content' for each slide should be a list of key talking points (bullet points).
{{/if}}

The number of slides and the depth of the content should be appropriate for the requested duration. Ensure the tone and content are tailored to the specified audience.`,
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
