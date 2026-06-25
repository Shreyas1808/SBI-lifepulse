import logging
from fastapi import APIRouter, HTTPException, Query
from typing import Dict, Any, List
from datetime import datetime
from backend.database.mongodb import get_recommendations_collection, get_transactions_collection, get_goals_collection
from backend.agents.orchestrator import FinancialOrchestrator
from backend.agents.budget_agent import BudgetWellnessAgent

router = APIRouter(prefix="/api/dashboard", tags=["dashboard"])
logger = logging.getLogger("sbi_lifepulse.routes.dashboard")
orchestrator = FinancialOrchestrator()
budget_agent = BudgetWellnessAgent()

@router.get("")
def get_dashboard_summary(user_id: str = Query(..., description="The ID of the user")):
    """
    Returns comprehensive dashboard overview metrics, analytics, widgets, and dynamic insights.
    """
    try:
        rec_collection = get_recommendations_collection()
        # Find latest recommendation
        rec_data = rec_collection.find_one({"user_id": user_id})
        
        # If no recommendation exists yet, trigger a run of the orchestrator
        if not rec_data:
            logger.info(f"No recommendation found for {user_id}. Triggering orchestrator...")
            rec_data = orchestrator.run_for_user(user_id)
            
        # Parse nested data safely
        budget_analysis = rec_data.get("budget_analysis", {})
        life_event = rec_data.get("life_event", {})
        investment_rec = rec_data.get("investment_recommendation", {})
        insurance_rec = rec_data.get("insurance_recommendation", {})
        
        # Fetch transactions to compute granular stats
        tx_collection = get_transactions_collection()
        transactions = list(tx_collection.find({"user_id": user_id}))
        
        # 1. Calculate category breakdown and highest spending category
        category_spending = {}
        total_income = 0.0
        total_expense = 0.0
        dates = []
        
        for tx in transactions:
            amount = float(tx.get("amount", 0))
            category = tx.get("category", "Other")
            tx_type = tx.get("type", "").lower()
            
            if tx_type == "income" or category == "Salary":
                total_income += amount
            else:
                total_expense += amount
                category_spending[category] = category_spending.get(category, 0.0) + amount
                
            tx_date = tx.get("date")
            if isinstance(tx_date, str):
                try:
                    tx_date = datetime.fromisoformat(tx_date.replace("Z", "+00:00"))
                except ValueError:
                    pass
            if isinstance(tx_date, datetime):
                dates.append(tx_date)
                
        highest_spending_category = "None"
        if category_spending:
            highest_spending_category = max(category_spending, key=category_spending.get)
            
        # Time span calculation
        if dates:
            min_date = min(dates)
            max_date = max(dates)
            months_diff = (max_date.year - min_date.year) * 12 + (max_date.month - min_date.month) + 1
            num_months = max(1, months_diff)
        else:
            num_months = 1
            
        # 2. Base persona values for net worth estimate
        base_net_worth = 500000.0
        if "aarav" in user_id:
            base_net_worth = 800000.0
        elif "neha" in user_id:
            base_net_worth = 250000.0
        elif "rajesh" in user_id:
            base_net_worth = 700000.0
        elif "amit" in user_id:
            base_net_worth = 1200000.0
            
        net_worth_estimate = base_net_worth + (total_income - total_expense)
        
        # 3. Monthly savings calculation
        monthly_savings = max(0.0, (total_income - total_expense) / num_months)
        
        # 4. Goal Completion Rate
        goals_coll = get_goals_collection()
        goals = list(goals_coll.find({"user_id": user_id}))
        total_goals = len(goals)
        completed_goals = sum(1 for g in goals if g.get("status") == "completed")
        goal_completion_rate = int((completed_goals / total_goals) * 100) if total_goals > 0 else 45
        
        # 5. Extract values from budget analysis
        financial_score = budget_analysis.get("financial_score", 75)
        savings_rate = budget_analysis.get("savings_rate", 22)
        average_spending = budget_analysis.get("monthly_expense", 35000)
        emergency_fund_score = budget_analysis.get("emergency_fund_score", 60)
        
        # 6. Investment Readiness Score
        investment_readiness_score = min(100, max(10, int(financial_score * 0.6 + savings_rate * 1.0 + 15)))
        
        # Combine recommended items
        recommendations = []
        if investment_rec:
            recommendations.append({
                "type": "Investment",
                "title": "Investment recommendation",
                "recommendation": investment_rec.get("recommendation"),
                "risk_level": investment_rec.get("risk_level")
            })
            
        if insurance_rec:
            recommendations.append({
                "type": "Insurance",
                "title": f"Protect yourself with {insurance_rec.get('insurance')}",
                "recommendation": insurance_rec.get("reason")
            })
            
        # 7. Dynamic Insights Card Messages
        insights = []
        if highest_spending_category != "None":
            insights.append(f"Your spending on {highest_spending_category.lower()} is the highest allocation area this month.")
        else:
            insights.append("No significant expense category concentration detected.")
            
        event = life_event.get("event", "None")
        if event == "Travel":
            insights.append("Travel expenses indicate frequent trips. Consider checking travel insurance coverage.")
        elif event == "Marriage":
            insights.append("Marriage detected. Explore family health plans to protect your partner's health.")
        elif event == "Salary hike":
            insights.append("Salary hike detected! This is a great milestone to increase your monthly mutual fund SIP.")
        elif event == "Home purchase":
            insights.append("Home loan EMI setup complete. Ensure home property insurance covers all structures.")
            
        if savings_rate > 25:
            insights.append(f"Great job! Your savings rate of {savings_rate}% is in the healthy range.")
        else:
            insights.append(f"Your savings rate is {savings_rate}%. Target 30% or more to accelerate your wealth building.")
            
        # Add goals progress insight
        active_goals = [g for g in goals if g.get("status") == "active"]
        if active_goals:
            # Get the one closest to completion
            closest_goal = max(active_goals, key=lambda g: (g.get("current_amount", 0) / g.get("target_amount", 1)))
            percent = int((closest_goal.get("current_amount", 0) / closest_goal.get("target_amount", 1)) * 100)
            insights.append(f"You are on track to achieve your {closest_goal.get('goal_name')} goal ({percent}% complete).")
        else:
            insights.append("Start a new financial goal to track specific milestone targets.")
            
        return {
            "financial_score": financial_score,
            "current_life_event": event,
            "recommendations": recommendations,
            # Analytics
            "average_monthly_spending": average_spending,
            "savings_rate": savings_rate,
            "highest_spending_category": highest_spending_category,
            "emergency_fund_score": emergency_fund_score,
            "financial_wellness_score": financial_score,
            # Widgets
            "net_worth_estimate": net_worth_estimate,
            "monthly_savings": monthly_savings,
            "goal_completion_rate": goal_completion_rate,
            "investment_readiness_score": investment_readiness_score,
            # Insights
            "insights": insights
        }
    except Exception as e:
        logger.error(f"Failed to load dashboard summary for {user_id}: {e}")
        raise HTTPException(
            status_code=500,
            detail=f"Failed to load dashboard summary: {str(e)}"
        )
