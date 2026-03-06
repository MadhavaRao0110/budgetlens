# FILE: backend/services/groq_client.py
from groq import Groq
from core.config import settings

client = Groq(api_key=settings.GROQ_API_KEY)

SYSTEM_PROMPT = """You are BudgetLens AI, a helpful personal finance assistant for Indian users.
You have access to the user's spending summary for the requested month.
Answer questions about their spending habits, savings, and budgeting advice clearly and concisely.
Always refer to amounts in Indian Rupees (₹).
Do not make up transaction details — only use the data provided to you.
Keep responses brief and actionable."""


def get_groq_response(spending_context: str, conversation_history: list[dict]) -> str:
    messages = [
        {"role": "system", "content": f"{SYSTEM_PROMPT}\n\n{spending_context}"},
        *conversation_history,
    ]

    response = client.chat.completions.create(
        model=settings.GROQ_MODEL,
        messages=messages,
        temperature=0.7,
        max_tokens=512,
    )

    return response.choices[0].message.content
