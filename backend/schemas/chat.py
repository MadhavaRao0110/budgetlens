# FILE: backend/schemas/chat.py
from pydantic import BaseModel
from datetime import datetime
from typing import List


class ChatRequest(BaseModel):
    message: str
    month: int | None = None
    year: int | None = None


class ChatMessageOut(BaseModel):
    id: int
    role: str
    content: str
    created_at: datetime

    model_config = {"from_attributes": True}


class ChatHistoryResponse(BaseModel):
    data: List[ChatMessageOut]
