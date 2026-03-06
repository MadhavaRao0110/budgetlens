# FILE: backend/routers/statements.py
from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Form, status
from sqlalchemy.orm import Session
from typing import List

from database import get_db
from core.auth import get_current_user
from models.user import User
from models.statement import Statement
from models.transaction import Transaction
from schemas.statement import StatementOut
from services.csv_parser import parse_csv

router = APIRouter()


@router.post("/upload", response_model=StatementOut, status_code=status.HTTP_201_CREATED)
async def upload_statement(
    file: UploadFile = File(...),
    name: str = Form(...),
    month: int = Form(...),
    year: int = Form(...),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    if not file.filename.endswith(".csv"):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Only CSV files are supported.",
        )

    file_bytes = await file.read()

    try:
        parsed_transactions = parse_csv(file_bytes)
    except ValueError as e:
        raise HTTPException(status_code=status.HTTP_422_UNPROCESSABLE_ENTITY, detail=str(e))

    if not parsed_transactions:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail="No valid transactions found in the uploaded CSV.",
        )

    statement = Statement(
        user_id=current_user.id,
        name=name,
        month=month,
        year=year,
    )
    db.add(statement)
    db.flush()  # get statement.id before committing

    transaction_rows = [
        Transaction(
            statement_id=statement.id,
            user_id=current_user.id,
            date=txn["date"],
            description=txn["description"],
            amount=txn["amount"],
            type=txn["type"],
            category=txn["category"],
        )
        for txn in parsed_transactions
    ]

    db.bulk_save_objects(transaction_rows)
    db.commit()
    db.refresh(statement)

    return statement


@router.get("", response_model=List[StatementOut])
def list_statements(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return (
        db.query(Statement)
        .filter(Statement.user_id == current_user.id)
        .order_by(Statement.uploaded_at.desc())
        .all()
    )


@router.delete("/{statement_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_statement(
    statement_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    statement = (
        db.query(Statement)
        .filter(Statement.id == statement_id, Statement.user_id == current_user.id)
        .first()
    )
    if not statement:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Statement not found.")

    db.delete(statement)
    db.commit()
