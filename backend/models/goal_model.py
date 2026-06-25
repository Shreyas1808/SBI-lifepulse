from pydantic import BaseModel, Field
from typing import Optional
from datetime import datetime
from enum import Enum

class GoalStatus(str, Enum):
    ACTIVE = "active"
    COMPLETED = "completed"
    PAUSED = "paused"


class GoalBase(BaseModel):
    user_id: str = Field(..., description="The user to whom this financial goal belongs")
    goal_name: str = Field(..., description="Name of the milestone / goal")
    target_amount: float = Field(..., gt=0, description="Target savings or spending threshold")
    current_amount: float = Field(default=0.0, ge=0, description="Currently saved / paid amount")
    deadline: datetime = Field(..., description="Target completion date")
    status: GoalStatus = Field(default=GoalStatus.ACTIVE, description="Current status of the goal")

class GoalCreate(GoalBase):
    pass

class GoalResponse(GoalBase):
    id: Optional[str] = Field(None, alias="_id", description="MongoDB Document ID")

    model_config = {
        "populate_by_name": True,
        "json_schema_extra": {
            "example": {
                "user_id": "user_101",
                "goal_name": "Buy New Home",
                "target_amount": 5000000.0,
                "current_amount": 1200000.0,
                "deadline": "2030-12-31T00:00:00",
                "status": "active"
            }
        }
    }
