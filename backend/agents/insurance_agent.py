import json
import logging
from typing import Dict, Any
from backend.services.gemini_service import generate_response

logger = logging.getLogger("sbi_lifepulse.agents.insurance")

class InsuranceAgent:
    """
    Uses Gemini to recommend insurance policies (Health, Travel, Home, Life, Child plans)
    based on detected life events and transaction history.
    """

    def analyze(self, budget_analysis: Dict[str, Any], life_event: Dict[str, Any]) -> Dict[str, Any]:
        prompt = f"""
You are the Insurance Agent for SBI LifePulse, a premium AI banking advisor.
Your role is to formulate a specific, actionable insurance recommendation for the user based on their current life events and financial profile.

Financial Profile:
- Savings Rate: {budget_analysis.get("savings_rate")}%
- Monthly Expenses: ₹{budget_analysis.get("monthly_expense")}

Life Event Milestone:
- Event: {life_event.get("event")}
- Reason: {life_event.get("reason")}

Suggest the most appropriate insurance coverage from the following options:
- Health insurance (e.g. medical expenses, hospitalization claims detected)
- Travel insurance (e.g. flight tickets, international hotel bookings, vacation spending)
- Home insurance (e.g. new home loan EMIs, registry payments, interior decoration costs)
- Life insurance (e.g. marriage detected, retirement planning, new high salary credits)
- Child plans (e.g. school fees, pediatric bills, toy stores, maternity costs)

You MUST respond with a JSON object in this exact structure:
{{
 "insurance": "Health insurance" | "Travel insurance" | "Home insurance" | "Life insurance" | "Child plans",
 "reason": "Specific justification connecting the user's spending habits or life milestones to this insurance recommendation."
}}
"""
        logger.info("Calling Gemini for Insurance recommendations...")
        try:
            response_text = generate_response(prompt, json_mode=True)
            result = json.loads(response_text)
            if "insurance" in result and "reason" in result:
                return result
            raise ValueError("Invalid structure returned from Gemini")
        except Exception as e:
            logger.error(f"Error in InsuranceAgent: {e}")
            # Fallback based on life event
            event = life_event.get("event", "None")
            if event == "Travel":
                ins = "Travel insurance"
                reason = "Frequent travel booking indicators suggest protecting your trips against delays and medical emergencies."
            elif event == "Marriage":
                ins = "Life insurance"
                reason = "Setting up a family is the perfect milestone to secure your partner's future with a comprehensive term plan."
            elif event == "Childbirth":
                ins = "Child plans"
                reason = "Maternity and kid-related expenses indicate it is a great time to start securing their education fees."
            elif event == "Home purchase":
                ins = "Home insurance"
                reason = "Secure your new home property against unforeseen damage and liabilities."
            else:
                ins = "Health insurance"
                reason = "Ensure you and your family are protected from rising healthcare costs by upgrading your basic health policy."
            return {
                "insurance": ins,
                "reason": reason
            }
