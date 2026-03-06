# FILE: backend/routers/chat.py
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from datetime import date
from typing import List

from database import get_db
from core.auth import get_current_user
from models.user import User
from models.chat_message import ChatMessage
from schemas.chat import ChatRequest, ChatMessageOut, ChatHistoryResponse
from services.context_builder import build_spending_context
from services.groq_client import get_groq_response

router = APIRouter()


@router.post("", response_model=ChatMessageOut, status_code=status.HTTP_201_CREATED)
def send_message(
    payload: ChatRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    today = date.today()
    month = payload.month or today.month
    year = payload.year or today.year

    # Build spending context from DB
    spending_context = build_spending_context(current_user.id, month, year, db)

    # Fetch last 10 messages for conversation history
    history_rows = (
        db.query(ChatMessage)
        .filter(ChatMessage.user_id == current_user.id)
        .order_by(ChatMessage.created_at.desc())
        .limit(10)
        .all()
    )
    conversation_history = [
        {"role": msg.role, "content": msg.content}
        for msg in reversed(history_rows)
    ]

    # Add the new user message to history before sending
    conversation_history.append({"role": "user", "content": payload.message})

    # Call Groq
    try:
        ai_reply = get_groq_response(spending_context, conversation_history)
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail=f"Groq API error: {str(e)}",
        )

    # Persist both user message and assistant reply
    user_msg = ChatMessage(
        user_id=current_user.id,
        role="user",
        content=payload.message,
    )
    assistant_msg = ChatMessage(
        user_id=current_user.id,
        role="assistant",
        content=ai_reply,
    )
    db.add(user_msg)
    db.add(assistant_msg)
    db.commit()
    db.refresh(assistant_msg)

    return assistant_msg


@router.get("/history", response_model=ChatHistoryResponse)
def get_chat_history(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    messages = (
        db.query(ChatMessage)
        .filter(ChatMessage.user_id == current_user.id)
        .order_by(ChatMessage.created_at.asc())
        .all()
    )
    return ChatHistoryResponse(data=messages)
