from fastapi import APIRouter, HTTPException, Query
from typing import List, Optional
from datetime import datetime
from bson import ObjectId
from backend.database.mongodb import get_transactions_collection
from backend.models.transaction_model import TransactionCreate, TransactionResponse

router = APIRouter(prefix="/api/transactions", tags=["transactions"])

@router.get("", response_model=List[TransactionResponse])
def get_transactions(
    user_id: str = Query(..., description="The ID of the user"),
    limit: int = Query(100, ge=1, le=500, description="Max number of transactions to return")
):
    try:
        tx_collection = get_transactions_collection()
        # Find transactions and sort by date descending
        cursor = tx_collection.find({"user_id": user_id}).sort("date", -1).limit(limit)
        
        transactions = []
        for doc in cursor:
            # Map ObjectId to string
            doc["_id"] = str(doc["_id"])
            transactions.append(doc)
            
        return transactions
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Database query error: {str(e)}")

@router.post("", response_model=TransactionResponse)
def create_transaction(transaction: TransactionCreate):
    try:
        tx_collection = get_transactions_collection()
        tx_dict = transaction.model_dump()
        
        # Insert into MongoDB
        result = tx_collection.insert_one(tx_dict)
        
        # Add the string representation of _id
        tx_dict["_id"] = str(result.inserted_id)
        return tx_dict
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to create transaction: {str(e)}")
