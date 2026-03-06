# FILE: backend/routers/dashboard.py
from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from sqlalchemy import func, extract
from datetime import date
from calendar import month_abbr

from database import get_db
from core.auth import get_current_user
from models.user import User
from models.transaction import Transaction
from schemas.dashboard import (
    SummaryResponse,
    ByCategoryResponse,
    CategorySpend,
    MonthlyTrendResponse,
    MonthlyTrendItem,
    DailySpendResponse,
    DailySpendItem,
)

router = APIRouter()


def _get_month_year(
    month: int = Query(default=None),
    year: int = Query(default=None),
):
    today = date.today()
    return month or today.month, year or today.year


@router.get("/summary", response_model=SummaryResponse)
def get_summary(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
    filters: tuple = Depends(_get_month_year),
):
    month, year = filters

    rows = (
        db.query(Transaction)
        .filter(
            Transaction.user_id == current_user.id,
            extract("month", Transaction.date) == month,
            extract("year", Transaction.date) == year,
        )
        .all()
    )

    total_income = sum(float(t.amount) for t in rows if t.type == "credit")
    total_expenses = sum(float(t.amount) for t in rows if t.type == "debit")
    net_savings = total_income - total_expenses
    savings_rate = round((net_savings / total_income * 100), 2) if total_income > 0 else 0.0

    return SummaryResponse(
        total_income=total_income,
        total_expenses=total_expenses,
        net_savings=net_savings,
        savings_rate=savings_rate,
    )


@router.get("/by-category", response_model=ByCategoryResponse)
def get_by_category(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
    filters: tuple = Depends(_get_month_year),
):
    month, year = filters

    rows = (
        db.query(Transaction.category, func.sum(Transaction.amount).label("total"))
        .filter(
            Transaction.user_id == current_user.id,
            Transaction.type == "debit",
            extract("month", Transaction.date) == month,
            extract("year", Transaction.date) == year,
        )
        .group_by(Transaction.category)
        .order_by(func.sum(Transaction.amount).desc())
        .all()
    )

    return ByCategoryResponse(
        data=[CategorySpend(category=r.category, total=float(r.total)) for r in rows]
    )


@router.get("/monthly-trend", response_model=MonthlyTrendResponse)
def get_monthly_trend(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
    year: int = Query(default=None),
):
    target_year = year or date.today().year

    rows = (
        db.query(
            extract("month", Transaction.date).label("month"),
            Transaction.type,
            func.sum(Transaction.amount).label("total"),
        )
        .filter(
            Transaction.user_id == current_user.id,
            extract("year", Transaction.date) == target_year,
        )
        .group_by(extract("month", Transaction.date), Transaction.type)
        .order_by(extract("month", Transaction.date))
        .all()
    )

    # Build a dict: {month_num: {income: x, expenses: y}}
    trend: dict = {}
    for r in rows:
        m = int(r.month)
        if m not in trend:
            trend[m] = {"income": 0.0, "expenses": 0.0}
        if r.type == "credit":
            trend[m]["income"] = float(r.total)
        else:
            trend[m]["expenses"] = float(r.total)

    data = [
        MonthlyTrendItem(
            month=month_abbr[m],
            income=v["income"],
            expenses=v["expenses"],
        )
        for m, v in sorted(trend.items())
    ]

    return MonthlyTrendResponse(data=data)


@router.get("/daily-spend", response_model=DailySpendResponse)
def get_daily_spend(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
    filters: tuple = Depends(_get_month_year),
):
    month, year = filters

    rows = (
        db.query(
            Transaction.date.label("day"),
            func.sum(Transaction.amount).label("total"),
        )
        .filter(
            Transaction.user_id == current_user.id,
            Transaction.type == "debit",
            extract("month", Transaction.date) == month,
            extract("year", Transaction.date) == year,
        )
        .group_by(Transaction.date)
        .order_by(Transaction.date)
        .all()
    )

    return DailySpendResponse(
        data=[
            DailySpendItem(day=str(r.day), amount=float(r.total))
            for r in rows
        ]
    )
