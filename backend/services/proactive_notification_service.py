import json
import logging
from typing import Dict, Any, List
from datetime import datetime
from backend.database.mongodb import get_notifications_collection
from backend.agents.orchestrator import FinancialOrchestrator
from backend.services.gemini_service import generate_response

logger = logging.getLogger("sbi_lifepulse.proactive_notifications")

class ProactiveNotificationService:
    def __init__(self):
        self.orchestrator = FinancialOrchestrator()

    def generate_proactive_notifications(self, user_id: str) -> List[Dict[str, Any]]:
        logger.info(f"Generating proactive notifications for user: {user_id}")
        
        # 1. Run orchestrator to compile current outputs
        rec_data = self.orchestrator.run_for_user(user_id)
        
        budget = rec_data.get("budget_analysis", {})
        life_event = rec_data.get("life_event", {})
        
        prompt = f"""
You are the Proactive Engagement Engine for SBI LifePulse, an AI banking system.
Based on the user's financial profile, generate 1 to 2 intelligent proactive notifications.

User Context:
- Current detected life event: {life_event.get('event')}
- Life event reason: {life_event.get('reason')}
- Savings rate: {budget.get('savings_rate')}%
- Emergency fund score: {budget.get('emergency_fund_score')}/100
- Monthly spending: ₹{budget.get('monthly_expense')}

Formulate notifications targeting:
1. Salary hike detected -> Start a monthly SIP.
2. Travel pattern detected -> Suggest travel insurance.
3. Shopping/Discretionary expenses high -> Suggest review of spending.
4. Emergency fund low -> Suggest increasing monthly savings.
5. Medical expenses rising -> Suggest exploring health insurance.

You MUST respond with a JSON array where each object contains exactly:
- "title": A short catchy header (e.g. "Emergency Fund Below Target")
- "message": A friendly, actionable advice message (e.g. "Increase your monthly savings by ₹5,000 to secure a 6-month buffer.")
- "priority": "high" | "medium" | "low"
- "event_type": "salary_hike" | "travel" | "shopping" | "emergency_fund" | "medical" | "general"

Your output must be a clean valid JSON array of objects. Do not wrap in markdown or anything else.
"""
        logger.info("Requesting Gemini for proactive notifications...")
        generated_notifications = []
        try:
            response_text = generate_response(prompt, json_mode=True)
            notifications_data = json.loads(response_text)
            
            if isinstance(notifications_data, list):
                generated_notifications = notifications_data
            elif isinstance(notifications_data, dict):
                generated_notifications = [notifications_data]
        except Exception as e:
            logger.error(f"Failed to generate proactive notifications via Gemini: {e}. Falling back to rule-based notifications.")
            # Fallback list of notifications based on user personas context
            event = life_event.get("event", "None")
            savings_rate = budget.get("savings_rate", 20)
            emergency_score = budget.get("emergency_fund_score", 50)
            
            if event == "Travel":
                generated_notifications.append({
                    "title": "Travel Pattern Detected",
                    "message": "We detected travel transactions. Consider securing your next journey with SBI Travel Insurance.",
                    "priority": "medium",
                    "event_type": "travel"
                })
            elif event == "Marriage":
                generated_notifications.append({
                    "title": "Milestone Detected: Marriage",
                    "message": "Explore family health coverage options to secure hospital protection for your partner.",
                    "priority": "high",
                    "event_type": "medical"
                })
            elif event == "Salary hike":
                generated_notifications.append({
                    "title": "Salary Hike Detected!",
                    "message": "Your income increased. Start a ₹5,000 monthly SIP in SBI Bluechip Mutual Fund to boost long-term wealth.",
                    "priority": "high",
                    "event_type": "salary_hike"
                })
                
            if emergency_score < 50:
                generated_notifications.append({
                    "title": "Emergency Fund Below Target",
                    "message": f"Your emergency score is {emergency_score}/100. Increase your monthly savings by ₹5,000 to cover 6 months of expenses.",
                    "priority": "high",
                    "event_type": "emergency_fund"
                })
            elif savings_rate < 25:
                generated_notifications.append({
                    "title": "Discretionary Spending Alert",
                    "message": f"Your savings rate is {savings_rate}%. Review shopping and dining categories to identify ₹3,000 in monthly savings.",
                    "priority": "medium",
                    "event_type": "shopping"
                })
                
            if not generated_notifications:
                generated_notifications.append({
                    "title": "Monthly Budget Check-in",
                    "message": "Your financial scores are healthy. Continue tracking goals and milestones.",
                    "priority": "low",
                    "event_type": "general"
                })

        # Save notifications to database
        saved_notifs = []
        try:
            notifs_coll = get_notifications_collection()
            for notif in generated_notifications:
                doc = {
                    "user_id": user_id,
                    "title": notif.get("title", "Engagement Alert"),
                    "message": notif.get("message", ""),
                    "priority": notif.get("priority", "medium").lower(),
                    "timestamp": datetime.utcnow(),
                    "is_read": False,
                    "event_type": notif.get("event_type", "general")
                }
                result = notifs_coll.insert_one(doc)
                doc["_id"] = str(result.inserted_id)
                saved_notifs.append(doc)
            logger.info(f"Saved {len(saved_notifs)} proactive notifications to MongoDB.")
        except Exception as db_err:
            logger.error(f"Failed to save proactive notifications: {db_err}")
            
        return saved_notifs
