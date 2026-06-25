import json
import logging
from typing import List, Dict, Any
from backend.services.gemini_service import generate_response

logger = logging.getLogger("sbi_lifepulse.agents.life_event")

class LifeEventAgent:
    """
    Analyzes transaction history using Gemini to detect life milestones:
    Salary hike, Marriage, Travel, Childbirth, Home purchase, Retirement planning.
    """
    
    def analyze(self, transactions: List[Dict[str, Any]]) -> Dict[str, Any]:
        if not transactions:
            return {
                "event": "None",
                "confidence": 0.0,
                "reason": "No transaction history available to analyze."
            }

        # Format transactions for Gemini
        formatted_txs = []
        for tx in transactions:
            # Format datetime as string for serialization
            tx_date = tx.get("date")
            date_str = tx_date.isoformat() if hasattr(tx_date, "isoformat") else str(tx_date)
            formatted_txs.append({
                "date": date_str,
                "category": tx.get("category"),
                "amount": tx.get("amount"),
                "type": tx.get("type"),
                "description": tx.get("description")
            })

        prompt = f"""
You are the Life Event Agent for SBI LifePulse, an AI-powered banking platform.
Your goal is to detect one major current life event or milestone based on the transaction history.

Identify one of the following life events if suggested by the transaction history:
1. Salary hike (e.g. significant increase in salary amounts or new income sources)
2. Marriage (e.g. luxury purchases, jewellery, event planning, wedding venue payments)
3. Travel (e.g. airline tickets, travel booking apps, international spends, hotel stays)
4. Childbirth (e.g. maternity hospital billing, baby products, toys, pediatric clinics)
5. Home purchase (e.g. home loan EMI payments, registrar of deeds, housing deposits, large furniture purchases)
6. Retirement planning (e.g. senior citizen investment deposits, retirement scheme contributions)

If none of these are detected, return "None".

Transactions list:
{json.dumps(formatted_txs, indent=2)}

You MUST respond with a JSON object in this exact structure:
{{
 "event": "Salary hike" | "Marriage" | "Travel" | "Childbirth" | "Home purchase" | "Retirement planning" | "None",
 "confidence": 0.0 to 1.0,
 "reason": "Detailed description of the transaction patterns and clues that led to this detection"
}}
"""
        logger.info("Calling Gemini for Life Event analysis...")
        try:
            response_text = generate_response(prompt, json_mode=True)
            result = json.loads(response_text)
            # Validate structure
            if "event" in result and "confidence" in result and "reason" in result:
                return result
            raise ValueError("Invalid structure returned from Gemini")
        except Exception as e:
            logger.error(f"Error in LifeEventAgent: {e}")
            return {
                "event": "None",
                "confidence": 0.0,
                "reason": f"Failed to analyze life events. Error: {str(e)}"
            }
