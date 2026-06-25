import logging
from typing import List, Dict, Any
from datetime import datetime

logger = logging.getLogger("sbi_lifepulse.agents.budget")

class BudgetWellnessAgent:
    """
    Programmatically calculates financial wellness metrics based on transaction history:
    Monthly spending, Savings ratio, Emergency fund score, and overall Financial wellness score.
    """

    def analyze(self, transactions: List[Dict[str, Any]]) -> Dict[str, Any]:
        if not transactions:
            return {
                "financial_score": 50,
                "savings_rate": 0,
                "monthly_expense": 0,
                "emergency_fund_score": 0
            }

        total_income = 0.0
        total_expense = 0.0
        
        # Determine the number of unique months in the transaction history
        dates = []
        for tx in transactions:
            amount = float(tx.get("amount", 0))
            tx_type = tx.get("type", "").lower()
            
            if tx_type == "income" or tx.get("category") == "Salary":
                total_income += amount
            else:
                total_expense += amount

            tx_date = tx.get("date")
            if isinstance(tx_date, str):
                try:
                    # parse iso date
                    tx_date = datetime.fromisoformat(tx_date.replace("Z", "+00:00"))
                except ValueError:
                    pass
            
            if isinstance(tx_date, datetime):
                dates.append(tx_date)

        # Calculate time span in months
        if dates:
            min_date = min(dates)
            max_date = max(dates)
            # Difference in months
            months_diff = (max_date.year - min_date.year) * 12 + (max_date.month - min_date.month) + 1
            num_months = max(1, months_diff)
        else:
            num_months = 12 # Default to 12 if no dates are parseable

        # Monthly metrics
        monthly_expense = round(total_expense / num_months, 2)
        monthly_income = round(total_income / num_months, 2)

        # Savings rate
        savings = total_income - total_expense
        savings_rate = 0
        if total_income > 0:
            savings_rate = max(0, int((savings / total_income) * 100))

        # Emergency fund score (ideally 3 to 6 months of expenses saved)
        # If savings is positive, let's see how many months of expenses it covers.
        months_covered = 0.0
        if monthly_expense > 0 and savings > 0:
            months_covered = savings / monthly_expense
        
        # Let's say 6 months covered gives a score of 100
        emergency_fund_score = min(100, int((months_covered / 6.0) * 100)) if months_covered > 0 else 0

        # Financial Wellness Score calculation:
        # 40% based on savings rate (target 30%+)
        # 40% based on emergency fund score
        # 20% based on basic expense-to-income ratio stability
        savings_score_component = min(100, int((savings_rate / 30.0) * 100))
        expense_ratio_score = 100
        if monthly_income > 0:
            expense_ratio = monthly_expense / monthly_income
            if expense_ratio > 0.9:
                expense_ratio_score = 30
            elif expense_ratio > 0.7:
                expense_ratio_score = 60
            elif expense_ratio > 0.5:
                expense_ratio_score = 80

        financial_score = int(
            (0.4 * savings_score_component) + 
            (0.4 * emergency_fund_score) + 
            (0.2 * expense_ratio_score)
        )
        # Clip financial score between 10 and 100
        financial_score = min(100, max(10, financial_score))

        return {
            "financial_score": financial_score,
            "savings_rate": savings_rate,
            "monthly_expense": int(monthly_expense),
            "emergency_fund_score": emergency_fund_score
        }
