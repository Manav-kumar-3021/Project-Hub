import os
import google.generativeai as genai
from app.config.settings import settings


genai.configure(api_key=settings.GEMINI_API_KEY)

def get_model():
    return genai.GenerativeModel("gemini-1.5-flash")


class AIService:
    async def generate_project_summary(self, project) -> str:
        model = get_model()
        tags = ", ".join(project.tags or [])
        milestones = ", ".join([m.get("title", "") for m in (project.milestones or [])])

        prompt = f"""You are a senior technical writer and engineer. Write a compelling 3-5 paragraph narrative description for the following software project.
Focus on the technical vision, the problem it solves, the architecture approach, and the impact it could have.
Use an enthusiastic but professional tone, similar to a top-tier product announcement.

Project Title: {project.title}
Category: {project.category}
State: {project.state}
Summary: {project.summary}
Description: {project.description or 'Not provided'}
Tech Stack Tags: {tags or 'Not specified'}
Milestones: {milestones or 'None yet'}

Write only the narrative. No headers, no bullet points."""

        response = model.generate_content(prompt)
        return response.text

    async def analyze_architecture(self, project) -> str:
        model = get_model()
        tags = ", ".join(project.tags or [])
        milestones = ", ".join([f"{m.get('title','')} ({m.get('status','pending')})" for m in (project.milestones or [])])

        prompt = f"""You are a senior software architect. Review this project and provide a structured technical analysis.

Project: {project.title}
Category: {project.category}
Summary: {project.summary}
Current State: {project.state}
Tags/Tech: {tags}
Milestones: {milestones or 'None'}

Provide your analysis in this format:
## Architecture Assessment
[Assess the current architecture based on available information]

## Strengths
[List 3-4 key technical strengths]

## Improvement Opportunities
[List 3-4 specific, actionable improvements]

## Recommended Next Steps
[List 3 concrete next engineering actions]

Be specific, technical, and actionable. Keep it under 400 words."""

        response = model.generate_content(prompt)
        return response.text

    async def mentor_answer(self, question: str, project_context=None) -> str:
        model = get_model()
        context_block = ""
        if project_context:
            tags = ", ".join(project_context.tags or [])
            context_block = f"\nProject Context:\n- Title: {project_context.title}\n- Category: {project_context.category}\n- Tech: {tags}\n- State: {project_context.state}\n"

        prompt = f"""You are an expert senior software engineer acting as a technical mentor on ProjectHub.
{context_block}
Developer's Question: {question}

Provide a clear, practical answer. Be concise but thorough. Use markdown formatting.
If the question is off-topic for software engineering, politely redirect back to technical discussions."""

        response = model.generate_content(prompt)
        return response.text

    async def recommend_stack(self, description: str, category: str) -> str:
        model = get_model()

        prompt = f"""You are a senior full-stack architect. Recommend a modern tech stack for this project.

Project Description: {description}
Category: {category}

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

Be specific, modern (2024-2025 best practices), and justify each choice briefly."""

        response = model.generate_content(prompt)
        return response.text
