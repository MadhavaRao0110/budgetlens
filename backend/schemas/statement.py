# FILE: backend/schemas/statement.py
from pydantic import BaseModel
from datetime import datetime


class StatementOut(BaseModel):
    id: int
    name: str
    month: int
    year: int
    uploaded_at: datetime

    model_config = {"from_attributes": True}
