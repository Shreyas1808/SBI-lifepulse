import random
import logging
from datetime import datetime, timedelta
from backend.database.mongodb import (
    get_users_collection,
    get_transactions_collection,
    get_goals_collection,
    get_notifications_collection
)
from backend.models.transaction_model import TransactionCategory, TransactionType
from backend.models.goal_model import GoalStatus

logger = logging.getLogger("sbi_lifepulse.mock_generator")

def seed_mock_data():
    """
    Seeds MongoDB collections with realistic mock data for 4 distinct personas if not already seeded.
    """
    users_coll = get_users_collection()
    
    # Check if database is already seeded
    if users_coll.count_documents({}) > 0:
        logger.info("Database already seeded with mock data. Skipping seeding.")
        return

    logger.info("Seeding mock data for SBI LifePulse...")

    # Personas defined
    personas = [
        {
            "user_id": "aarav_101",
            "name": "Aarav Sharma",
            "email": "aarav.sharma@example.com",
            "profile": "tech_lead_traveler"
        },
        {
            "user_id": "neha_202",
            "name": "Neha Patel",
            "email": "neha.patel@example.com",
            "profile": "newly_wed"
        },
        {
            "user_id": "rajesh_303",
            "name": "Rajesh Kumar",
            "email": "rajesh.kumar@example.com",
            "profile": "family_man"
        },
        {
            "user_id": "amit_404",
            "name": "Amit Sen",
            "email": "amit.sen@example.com",
            "profile": "senior_planner"
        }
    ]

    # Insert Users
    users_coll.insert_many([{
        "user_id": p["user_id"],
        "name": p["name"],
        "email": p["email"],
        "created_at": datetime.utcnow() - timedelta(days=365)
    } for p in personas])

    transactions_to_insert = []
    goals_to_insert = []
    notifications_to_insert = []

    now = datetime.utcnow()

    # Generate 12 months of transactions for each user
    for p in personas:
        user_id = p["user_id"]
        profile = p["profile"]

        # Base salary definition
        if profile == "tech_lead_traveler":
            # Salary hike: salary jumps from 1,40,000 to 1,80,000 six months ago
            salary_before = 140000.0
            salary_after = 180000.0
            base_rent = 35000.0
        elif profile == "newly_wed":
            salary_before = 80000.0
            salary_after = 80000.0
            base_rent = 22000.0
        elif profile == "family_man":
            salary_before = 110000.0
            salary_after = 110000.0
            base_rent = 28000.0
        else: # senior_planner
            salary_before = 95000.0
            salary_after = 95000.0
            base_rent = 18000.0

        for month_offset in range(12):
            # Calculate date for salary credit (1st of each month)
            start_date = now - timedelta(days=(12 - month_offset) * 30)
            salary_date = datetime(start_date.year, start_date.month, 1, 10, 0, 0)
            
            # Determine salary amount (with hike for Aarav)
            if profile == "tech_lead_traveler" and month_offset >= 6:
                salary = salary_after
            else:
                salary = salary_before

            # 1. Salary Credit
            transactions_to_insert.append({
                "user_id": user_id,
                "date": salary_date,
                "category": TransactionCategory.SALARY.value,
                "amount": salary,
                "type": TransactionType.INCOME.value,
                "description": "SBI Salary Credit - Monthly Pay"
            })

            # 2. Housing (Rent/EMI)
            rent_date = salary_date + timedelta(days=2)
            if profile == "family_man":
                transactions_to_insert.append({
                    "user_id": user_id,
                    "date": rent_date,
                    "category": TransactionCategory.HOUSING.value,
                    "amount": 35000.0,
                    "type": TransactionType.EXPENSE.value,
                    "description": "SBI Home Loan EMI Payment"
                })
            else:
                transactions_to_insert.append({
                    "user_id": user_id,
                    "date": rent_date,
                    "category": TransactionCategory.HOUSING.value,
                    "amount": base_rent,
                    "type": TransactionType.EXPENSE.value,
                    "description": "Monthly Apartment Rent Transfer"
                })

            # 3. Utilities (Electricity, Internet, Mobile bills)
            util_date = rent_date + timedelta(days=2)
            transactions_to_insert.append({
                "user_id": user_id,
                "date": util_date,
                "category": TransactionCategory.UTILITIES.value,
                "amount": random.uniform(3000, 6000),
                "type": TransactionType.EXPENSE.value,
                "description": "BESCOM Electricity & ACT Fibernet Payment"
            })

            # 4. Groceries (2-3 times a month)
            for i in range(3):
                groc_date = rent_date + timedelta(days=5 + i * 8)
                transactions_to_insert.append({
                    "user_id": user_id,
                    "date": groc_date,
                    "category": TransactionCategory.GROCERIES.value,
                    "amount": random.uniform(2000, 5000),
                    "type": TransactionType.EXPENSE.value,
                    "description": "UPI to Zepto / BigBasket groceries"
                })

            # 5. Transportation (Fuel / Cab)
            for i in range(2):
                trans_date = rent_date + timedelta(days=3 + i * 12)
                transactions_to_insert.append({
                    "user_id": user_id,
                    "date": trans_date,
                    "category": TransactionCategory.TRANSPORTATION.value,
                    "amount": random.uniform(1500, 3000),
                    "type": TransactionType.EXPENSE.value,
                    "description": "UPI to Shell Fuel Station / Ola Cabs"
                })

            # 6. Entertainment & Shopping
            shop_date = rent_date + timedelta(days=10)
            transactions_to_insert.append({
                "user_id": user_id,
                "date": shop_date,
                "category": TransactionCategory.SHOPPING.value,
                "amount": random.uniform(2000, 8000),
                "type": TransactionType.EXPENSE.value,
                "description": "Amazon Online Purchase"
            })

            ent_date = rent_date + timedelta(days=15)
            transactions_to_insert.append({
                "user_id": user_id,
                "date": ent_date,
                "category": TransactionCategory.ENTERTAINMENT.value,
                "amount": random.uniform(1000, 4000),
                "type": TransactionType.EXPENSE.value,
                "description": "BookMyShow Movies & Dining Out"
            })

            # Profile-specific Milestones
            if profile == "tech_lead_traveler":
                # Frequent flights, hotels, holidays
                if month_offset in [2, 5, 8, 11]:
                    travel_date = salary_date + timedelta(days=18)
                    transactions_to_insert.append({
                        "user_id": user_id,
                        "date": travel_date,
                        "category": TransactionCategory.TRAVEL.value,
                        "amount": random.uniform(25000, 45000),
                        "type": TransactionType.EXPENSE.value,
                        "description": "MakeMyTrip Flight & Hotel Booking"
                    })
                # Monthly Mutual Fund SIP
                sip_date = salary_date + timedelta(days=5)
                transactions_to_insert.append({
                    "user_id": user_id,
                    "date": sip_date,
                    "category": TransactionCategory.INSURANCE.value,
                    "amount": 15000.0,
                    "type": TransactionType.EXPENSE.value,
                    "description": "SIP Debit - SBI Bluechip Mutual Fund"
                })

            elif profile == "newly_wed":
                # Large jewellery & wedding expenses in months 2 and 3
                if month_offset in [1, 2]:
                    jewel_date = salary_date + timedelta(days=12)
                    transactions_to_insert.append({
                        "user_id": user_id,
                        "date": jewel_date,
                        "category": TransactionCategory.JEWELLERY.value,
                        "amount": random.uniform(60000, 120000),
                        "type": TransactionType.EXPENSE.value,
                        "description": "Tanishq Jewellery Purchase"
                    })
                    event_date = salary_date + timedelta(days=14)
                    transactions_to_insert.append({
                        "user_id": user_id,
                        "date": event_date,
                        "category": TransactionCategory.ENTERTAINMENT.value,
                        "amount": 40000.0,
                        "type": TransactionType.EXPENSE.value,
                        "description": "Payment to Wedding Planner Services"
                    })

            elif profile == "family_man":
                # School fees quarterly (months 1, 4, 7, 10)
                if month_offset in [0, 3, 6, 9]:
                    school_date = salary_date + timedelta(days=10)
                    transactions_to_insert.append({
                        "user_id": user_id,
                        "date": school_date,
                        "category": TransactionCategory.EDUCATION.value,
                        "amount": 45000.0,
                        "type": TransactionType.EXPENSE.value,
                        "description": "DPS School Tuition Fees"
                    })
                # Medical bills and kids clinic checks
                if month_offset in [2, 5, 8]:
                    med_date = salary_date + timedelta(days=22)
                    transactions_to_insert.append({
                        "user_id": user_id,
                        "date": med_date,
                        "category": TransactionCategory.MEDICAL.value,
                        "amount": random.uniform(12000, 25000),
                        "type": TransactionType.EXPENSE.value,
                        "description": "Apollo Hospital Pediatric OPD Bill"
                    })
                # Monthly Insurance Premium
                ins_date = salary_date + timedelta(days=8)
                transactions_to_insert.append({
                    "user_id": user_id,
                    "date": ins_date,
                    "category": TransactionCategory.INSURANCE.value,
                    "amount": 8000.0,
                    "type": TransactionType.EXPENSE.value,
                    "description": "Premium - SBI Life eShield Insurance"
                })

            elif profile == "senior_planner":
                # Retirement funds NPS investments
                if month_offset in [1, 3, 5, 7, 9, 11]:
                    ret_date = salary_date + timedelta(days=10)
                    transactions_to_insert.append({
                        "user_id": user_id,
                        "date": ret_date,
                        "category": TransactionCategory.INSURANCE.value,
                        "amount": 20000.0,
                        "type": TransactionType.EXPENSE.value,
                        "description": "Investment - National Pension System (NPS)"
                    })
                # Medical Pharmacy purchases
                med_date = salary_date + timedelta(days=25)
                transactions_to_insert.append({
                    "user_id": user_id,
                    "date": med_date,
                    "category": TransactionCategory.MEDICAL.value,
                    "amount": random.uniform(4000, 8000),
                    "type": TransactionType.EXPENSE.value,
                    "description": "Apollo Pharmacy - Monthly Medicines"
                })

    # Goals definition
    for p in personas:
        user_id = p["user_id"]
        profile = p["profile"]
        
        if profile == "tech_lead_traveler":
            goals_to_insert.extend([
                {
                    "user_id": user_id,
                    "goal_name": "Europe Trip Fund",
                    "target_amount": 300000.0,
                    "current_amount": 180000.0,
                    "deadline": now + timedelta(days=120),
                    "status": GoalStatus.ACTIVE.value
                },
                {
                    "user_id": user_id,
                    "goal_name": "Emergency Cushion",
                    "target_amount": 500000.0,
                    "current_amount": 400000.0,
                    "deadline": now + timedelta(days=365),
                    "status": GoalStatus.ACTIVE.value
                }
            ])
        elif profile == "newly_wed":
            goals_to_insert.extend([
                {
                    "user_id": user_id,
                    "goal_name": "Wedding Loan Payoff",
                    "target_amount": 250000.0,
                    "current_amount": 100000.0,
                    "deadline": now + timedelta(days=180),
                    "status": GoalStatus.ACTIVE.value
                },
                {
                    "user_id": user_id,
                    "goal_name": "Home Down Payment",
                    "target_amount": 1500000.0,
                    "current_amount": 350000.0,
                    "deadline": now + timedelta(days=730),
                    "status": GoalStatus.ACTIVE.value
                }
            ])
        elif profile == "family_man":
            goals_to_insert.extend([
                {
                    "user_id": user_id,
                    "goal_name": "Kid's Higher Education",
                    "target_amount": 2000000.0,
                    "current_amount": 600000.0,
                    "deadline": now + timedelta(days=3650),
                    "status": GoalStatus.ACTIVE.value
                }
            ])
        else: # senior_planner
            goals_to_insert.extend([
                {
                    "user_id": user_id,
                    "goal_name": "Retirement corpus boost",
                    "target_amount": 5000000.0,
                    "current_amount": 3800000.0,
                    "deadline": now + timedelta(days=540),
                    "status": GoalStatus.ACTIVE.value
                }
            ])

    # Notifications definition
    for p in personas:
        user_id = p["user_id"]
        notifications_to_insert.extend([
            {
                "user_id": user_id,
                "title": "Welcome to SBI LifePulse!",
                "message": "AI-powered milestones tracker is active. Discover key financial insights tailored for you.",
                "priority": "low",
                "timestamp": now - timedelta(days=5),
                "is_read": True
            },
            {
                "user_id": user_id,
                "title": "Financial Report Available",
                "message": "Your budget analysis and wellness score for the past month is ready for review.",
                "priority": "medium",
                "timestamp": now - timedelta(hours=12),
                "is_read": False
            }
        ])

    # Batch Insert
    get_transactions_collection().insert_many(transactions_to_insert)
    get_goals_collection().insert_many(goals_to_insert)
    get_notifications_collection().insert_many(notifications_to_insert)

    logger.info("Successfully seeded transaction records, user goals, and notifications.")

    # Run orchestrator to compile recommendations, timeline events, and digital twins for all users
    try:
        from backend.agents.orchestrator import FinancialOrchestrator
        orchestrator = FinancialOrchestrator()
        for p in personas:
            user_id = p["user_id"]
            logger.info(f"Running financial orchestrator pipeline for {user_id}...")
            orchestrator.run_for_user(user_id)
        logger.info("Successfully ran orchestrator pipeline for all seeded users.")
    except Exception as e:
        logger.error(f"Failed to run orchestrator pipeline during seeding: {e}")

