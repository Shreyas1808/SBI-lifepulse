import logging
from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from backend.utils.mock_data_generator import seed_mock_data
from backend.routes.transaction_routes import router as transaction_router
from backend.routes.dashboard_routes import router as dashboard_router
from backend.routes.recommendation_routes import router as recommendation_router
from backend.routes.chat_routes import router as chat_router
from backend.routes.notification_routes import router as notification_router
from backend.routes.goals_routes import router as goals_router
from backend.routes.user_routes import router as user_router
from backend.routes.preference_routes import router as preference_router
from backend.routes.timeline_routes import router as timeline_router
from backend.routes.agent_insights_routes import router as agent_insights_router
from backend.routes.digital_twin_routes import router as digital_twin_router



# Setup Logging
logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(name)s: %(message)s"
)
logger = logging.getLogger("sbi_lifepulse")

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup actions
    logger.info("Initializing SBI LifePulse Backend...")
    try:
        seed_mock_data()
    except Exception as e:
        logger.error(f"Error seeding mock data on startup: {e}")
    yield
    # Shutdown actions
    logger.info("Shutting down SBI LifePulse Backend...")

app = FastAPI(
    title="SBI LifePulse Backend",
    description="AI-powered banking engagement platform built with FastAPI, MongoDB, and Gemini Agents.",
    version="1.0.0",
    lifespan=lifespan
)

# CORS Configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], # In production, restrict this to the front-end origin
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Register Routers
app.include_router(dashboard_router)
app.include_router(transaction_router)
app.include_router(recommendation_router)
app.include_router(chat_router)
app.include_router(notification_router)
app.include_router(goals_router)
app.include_router(user_router)
app.include_router(preference_router)
app.include_router(timeline_router)
app.include_router(agent_insights_router)
app.include_router(digital_twin_router)



@app.get("/")
def health_check():
    """
    Service health check endpoint.
    """
    return {
        "status": "SBI LifePulse Backend Running",
        "tagline": "AI That Understands Every Financial Milestone."
    }
