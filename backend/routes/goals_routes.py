import logging
import json
from fastapi import APIRouter, HTTPException, Query, Path
from typing import List, Dict, Any, Optional
from bson import ObjectId
from datetime import datetime
from backend.database.mongodb import get_goals_collection, get_transactions_collection
from backend.models.goal_model import GoalCreate, GoalResponse, GoalStatus
from backend.services.gemini_service import generate_response

router = APIRouter(prefix="/api/goals", tags=["goals"])
logger = logging.getLogger("sbi_lifepulse.routes.goals")

@router.get("", response_model=List[GoalResponse])
def get_goals(user_id: str = Query(..., description="The ID of the user")):
    """
    Fetch all financial goals for a specific user from MongoDB.
    """
    try:
        goals_coll = get_goals_collection()
        cursor = goals_coll.find({"user_id": user_id})
        goals = []
        for doc in cursor:
            doc["_id"] = str(doc["_id"])
            goals.append(doc)
        return goals
    except Exception as e:
        logger.error(f"Error fetching goals: {e}")
        raise HTTPException(status_code=500, detail=f"Database query error: {str(e)}")

@router.post("", response_model=GoalResponse)
def create_goal(goal: GoalCreate):
    """
    Create a new financial goal in MongoDB.
    """
    try:
        goals_coll = get_goals_collection()
        goal_dict = goal.model_dump()
        
        # Insert into MongoDB
        result = goals_coll.insert_one(goal_dict)
        goal_dict["_id"] = str(result.inserted_id)
        return goal_dict
    except Exception as e:
        logger.error(f"Failed to create goal: {e}")
        raise HTTPException(status_code=500, detail=f"Failed to create goal: {str(e)}")

@router.put("/{id}", response_model=GoalResponse)
def update_goal(
    id: str = Path(..., description="The ID of the goal to update"),
    goal: GoalCreate = None
):
    """
    Update an existing financial goal in MongoDB.
    """
    if not goal:
        raise HTTPException(status_code=400, detail="Missing update body")
    try:
        goals_coll = get_goals_collection()
        if not ObjectId.is_valid(id):
            raise HTTPException(status_code=400, detail="Invalid goal ID format")
            
        goal_dict = goal.model_dump()
        result = goals_coll.update_one(
            {"_id": ObjectId(id)},
            {"$set": goal_dict}
        )
        
        if result.matched_count == 0:
            raise HTTPException(status_code=404, detail="Goal not found")
            
        goal_dict["_id"] = id
        return goal_dict
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Failed to update goal {id}: {e}")
        raise HTTPException(status_code=500, detail=f"Failed to update goal: {str(e)}")

@router.delete("/{id}")
def delete_goal(id: str = Path(..., description="The ID of the goal to delete")):
    """
    Delete a financial goal from MongoDB.
    """
    try:
        goals_coll = get_goals_collection()
        if not ObjectId.is_valid(id):
            raise HTTPException(status_code=400, detail="Invalid goal ID format")
            
        result = goals_coll.delete_one({"_id": ObjectId(id)})
        
        if result.deleted_count == 0:
            raise HTTPException(status_code=404, detail="Goal not found")
            
        return {"status": "success", "message": f"Goal {id} deleted successfully"}
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Failed to delete goal {id}: {e}")
        raise HTTPException(status_code=500, detail=f"Failed to delete goal: {str(e)}")

@router.get("/recommendations")
def get_goal_recommendations(user_id: str = Query(..., description="The ID of the user")):
    """
    Generates personalized goals recommendations using the Gemini API.
    Provides realistic persona-based backups if the API key is not configured or fails.
    """
    try:
        # Fetch transaction history to give context to Gemini
        tx_collection = get_transactions_collection()
        transactions = list(tx_collection.find({"user_id": user_id}).sort("date", -1).limit(50))
        
        # Summarize transactions for prompt
        formatted_txs = []
        for tx in transactions:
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
You are the Goal Recommender Agent for SBI LifePulse, an AI-powered banking platform.
Based on the transaction history of user "{user_id}", recommend 2 to 3 appropriate, personalized financial goals.

Transactions summary:
{json.dumps(formatted_txs[:20], indent=2)}

Suggest goals from the following types or similar custom milestones:
- Emergency Fund
- Retirement Planning
- Travel Goal
- Marriage Goal
- Home Down Payment

You MUST respond with a JSON array where each object contains exactly:
- "goal": Name of the goal (e.g. "Emergency Fund", "Europe Vacation Fund")
- "recommended_amount": Recommended target amount formatted in Rupees (e.g. "₹3 Lakh", "₹50,000")
- "timeline": Timeline for completion (e.g. "12 months", "6 months", "15 years")

Your output MUST be a valid JSON array of objects. Do not wrap in markdown or anything else.
Example:
[
  {{"goal": "Emergency Fund", "recommended_amount": "₹3 Lakh", "timeline": "12 months"}}
]
"""
        logger.info(f"Requesting AI goal recommendations for user {user_id}...")
        
        # Try calling Gemini
        try:
            response_text = generate_response(prompt, json_mode=True)
            recommendations = json.loads(response_text)
            if isinstance(recommendations, list) and len(recommendations) > 0:
                return recommendations
            raise ValueError("Invalid format returned from Gemini")
        except Exception as gemini_err:
            logger.warning(f"Gemini recommendations failed: {gemini_err}. Applying persona fallbacks.")
            
            # Fallbacks based on user_id prefix/persona profiles
            if "aarav" in user_id:
                return [
                    {"goal": "Emergency Cushion Fund", "recommended_amount": "₹5 Lakh", "timeline": "12 months"},
                    {"goal": "Europe Summer Vacation", "recommended_amount": "₹3 Lakh", "timeline": "6 months"},
                    {"goal": "SBI Bluechip Equity SIP", "recommended_amount": "₹15,000 / month", "timeline": "36 months"}
                ]
            elif "neha" in user_id:
                return [
                    {"goal": "Home Down Payment Fund", "recommended_amount": "₹15 Lakh", "timeline": "24 months"},
                    {"goal": "Emergency Buffer Fund", "recommended_amount": "₹3 Lakh", "timeline": "8 months"},
                    {"goal": "Wedding Loan Foreclosure", "recommended_amount": "₹2.5 Lakh", "timeline": "12 months"}
                ]
            elif "rajesh" in user_id:
                return [
                    {"goal": "Kid's Higher Education Fund", "recommended_amount": "₹20 Lakh", "timeline": "10 years"},
                    {"goal": "Emergency Cushion Fund", "recommended_amount": "₹6 Lakh", "timeline": "12 months"},
                    {"goal": "Family Health Emergency Fund", "recommended_amount": "₹4 Lakh", "timeline": "18 months"}
                ]
            elif "amit" in user_id:
                return [
                    {"goal": "Retirement NPS Corpus Boost", "recommended_amount": "₹10 Lakh", "timeline": "18 months"},
                    {"goal": "Medical Pharmacy Fund", "recommended_amount": "₹2 Lakh", "timeline": "12 months"},
                    {"goal": "Home Renovation Plan", "recommended_amount": "₹5 Lakh", "timeline": "24 months"}
                ]
            else:
                return [
                    {"goal": "Emergency Fund Cushion", "recommended_amount": "₹3 Lakh", "timeline": "12 months"},
                    {"goal": "Retirement Planning SIP", "recommended_amount": "₹5,000 / month", "timeline": "60 months"}
                ]
                
    except Exception as e:
        logger.error(f"Error in goals recommendations endpoint: {e}")
        raise HTTPException(status_code=500, detail=f"Failed to generate recommendations: {str(e)}")
