
import {genkit} from 'genkit';
import {googleAI} from '@/ai/plugin';

export const ai = genkit({
  plugins: [googleAI],
});
