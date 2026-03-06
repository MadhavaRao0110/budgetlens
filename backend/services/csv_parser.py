# FILE: backend/services/csv_parser.py
import pandas as pd
from io import BytesIO
from datetime import datetime
from typing import Optional
from services.categorizer import categorize


COLUMN_ALIASES = {
    "date": [
        "date", "txn date", "transaction date", "value date",
        "posted date", "trans date", "entry date", "booking date",
    ],
    "description": [
        "description", "narration", "particulars", "remarks",
        "transaction details", "details", "transaction remarks",
        "memo", "note", "notes", "narrative", "reference",
        "chq / ref number", "ref no", "beneficiary name",
        "transaction description",
    ],
    "debit": [
        "debit", "withdrawal", "withdrawals",               # ← plural added
        "dr", "debit amount", "withdrawal amount",
        "amount debited", "debit(inr)", "withdrawal(inr)",
        "debit amt", "withdrawl amount", "paid out",
        "debit amt(inr)", "withdrawal amt",
    ],
    "credit": [
        "credit", "deposit", "deposits",                    # ← plural added
        "cr", "credit amount", "deposit amount",
        "amount credited", "credit(inr)", "deposit(inr)",
        "credit amt", "paid in", "credit amt(inr)",
        "deposit amt",
    ],
    "balance": [
        "balance", "closing balance", "running balance",
        "available balance", "bal", "net balance",
    ],
}


def _normalize_columns(df: pd.DataFrame) -> Optional[dict]:
    lower_cols = {col.lower().strip(): col for col in df.columns}
    mapping = {}
    for standard, aliases in COLUMN_ALIASES.items():
        for alias in aliases:
            if alias in lower_cols:
                mapping[standard] = lower_cols[alias]
                break
    if "date" not in mapping or "description" not in mapping:
        return None
    return mapping


def _parse_amount(value) -> float:
    if pd.isna(value) or str(value).strip() == "":
        return 0.0
    cleaned = str(value).replace(",", "").replace("₹", "").strip()
    try:
        return abs(float(cleaned))          # ← abs() handles negative values
    except ValueError:
        return 0.0


def _parse_date(value: str) -> Optional[datetime.date]:
    formats = [
        "%d/%m/%Y", "%d-%m-%Y", "%Y-%m-%d",
        "%d/%m/%y", "%d-%m-%y", "%m/%d/%Y",
        "%d %b %Y", "%d-%b-%Y", "%d %B %Y",
        "%b %d %Y", "%B %d %Y", "%Y.%m.%d",
    ]
    value = str(value).strip()
    for fmt in formats:
        try:
            return datetime.strptime(value, fmt).date()
        except ValueError:
            continue
    return None


def _find_header_row(raw_df: pd.DataFrame) -> int:
    date_aliases = COLUMN_ALIASES["date"]
    for i, row in raw_df.iterrows():
        row_lower = [str(v).lower().strip() for v in row.values]
        for alias in date_aliases:
            if alias in row_lower:
                return i
    return 0


def parse_csv(file_bytes: bytes) -> list[dict]:
    raw = pd.read_csv(BytesIO(file_bytes), header=None, dtype=str)
    header_row = _find_header_row(raw)

    df = pd.read_csv(BytesIO(file_bytes), header=header_row, dtype=str)
    df.columns = [str(c).strip() for c in df.columns]
    df = df.dropna(how="all")

    mapping = _normalize_columns(df)

    if mapping is None:
        found_cols = ", ".join(f'"{c}"' for c in df.columns.tolist())
        raise ValueError(
            f"Could not detect the required columns (Date and Description) in your CSV. "
            f"Columns found in your file: {found_cols}. "
            f"Expected column names include: "
            f"Date → {', '.join(COLUMN_ALIASES['date'][:4])}; "
            f"Description → {', '.join(COLUMN_ALIASES['description'][:4])}; "
            f"Debit → {', '.join(COLUMN_ALIASES['debit'][:4])}; "
            f"Credit → {', '.join(COLUMN_ALIASES['credit'][:4])}."
        )

    transactions = []

    for _, row in df.iterrows():
        date_val = row.get(mapping["date"], "")
        desc_val = str(row.get(mapping["description"], "")).strip()

        parsed_date = _parse_date(date_val)
        if parsed_date is None or not desc_val:
            continue

        debit_col = mapping.get("debit")
        credit_col = mapping.get("credit")

        debit_amount = _parse_amount(row[debit_col]) if debit_col else 0.0
        credit_amount = _parse_amount(row[credit_col]) if credit_col else 0.0

        if debit_amount > 0:
            txn_type = "debit"
            amount = debit_amount
        elif credit_amount > 0:
            txn_type = "credit"
            amount = credit_amount
        else:
            continue

        category = categorize(desc_val)

        transactions.append({
            "date": parsed_date,
            "description": desc_val,
            "amount": amount,
            "type": txn_type,
            "category": category,
        })

    return transactions
