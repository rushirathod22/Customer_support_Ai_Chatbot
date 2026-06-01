# Nature Tek Solar AI Support Center

Welcome to the **Nature Tek Solar AI-powered Customer Support & Operations Portal**. This enterprise-grade, high-fidelity web application automates tier-1 solar customer support, guides users through advanced troubleshoot diagnostics (inverter errors, battery SOC drifts, low power yields, connectivity drops), secures customer sessions, and provides administrative operations desks with high-end SVG dashboards.

---

## 🌟 Key Application Features

### 1. Unified Customer Diagnostics Portal
*   **Grok-Powered AI Assistant**: Real-time diagnostic chat integrated with xAI's **Grok API** (with high-end fallback to Groq's **Llama-3-70B**).
*   **Emergency Safety Intercepts**: Detects keywords like *smoke*, *fire*, or *burning* to instantly advice safety protocols (*"Turn off the system immediately and contact Nature Tek Solar support"*), lock severe ticket indicators, and render three direct escalation paths:
    1.  *Create Support Ticket*
    2.  *Schedule Technician Visit*
    3.  *Contact Human Support Line*
*   **Quick Diagnostic Pills**: Clicking preset symptom bubbles instantly runs complex automated diagnoses.
*   **Dynamic Suggestion Cards**: The right sidebar reads identified categories from Grok in real-time to recommend secondary checks.

### 2. Operations Analytics Dashboard
*   **Circular Star Rating Gauge**: Visual representation of current customer satisfaction levels (4.7 out of 5.0).
*   **Glowing Area Charts**: Dynamic SVG curves mapping weekly ticket generation frequencies.
*   **Horizontal Ratio Bars**: Tracks proportional frequencies of specific system faults (Inverter faults, low-power yields, wire leaks) to prioritize engineer dispatches.
*   **Aggregate Counters**: Live metrics on registered customer databases, total queries processed, and ticket ratios.

### 3. Dual-Mode Resilient Database Engine
*   **Direct MongoDB Connectivity**: Integrates securely with local or cloud MongoDB instances using `pymongo`.
*   **JSON-File Failback Core**: If a local MongoDB instance is offline, the backend automatically switches to a robust, file-persisted JSON database in `backend/data/` that exposes the identical CRUD queries (`find`, `find_one`, `insert_one`, `update_one`, `delete_one`). **This guarantees the entire system works instantly on any machine with zero database setup!**
*   **Database Seeding**: Automatically seeds initial data (FAQ guides, default accounts, tickets, and bookings) upon server startup.

### 4. Advanced Security & JWT Handshakes
*   **统一 Login/Register Portal**: Secure, password-hashing (`bcrypt`) onboarding, setting newly registered users to Active warranty states.
*   **JWT Handshake Interceptors**: React Axios network clients securely inject JWT headers into all API actions.
*   **Adaptive Sidebar Routing**: The dashboard automatically adjusts its left-sidebar navigation lists depending on the user's role (Customer vs Operations Admin).
*   **Custom Rate Limiting**: IP-based rate limiting decorators secure endpoints against brute-force queries.

---

## 📂 Folder Layout & Modules

```
SolorChatBot/
├── README.md                  # This master documentation
├── backend/
│   ├── app.py                 # Core Flask REST server & Endpoints
│   ├── database.py            # MongoDB Client with JSON fallback + Seeding script
│   ├── auth.py                # bcrypt hashing & JWT decorator middleware
│   ├── services/
│   │   └── grok_service.py    # xAI Grok / Groq Llama-3 client & safety scanner
│   ├── requirements.txt       # Python backend dependencies
│   └── .env                   # Backend environment variables
└── frontend/
    ├── package.json           # Frontend Vite React dependencies
    ├── index.html             # Vite entry layout
    ├── tailwind.config.js     # Tailwind design system configuration
    ├── .env                   # Frontend environment variables
    └── src/
        ├── main.jsx           # Mounting bootstrap
        ├── App.jsx            # Router and protective path guards
        ├── layouts/
        │   └── DashboardLayout.jsx  # Double-sidebar layout with live telemetry
        ├── hooks/
        │   ├── useAuth.jsx    # React Auth Context & profile persistence
        │   └── useTheme.jsx   # Dark/Light mode class toggler
        ├── services/
        │   └── supportApi.js  # Intercepted Axios network calls
        ├── styles/
        │   └── index.css      # Core styles & Tailwind directives
        └── pages/             # 13 high-fidelity page views
            ├── LandingPage.jsx
            ├── LoginPage.jsx
            ├── RegisterPage.jsx
            ├── CustomerDashboard.jsx
            ├── ChatbotPage.jsx
            ├── TicketPage.jsx
            ├── KnowledgeBasePage.jsx
            ├── SchedulingPage.jsx
            ├── ProfilePage.jsx
            ├── AdminDashboard.jsx
            ├── AdminTickets.jsx
            ├── AdminKnowledgeBase.jsx
            └── AdminVisits.jsx
```

---

## 🔑 Environment Variables Setup

### Backend Config (`backend/.env`)
Create a file at `backend/.env` containing:
```env
# AI API Key (Supports Grok xAI and Groq Fallback)
GROQ_API_KEY=gsk_your_groq_key_here
GROK_API_KEY=xai_your_grok_key_here

# Port and Database
PORT=5000
JWT_SECRET_KEY=nature_tek_solar_secret_shield_2026
DATABASE_URL=mongodb://localhost:27017
```

### Frontend Config (`frontend/.env`)
Create a file at `frontend/.env` containing:
```env
VITE_SUPPORT_API_URL=http://localhost:5000
```

---

## 🚀 Startup Instructions

Follow these simple steps to run the complete Nature Tek Solar stack locally:

### 1. Run the Flask API Backend
Make sure Python is installed on your system. Navigate to the backend directory, install requirements, and boot:
```bash
# Navigate to project root
cd SolorChatBot

# Install backend dependencies
pip install -r backend/requirements.txt

# Run the Flask Server
python backend/app.py
```
*The server will boot on `http://127.0.0.1:5000`. If local MongoDB is running, it connects instantly; otherwise, it automatically creates a resilient JSON datastore in `backend/data/`.*

### 2. Run the React Client
Open a second terminal window, navigate to the frontend directory, and start the Vite dev server:
```bash
# Navigate to frontend
cd frontend

# Install Node dependencies
npm install

# Start Vite Development Client
npm run dev
```
*The client will boot on `http://localhost:5173`. Open it in your browser to explore the landing page!*

---

## 🔐 Default Access Accounts

To help you test the dual roles immediately, the database automatically seeds these pre-configured profiles:

### 1. Operations Administrator
*   **Email**: `admin@naturetek.com`
*   **Password**: `admin123`
*   **Privileges**: Can view the operational charts, assign tickets to technicians, writeRemarks, add/delete troubleshoot articles in the KB manager, and approve technician dispatches.

### 2. Solar Warranty Customer
*   **Email**: `solar.user@example.com`
*   **Password**: `solar123`
*   **Privileges**: Can view panel generation curves, chat with Grok, file dispatches, book home technician slots, and edit physical profile locations.
