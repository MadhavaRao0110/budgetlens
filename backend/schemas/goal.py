# FILE: backend/schemas/goal.py
from pydantic import BaseModel


class GoalCreate(BaseModel):
    category: str
    monthly_limit: float
    month: int
    year: int


class GoalUpdate(BaseModel):
    monthly_limit: float


class GoalOut(BaseModel):
    id: int
    category: str
    monthly_limit: float
    month: int
    year: int

    model_config = {"from_attributes": True}
