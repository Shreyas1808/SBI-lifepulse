from fastapi import APIRouter, HTTPException, Query
from typing import Dict, Any
from backend.database.mongodb import get_recommendations_collection
from backend.agents.orchestrator import FinancialOrchestrator

router = APIRouter(prefix="/api/agent-insights", tags=["agent-insights"])
orchestrator = FinancialOrchestrator()

@router.get("")
def get_agent_insights(user_id: str = Query(..., description="The ID of the user")):
    """
    Returns compiled diagnostics and reasoning metrics from all 4 active agents.
    """
    try:
        rec_collection = get_recommendations_collection()
        rec = rec_collection.find_one({"user_id": user_id})
        
        # Run orchestrator if no recommendation is found
        if not rec:
            rec = orchestrator.run_for_user(user_id)
            
        life_event = rec.get("life_event", {})
        budget = rec.get("budget_analysis", {})
        invest = rec.get("investment_recommendation", {})
        insure = rec.get("insurance_recommendation", {})
        
        # Format confidence
        confidence_val = life_event.get("confidence", 0.90)
        if isinstance(confidence_val, float):
            confidence_str = f"{int(confidence_val * 100)}%"
        else:
            confidence_str = str(confidence_val)
            
        # Compute dynamic SIP expectation
        expense = budget.get("monthly_expense", 30000)
        rate = budget.get("savings_rate", 20)
        income = int(expense / (1 - rate / 100.0)) if rate < 100 else 50000
        
        if income > 150000:
            expected_sip = 15000
        elif income > 100000:
            expected_sip = 10000
        elif income > 60000:
            expected_sip = 5000
        else:
            expected_sip = 2500
            
        return {
            "life_event": {
                "event": life_event.get("event", "None"),
                "confidence": confidence_str,
                "reason": life_event.get("reason", "No milestones detected.")
            },
            "budget_agent": {
                "financial_score": budget.get("financial_score", 70),
                "savings_rate": f"{budget.get('savings_rate', 20)}%",
                "emergency_fund_score": budget.get("emergency_fund_score", 60),
                "monthly_expense": budget.get("monthly_expense", 30000)
            },
            "investment_agent": {
                "risk_level": f"{invest.get('risk_level', 'Moderate')} Risk",
                "recommendation": invest.get("recommendation", "Start a SIP contribution."),
                "expected_investment": f"₹{expected_sip}"
            },
            "insurance_agent": {
                "recommendation": insure.get("insurance", "Health insurance"),
                "reason": insure.get("reason", "Ensure protection boundaries are configured.")
            }
        }
    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Failed to fetch agent insights status: {str(e)}"
        )
