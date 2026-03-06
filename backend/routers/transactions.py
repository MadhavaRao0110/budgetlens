# FILE: backend/routers/transactions.py
from fastapi import APIRouter, Depends, Query, HTTPException, status
from sqlalchemy.orm import Session
from sqlalchemy import extract
from typing import List, Optional
from datetime import date

from database import get_db
from core.auth import get_current_user
from models.user import User
from models.transaction import Transaction
from schemas.transaction import TransactionOut, TransactionCreate, TransactionUpdate

router = APIRouter()


@router.get("", response_model=List[TransactionOut])
def list_transactions(
    month: Optional[int] = Query(default=None),
    year: Optional[int] = Query(default=None),
    category: Optional[str] = Query(default=None),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    today = date.today()
    target_month = month or today.month
    target_year = year or today.year

    query = db.query(Transaction).filter(
        Transaction.user_id == current_user.id,
        extract("month", Transaction.date) == target_month,
        extract("year", Transaction.date) == target_year,
    )
    if category:
        query = query.filter(Transaction.category == category)

    return query.order_by(Transaction.date.desc()).all()


@router.post("", response_model=TransactionOut, status_code=status.HTTP_201_CREATED)
def create_transaction(
    payload: TransactionCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    if payload.type not in ("debit", "credit"):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Type must be 'debit' or 'credit'.",
        )
    txn = Transaction(
        user_id=current_user.id,
        statement_id=None,
        date=payload.date,
        description=payload.description,
        amount=payload.amount,
        type=payload.type,
        category=payload.category,
    )
    db.add(txn)
    db.commit()
    db.refresh(txn)
    return txn


@router.patch("/{transaction_id}", response_model=TransactionOut)
def update_transaction(
    transaction_id: int,
    payload: TransactionUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    txn = (
        db.query(Transaction)
        .filter(
            Transaction.id == transaction_id,
            Transaction.user_id == current_user.id,
        )
        .first()
    )
    if not txn:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Transaction not found.")

    if payload.date is not None:
        txn.date = payload.date
    if payload.description is not None:
        txn.description = payload.description
    if payload.amount is not None:
        txn.amount = payload.amount
    if payload.type is not None:
        if payload.type not in ("debit", "credit"):
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Type must be 'debit' or 'credit'.",
            )
        txn.type = payload.type
    if payload.category is not None:
        txn.category = payload.category

    db.commit()
    db.refresh(txn)
    return txn


@router.delete("/{transaction_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_transaction(
    transaction_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    txn = (
        db.query(Transaction)
        .filter(
            Transaction.id == transaction_id,
            Transaction.user_id == current_user.id,
        )
        .first()
    )
    if not txn:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Transaction not found.")

    db.delete(txn)
    db.commit()
