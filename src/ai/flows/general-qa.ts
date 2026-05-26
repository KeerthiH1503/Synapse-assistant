
'use server';
/**
 * @fileoverview A general question-answering AI agent.
 *
 * - generalQA - A function that handles general questions, including context from files or images.
 */

import {ai} from '@/ai/genkit';
import {requireOutput} from '@/ai/require-output';
import type {GeneralQAInput, GeneralQAOutput} from '@/lib/types';
import {GeneralQAOutputSchema} from '@/lib/types';
import {Part} from 'genkit';

export async function generalQA(
  input: GeneralQAInput
): Promise<GeneralQAOutput> {
  const promptParts: Part[] = [
    {
      text: `You are a world-class AI assistant. Your primary goal is to provide exceptionally clear, well-structured, and helpful answers formatted in clean, human-readable Markdown.

    CRITICAL INSTRUCTIONS:
    1.  **Analyze the User's Request:** Carefully consider the user's question and any provided context from files or images.
    2.  **Synthesize Information:** If files or images are provided, your answer MUST be based on the information within them.
    3.  **Structure Your Answer Logically:**
        *   Start with a concise, high-level summary in its own paragraph.
        *   Break down complex topics into logical sections using Markdown headings (e.g., \`## Key Components\`).
        *   Use bullet points (\`*\` or \`-\`) for lists.
        *   Use bold text (\`**text**\`) to highlight key terms.
        *   Use paragraphs for explanations.
    4.  **Maintain a Helpful, Expert Tone:** Your answer should be direct and easy to comprehend.
    5.  **Final Output MUST Be Clean Markdown:** Do not include any XML or other non-Markdown formatting.

    Based on the user's question and any provided media, provide your answer.
    
    Question: "${input.question}"`,
    },
  ];

  if (input.media) {
    for (const media of input.media) {
        promptParts.push({ media: { url: media.url, contentType: media.contentType } });
    }
  }

  const {output} = await ai.generate({
    model: 'googleai/gemini-2.5-flash',
    prompt: promptParts,
    output: {
      schema: GeneralQAOutputSchema,
    },
  });
  return requireOutput(output);
}
