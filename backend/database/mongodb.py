import logging
from pymongo import MongoClient
from backend.config.settings import settings

logger = logging.getLogger("sbi_lifepulse.database")

# Initialize client lazily or on import
try:
    client = MongoClient(settings.MONGODB_URI)
    db = client[settings.DATABASE_NAME]
    logger.info(f"Connected to MongoDB at {settings.MONGODB_URI.split('@')[-1]} (Database: {settings.DATABASE_NAME})")
except Exception as e:
    logger.error(f"Error connecting to MongoDB: {e}")
    client = None
    db = None

def get_database():
    return db

def get_collection(collection_name: str):
    if db is None:
        raise ConnectionError("Database connection not initialized")
    return db[collection_name]

# Helper functions for specific collections
def get_users_collection():
    return get_collection("users")

def get_transactions_collection():
    return get_collection("transactions")

def get_goals_collection():
    return get_collection("goals")

def get_life_events_collection():
    return get_collection("life_events")

def get_notifications_collection():
    return get_collection("notifications")

def get_recommendations_collection():
    return get_collection("recommendations")

def get_chat_history_collection():
    return get_collection("chat_history")

def get_timeline_events_collection():
    return get_collection("timeline_events")

def get_digital_twins_collection():
    return get_collection("digital_twins")

