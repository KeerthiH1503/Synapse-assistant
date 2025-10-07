
import {genkit} from 'genkit';
import {googleAI as googleAIPlugin} from '@genkit-ai/googleai';

const geminiApiKey = process.env.GEMINI_API_KEY;

if (!geminiApiKey) {
  console.warn(
    'GEMINI_API_KEY environment variable not set. Please provide your API key in the .env file for the app to function correctly.'
  );
}

export const googleAI = googleAIPlugin();

export const ai = genkit({
  plugins: [
    googleAI,
  ],
});
