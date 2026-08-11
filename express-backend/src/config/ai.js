import axios from 'axios';
import { env } from './env.js';
import { logger } from '../utils/logger.js';

export const generateText = async (prompt) => {
  try {
    if (!env.GEMINI_API_KEY || env.GEMINI_API_KEY === 'mock-gemini-api-key') {
      logger.warn('Gemini API key is not configured or is mock. Returning mock response.');
      return `Mock AI completion response for prompt: "${prompt.slice(0, 50)}..."`;
    }

    const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${env.GEMINI_API_KEY}`;
    
    const response = await axios.post(
      url,
      {
        contents: [
          {
            parts: [
              {
                text: prompt,
              },
            ],
          },
        ],
      },
      {
        headers: {
          'Content-Type': 'application/json',
        },
        timeout: 10000, // 10s timeout per rule
      }
    );

    const candidates = response.data?.candidates;
    if (candidates && candidates.length > 0) {
      const text = candidates[0].content?.parts[0]?.text;
      return text ? text.trim() : '';
    }

    throw new Error('Empty response content from Gemini API');
  } catch (error) {
    logger.error(`Gemini API Request Failed: ${error.response?.data?.error?.message || error.message}`);
    throw new Error('AI service is temporarily unavailable');
  }
};
