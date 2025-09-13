'use server';
/**
 * @fileoverview A tool for fetching current weather data.
 *
 * This file defines a Genkit tool that can be used by an AI model
 * to get the current weather for a specified location.
 *
 * For the purpose of this example, it returns static, mocked data.
 * In a real application, this would make a call to a live weather API.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

export const getCurrentWeather = ai.defineTool(
  {
    name: 'getCurrentWeather',
    description: 'Returns the current weather for a given location. IMPORTANT: This tool uses mocked data for demonstration purposes and does not provide real-time weather.',
    inputSchema: z.object({
      location: z.string().describe('The city and state, e.g., San Francisco, CA'),
    }),
    outputSchema: z.object({
      temperature: z.number().describe('The current temperature in Celsius.'),
      condition: z.string().describe('A brief description of the weather conditions (e.g., Sunny, Cloudy, Rainy).'),
      windSpeed: z.number().describe('The current wind speed in kilometers per hour.'),
      disclaimer: z.string().describe('A disclaimer that this is not real weather data.'),
    }),
  },
  async ({location}) => {
    console.log(`Fetching weather for: ${location}`);

    // This tool returns mocked data for demonstration purposes.
    // In a real application, you would call a live weather API here.
    return {
      temperature: 22,
      condition: 'Partly Cloudy',
      windSpeed: 15,
      disclaimer: `This is mocked data for ${location}. In a real application, this would be live weather information.`,
    };
  }
);
