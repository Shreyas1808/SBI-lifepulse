from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field
from typing import Optional, List
from datetime import datetime
from backend.database.mongodb import (
    get_users_collection,
    get_recommendations_collection,
    get_chat_history_collection
)
from backend.services.gemini_service import generate_response

router = APIRouter(prefix="/api/chat", tags=["chat"])

class ChatRequest(BaseModel):
    message: str = Field(..., description="The query / message from the user")
    user_id: Optional[str] = Field(None, description="The user sending the message. Defaults to the first user if not provided.")

class ChatResponse(BaseModel):
    response: str = Field(..., description="Gemini's response")

@router.post("", response_model=ChatResponse)
def post_chat_message(request: ChatRequest):
    """
    Receives a message, queries Gemini using the user's financial profile as context,
    stores the message and response in MongoDB chat_history, and returns the response.
    """
    user_id = request.user_id
    
    # 1. Resolve user_id if not provided
    if not user_id:
        try:
            users_coll = get_users_collection()
            first_user = users_coll.find_one({})
            if first_user:
                user_id = first_user.get("user_id")
            else:
                user_id = "aarav_101" # fallback
        except Exception:
            user_id = "aarav_101"

    # 2. Retrieve user profile, preferences, active goals, and recommendations context
    profile_context = ""
    try:
        from backend.database.mongodb import get_collection
        
        # Load recommendations
        rec_collection = get_recommendations_collection()
        rec = rec_collection.find_one({"user_id": user_id})
        
        budget = {}
        life = {}
        investment = {}
        insurance = {}
        if rec:
            budget = rec.get("budget_analysis", {})
            life = rec.get("life_event", {})
            investment = rec.get("investment_recommendation", {})
            insurance = rec.get("insurance_recommendation", {})
            
        # Load preferences
        from backend.routes.preference_routes import get_preferences
        pref = get_preferences(user_id)
        
        # Load active goals
        goals_coll = get_collection("goals")
        active_goals = list(goals_coll.find({"user_id": user_id, "status": "active"}))
        goals_summary = []
        for g in active_goals:
            percent = int((g.get("current_amount", 0) / g.get("target_amount", 1)) * 100)
            goals_summary.append(f"- {g.get('goal_name')}: ₹{g.get('current_amount'):,} saved of ₹{g.get('target_amount'):,} ({percent}% complete)")
        goals_str = "\n".join(goals_summary) if goals_summary else "- No active goals currently."
        
        profile_context = f"""
User Financial Context:
- Financial Wellness Score: {budget.get('financial_score', 75)}/100
- Monthly Expenses: ₹{budget.get('monthly_expense', 35000)}
- Savings Rate: {budget.get('savings_rate', 22)}%
- Emergency Fund Score: {budget.get('emergency_fund_score', 60)}/100
- Current Detected Milestone: {life.get('event', 'None')} ({life.get('reason', 'No active events')})
- Active Investment Recommendation: {investment.get('recommendation', 'Build savings')}
- Active Insurance Recommendation: {insurance.get('reason', 'Basic coverage')}

User Profile Preferences:
- Risk Profile: {pref.get('risk_profile')}
- Monthly Income: ₹{pref.get('monthly_income', 50000.0):,}
- Preferred Assets: {", ".join(pref.get('preferred_investments', []))}
- Goal Priorities: {", ".join(pref.get('goal_priorities', []))}

Active Financial Goals:
{goals_str}
"""
    except Exception as e:
        profile_context = "No profile context loaded."

    # 3. Retrieve recent chat history for context
    history_context = ""
    try:
        chat_coll = get_chat_history_collection()
        recent_chats = list(chat_coll.find({"user_id": user_id}).sort("timestamp", -1).limit(5))
        
        # Sort back to chronological order
        recent_chats.reverse()
        
        if recent_chats:
            history_context = "\nRecent Conversation History:\n"
            for chat in recent_chats:
                history_context += f"User: {chat.get('message')}\nAI: {chat.get('response')}\n"
    except Exception:
        pass

    # 4. Construct System Prompt + Message
    system_prompt = f"""
You are the SBI LifePulse Financial Coach. Your tagline is: "AI That Understands Every Financial Milestone."
You are helping the user with their banking, investment, insurance, and saving inquiries.
Use the user's financial context to make your advice hyper-personalized, realistic, and specific to the Indian market (using Rupees ₹ and Indian banking products like SIPs, Fixed Deposits, PPF, NPS, or SBI Life Insurance).

{profile_context}
{history_context}
User Current Query: {request.message}

Please write a helpful, professional, and friendly response.
"""

    # 5. Get response from Gemini
    try:
        response_text = generate_response(system_prompt, json_mode=False)
        
        # 6. Save conversation to MongoDB
        chat_coll = get_chat_history_collection()
        chat_coll.insert_one({
            "user_id": user_id,
            "message": request.message,
            "response": response_text,
            "timestamp": datetime.utcnow()
        })
        
        return ChatResponse(response=response_text)
    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Error running chat model: {str(e)}"
        )
