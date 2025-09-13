'use server';
/**
 * @fileoverview A tool for fetching current weather data.
 *
 * This file defines a Genkit tool that can be used by an AI model
 * to get the current weather for a specified location.
 * It uses the OpenWeatherMap API to fetch real-time weather data.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';
import fetch from 'node-fetch';

const openWeatherApiKey = process.env.OPENWEATHER_API_KEY;

export const getCurrentWeather = ai.defineTool(
  {
    name: 'getCurrentWeather',
    description: 'Returns the current weather for a given location using the OpenWeatherMap API.',
    inputSchema: z.object({
      location: z.string().describe('The city name, e.g., San Francisco. You can also provide a country name.'),
    }),
    outputSchema: z.object({
      temperature: z.number().describe('The current temperature in Celsius.'),
      condition: z.string().describe('A brief description of the weather conditions (e.g., Sunny, Cloudy, Rainy).'),
      humidity: z.number().describe('The current humidity percentage.'),
      windSpeed: z.number().describe('The current wind speed in meters/sec.'),
      summary: z.string().describe('A complete summary of the weather.'),
    }),
  },
  async ({location}) => {
    if (!openWeatherApiKey) {
      console.error('OPENWEATHER_API_KEY environment variable not set.');
      return {
        temperature: 0,
        condition: 'Error',
        humidity: 0,
        windSpeed: 0,
        summary: 'API key for OpenWeatherMap is not configured. Please set the OPENWEATHER_API_KEY environment variable.'
      };
    }

    const geoUrl = `http://api.openweathermap.org/geo/1.0/direct?q=${location}&limit=1&appid=${openWeatherApiKey}`;
    
    try {
      const geoResponse = await fetch(geoUrl);
      const geoData = await geoResponse.json() as any[];

      if (!geoData || geoData.length === 0) {
        throw new Error(`Could not find location: ${location}`);
      }

      const { lat, lon, name } = geoData[0];
      const weatherUrl = `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${openWeatherApiKey}&units=metric`;

      const weatherResponse = await fetch(weatherUrl);
      const weatherData = await weatherResponse.json() as any;

      if (weatherResponse.status !== 200) {
          throw new Error(`Failed to fetch weather data: ${weatherData.message}`);
      }

      const condition = weatherData.weather[0]?.main || 'N/A';
      const temperature = weatherData.main.temp;
      const humidity = weatherData.main.humidity;
      const windSpeed = weatherData.wind.speed;

      return {
        temperature,
        condition,
        humidity,
        windSpeed,
        summary: `The current weather in ${name} is ${condition.toLowerCase()} with a temperature of ${temperature.toFixed(1)}°C. The humidity is ${humidity}% and the wind speed is ${windSpeed.toFixed(1)} m/s.`
      };

    } catch (error) {
       console.error('Error fetching weather data:', error);
       const message = error instanceof Error ? error.message : 'An unknown error occurred.';
       return {
          temperature: 0,
          condition: 'Error',
          humidity: 0,
          windSpeed: 0,
          summary: `Failed to retrieve weather data for ${location}. Reason: ${message}`
       }
    }
  }
);
