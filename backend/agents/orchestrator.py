import logging
import json
from typing import Dict, Any, List
from datetime import datetime, timedelta
from backend.database.mongodb import (
    get_transactions_collection,
    get_recommendations_collection,
    get_timeline_events_collection,
    get_digital_twins_collection,
    get_goals_collection
)
from backend.services.gemini_service import generate_response
from backend.agents.life_event_agent import LifeEventAgent
from backend.agents.budget_agent import BudgetWellnessAgent
from backend.agents.investment_agent import InvestmentAgent
from backend.agents.insurance_agent import InsuranceAgent

logger = logging.getLogger("sbi_lifepulse.orchestrator")

class FinancialOrchestrator:
    """
    Orchestrates the analysis flow:
    Gets user transaction history -> Life Event Agent -> Budget Agent -> Investment Agent -> Insurance Agent -> Saves Unified Recommendation
    """
    
    def __init__(self):
        self.life_event_agent = LifeEventAgent()
        self.budget_agent = BudgetWellnessAgent()
        self.investment_agent = InvestmentAgent()
        self.insurance_agent = InsuranceAgent()

    def run_for_user(self, user_id: str) -> Dict[str, Any]:
        logger.info(f"Running financial orchestration pipeline for user: {user_id}")
        
        # 1. Fetch user transactions from MongoDB
        tx_collection = get_transactions_collection()
        transactions = list(tx_collection.find({"user_id": user_id}).sort("date", -1))
        
        # Log number of transactions found
        logger.info(f"Fetched {len(transactions)} transactions for user: {user_id}")
        
        # 2. Run Life Event Agent
        life_event = self.life_event_agent.analyze(transactions)
        
        # 3. Run Budget Agent
        budget_analysis = self.budget_agent.analyze(transactions)
        
        # 4. Run Investment Agent (dependent on budget and life event)
        investment_rec = self.investment_agent.analyze(budget_analysis, life_event)
        
        # 5. Run Insurance Agent (dependent on budget and life event)
        insurance_rec = self.insurance_agent.analyze(budget_analysis, life_event)
        
        # 6. Generate Timeline of Events
        timeline = self._generate_timeline(transactions)

        # 7. Build unified recommendation response
        unified_output = {
            "user_id": user_id,
            "timestamp": datetime.utcnow(),
            "life_event": life_event,
            "budget_analysis": budget_analysis,
            "investment_recommendation": investment_rec,
            "insurance_recommendation": insurance_rec,
            "timeline": timeline
        }
        
        # Save to recommendations collection
        try:
            rec_collection = get_recommendations_collection()
            # Upsert so there is only one latest record per user, or insert. Let's do an upsert to keep the latest fresh.
            rec_collection.update_one(
                {"user_id": user_id},
                {"$set": {
                    "timestamp": unified_output["timestamp"],
                    "life_event": unified_output["life_event"],
                    "budget_analysis": unified_output["budget_analysis"],
                    "investment_recommendation": unified_output["investment_recommendation"],
                    "insurance_recommendation": unified_output["insurance_recommendation"],
                    "timeline": unified_output["timeline"]
                }},
                upsert=True
            )
            logger.info(f"Successfully saved unified recommendations for user: {user_id}")
            
            # Sync timeline events and digital twin profiles in MongoDB
            self._sync_timeline_events(user_id, life_event, budget_analysis, investment_rec, insurance_rec, transactions)
            self._sync_digital_twin(user_id, life_event, budget_analysis, investment_rec, insurance_rec, transactions)
            
        except Exception as e:
            logger.error(f"Failed to save recommendation or sync timeline/twin to MongoDB: {e}")
            
        return unified_output

    def _generate_timeline(self, transactions: List[Dict[str, Any]]) -> List[Dict[str, Any]]:
        timeline = []
        if not transactions:
            return timeline
            
        # Sort transactions chronologically to trace salary hikes and other history
        chrono_txs = sorted(
            transactions,
            key=lambda t: t.get("date") if isinstance(t.get("date"), datetime) else datetime.fromisoformat(str(t.get("date")).replace("Z", "+00:00"))
        )
        
        # Track salary changes
        prev_salary = None
        for tx in chrono_txs:
            tx_date = tx.get("date")
            date_str = tx_date.isoformat() if hasattr(tx_date, "isoformat") else str(tx_date)
            category = tx.get("category")
            amount = float(tx.get("amount", 0))
            description = tx.get("description", "").lower()
            
            # Detect Salary Hike
            if category == "Salary" or "salary credit" in description:
                if prev_salary is not None and amount > prev_salary:
                    timeline.append({
                        "date": date_str,
                        "event": f"Salary hike detected (+₹{int(amount - prev_salary):,})",
                        "recommendation": "Start a ₹5,000 SBI Mutual Fund SIP to build wealth with your extra income."
                    })
                prev_salary = amount
                
            # Detect Travel
            if category == "Travel" or "makemytrip" in description or "flight" in description:
                timeline.append({
                    "date": date_str,
                    "event": "Travel detected",
                    "recommendation": "Consider Travel Insurance to protect your bookings against disruptions or medical emergencies."
                })
                
            # Detect Marriage / Large Jewellery
            if category == "Jewellery" or "wedding" in description or "tanishq" in description:
                timeline.append({
                    "date": date_str,
                    "event": "Marriage detected",
                    "recommendation": "Explore Family Health Insurance cover options for your partner."
                })
                
            # Detect Childbirth / Maternity
            if category == "Medical" and ("pediatric" in description or "child" in description or "baby" in description or "maternity" in description):
                timeline.append({
                    "date": date_str,
                    "event": "Child milestone detected",
                    "recommendation": "Explore Children Education Plans to begin secure milestone savings early."
                })

        # Sort timeline by date descending (latest first)
        timeline = sorted(timeline, key=lambda x: x["date"], reverse=True)
        
        # If timeline is empty, populate with a base event
        if not timeline and chrono_txs:
            first_tx = chrono_txs[0]
            tx_date = first_tx.get("date")
            date_str = tx_date.isoformat() if hasattr(tx_date, "isoformat") else str(tx_date)
            timeline.append({
                "date": date_str,
                "event": "SBI LifePulse active",
                "recommendation": "AI monitoring active. Your milestones and transactions are tracked for custom advisor reports."
            })
            
        return timeline

    def _sync_timeline_events(self, user_id: str, life_event: Dict[str, Any], budget_analysis: Dict[str, Any], investment_rec: Dict[str, Any], insurance_rec: Dict[str, Any], transactions: List[Dict[str, Any]]):
        try:
            timeline_coll = get_timeline_events_collection()
            now = datetime.utcnow()
            events = []

            # 1. Base Event
            events.append({
                "user_id": user_id,
                "event_name": "SBI LifePulse Active Monitor",
                "event_type": "Active",
                "recommendation": "AI monitoring active. Your milestones and transactions are tracked for custom advisor reports.",
                "timestamp": now - timedelta(days=5),
                "priority": "Low",
                "agent_source": "Life Event Agent",
                "confidence_score": 1.00
            })

            # 2. Check life event agent milestones
            event_type = life_event.get("event")
            confidence = float(life_event.get("confidence", 0.90))
            
            if event_type == "Salary hike":
                events.append({
                    "user_id": user_id,
                    "event_name": "Salary Hike Detected",
                    "event_type": "Income",
                    "recommendation": investment_rec.get("recommendation", "Start a monthly Mutual Fund SIP."),
                    "timestamp": now,
                    "priority": "High",
                    "agent_source": "Investment Agent",
                    "confidence_score": confidence
                })
            elif event_type == "Travel":
                events.append({
                    "user_id": user_id,
                    "event_name": "Travel Pattern Detected",
                    "event_type": "Travel",
                    "recommendation": "Consider Travel Insurance to protect your bookings against disruptions or medical emergencies.",
                    "timestamp": now,
                    "priority": "Medium",
                    "agent_source": "Insurance Agent",
                    "confidence_score": confidence
                })
            elif event_type == "Marriage":
                events.append({
                    "user_id": user_id,
                    "event_name": "Marriage Milestone Detected",
                    "event_type": "Marriage",
                    "recommendation": "Explore family health protection plans and joint Term Life insurance options.",
                    "timestamp": now,
                    "priority": "High",
                    "agent_source": "Insurance Agent",
                    "confidence_score": confidence
                })
            elif event_type == "Childbirth":
                events.append({
                    "user_id": user_id,
                    "event_name": "Child Milestone Detected",
                    "event_type": "Child",
                    "recommendation": "Review child healthcare coverages and start secure education fee savings early.",
                    "timestamp": now,
                    "priority": "Medium",
                    "agent_source": "Life Event Agent",
                    "confidence_score": confidence
                })

            # 3. Check for specific medical expense increases from transactions list
            medical_expense = sum(float(tx.get("amount", 0)) for tx in transactions if tx.get("category") == "Medical")
            if medical_expense > 15000:
                events.append({
                    "user_id": user_id,
                    "event_name": "Medical Expenses Increasing",
                    "event_type": "Medical",
                    "recommendation": "Explore comprehensive health insurance policies to buffer against medical cost surges.",
                    "timestamp": now,
                    "priority": "High",
                    "agent_source": "Insurance Agent",
                    "confidence_score": 0.88
                })

            # 4. Check budget agent metrics
            savings_rate = budget_analysis.get("savings_rate", 0)
            if savings_rate > 25:
                events.append({
                    "user_id": user_id,
                    "event_name": "Savings Rate Improved",
                    "event_type": "Budget",
                    "recommendation": f"Your savings rate is {savings_rate}%. Increase your Mutual Fund SIP contribution to maximize wealth compounding.",
                    "timestamp": now,
                    "priority": "Medium",
                    "agent_source": "Budget Agent",
                    "confidence_score": 0.94
                })
            elif budget_analysis.get("emergency_fund_score", 100) < 50:
                events.append({
                    "user_id": user_id,
                    "event_name": "Emergency Fund Below Target",
                    "event_type": "Budget",
                    "recommendation": "Allocate ₹5,000 monthly to establish a 6-month expense safety buffer in an SBI Fixed Deposit.",
                    "timestamp": now,
                    "priority": "High",
                    "agent_source": "Budget Agent",
                    "confidence_score": 0.90
                })

            # Save events, avoiding duplicate event names for the same user within the same 12-hour window
            for event in events:
                time_buffer = now - timedelta(hours=12)
                existing = timeline_coll.find_one({
                    "user_id": user_id,
                    "event_name": event["event_name"],
                    "timestamp": {"$gte": time_buffer}
                })
                if not existing:
                    timeline_coll.insert_one(event)
        except Exception as e:
            logger.error(f"Error syncing timeline events: {e}")

    def _sync_digital_twin(self, user_id: str, life_event: Dict[str, Any], budget_analysis: Dict[str, Any], investment_rec: Dict[str, Any], insurance_rec: Dict[str, Any], transactions: List[Dict[str, Any]]):
        try:
            twin_coll = get_digital_twins_collection()
            now = datetime.utcnow()

            # 1. Compute income / expense and time span
            total_income = 0.0
            total_expense = 0.0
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
                        tx_date = datetime.fromisoformat(tx_date.replace("Z", "+00:00"))
                    except ValueError:
                        pass
                if isinstance(tx_date, datetime):
                    dates.append(tx_date)
            
            if dates:
                min_date = min(dates)
                max_date = max(dates)
                months_diff = (max_date.year - min_date.year) * 12 + (max_date.month - min_date.month) + 1
                num_months = max(1, months_diff)
            else:
                num_months = 1

            monthly_income = int(total_income / num_months)
            monthly_expense = int(total_expense / num_months)

            base_net_worth = 500000.0
            if "aarav" in user_id:
                base_net_worth = 800000.0
            elif "neha" in user_id:
                base_net_worth = 250000.0
            elif "rajesh" in user_id:
                base_net_worth = 700000.0
            elif "amit" in user_id:
                base_net_worth = 1200000.0
            
            net_worth_estimate = int(base_net_worth + (total_income - total_expense))

            # 2. Goal completion rate
            goals_coll = get_goals_collection()
            goals = list(goals_coll.find({"user_id": user_id}))
            total_goals = len(goals)
            completed_goals = sum(1 for g in goals if g.get("status") == "completed")
            goal_completion_rate = int((completed_goals / total_goals) * 100) if total_goals > 0 else 45

            # 3. Pull metrics from agents
            financial_score = budget_analysis.get("financial_score", 75)
            savings_rate = budget_analysis.get("savings_rate", 22)
            emergency_fund_score = budget_analysis.get("emergency_fund_score", 60)
            
            investment_readiness = min(100, max(10, int(financial_score * 0.6 + savings_rate * 1.0 + 15)))
            insurance_readiness = min(100, max(10, int(emergency_fund_score * 0.8 + 20)))
            current_life_event = life_event.get("event", "None")
            risk_profile = investment_rec.get("risk_level", "Moderate")

            recommended_sip = 5000
            if monthly_income > 150000:
                recommended_sip = 15000
            elif monthly_income > 100000:
                recommended_sip = 10000
            elif monthly_income > 60000:
                recommended_sip = 5000
            else:
                recommended_sip = 2500

            # 4. Generate summary using Gemini
            twin_data_temp = {
                "risk_profile": risk_profile,
                "financial_score": financial_score,
                "investment_readiness": investment_readiness,
                "insurance_readiness": insurance_readiness,
                "savings_rate": savings_rate,
                "current_life_event": current_life_event
            }
            summary = self._generate_twin_summary_ai(twin_data_temp)

            # 5. Build dynamic persona-based projections
            future_projection = []
            if "aarav" in user_id or current_life_event == "Travel":
                future_projection = [
                    {"year": "2026", "milestone": "Travel Spends", "description": "Active Travel Spends & protection setup"},
                    {"year": "2027", "milestone": "Salary Compounding", "description": "SIP compounding increase from salary hike"},
                    {"year": "2028", "milestone": "Home Down Payment", "description": "Down payment corpus creation"},
                    {"year": "2030", "milestone": "Retirement NPS", "description": "SBI pension plan booster & NPS allocation"}
                ]
            elif "neha" in user_id or current_life_event == "Marriage":
                future_projection = [
                    {"year": "2026", "milestone": "Marriage Plan", "description": "Wedding loan payoff & family health cover"},
                    {"year": "2027", "milestone": "Home Loan EMIs", "description": "Home down payment goal setup"},
                    {"year": "2028", "milestone": "Maternity Cushion", "description": "Child education savings plan start"},
                    {"year": "2030", "milestone": "Pension Builder", "description": "NPS tax planning & retirement boost"}
                ]
            elif "rajesh" in user_id or current_life_event == "Childbirth":
                future_projection = [
                    {"year": "2026", "milestone": "Child Milestone", "description": "School Tuition savings plan setup"},
                    {"year": "2027", "milestone": "Family Health Top-Up", "description": "Health Insurance cover increase"},
                    {"year": "2028", "milestone": "Property Renovation", "description": "Home renovation loan payoff"},
                    {"year": "2030", "milestone": "College Corpus", "description": "Child higher education corpus achieved"}
                ]
            else:
                future_projection = [
                    {"year": "2026", "milestone": "NPS Retirement", "description": "NPS retirement savings booster"},
                    {"year": "2027", "milestone": "Senior Savings", "description": "Senior Citizen Savings Scheme (SCSS)"},
                    {"year": "2028", "milestone": "Medical Health Plan", "description": "Comprehensive senior health plan cover"},
                    {"year": "2030", "milestone": "Trust and Estate", "description": "Estate planning & inheritance trust setup"}
                ]

            twin_model = {
                "user_id": user_id,
                "risk_profile": risk_profile,
                "financial_score": financial_score,
                "investment_readiness": investment_readiness,
                "insurance_readiness": insurance_readiness,
                "current_life_event": current_life_event,
                "savings_rate": savings_rate,
                "emergency_fund_score": emergency_fund_score,
                "monthly_income": monthly_income,
                "monthly_expense": monthly_expense,
                "net_worth_estimate": net_worth_estimate,
                "recommended_sip": recommended_sip,
                "goal_completion_rate": goal_completion_rate,
                "summary": summary,
                "future_projection": future_projection,
                "timestamp": now
            }

            twin_coll.update_one(
                {"user_id": user_id},
                {"$set": twin_model},
                upsert=True
            )
        except Exception as e:
            logger.error(f"Error syncing digital twin: {e}")

    def _generate_twin_summary_ai(self, twin_data: Dict[str, Any]) -> str:
        prompt = f"""
        You are the Financial Digital Twin Analyzer for SBI LifePulse.
        Given the following user financial digital twin details, generate a concise, professional, encouraging summary paragraph (2-3 sentences max) that summarizes their current profile and next best actions.
        
        User Financial Profile:
        - Risk Profile: {twin_data.get("risk_profile")}
        - Financial Wellness Score: {twin_data.get("financial_score")}/100
        - Investment Readiness Score: {twin_data.get("investment_readiness")}/100
        - Insurance Readiness Score: {twin_data.get("insurance_readiness")}/100
        - Savings Rate: {twin_data.get("savings_rate")}%
        - Current Life Milestone: {twin_data.get("current_life_event")}
        
        Respond with ONLY the plain-text summary paragraph. Do not include markdown formatting or quotes.
        """
        try:
            summary = generate_response(prompt).strip()
            if summary.startswith('"') and summary.endswith('"'):
                summary = summary[1:-1]
            return summary
        except Exception as e:
            risk = twin_data.get("risk_profile", "Moderate")
            savings = twin_data.get("savings_rate", 22)
            return f"Your financial profile indicates a {risk.lower()}-risk investor with a {savings}% savings rate. You are prepared to progress toward your goals and should consider increasing regular investments."


