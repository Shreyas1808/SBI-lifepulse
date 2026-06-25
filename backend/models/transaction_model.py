from pydantic import BaseModel, Field
from enum import Enum
from typing import Optional
from datetime import datetime

class TransactionCategory(str, Enum):
    SALARY = "Salary"
    GROCERIES = "Groceries"
    TRAVEL = "Travel"
    ENTERTAINMENT = "Entertainment"
    INSURANCE = "Insurance"
    MEDICAL = "Medical"
    JEWELLERY = "Jewellery"
    EDUCATION = "Education"
    SHOPPING = "Shopping"
    UTILITIES = "Utilities"
    HOUSING = "Housing"
    TRANSPORTATION = "Transportation"

class TransactionType(str, Enum):
    INCOME = "income"
    EXPENSE = "expense"

class TransactionBase(BaseModel):
    user_id: str = Field(..., description="The user to whom this transaction belongs")
    date: datetime = Field(..., description="Date of the transaction")
    category: TransactionCategory = Field(..., description="Category of the transaction")
    amount: float = Field(..., gt=0, description="Amount of the transaction")
    type: TransactionType = Field(..., description="Income or expense")
    description: str = Field(..., description="Short transaction description")

class TransactionCreate(TransactionBase):
    pass

class TransactionResponse(TransactionBase):
    id: Optional[str] = Field(None, alias="_id", description="MongoDB Document ID")

    model_config = {
        "populate_by_name": True,
        "json_schema_extra": {
            "example": {
                "user_id": "user_101",
                "date": "2026-06-23T10:00:00",
                "category": "Groceries",
                "amount": 2500.0,
                "type": "expense",
                "description": "Weekly grocery purchase at Spencer's"
            }
        }
    }
