from pydantic import BaseModel, Field
from typing import Optional
from datetime import datetime
from enum import Enum

class NotificationPriority(str, Enum):
    LOW = "low"
    MEDIUM = "medium"
    HIGH = "high"

class NotificationBase(BaseModel):
    user_id: str = Field(..., description="The user to whom this notification is sent")
    title: str = Field(..., description="Notification title")
    message: str = Field(..., description="Detailed message content")
    priority: NotificationPriority = Field(default=NotificationPriority.MEDIUM, description="Priority level")
    timestamp: datetime = Field(default_factory=datetime.utcnow, description="Time of generation")

class NotificationCreate(NotificationBase):
    pass

class NotificationResponse(NotificationBase):
    id: Optional[str] = Field(None, alias="_id", description="MongoDB Document ID")
    is_read: bool = Field(default=False, description="Whether the notification was read")

    model_config = {
        "populate_by_name": True,
        "json_schema_extra": {
            "example": {
                "user_id": "user_101",
                "title": "Investment Alert",
                "message": "Based on your salary hike, we recommend starting a SIP.",
                "priority": "high",
                "timestamp": "2026-06-23T09:45:10",
                "is_read": False
            }
        }
    }
