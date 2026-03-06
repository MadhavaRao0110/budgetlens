# FILE: backend/routers/goals.py
from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.orm import Session
from typing import List
from datetime import date

from database import get_db
from core.auth import get_current_user
from models.user import User
from models.budget_goal import BudgetGoal
from schemas.goal import GoalCreate, GoalUpdate, GoalOut

router = APIRouter()


@router.get("", response_model=List[GoalOut])
def list_goals(
    month: int = Query(default=None),
    year: int = Query(default=None),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    today = date.today()
    target_month = month or today.month
    target_year = year or today.year

    return (
        db.query(BudgetGoal)
        .filter(
            BudgetGoal.user_id == current_user.id,
            BudgetGoal.month == target_month,
            BudgetGoal.year == target_year,
        )
        .all()
    )


@router.post("", response_model=GoalOut, status_code=status.HTTP_201_CREATED)
def create_goal(
    payload: GoalCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    existing = (
        db.query(BudgetGoal)
        .filter(
            BudgetGoal.user_id == current_user.id,
            BudgetGoal.category == payload.category,
            BudgetGoal.month == payload.month,
            BudgetGoal.year == payload.year,
        )
        .first()
    )
    if existing:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"A goal for '{payload.category}' in {payload.month}/{payload.year} already exists.",
        )

    goal = BudgetGoal(
        user_id=current_user.id,
        category=payload.category,
        monthly_limit=payload.monthly_limit,
        month=payload.month,
        year=payload.year,
    )
    db.add(goal)
    db.commit()
    db.refresh(goal)
    return goal


@router.put("/{goal_id}", response_model=GoalOut)
def update_goal(
    goal_id: int,
    payload: GoalUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    goal = (
        db.query(BudgetGoal)
        .filter(BudgetGoal.id == goal_id, BudgetGoal.user_id == current_user.id)
        .first()
    )
    if not goal:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Goal not found.")

    goal.monthly_limit = payload.monthly_limit
    db.commit()
    db.refresh(goal)
    return goal


@router.delete("/{goal_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_goal(
    goal_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    goal = (
        db.query(BudgetGoal)
        .filter(BudgetGoal.id == goal_id, BudgetGoal.user_id == current_user.id)
        .first()
    )
    if not goal:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Goal not found.")

    db.delete(goal)
    db.commit()
