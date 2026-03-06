Here is the complete ready-to-copy README.md content:

# BudgetLens — AI-Powered Personal Finance Tracker

BudgetLens is a full-stack personal finance tracker that helps you upload bank statements, visualize spending patterns, set budget goals, and get AI-driven financial insights through a conversational assistant.

---

## Tech Stack

| Layer      | Technology                                    |
| ---------- | --------------------------------------------- |
| Backend    | FastAPI, SQLAlchemy 2.0, Alembic, Pydantic v2 |
| Auth       | JWT (python-jose), bcrypt (passlib)           |
| Database   | SQLite (dev), PostgreSQL-ready via Alembic    |
| AI         | Groq API · llama-3.3-70b                      |
| Frontend   | React 18 + Vite 5                             |
| Styling    | Styled Components + Bootstrap 5               |
| Charts     | Recharts                                      |
| Icons      | React Icons (Feather)                         |
| Deployment | Docker + Docker Compose + Nginx               |

---

## Features

- **CSV Upload** — Upload bank statements from HDFC, SBI, ICICI, Axis and 50+ formats with auto column detection
- **Auto Categorization** — Automatically classifies transactions into 20+ categories (Groceries, Transport, Health, etc.)
- **Dashboard** — Spending by category (Pie), monthly income vs expenses (Bar), daily spend trend (Line)
- **Budget Goals** — Set monthly spending limits per category with real-time progress bars
- **Transactions** — Filter, add, edit, delete, and re-categorize transactions manually
- **AI Assistant** — Floating chat widget powered by Groq llama-3.3-70b with month/year context selector
- **Authentication** — JWT-based register/login with protected routes and persistent sessions

---

## Project Structure

```markdown
budgetlens/
├── backend/
│ ├── alembic/ # Database migrations
│ ├── core/ # Auth utilities
│ ├── models/ # SQLAlchemy models
│ ├── routers/ # FastAPI route handlers
│ ├── schemas/ # Pydantic schemas
│ ├── services/ # CSV parser, categorizer, AI chat
│ ├── main.py # FastAPI app entry point
│ └── requirements.txt
├── frontend/
│ ├── src/
│ │ ├── components/ # Reusable UI components
│ │ ├── context/ # React Context (Auth, Filter, Toast)
│ │ ├── pages/ # Dashboard, Transactions, Goals
│ │ └── services/ # Axios API client
│ └── package.json
├── docker-compose.yml
└── README.md
```

---

## Getting Started

### Prerequisites

- Python 3.11+
- Node.js 20+
- Groq API Key — get free at [console.groq.com](https://console.groq.com)

---

### Backend Setup

```bash
cd backend
python -m venv venv

# Windows
venv\Scripts\activate

# Mac/Linux
source venv/bin/activate

pip install -r requirements.txt
alembic upgrade head
uvicorn main:app --reload --port 8000
```

Backend runs at `http://localhost:8000`
API docs available at `http://localhost:8000/docs`

---

### Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

Frontend runs at `http://localhost:5173`

---

### Environment Variables

Create a `.env` file inside the `backend/` folder:

```env
DATABASE_URL=sqlite:///./budgetlens.db
SECRET_KEY=your-secret-key-here
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=1440
GROQ_API_KEY=your-groq-api-key-here
```

To generate a secure SECRET_KEY:

```bash
python -c "import secrets; print(secrets.token_hex(32))"
```

---

## Supported Bank CSV Formats

| Bank  | Column Format                                                 |
| ----- | ------------------------------------------------------------- |
| HDFC  | Date, Narration, Withdrawal Amt, Deposit Amt, Balance         |
| SBI   | Txn Date, Remarks, Debit Amount, Credit Amount, Balance       |
| ICICI | Transaction Date, Transaction Details, DR, CR, Balance        |
| Axis  | Transaction Date, Particulars, Withdrawals, Deposits, Balance |

Any CSV with Date and Description columns (under any alias) is supported.

---

## API Endpoints

| Method | Endpoint                   | Description                    |
| ------ | -------------------------- | ------------------------------ |
| POST   | `/auth/register`           | Register new user              |
| POST   | `/auth/login`              | Login and receive JWT          |
| POST   | `/statements/upload`       | Upload bank CSV                |
| GET    | `/transactions`            | List transactions with filters |
| POST   | `/transactions`            | Add manual transaction         |
| PATCH  | `/transactions/{id}`       | Update transaction             |
| DELETE | `/transactions/{id}`       | Delete transaction             |
| GET    | `/dashboard/summary`       | Income, expenses, savings      |
| GET    | `/dashboard/by-category`   | Spending by category           |
| GET    | `/dashboard/monthly-trend` | Monthly income vs expenses     |
| GET    | `/dashboard/daily-spend`   | Daily spending trend           |
| GET    | `/goals`                   | List budget goals              |
| POST   | `/goals`                   | Create budget goal             |
| DELETE | `/goals/{id}`              | Delete budget goal             |
| POST   | `/chat`                    | Send message to AI assistant   |
| GET    | `/chat/history`            | Load chat history              |

---

## License

MIT License — free to use and modify.
