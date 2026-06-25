from fastapi import APIRouter, HTTPException, Query
from typing import List, Dict, Any
from backend.database.mongodb import get_timeline_events_collection

router = APIRouter(prefix="/api/timeline", tags=["timeline"])

@router.get("")
def get_timeline(user_id: str = Query(..., description="The ID of the user")):
    """
    Returns all timeline events for the specified user, sorted newest first.
    """
    try:
        timeline_coll = get_timeline_events_collection()
        events = list(timeline_coll.find({"user_id": user_id}).sort("timestamp", -1))
        
        # Format database fields for JSON output
        for event in events:
            if "_id" in event:
                event["_id"] = str(event["_id"])
            if "timestamp" in event and hasattr(event["timestamp"], "isoformat"):
                event["timestamp"] = event["timestamp"].isoformat()
                
        return events
    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Failed to retrieve chronological timeline events: {str(e)}"
        )
