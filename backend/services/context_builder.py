# FILE: backend/services/context_builder.py
from sqlalchemy.orm import Session
from sqlalchemy import func, extract
from datetime import date
from models.transaction import Transaction


def build_spending_context(user_id: int, month: int, year: int, db: Session) -> str:
    rows = (
        db.query(Transaction.category, func.sum(Transaction.amount).label("total"))
        .filter(
            Transaction.user_id == user_id,
            Transaction.type == "debit",
            extract("month", Transaction.date) == month,
            extract("year", Transaction.date) == year,
        )
        .group_by(Transaction.category)
        .order_by(func.sum(Transaction.amount).desc())
        .all()
    )

    income_row = (
        db.query(func.sum(Transaction.amount).label("total"))
        .filter(
            Transaction.user_id == user_id,
            Transaction.type == "credit",
            extract("month", Transaction.date) == month,
            extract("year", Transaction.date) == year,
        )
        .scalar()
    )

    total_income = float(income_row or 0)
    total_expenses = sum(float(r.total) for r in rows)
    net_savings = total_income - total_expenses

    month_name = date(year, month, 1).strftime("%B %Y")

    lines = [
        f"The user's financial summary for {month_name}:",
        f"- Total Income: ₹{total_income:,.2f}",
        f"- Total Expenses: ₹{total_expenses:,.2f}",
        f"- Net Savings: ₹{net_savings:,.2f}",
        "",
        "Spending breakdown by category:",
    ]

    for r in rows:
        lines.append(f"  - {r.category}: ₹{float(r.total):,.2f}")

    return "\n".join(lines)
