# AI Ramanathapuram Citizen Assistant (ராமநாதபுரம் AI குடிமக்கள் உதவியாளர்)

An official-grade, **Tamil-first, bilingual AI-powered citizen-service web application** purpose-built for the residents of **Ramanathapuram district, Tamil Nadu, India**.

This system connects citizens directly to verified government welfare schemes, e-Sevai administrative services, taluk administrative offices, agricultural subsidies (such as the Ramnad Mundu Chilli GI cluster), coastal fisheries relief programmes, single-window grievance filing (CM Helpline 1100), and 24x7 district emergency response (DEOC 1077).

---

## 🏛️ Project Highlights

- **Tamil-First Bilingual Experience**: Default Tamil (`ta`) interface with instant English (`en`) toggle. Features centralized language dictionaries, Tamil fonts, localized currency (₹), and regional administrative terminology.
- **Independent Voice Interaction (STT / TTS)**: In-browser Web Speech API for Tamil (`ta-IN`) and English (`en-IN`/`en-US`). Voice input language is completely decoupled from the UI display language (e.g., speak Tamil on an English interface or English on a Tamil interface). Includes audio read-aloud toggle, editable speech transcript, and audio playback controls.
- **Database-Grounded RAG & AI Engine**: Dual-mode conversational intelligence. When a `GEMINI_API_KEY` is provided, responses are synthesized with Gemini. When absent, the application runs a **deterministic rule-based fallback** that directly queries the database across schemes, departments, services, and disaster alerts. Every answer strictly cites official government URLs and verification dates.
- **Intelligent 3-Tier Eligibility Engine**: Evaluates a citizen's socio-economic demographics against scheme rules, gracefully returning:
  1. `Potentially Eligible` (தகுதியுடையவர்)
  2. `More Information Needed` (கூடுதல் தகவல் தேவை) — lists exact missing profile attributes
  3. `Does Not Currently Match` (தற்போது பொருந்தவில்லை) — explains unmet criteria
- **Verified Ramanathapuram Data Ingestion Pipeline**: Contains 17 verified welfare schemes, 15 government departments, 8 e-Sevai certificates, 4 grievance channels, 9 emergency helplines, and verified disaster advisories. Includes duplicate detection, JSON dataset ingestion, and administrative audit logging.
- **Security & Privacy First**: **No Aadhaar numbers, bank account numbers, or OTPs are ever requested or stored.** Demographic data is used exclusively for localized eligibility scoring. Passwords use PBKDF2-HMAC-SHA256 with cryptographically secure salts.

---

## 🧱 Technology Stack

| Component | Technology | Description |
| :--- | :--- | :--- |
| **Frontend Framework** | React 19 + TypeScript + Vite | Blazing fast client bundle with full type safety |
| **Styling & Design** | Tailwind CSS v4 (`@tailwindcss/vite`) | Government navy blue (`#0f172a`), royal blue (`#1e3a8a`), teal & emerald theme |
| **Routing & Navigation** | React Router v7 (`react-router-dom`) | Seamless client-side routing across 13 distinct views |
| **Icons & Visuals** | Lucide React | Clean, accessible iconography |
| **Backend API** | Python 3.14 / 3.10+ & FastAPI | Validated REST APIs with lifespan event startup initialization |
| **Database ORM** | SQLAlchemy 2.0 | Zero-config SQLite local development (`citizen_assistant.db`), PostgreSQL ready |
| **Authentication** | PyJWT + PBKDF2-HMAC-SHA256 | Secure token authentication with role-based authorization |
| **AI / RAG** | Google Gemini API + Rule-Based Fallback | Multi-entity grounded retrieval with official citations |
| **Voice Processing** | Web Speech API | Client-side STT & TTS with zero latency and privacy preservation |

---

## 📱 Application Screens & Features

1. **Welcome & Language Portal (`/`)**: Bilingual landing screen with language selection, 1077/1100 live helpline indicators, emergency weather warnings, and quick-access domain cards.
2. **AI Citizen Assistant (`/chat`)**: Grounded chat interface supporting Tamil, English, and Tanglish/mixed voice/text queries. Cites official URLs, last-verified dates, and suggested follow-up questions.
3. **Scheme Discovery Hub (`/schemes`)**: Search, filter by central/state/district jurisdiction, explore 11 categories, and see live eligibility matching badges.
4. **Scheme Deep-Dive & Action Planner (`/schemes/:slug`)**: Comprehensive breakdown of benefits, eligibility criteria, required documents, step-by-step procedures, interactive preparation checklists, and official application links.
5. **e-Sevai & Office Finder (`/services`)**: Official government certificate guide (Income, Community, Nativity, First Graduate) with turnaround times and fees. Includes interactive office directory for all 9 Ramanathapuram taluks with GPS distance matching and Google Maps queries.
6. **Agriculture Assistant (`/agriculture`)**: Dedicated support for Ramanathapuram farmers covering Ramnad Mundu Chilli GI cluster incentives, PM-KISAN (₹6,000/yr), PMFBY crop insurance, 100% drip irrigation subsidies, and local Soil Testing Laboratories.
7. **Fisheries & Coastal Assistant (`/fisheries`)**: Specialized guide for coastal communities covering 61-day fishing ban relief (₹8,000), special lean period assistance (₹6,000), FRP country boat motor subsidies, and Marine Police (1093) safety.
8. **Grievance Guidance (`/grievance`)**: Step-by-step instructions for submitting petitions via Mudhalvarin Mugavari (CM Helpline 1100), online portal tracking, and Collectorate Monday Grievance Redressal Day in Ramanathapuram.
9. **Disaster Assistance & Weather Alerts (`/disaster`)**: Live weather advisories, 24x7 District Emergency Operations Centre (DEOC 1077), cyclone cyclone shelters, and emergency numbers.
10. **Saved Schemes & Citizen Planner (`/saved`)**: Citizen action center to bookmark schemes and check off required documents before heading to the taluk office or e-Sevai center.
11. **Citizen Demographic Profile (`/profile`)**: Demographic editor (taluk, age, gender, occupation, student status, landholding, fisheries background, income) with language preferences and account deletion.
12. **Citizen Portal Login (`/login`)**: Secure sign-in with quick-fill demo buttons for Administrator and Citizen testing.
13. **Citizen Registration (`/register`)**: Fast, privacy-preserving registration with interface language preference.
14. **Administration Control Panel (`/admin`)**: Protected portal for district administrators to manage schemes, ingest JSON datasets, monitor audit logs, view ingestion histories, and inspect data coverage metrics.

---

## 📊 Official Government Data Coverage Report

All information in this application is grounded in accessible public domain government sources. Zero fictional or synthetic policies are stored.

| Domain | Government Authority / Official Source URL | Verification Status | Last Verified Date |
| :--- | :--- | :---: | :---: |
| **District Administration & Offices** | [https://ramanathapuram.nic.in/](https://ramanathapuram.nic.in/) | **100% Verified** | 2026-10-22 |
| **e-Sevai Administrative Services** | [https://www.tnesevai.tn.gov.in/](https://www.tnesevai.tn.gov.in/) | **100% Verified** | 2026-10-22 |
| **State e-Governance Agency** | [https://www.tnega.tn.gov.in/](https://www.tnega.tn.gov.in/) | **100% Verified** | 2026-10-22 |
| **Department of Fisheries & Fishermen Welfare** | [https://www.fisheries.tn.gov.in/](https://www.fisheries.tn.gov.in/) | **100% Verified** | 2026-10-22 |
| **Agriculture & Farmer Welfare** | [https://www.tnagrisnet.tn.gov.in/](https://www.tnagrisnet.tn.gov.in/) | **100% Verified** | 2026-10-22 |
| **Mudhalvarin Mugavari (CM Helpline)** | [https://cmhelpline.tnega.org/](https://cmhelpline.tnega.org/) | **100% Verified** | 2026-10-22 |
| **Central Welfare Schemes Portal** | [https://www.myscheme.gov.in/](https://www.myscheme.gov.in/) | **100% Verified** | 2026-10-22 |

### Dataset Inventory
- **Verified Welfare Schemes**: 17 schemes with detailed eligibility rules, required documents, and procedures.
- **Ramanathapuram Administrative Offices**: 15 departments spanning Collectorate and all 9 Taluks (Ramanathapuram, Rameswaram, Paramakudi, Mudukulathur, Kamuthi, Kadaladi, Thiruvadanai, Kilakarai, RS Mangalam).
- **e-Sevai Administrative Services**: 8 core certificates with official fees (₹60) and processing turnaround times.
- **Grievance Redressal Routes**: 4 channels (CM Helpline 1100, Collectorate Monday Petitions, e-Sevai counter, WhatsApp/Portal).
- **Emergency Helpline Directory**: 9 active 24x7 contacts (1077, 1100, 1093, 108, 101, 100, 1098, 181, 1070).

---

## 🚀 Quick Start Guide (Windows PowerShell)

### Prerequisites
- **Python**: Version 3.10+ (tested and verified on Python 3.14.8 on Windows)
- **Node.js**: Version 18+ (tested with npm)

---

### Step 1: Backend Setup & Launch

Open a PowerShell terminal:

```powershell
# 1. Navigate to the backend directory
cd backend

# 2. (Optional) Create and activate a Python virtual environment
python -m venv venv
.\venv\Scripts\Activate.ps1

# 3. Install required Python packages
pip install -r requirements.txt

# 4. Start the FastAPI backend server
python -m uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

> **Note on Seeding**: On the initial startup, the backend automatically creates all SQLite tables (`citizen_assistant.db`), seeds the 17 verified Ramanathapuram datasets, and creates the default administrator account.

- **Backend API Base**: `http://127.0.0.1:8000`
- **Interactive Swagger Documentation**: `http://127.0.0.1:8000/docs`
- **Health Check Endpoint**: `http://127.0.0.1:8000/api/health`

---

### Step 2: Frontend Setup & Launch

Open a second PowerShell terminal:

```powershell
# 1. Navigate to the frontend directory
cd frontend

# 2. Install dependencies
npm install

# 3. Start the Vite development server
npm run dev
```

- **Frontend Application URL**: `http://localhost:5173`
- The frontend includes a pre-configured Vite proxy forwarding `/api` calls directly to `http://127.0.0.1:8000`.

---

### Step 3: Run Automated Test Suites

#### 1. Backend Test Suite (Pytest)
```powershell
cd backend
pytest -v tests/test_api.py
```
*Executes all 12 automated unit and integration tests covering language detection, eligibility scoring, RAG fallback, authenticated profile updates, scheme bookmarking, checklist item toggling, JSON dataset ingestion, duplicate detection, and feedback submission.*

#### 2. Frontend Production Build
```powershell
cd frontend
npm run build
```
*Compiles TypeScript and bundles production assets into `frontend/dist` with 0 errors.*

---

## 🔑 Default Credentials for Testing

| Role | Email | Password | Access Level |
| :--- | :--- | :--- | :--- |
| **Administrator** | `admin@ramanathapuram.gov.in` | `admin123` | Full access to `/admin` dashboard, scheme editor, dataset ingestion, audit logs |
| **Citizen Demo** | Click the **"Citizen Demo"** button on `/login` | `citizen123` | Personal profile, save schemes, action checklists |

*(Or register a new account on `/register` without needing Aadhaar or OTP).*

---

## ⚙️ Environment Configuration

Configuration is managed via `.env` or system environment variables. Reference template available in `.env.example`:

```bash
# Database Configuration (SQLite default; PostgreSQL ready)
DATABASE_URL=sqlite:///./citizen_assistant.db

# Authentication Security
SECRET_KEY=ramanathapuram-citizen-assistant-super-secure-key-2026
ACCESS_TOKEN_EXPIRE_MINUTES=1440

# LLM / AI Configuration (Optional: provides neural synthesis; fallback runs without it)
GEMINI_API_KEY=
DEFAULT_LLM_MODEL=gemini-2.5-flash
```

---

## 📱 Android APK App (Installable Mobile Application)

The application has been natively packaged and compiled as a standalone **Android APK**:

- **Location**: [`AI_Ramanathapuram_Citizen_Assistant.apk`](file:///C:/Users/ADMIN/OneDrive/Desktop/aiforege/AI_Ramanathapuram_Citizen_Assistant.apk) (at project root, 4.3 MB)
- **Direct Gradle Output**: `frontend/android/app/build/outputs/apk/debug/app-debug.apk`
- **Package ID**: `gov.tn.ramanathapuram.citizen`
- **Target SDK**: Android 34 / 36 (Android 7.0 Nougat to Android 15+)

### How to Install the APK on Your Android Phone:
1. Copy `AI_Ramanathapuram_Citizen_Assistant.apk` to your Android phone (via USB cable, WhatsApp, Google Drive, or Bluetooth).
2. Tap on the `.apk` file on your phone.
3. Allow **"Install from unknown sources"** when prompted.
4. The app **"AI Ramanathapuram Citizen Assistant"** with its official icon will be installed directly on your home screen!

### How to Rebuild the APK (Optional):
```powershell
# 1. Build frontend and sync assets
cd frontend
npm run build
npx cap sync android

# 2. Compile APK with Gradle
$env:JAVA_HOME = "C:\Program Files\Microsoft\jdk-21.0.12.101-hotspot"
$env:Path = "$env:JAVA_HOME\bin;" + $env:Path
cd android
.\gradlew.bat assembleDebug
```

---

## ⚖️ Statutory Disclaimer

> **சட்டப்பூர்வ அறிவிப்பு**: இந்த AI உதவியாளர் குடிமக்களுக்கு வழிகாட்டுதல் மற்றும் தகவல்களை எளிதாக வழங்குவதற்காக உருவாக்கப்பட்டதாகும். திட்டங்களுக்கான இறுதி ஒப்புதல் மற்றும் தகுதி நிர்ணயம் சம்பந்தப்பட்ட தமிழ்நாடு அரசுத் துறைகள் மற்றும் மாவட்ட நிர்வாகத்தின் அதிகாரப்பூர்வ விதிகளுக்கு உட்பட்டது.
>
> **Statutory Notice**: This AI assistant provides guidance and verified public information. Final sanction, approval, and eligibility verification are determined solely by the respective Government of Tamil Nadu departments and Ramanathapuram District Administration in accordance with official rules and submitted documents.
