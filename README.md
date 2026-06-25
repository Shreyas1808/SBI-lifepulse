# SBI LifePulse: Personal AI Financial Advisor

SBI LifePulse is a premium, next-generation agentic banking dashboard designed to deliver financial insights, analytics, goal tracking, and proactive engagement. It uses a FastAPI backend, a React + TypeScript frontend, MongoDB, and the Gemini API to analyze transactions, detect user life milestones, and provide context-aware recommendations.

---

## 🚀 Getting Started

You can run SBI LifePulse using either Docker Compose (recommended) or manual local installation.

### Option 1: Run with Docker Compose (Recommended)

1. Make sure you have **Docker** and **Docker Compose** installed.
2. Create a `.env` file in the `backend/` directory from `backend/.env.example` and set your `GEMINI_API_KEY`:
   ```bash
   GEMINI_API_KEY=your_gemini_api_key_here
   ```
3. Run the following command in the root folder to pull dependencies, compile code, and launch all services:
   ```bash
   docker-compose up --build
   ```
4. Access the applications:
   - **Frontend**: [http://localhost:5173](http://localhost:5173)
   - **FastAPI backend API**: [http://localhost:8000](http://localhost:8000)
   - **MongoDB database**: Local port `27017`

---

### Option 2: Manual Local Setup

#### 1. Backend Setup (FastAPI)
1. Navigate to the `backend/` folder:
   ```bash
   cd backend
   ```
2. Create a virtual environment and install python dependencies:
   ```bash
   python3 -m venv venv
   source venv/bin/activate
   pip install -r requirements.txt
   ```
3. Create a `.env` file inside `backend/`:
   ```env
   MONGODB_URI=mongodb://localhost:27017/
   DATABASE_NAME=sbi_lifepulse
   GEMINI_API_KEY=your_gemini_api_key_here
   ```
4. Run the FastAPI development server:
   ```bash
   uvicorn app:app --reload --host 0.0.0.0 --port 8000
   ```

#### 2. Frontend Setup (React + TypeScript)
1. Navigate to the `frontend/` folder:
   ```bash
   cd ../frontend
   ```
2. Install npm dependencies:
   ```bash
   npm install
   ```
3. Configure environment variables. Copy `.env.example` to `.env` and set your variables:
   ```env
   # Backend API base endpoint (defaults to http://localhost:8000 if not specified)
   VITE_API_BASE_URL=http://localhost:8000

   # Firebase Authentication (Optional - Leave blank to run in simulated sandbox mode)
   VITE_FIREBASE_API_KEY=your_key_here
   VITE_FIREBASE_AUTH_DOMAIN=your_auth_domain_here
   VITE_FIREBASE_PROJECT_ID=your_project_id_here
   ```
   *Note: If no Firebase configuration is supplied, the platform runs in a resilient simulated sandbox mode, permitting single-click logins with pre-seeded database personas.*
4. Start the frontend Vite dev server:
   ```bash
   npm run dev
   ```
5. Open [http://localhost:5173](http://localhost:5173) in your browser.

---

## 💎 Features & Architecture

### 📊 1. Dashboard Analytics & Dynamic Charts
- **Monthly Trend Chart**: Tracks monthly expenses over time to identify spending behavior.
- **Expense Category Pie Chart**: Identifies discretionary vs. essential expenditures.
- **Budget Performance**: Gauges savings rates, income vs. expense ratios, and emergency reserves.

### 🔔 2. Proactive Engagement Engine
- Scans user transactions and agent recommendations periodically.
- Generates tailored, high-value alerts based on life events (e.g., travel spikes, salary hikes, wedding planning, medical expense surges).
- Fully supports read/unread toggles and dismiss actions synced to MongoDB.

### 🔐 3. Dual-Mode Authentication (Firebase & Simulated Sandbox)
- **Firebase Auth**: Supports secure sign-in, email signup, and Google Popup login.
- **Simulated Sandbox**: Automatically overrides missing configs, allowing developers to debug pre-seeded database profiles (Aarav, Neha, Rajesh, Amit) with a single click.

### 🧠 4. Conversational AI Memory & Digital Twin
- **Contextual Chat System Prompt**: The Gemini API loads the client's current goals and preferences to provide highly aligned investment and protection coaching.
- **Financial Digital Twin Card**: Renders real-time simulations of the user's Investment Readiness, Insurance Coverage, and Overall Wellness Scores.

---

## 🛠️ Verification & Building
To run a production compilation check:
```bash
# Frontend Build check
cd frontend
npm run build

# Backend compilation check
cd ../backend
python -m py_compile app.py
```
