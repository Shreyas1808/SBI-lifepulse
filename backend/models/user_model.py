from pydantic import BaseModel, Field, EmailStr
from typing import Optional, List
from datetime import datetime

class UserBase(BaseModel):
    user_id: str = Field(..., description="Unique identifier for the user (e.g. account number or username)")
    name: str = Field(..., description="User's full name")
    email: EmailStr = Field(..., description="User's email address")

class UserCreate(UserBase):
    pass

class UserResponse(UserBase):
    created_at: Optional[datetime] = Field(default_factory=datetime.utcnow)

    model_config = {
        "json_schema_extra": {
            "example": {
                "user_id": "user_101",
                "name": "Aarav Sharma",
                "email": "aarav.sharma@example.com",
                "created_at": "2026-06-23T09:45:10"
            }
        }
    }
