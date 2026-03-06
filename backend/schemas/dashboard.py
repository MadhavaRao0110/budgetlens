# FILE: backend/schemas/dashboard.py
from pydantic import BaseModel
from typing import List


class SummaryResponse(BaseModel):
    total_income: float
    total_expenses: float
    net_savings: float
    savings_rate: float


class CategorySpend(BaseModel):
    category: str
    total: float


class ByCategoryResponse(BaseModel):
    data: List[CategorySpend]


class MonthlyTrendItem(BaseModel):
    month: str
    income: float
    expenses: float


class MonthlyTrendResponse(BaseModel):
    data: List[MonthlyTrendItem]


class DailySpendItem(BaseModel):
    day: str
    amount: float


class DailySpendResponse(BaseModel):
    data: List[DailySpendItem]
