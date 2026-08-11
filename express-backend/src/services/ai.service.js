import { GoogleGenerativeAI } from '@google/generative-ai';
import { env } from '../config/env.js';

const genAI = new GoogleGenerativeAI(env.GEMINI_API_KEY);

// Use gemini-1.5-flash for speed and cost efficiency
const getModel = () => genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });

class AIService {
  /**
   * Generate a narrative AI summary for a project.
   */
  async generateProjectSummary(project) {
    const model = getModel();

    const prompt = `You are a senior technical writer and engineer. Write a compelling 3-5 paragraph narrative description for the following software project. 
Focus on the technical vision, the problem it solves, the architecture approach, and the impact it could have.
Use an enthusiastic but professional tone, similar to a top-tier product announcement.

Project Title: ${project.title}
Category: ${project.category}
State: ${project.state}
Summary: ${project.summary}
Description: ${project.description || 'Not provided'}
Tech Stack Tags: ${(project.tags || []).join(', ') || 'Not specified'}
Milestones: ${(project.milestones || []).map(m => m.title).join(', ') || 'None yet'}

Write only the narrative. No headers, no bullet points.`;

    const result = await model.generateContent(prompt);
    return result.response.text();
  }

  /**
   * Analyze a project's architecture and suggest improvements.
   */
  async analyzeArchitecture(project) {
    const model = getModel();

    const prompt = `You are a senior software architect. Review this project and provide a structured technical analysis.

Project: ${project.title}
Category: ${project.category}
Summary: ${project.summary}
Current State: ${project.state}
Tags/Tech: ${(project.tags || []).join(', ')}
Milestones: ${(project.milestones || []).map(m => `${m.title} (${m.status || 'pending'})`).join(', ') || 'None'}

Provide your analysis in this format:
## Architecture Assessment
[Assess the current architecture based on available information]

## Strengths
[List 3-4 key technical strengths]

## Improvement Opportunities
[List 3-4 specific, actionable improvements]

## Recommended Next Steps
[List 3 concrete next engineering actions]

Be specific, technical, and actionable. Keep it under 400 words.`;

    const result = await model.generateContent(prompt);
    return result.response.text();
  }

  /**
   * AI Mentor — answer a technical question, optionally in project context.
   */
  async mentorAnswer(question, projectContext = null) {
    const model = getModel();

    const contextBlock = projectContext
      ? `\nProject Context:\n- Title: ${projectContext.title}\n- Category: ${projectContext.category}\n- Tech: ${(projectContext.tags || []).join(', ')}\n- State: ${projectContext.state}\n`
      : '';

    const prompt = `You are an expert senior software engineer acting as a technical mentor on ProjectHub.
${contextBlock}
Developer's Question: ${question}

Provide a clear, practical answer. Be concise but thorough. Use markdown formatting.
If the question is off-topic for software engineering, politely redirect back to technical discussions.`;

    const result = await model.generateContent(prompt);
    return result.response.text();
  }

  /**
   * Recommend a tech stack for a project idea.
   */
  async recommendStack(description, category) {
    const model = getModel();

    const prompt = `You are a senior full-stack architect. Recommend a modern tech stack for this project.

Project Description: ${description}
Category: ${category}

Provide your recommendation in this format:

## Recommended Stack

### Frontend
[Framework, styling, state management, key libraries]

### Backend
[Language, framework, API style]

### Database
[Primary DB and why, caching layer if needed]

### Infrastructure
[Hosting, CI/CD, monitoring]

### Why This Stack
[2-3 sentences explaining the choices]

Be specific, modern (2024-2025 best practices), and justify each choice briefly.`;

    const result = await model.generateContent(prompt);
    return result.response.text();
  }
}

export default new AIService();
