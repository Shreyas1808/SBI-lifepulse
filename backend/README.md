# SBI LifePulse Backend

> AI That Understands Every Financial Milestone.

SBI LifePulse is a production-quality, AI-powered banking engagement platform built with FastAPI, MongoDB, and Google Gemini Agents. It automatically scans financial transaction behaviors, recognizes significant life events, computes wellness scores, and outputs unified investment and insurance recommendations.

---

## Technical Stack
- **Web Framework:** FastAPI (Python)
- **Database:** MongoDB (using `pymongo` driver)
- **AI Engine:** Google Gemini API (`google-generativeai` SDK)
- **Configuration & Validation:** Pydantic & Pydantic-Settings
- **Containerization:** Docker & Docker Compose

---

## Directory Structure
```
backend/
│── app.py                   # Main FastAPI server entry point
│── Dockerfile               # Backend Docker configuration
│── requirements.txt         # Production-quality dependencies
│── .env.example             # Config file template
│── config/
│     settings.py            # Pydantic Settings loaders
│── database/
│     mongodb.py             # MongoDB connection manager
│── models/
│     user_model.py          # User schema
│     transaction_model.py   # Transaction enum & structures
│     goal_model.py          # Goal tracking schemas
│     notification_model.py  # Notification and alert structure
│── routes/
│     dashboard_routes.py    # GET /api/dashboard endpoint
│     transaction_routes.py  # GET/POST /api/transactions endpoints
│     chat_routes.py         # POST /api/chat context-aware chatbot
│     recommendation_routes.py # GET /api/recommendations orchestrator route
│     notification_routes.py # GET/POST/PUT notification handlers
│── agents/
│     life_event_agent.py    # Detects salary hikes, weddings, travel, etc.
│     budget_agent.py        # Calculates financial health ratios programmatically
│     investment_agent.py    # Formulates customized investment advice (SIPs, FDs)
│     insurance_agent.py     # Matches insurance policies (Health, Life, Travel)
│     orchestrator.py        # Coordinates the multi-agent sequencing
│── services/
│     gemini_service.py      # Google Generative AI integration wrapper
│── utils/
│     mock_data_generator.py # Seeds MongoDB with realistic personas & 12-month transaction histories
```

---

## Getting Started

### 1. Environment Configurations
Rename `backend/.env.example` to `backend/.env` and supply your Gemini API key:
```env
GEMINI_API_KEY=your_actual_gemini_api_key
MONGODB_URI=mongodb://localhost:27017/
DATABASE_NAME=sbi_lifepulse
```
*(Note: When launching via Docker Compose, `MONGODB_URI` will automatically configure to connect to the internal MongoDB container).*

### 2. Run Locally
Prerequisite: Make sure local MongoDB is running on port `27017`.

```bash
# Navigate to project root
pip install -r backend/requirements.txt

# Start FastAPI server
python -m uvicorn backend.app:app --reload --port 8000
```
On startup, the system will automatically seed mock transaction histories for **4 distinct personas** (Aarav, Neha, Rajesh, and Amit) if they do not already exist in the database.

### 3. Run with Docker Compose
```bash
# Start backend and MongoDB containers together
docker-compose up --build
```
The application will launch on `http://localhost:8000`.

---

## API Documentation

Interactive API documents are available at `http://localhost:8000/docs` (Swagger UI).

### Key Endpoints

#### 1. System Health
- **GET `/`**
  - Returns running status and tagline.

#### 2. User Dashboard
- **GET `/api/dashboard?user_id=<user_id>`**
  - Returns the user's financial wellness score, detected life milestone, and actionable advice list.
  - Example user IDs: `aarav_101`, `neha_202`, `rajesh_303`, `amit_404`

#### 3. Financial Transactions
- **GET `/api/transactions?user_id=<user_id>`**
  - Retrieves chronological history of Indian bank transactions.
- **POST `/api/transactions`**
  - Creates a new transaction.

#### 4. AI Recommendation Pipeline (Orchestrator)
- **GET `/api/recommendations?user_id=<user_id>`**
  - Runs the orchestrator sequencing all agents:
    `Transactions` ➔ `Life Event Agent` ➔ `Budget Agent` ➔ `Investment Agent` ➔ `Insurance Agent`.
  - Saves the results and returns the full JSON payloads from each agent.

#### 5. Milestones Chatbot
- **POST `/api/chat`**
  - JSON Payload: `{"message": "Should I start a SIP?", "user_id": "aarav_101"}`
  - Automatically loads the user's financial profile + short-term chat logs, runs Gemini, saves conversation history, and returns the response.
