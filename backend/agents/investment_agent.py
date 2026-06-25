import json
import logging
from typing import Dict, Any
from backend.services.gemini_service import generate_response

logger = logging.getLogger("sbi_lifepulse.agents.investment")

class InvestmentAgent:
    """
    Uses Gemini to recommend investments: SIPs, Mutual funds, Fixed deposits,
    Retirement planning, or Emergency funds, based on budget status and life events.
    """

    def analyze(self, budget_analysis: Dict[str, Any], life_event: Dict[str, Any]) -> Dict[str, Any]:
        prompt = f"""
You are the Investment Agent for SBI LifePulse, a premium AI banking advisor.
Your role is to formulate a specific, actionable investment recommendation for the user based on their current financial wellness metrics and detected life events.

Financial Profile:
- Wellness Score: {budget_analysis.get("financial_score")}/100
- Savings Rate: {budget_analysis.get("savings_rate")}%
- Monthly Expenses: ₹{budget_analysis.get("monthly_expense")}
- Emergency Fund Score: {budget_analysis.get("emergency_fund_score")}/100

Life Event Milestone:
- Event: {life_event.get("event")}
- Reason: {life_event.get("reason")}

Suggest an appropriate investment strategy. Recommend combinations of:
- Systematic Investment Plans (SIPs)
- Mutual Funds (Equity/Debt)
- Fixed Deposits (FDs)
- Retirement planning schemes (NPS, PPF)
- Emergency fund builders

You MUST respond with a JSON object in this exact structure:
{{
 "recommendation": "Specific actionable suggestion with suggested rupee amount (e.g. 'Start a ₹5000 monthly SIP in high-growth mutual funds')",
 "risk_level": "Low" | "Moderate" | "High"
}}
"""
        logger.info("Calling Gemini for Investment recommendations...")
        try:
            response_text = generate_response(prompt, json_mode=True)
            result = json.loads(response_text)
            if "recommendation" in result and "risk_level" in result:
                return result
            raise ValueError("Invalid structure returned from Gemini")
        except Exception as e:
            logger.error(f"Error in InvestmentAgent: {e}")
            # Dynamic fallback
            savings_rate = budget_analysis.get("savings_rate", 10)
            if savings_rate > 20:
                rec = "Start a ₹5000 monthly SIP in a diversified equity mutual fund."
                risk = "Moderate"
            else:
                rec = "Build up your savings in a high-yield Fixed Deposit before active mutual fund investing."
                risk = "Low"
            return {
                "recommendation": rec,
                "risk_level": risk
            }
