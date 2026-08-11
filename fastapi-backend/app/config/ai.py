import httpx
from app.config.settings import settings
from app.utils.logger import logger

async def generate_text(prompt: str) -> str:
    try:
        if not settings.GEMINI_API_KEY or settings.GEMINI_API_KEY == "mock-gemini-api-key":
            logger.warning("Gemini API key is not configured or is mock. Returning mock response.")
            return f"Mock AI completion response for prompt: \"{prompt[:50]}...\""

        url = f"https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key={settings.GEMINI_API_KEY}"
        
        payload = {
            "contents": [
                {
                    "parts": [
                        {
                            "text": prompt
                        }
                    ]
                }
            ]
        }
        
        async with httpx.AsyncClient() as client:
            response = await client.post(
                url,
                json=payload,
                headers={"Content-Type": "application/json"},
                timeout=10.0  # 10s timeout
            )
            
            if response.status_code != 200:
                logger.error(f"Gemini API request failed with status {response.status_code}: {response.text}")
                raise Exception("AI service failed to respond correctly")
                
            data = response.json()
            candidates = data.get("candidates", [])
            if candidates:
                parts = candidates[0].get("content", {}).get("parts", [])
                if parts:
                    text = parts[0].get("text", "")
                    return text.strip()
                    
            raise Exception("Empty response format from Gemini API")
            
    except Exception as e:
        logger.error(f"Gemini API Request Failed in FastAPI: {str(e)}")
        raise Exception("AI service is temporarily unavailable")
