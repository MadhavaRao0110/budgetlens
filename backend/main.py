# FILE: backend/main.py
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from routers import auth, statements, transactions, dashboard, goals, chat

app = FastAPI(
    title="BudgetLens API",
    version="1.0.0",
    description="Personal finance dashboard backend",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router,         prefix="/auth",         tags=["Auth"])
app.include_router(statements.router,   prefix="/statements",   tags=["Statements"])
app.include_router(transactions.router, prefix="/transactions", tags=["Transactions"])
app.include_router(dashboard.router,    prefix="/dashboard",    tags=["Dashboard"])
app.include_router(goals.router,        prefix="/goals",        tags=["Goals"])
app.include_router(chat.router,         prefix="/chat",         tags=["Chat"])

@app.get("/", tags=["Health"])
def health_check():
    return {"status": "BudgetLens API is running"}
