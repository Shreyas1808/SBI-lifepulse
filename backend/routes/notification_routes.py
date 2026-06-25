from fastapi import APIRouter, HTTPException, Query, Path
from typing import List, Optional, Any
from bson import ObjectId
from backend.database.mongodb import get_notifications_collection
from backend.models.notification_model import NotificationResponse, NotificationCreate

router = APIRouter(prefix="/api/notifications", tags=["notifications"])

@router.get("", response_model=List[NotificationResponse])
def get_notifications(user_id: str = Query(..., description="The user ID")):
    try:
        notifications_coll = get_notifications_collection()
        cursor = notifications_coll.find({"user_id": user_id}).sort("timestamp", -1)
        
        notifications = []
        for doc in cursor:
            doc["_id"] = str(doc["_id"])
            notifications.append(doc)
        return notifications
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to fetch notifications: {str(e)}")

@router.post("", response_model=NotificationResponse)
def create_notification(notification: NotificationCreate):
    try:
        notifications_coll = get_notifications_collection()
        notif_dict = notification.model_dump()
        notif_dict["is_read"] = False
        
        result = notifications_coll.insert_one(notif_dict)
        notif_dict["_id"] = str(result.inserted_id)
        return notif_dict
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to create notification: {str(e)}")

@router.put("/{notification_id}/read")
def mark_notification_as_read(notification_id: str = Path(..., description="The notification ID to mark as read")):
    try:
        notifications_coll = get_notifications_collection()
        result = notifications_coll.update_one(
            {"_id": ObjectId(notification_id)},
            {"$set": {"is_read": True}}
        )
        if result.matched_count == 0:
            raise HTTPException(status_code=404, detail="Notification not found")
        return {"status": "success", "message": "Notification marked as read"}
    except Exception as e:
        if isinstance(e, HTTPException):
            raise e
        raise HTTPException(status_code=500, detail=f"Error updating notification: {str(e)}")

@router.put("/{id}", response_model=NotificationResponse)
def update_notification(
    id: str = Path(..., description="The ID of the notification to update"),
    is_read: Optional[bool] = Query(None, description="Read status toggle"),
    body: Optional[NotificationCreate] = None
):
    try:
        notifications_coll = get_notifications_collection()
        if not ObjectId.is_valid(id):
            raise HTTPException(status_code=400, detail="Invalid ID format")
            
        update_fields = {}
        if is_read is not None:
            update_fields["is_read"] = is_read
            
        if body:
            notif_dict = body.model_dump()
            for k, v in notif_dict.items():
                if k not in ["_id", "id", "user_id"]:
                    update_fields[k] = v
                    
        if not update_fields:
            update_fields["is_read"] = True
            
        result = notifications_coll.update_one(
            {"_id": ObjectId(id)},
            {"$set": update_fields}
        )
        if result.matched_count == 0:
            raise HTTPException(status_code=404, detail="Notification not found")
            
        updated = notifications_coll.find_one({"_id": ObjectId(id)})
        updated["_id"] = str(updated["_id"])
        return updated
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to update notification: {str(e)}")

@router.delete("/{id}")
def delete_notification(id: str = Path(..., description="The ID of the notification to delete")):
    try:
        notifications_coll = get_notifications_collection()
        if not ObjectId.is_valid(id):
            raise HTTPException(status_code=400, detail="Invalid ID format")
            
        result = notifications_coll.delete_one({"_id": ObjectId(id)})
        if result.deleted_count == 0:
            raise HTTPException(status_code=404, detail="Notification not found")
            
        return {"status": "success", "message": "Notification deleted successfully"}
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to delete notification: {str(e)}")

