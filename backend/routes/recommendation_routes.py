from fastapi import APIRouter, HTTPException, Query
from typing import Dict, Any
from backend.agents.orchestrator import FinancialOrchestrator

router = APIRouter(prefix="/api/recommendations", tags=["recommendations"])
orchestrator = FinancialOrchestrator()

@router.get("")
def get_recommendations(user_id: str = Query(..., description="The ID of the user to analyze")):
    """
    Runs the multi-agent orchestrator for the specified user and returns the compiled outputs of all agents.
    """
    try:
        results = orchestrator.run_for_user(user_id)
        # Convert datetime field to ISO string for JSON serialization
        if "timestamp" in results and hasattr(results["timestamp"], "isoformat"):
            results["timestamp"] = results["timestamp"].isoformat()
        return results
    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"An error occurred during multi-agent orchestrator execution: {str(e)}"
        )
