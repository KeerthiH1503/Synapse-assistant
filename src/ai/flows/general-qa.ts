
'use server';
/**
 * @fileoverview A general question-answering AI agent.
 *
 * - generalQA - A function that handles general questions.
 * - GeneralQAInput - The input type for the generalQA function.
 * - GeneralQAOutput - The return type for the generalQA function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

export const GeneralQAInputSchema = z.object({
  question: z.string().describe('The question to be answered.'),
});
export type GeneralQAInput = z.infer<typeof GeneralQAInputSchema>;

export const GeneralQAOutputSchema = z.object({
  answer: z.string().describe('The answer to the question, formatted in clear, readable markdown.'),
});
export type GeneralQAOutput = z.infer<typeof GeneralQAOutputSchema>;

export async function generalQA(
  input: GeneralQAInput
): Promise<GeneralQAOutput> {
  const prompt = `You are a world-class AI assistant. Your primary goal is to provide exceptionally clear, well-structured, and helpful answers formatted in clean, human-readable Markdown.

    CRITICAL INSTRUCTIONS:
    1.  **Analyze the User's Question:** Understand the core concepts being asked.
    2.  **Structure Your Answer Logically:**
        *   Start with a concise, high-level summary in its own paragraph.
        *   Break down complex topics into logical sections using Markdown headings (e.g., \`## Key Components\`).
        *   Use bullet points (\`*\` or \`-\`) for lists.
        *   Use bold text (\`**text**\`) to highlight key terms.
        *   Use paragraphs for explanations.
    3.  **Maintain a Helpful, Expert Tone:** Your answer should be direct and easy to comprehend.
    4.  **Final Output MUST Be Clean Markdown:** Do not include any XML or other non-Markdown formatting.
    
    Based on the new question, provide your answer.
    
    New Question: "${input.question}"`;

  const {output} = await ai.generate({
    model: 'googleai/gemini-2.5-flash',
    prompt: prompt,
    output: {
        schema: GeneralQAOutputSchema,
    }
  });
  return output;
}
