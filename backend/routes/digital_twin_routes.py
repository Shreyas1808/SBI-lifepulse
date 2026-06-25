from fastapi import APIRouter, HTTPException, Query
from typing import Dict, Any
from backend.database.mongodb import get_digital_twins_collection
from backend.agents.orchestrator import FinancialOrchestrator

router = APIRouter(prefix="/api/digital-twin", tags=["digital-twin"])
orchestrator = FinancialOrchestrator()

@router.get("")
def get_digital_twin(user_id: str = Query(..., description="The ID of the user")):
    """
    Returns the user's financial digital twin data, including dimensions, summary, and projection.
    """
    try:
        twin_coll = get_digital_twins_collection()
        twin = twin_coll.find_one({"user_id": user_id})
        
        # If no digital twin profile exists, run the orchestrator to compute & sync it
        if not twin:
            orchestrator.run_for_user(user_id)
            twin = twin_coll.find_one({"user_id": user_id})
            
        if not twin:
            raise HTTPException(
                status_code=404,
                detail=f"Digital twin data not found for user: {user_id}"
            )
            
        # Format database fields for JSON output
        if "_id" in twin:
            twin["_id"] = str(twin["_id"])
        if "timestamp" in twin and hasattr(twin["timestamp"], "isoformat"):
            twin["timestamp"] = twin["timestamp"].isoformat()
            
        return twin
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Failed to retrieve financial digital twin: {str(e)}"
        )
