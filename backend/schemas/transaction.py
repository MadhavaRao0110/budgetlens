# FILE: backend/schemas/transaction.py
from pydantic import BaseModel
from datetime import date as DateType
from typing import Optional


class TransactionCreate(BaseModel):
    date: DateType
    description: str
    amount: float
    type: str
    category: str = "Uncategorized"


class TransactionUpdate(BaseModel):
    date: Optional[DateType] = None
    description: Optional[str] = None
    amount: Optional[float] = None
    type: Optional[str] = None
    category: Optional[str] = None


class TransactionOut(BaseModel):
    id: int
    date: DateType
    description: str
    amount: float
    type: str
    category: str
    statement_id: Optional[int] = None

    model_config = {"from_attributes": True}
