import os
import json
import logging
import google.generativeai as genai
from backend.config.settings import settings

logger = logging.getLogger("sbi_lifepulse.gemini")

# Configure Google Gemini
api_key = settings.GEMINI_API_KEY
if api_key:
    genai.configure(api_key=api_key)
    logger.info("Google Gemini API successfully configured.")
else:
    logger.warning("GEMINI_API_KEY is not set. Gemini API service will run in MOCK mode.")

def generate_response(prompt: str, json_mode: bool = False) -> str:
    """
    Sends a prompt to the Gemini model and returns the response content.
    If json_mode is True, requests Gemini to return clean JSON using response_mime_type config.
    """
    if not settings.GEMINI_API_KEY:
        logger.warning("Gemini API key missing. Returning fallback mock response.")
        return _get_mock_fallback_response(prompt, json_mode)

    try:
        # Using gemini-1.5-flash as the default model
        model = genai.GenerativeModel("gemini-1.5-flash")
        
        generation_config = {}
        if json_mode:
            generation_config["response_mime_type"] = "application/json"
            
        response = model.generate_content(
            prompt,
            generation_config=generation_config if generation_config else None
        )
        
        if not response or not response.text:
            raise ValueError("Empty response received from Gemini.")
            
        return response.text.strip()
    except Exception as e:
        logger.error(f"Gemini API generation error: {e}")
        # Fall back to simulated mock if model fails or key is invalid
        return _get_mock_fallback_response(prompt, json_mode)

def _get_mock_fallback_response(prompt: str, json_mode: bool) -> str:
    """
    Provides a plausible mock JSON or text response if Gemini is unavailable.
    """
    if not json_mode:
        return "Based on your current transaction history, you are maintaining a healthy balance. Consider saving at least 20% of your income for long term stability."

    # Simple keyword-based mock answers for JSON requests
    prompt_lower = prompt.lower()
    if "life_event_agent" in prompt_lower or "detect life events" in prompt_lower:
        return json.dumps({
            "event": "Travel",
            "confidence": 0.88,
            "reason": "Recent transactions show hotel and airline bookings, indicating active travel plans."
        })
    elif "budget_agent" in prompt_lower or "budget wellness" in prompt_lower:
        return json.dumps({
            "financial_score": 75,
            "savings_rate": 22,
            "monthly_expense": 45000,
            "emergency_fund_score": 60
        })
    elif "investment_agent" in prompt_lower or "recommend investments" in prompt_lower:
        return json.dumps({
            "recommendation": "Start a ₹5000 monthly SIP in a diversified equity mutual fund, and put ₹1,00,000 in a Fixed Deposit.",
            "risk_level": "Moderate"
        })
    elif "insurance_agent" in prompt_lower or "recommend insurance" in prompt_lower:
        return json.dumps({
            "insurance": "Travel Insurance",
            "reason": "Detected multiple international transaction entries; travel insurance is recommended to cover trip cancellations and health cover."
        })
    else:
        return json.dumps({
            "status": "success",
            "message": "Fallback mock JSON response."
        })
