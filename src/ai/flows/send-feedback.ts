'use server';

/**
 * @fileOverview A Genkit flow for processing user feedback.
 *
 * - sendFeedback - A function that takes user feedback and formats it.
 * - SendFeedbackInput - The input type for the sendFeedback function.
 * - SendFeedbackOutput - The return type for the sendFeedback function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';
import { log } from 'console';

const SendFeedbackInputSchema = z.object({
  name: z.string().describe("The user's name."),
  email: z.string().email().describe("The user's email address."),
  feedback: z.string().describe('The content of the feedback message.'),
});
export type SendFeedbackInput = z.infer<typeof SendFeedbackInputSchema>;

const SendFeedbackOutputSchema = z.object({
  message: z.string().describe('A confirmation message to the user.'),
  formattedFeedback: z.string().describe('The formatted feedback content for logging/sending.'),
});
export type SendFeedbackOutput = z.infer<typeof SendFeedbackOutputSchema>;

export async function sendFeedback(input: SendFeedbackInput): Promise<SendFeedbackOutput> {
  return sendFeedbackFlow(input);
}

const prompt = ai.definePrompt({
  name: 'sendFeedbackPrompt',
  input: {schema: SendFeedbackInputSchema},
  output: {schema: SendFeedbackOutputSchema},
  prompt: `You have received feedback for the Synapse Assistant application.

From: {{{name}}} <{{{email}}}>
Message:
{{{feedback}}}

Your tasks are:
1. Create a simple confirmation message to send back to the user, thanking them for their feedback.
2. Format the feedback exactly as shown above to be logged. Do not alter the user's original message.
`,
});

const sendFeedbackFlow = ai.defineFlow(
  {
    name: 'sendFeedbackFlow',
    inputSchema: SendFeedbackInputSchema,
    outputSchema: SendFeedbackOutputSchema,
  },
  async (input) => {
    const {output} = await prompt(input);
    
    // In a real application, you would integrate an email service here.
    // For now, we will log the formatted feedback to the server console.
    log("--- New User Feedback ---");
    log(output!.formattedFeedback);
    log("-------------------------");

    return output!;
  }
);
