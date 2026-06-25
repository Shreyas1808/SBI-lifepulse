import logging
from fastapi import APIRouter, HTTPException, Path
from pydantic import BaseModel, Field, EmailStr
from typing import Optional
from datetime import datetime
from backend.database.mongodb import get_users_collection

router = APIRouter(prefix="/api/users", tags=["users"])
logger = logging.getLogger("sbi_lifepulse.routes.users")

class UserSyncRequest(BaseModel):
    uid: str = Field(..., description="Firebase Auth UID")
    name: str = Field(..., description="Display Name")
    email: EmailStr = Field(..., description="Email Address")
    photo_url: Optional[str] = Field(None, description="Profile Image URL")

@router.post("")
def sync_user(request: UserSyncRequest):
    """
    Saves or updates a Firebase authenticated user record in MongoDB.
    """
    try:
        users_coll = get_users_collection()
        user_doc = {
            "uid": request.uid,
            "user_id": request.uid, # Map to user_id to maintain compatibility with legacy routes
            "name": request.name,
            "email": request.email,
            "photo_url": request.photo_url,
            "created_at": datetime.utcnow()
        }
        
        # Check if user already exists
        existing = users_coll.find_one({"uid": request.uid})
        if existing:
            # Update fields but preserve created_at
            users_coll.update_one(
                {"uid": request.uid},
                {"$set": {
                    "name": request.name,
                    "email": request.email,
                    "photo_url": request.photo_url
                }}
            )
            user_doc["created_at"] = existing.get("created_at")
            user_doc["_id"] = str(existing.get("_id"))
        else:
            result = users_coll.insert_one(user_doc)
            user_doc["_id"] = str(result.inserted_id)
            
        # Convert datetime for JSON serialization
        if hasattr(user_doc["created_at"], "isoformat"):
            user_doc["created_at"] = user_doc["created_at"].isoformat()
            
        return user_doc
    except Exception as e:
        logger.error(f"Failed to sync user: {e}")
        raise HTTPException(status_code=500, detail=f"Failed to sync user: {str(e)}")

@router.get("/{uid}")
def get_user_by_uid(uid: str = Path(..., description="Firebase Auth UID")):
    try:
        users_coll = get_users_collection()
        doc = users_coll.find_one({"uid": uid})
        if not doc:
            # Try finding by user_id to stay compatible with seed personas
            doc = users_coll.find_one({"user_id": uid})
            if not doc:
                raise HTTPException(status_code=404, detail="User not found")
                
        doc["_id"] = str(doc["_id"])
        if "created_at" in doc and hasattr(doc["created_at"], "isoformat"):
            doc["created_at"] = doc["created_at"].isoformat()
            
        return doc
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to fetch user: {str(e)}")
