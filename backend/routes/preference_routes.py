import logging
from fastapi import APIRouter, HTTPException, Query
from pydantic import BaseModel, Field
from typing import List, Optional
from backend.database.mongodb import get_collection

router = APIRouter(prefix="/api/preferences", tags=["preferences"])
logger = logging.getLogger("sbi_lifepulse.routes.preferences")

class PreferencesModel(BaseModel):
    user_id: str = Field(..., description="The user to whom these preferences belong")
    risk_profile: str = Field(default="Moderate", description="Risk level (Low, Moderate, High)")
    monthly_income: float = Field(default=50000.0, ge=0, description="Monthly income amount")
    preferred_investments: List[str] = Field(default_factory=list, description="List of preferred assets (SIP, PPF, FD, Stocks, Gold)")
    goal_priorities: List[str] = Field(default_factory=list, description="Ordered goals priority (Emergency Fund, Travel, Home, Retirement)")

@router.get("")
def get_preferences(user_id: str = Query(..., description="The user ID")):
    try:
        pref_coll = get_collection("preferences")
        doc = pref_coll.find_one({"user_id": user_id})
        if not doc:
            # Return sensible default preferences based on user persona prefix
            risk = "Moderate"
            income = 100000.0
            invests = ["SIP", "Mutual Funds"]
            goals = ["Emergency Fund", "Retirement"]
            
            if "aarav" in user_id:
                risk = "High"
                income = 180000.0
                invests = ["SIP", "Mutual Funds", "Stocks"]
                goals = ["Travel Goal", "Emergency Fund"]
            elif "neha" in user_id:
                risk = "Moderate"
                income = 80000.0
                invests = ["FD", "SIP", "Gold"]
                goals = ["Home Down Payment", "Emergency Fund"]
            elif "rajesh" in user_id:
                risk = "Low"
                income = 110000.0
                invests = ["PPF", "Mutual Funds", "FD"]
                goals = ["Kid's Higher Education", "Family Health Buffer"]
            elif "amit" in user_id:
                risk = "Low"
                income = 95000.0
                invests = ["NPS", "FD", "PPF"]
                goals = ["Retirement corpus boost", "Medical Fund"]
                
            return {
                "user_id": user_id,
                "risk_profile": risk,
                "monthly_income": income,
                "preferred_investments": invests,
                "goal_priorities": goals
            }
            
        doc["_id"] = str(doc["_id"])
        return doc
    except Exception as e:
        logger.error(f"Failed to fetch preferences: {e}")
        raise HTTPException(status_code=500, detail=f"Database error: {str(e)}")

@router.post("")
def save_preferences(preferences: PreferencesModel):
    try:
        pref_coll = get_collection("preferences")
        pref_dict = preferences.model_dump()
        
        # Check if already exists
        existing = pref_coll.find_one({"user_id": preferences.user_id})
        if existing:
            pref_coll.update_one(
                {"user_id": preferences.user_id},
                {"$set": pref_dict}
            )
            pref_dict["_id"] = str(existing["_id"])
        else:
            result = pref_coll.insert_one(pref_dict)
            pref_dict["_id"] = str(result.inserted_id)
            
        return pref_dict
    except Exception as e:
        logger.error(f"Failed to save preferences: {e}")
        raise HTTPException(status_code=500, detail=f"Failed to save preferences: {str(e)}")
