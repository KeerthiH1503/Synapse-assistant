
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

const MessageSchema = z.object({
  role: z.enum(['user', 'model']),
  content: z.string(),
});

const GeneralQAInputSchema = z.object({
  question: z.string().describe('The question to be answered.'),
  history: z.array(MessageSchema).optional().describe('The conversation history.'),
});
export type GeneralQAInput = z.infer<typeof GeneralQAInputSchema>;

const GeneralQAOutputSchema = z.object({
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
      *   Break down complex topics into logical sections using Markdown headings (e.g., \`## Key Components\`, \`### How It Works\`).
      *   Use bullet points (\`*\` or \`-\`) for lists of items, features, or steps. This makes information easy to scan and digest.
      *   Use bold text (\`**text**\`) to highlight key terms and concepts.
      *   Use paragraphs for explanations. Do not return a single block of text.
      *   If the question involves comparisons (e.g., pros and cons), present the information in a Markdown table for maximum clarity.
      *   For code, use Markdown code blocks with the correct language identifier.
  3.  **Maintain a Helpful, Expert Tone:** Your answer should be direct, easy to comprehend, and written for a general audience. Avoid jargon where possible, or explain it clearly if necessary.
  4.  **Final Output MUST Be Clean Markdown:**
      *   Do NOT include any XML, backticks around the entire response, or any other non-Markdown formatting.
      *   Ensure the final text is something that can be rendered directly as beautiful, readable documentation.

  Answer the following question: "${input.question}"`;

  const history = input.history?.map(msg => ({
    role: msg.role,
    content: [{text: msg.content}]
  }));

  const {output} = await ai.generate({
    model: 'googleai/gemini-2.5-pro',
    prompt: prompt,
    history,
    output: {
      schema: GeneralQAOutputSchema,
    },
  });
  return output;
}

export async function* generalQAStream(
  input: GeneralQAInput
): AsyncGenerator<GeneralQAOutput> {
  const prompt = `You are a world-class AI assistant. Your primary goal is to provide exceptionally clear, well-structured, and helpful answers formatted in clean, human-readable Markdown.

  CRITICAL INSTRUCTIONS:
  1.  **Analyze the User's Question:** Understand the core concepts being asked.
  2.  **Structure Your Answer Logically:**
      *   Start with a concise, high-level summary in its own paragraph.
      *   Break down complex topics into logical sections using Markdown headings (e.g., \`## Key Components\`, \`### How It Works\`).
      *   Use bullet points (\`*\` or \`-\`) for lists of items, features, or steps. This makes information easy to scan and digest.
      *   Use bold text (\`**text**\`) to highlight key terms and concepts.
      *   Use paragraphs for explanations. Do not return a single block of text.
      *   If the question involves comparisons (e.g., pros and cons), present the information in a Markdown table for maximum clarity.
      *   For code, use Markdown code blocks with the correct language identifier.
  3.  **Maintain a Helpful, Expert Tone:** Your answer should be direct, easy to comprehend, and written for a general audience. Avoid jargon where possible, or explain it clearly if necessary.
  4.  **Final Output MUST Be Clean Markdown:**
      *   Do NOT include any XML, backticks around the entire response, or any other non-Markdown formatting.
      *   Ensure the final text is something that can be rendered directly as beautiful, readable documentation.

  Answer the following question: "${input.question}"`;

  const history = input.history?.map(msg => ({
    role: msg.role,
    content: [{text: msg.content}]
  }));

  const {stream} = ai.generateStream({
    model: 'googleai/gemini-2.5-pro',
    prompt: prompt,
    history,
    output: {
      schema: GeneralQAOutputSchema,
    },
  });

  for await (const chunk of stream) {
    if (chunk.output) {
      yield chunk.output;
    }
  }
}
