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
    description: 'Returns the current weather for a given location.',
    inputSchema: z.object({
      location: z.string().describe('The city and state, e.g., San Francisco, CA'),
    }),
    outputSchema: z.object({
      temperature: z.number().describe('The current temperature in Celsius.'),
      condition: z.string().describe('A brief description of the weather conditions (e.g., Sunny, Cloudy, Rainy).'),
      windSpeed: z.number().describe('The current wind speed in kilometers per hour.'),
    }),
  },
  async ({location}) => {
    console.log(`Fetching weather for: ${location}`);

    // In a real application, you would call a weather API here.
    // For this example, we'll return mocked data.
    const temp = Math.floor(Math.random() * (35 - -5 + 1) + -5);
    const conditions = ['Sunny', 'Cloudy', 'Rainy', 'Partly Cloudy', 'Windy'];
    const condition = conditions[Math.floor(Math.random() * conditions.length)];
    const wind = Math.floor(Math.random() * 30);

    return {
      temperature: temp,
      condition: condition,
      windSpeed: wind,
    };
  }
);
