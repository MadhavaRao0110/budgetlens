# FILE: backend/services/categorizer.py

CATEGORY_KEYWORDS = {
    "Groceries": [
        "bigbasket", "dmart", "grofers", "zepto", "blinkit", "supermarket",
        "grocery", "vegetables", "fruits", "milk", "provisions"
    ],
    "Food & Dining": [
        "swiggy", "zomato", "restaurant", "cafe", "hotel", "food", "dining",
        "dominos", "mcdonalds", "kfc", "pizza", "burger", "biryani", "canteen"
    ],
    "Transport": [
        "uber", "ola", "rapido", "petrol", "fuel", "irctc", "railway",
        "metro", "bus", "auto", "cab", "toll", "parking", "fastag"
    ],
    "Rent & Utilities": [
        "rent", "electricity", "water", "gas", "broadband", "internet",
        "wifi", "maintenance", "society", "bescom", "tata power", "airtel",
        "jio", "bsnl", "cylinder"
    ],
    "Shopping": [
        "amazon", "flipkart", "myntra", "meesho", "nykaa", "ajio", "snapdeal",
        "reliance", "shopping", "mall", "store", "retail", "fashion"
    ],
    "Health": [
        "pharmacy", "hospital", "clinic", "apollo", "medplus", "1mg",
        "netmeds", "doctor", "medical", "health", "chemist", "diagnostic",
        "lab", "pathology"
    ],
    "Education": [
        "udemy", "coursera", "school", "college", "fees", "tuition",
        "institute", "academy", "coaching", "books", "stationery"
    ],
    "Income": [
        "salary", "credited", "refund", "cashback", "interest", "dividend",
        "bonus", "incentive", "reimbursement"
    ],
}


def categorize(description: str) -> str:
    lower = description.lower()
    for category, keywords in CATEGORY_KEYWORDS.items():
        for keyword in keywords:
            if keyword in lower:
                return category
    return "Uncategorized"
