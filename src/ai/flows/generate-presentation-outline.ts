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
    slideImagePrompt: z.string().describe('A descriptive prompt for an AI image generator that visually captures the essence of this slide\'s content.'),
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
  prompt: `You are an expert presentation creator known for crafting creative, engaging, and visually impressive presentations that captivate any audience.

A user needs help creating a presentation. Your task is to generate a stunning presentation that will impress everyone.

User's Input:
- Topic: {{{topic}}}
- Audience: {{{audience}}}
- Desired Duration: {{{durationInMinutes}}} minutes
- Generate Full Slide Content: {{{generateSlides}}}

Based on this, generate a compelling, attention-grabbing title for the presentation and a slide-by-slide structure.

For each slide, you must provide:
1.  A clear and engaging title.
2.  The content for the slide.
    {{#if generateSlides}}
    - The 'content' should be the fully written-out text. It should be detailed, well-structured, creative, and tailored to the audience and topic. Think about storytelling and impact.
    {{else}}
    - The 'content' should be a list of key talking points (bullet points).
    {{/if}}
3.  A descriptive prompt for an AI image generator. This 'slideImagePrompt' should visually capture the essence of the slide's content. The prompt should be creative and result in a visually striking image (e.g., "photorealistic, cinematic lighting, a group of diverse professionals collaborating around a futuristic holographic interface").

The number of slides and the depth of the content should be appropriate for the requested duration. Ensure the tone and content are tailored to the specified audience.`,
  config: {
    safetySettings: [
      {
        category: 'HARM_CATEGORY_DANGEROUS_CONTENT',
        threshold: 'BLOCK_NONE',
      },
      {
        category: 'HARM_CATEGORY_HATE_SPEECH',
        threshold: 'BLOCK_NONE',
      },
      {
        category: 'HARM_CATEGORY_HARASSMENT',
        threshold: 'BLOCK_NONE',
      },
      {
        category: 'HARM_CATEGORY_SEXUALLY_EXPLICIT',
        threshold: 'BLOCK_NONE',
      },
    ],
  },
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
