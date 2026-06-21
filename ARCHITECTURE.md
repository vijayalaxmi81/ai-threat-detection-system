# System Architecture

## Overview

The Insider Threat Detection System is a full-stack application with a clear separation of concerns between the backend ML engine, frontend UI, and database layer.

```
┌─────────────────────────────────────────────────────────────┐
│                    Web Browser (Client)                      │
│  ┌──────────────────────────────────────────────────────┐   │
│  │  Vanilla JavaScript Frontend (Bootstrap 5 + Chart.js) │   │
│  │  • Dashboard        • Predict                         │   │
│  │  • Activity Logs    • Users                           │   │
│  │  • Settings                                           │   │
│  └──────────────────────────────────────────────────────┘   │
└────────────────────────────────────────────────────────────┬─┘
                         ↓ HTTP/REST API
┌─────────────────────────────────────────────────────────────┐
│              FastAPI Backend (Python 3.8+)                   │
│  ┌──────────────────────────────────────────────────────┐   │
│  │  REST API Endpoints                                  │   │
│  │  • POST /api/predict       - Get risk prediction     │   │
│  │  • POST /api/logs          - Submit activity log     │   │
│  │  • GET /api/logs           - Retrieve all logs       │   │
│  │  • GET /api/dashboard/summary - Dashboard data       │   │
│  │  • GET /api/users          - All user profiles       │   │
│  └──────────────────────────────────────────────────────┘   │
│  ┌──────────────────────────────────────────────────────┐   │
│  │  ML Engine (Isolation Forest)                        │   │
│  │  • Anomaly detection (70% of risk score)             │   │
│  │  • Feature scaling and encoding                      │   │
│  │  • Model persistence with pickle                     │   │
│  └──────────────────────────────────────────────────────┘   │
│  ┌──────────────────────────────────────────────────────┐   │
│  │  Business Logic & Scoring                            │   │
│  │  • Hybrid scoring (70% ML + 30% rules)               │   │
│  │  • Rule-based threat assessment                      │   │
│  │  • Risk level classification                         │   │
│  └──────────────────────────────────────────────────────┘   │
└────────────────────────────────────────────────────────────┬─┘
                         ↓ SQL Queries
┌─────────────────────────────────────────────────────────────┐
│           SQLite Database (threat_detection.db)              │
│  ┌──────────────────────────────────────────────────────┐   │
│  │  activity_logs Table (14 columns)                    │   │
│  │  • User info: id, user_id, username, department     │   │
│  │  • Activity: action_type, timestamp                 │   │
│  │  • Metrics: hours_worked, files_accessed, etc.      │   │
│  │  • Scores: ml_anomaly, rule_based, overall_risk     │   │
│  └──────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────┘
```

## Backend Architecture

### Layer 1: API Layer (main.py)

FastAPI application exposing REST endpoints for:
- Threat predictions
- Activity log submission and retrieval
- Dashboard analytics
- User profiles
- Statistical analysis

**Key Components:**
```python
@app.post("/api/predict")          # Real-time threat prediction
@app.post("/api/logs")              # Store activity logs
@app.get("/api/logs")               # Retrieve logs with pagination
@app.get("/api/dashboard/summary")  # Comprehensive dashboard data
@app.get("/api/users")              # User risk profiles
@app.get("/api/stats/risk-distribution")  # Risk level breakdown
```

**Error Handling:**
- Pydantic validation for all inputs
- HTTP status codes (200, 404, 500)
- Detailed error messages
- CORS headers for frontend access

### Layer 2: ML Engine (ml_model.py)

Isolation Forest anomaly detection with hybrid scoring.

**Architecture:**
```
Input Features (6)
    ↓
StandardScaler (normalization)
    ↓
Isolation Forest (100 trees)
    ↓
Anomaly Score
    ↓
Hybrid Scoring {
    ML Score (70%):     -0.5 to +0.5 → 0-100
    Rule Score (30%):   Predefined thresholds
    Final Score:        0-100
}
    ↓
Risk Level Classification
```

**Training Pipeline:**
```
1. Generate 1000+ synthetic activity logs
   - 92% normal behavior
   - 8% anomalies (overwork, data theft, privilege escalation)

2. Feature Encoding
   - StandardScaler: Normalize numeric features
   - LabelEncoder: Encode categorical features (department, action_type)

3. Model Training
   - Isolation Forest with contamination=0.08
   - 100 estimators for robustness
   - Save model, scaler, and encoders to pickle files

4. Inference
   - Load persisted model and encoders
   - Normalize input
   - Generate anomaly score
   - Apply rule-based scoring
   - Return risk score and level
```

**Scoring Formula:**
```
ML Anomaly Score = model.decision_function(scaled_features)
                 (normalized to 0-100 range)

Rule-Based Score = sum of rule violations
                 - Excessive hours (>12): +25
                 - Large transfers (>20GB): +30
                 - Many logins (>10): +25
                 - Off-hours access: +20
                 - File spikes (>100): +20
                 - Unauthorized admin: +40
                 (capped at 100)

Final Risk Score = (ML Score × 0.70) + (Rule Score × 0.30)
```

### Layer 3: Database Layer (database.py)

SQLite database abstraction with prepared statements.

**Schema:**
```sql
CREATE TABLE activity_logs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id TEXT NOT NULL,
    username TEXT NOT NULL,
    department TEXT NOT NULL,
    action_type TEXT NOT NULL,
    timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
    hours_worked REAL DEFAULT 0,
    files_accessed INTEGER DEFAULT 0,
    data_transferred REAL DEFAULT 0,
    login_count INTEGER DEFAULT 0,
    ml_anomaly_score REAL DEFAULT 0,
    rule_based_score REAL DEFAULT 0,
    overall_risk_score INTEGER DEFAULT 0,
    risk_level TEXT DEFAULT 'Low'
)
```

**Indexes for Performance:**
```sql
CREATE INDEX idx_user_id ON activity_logs(user_id)
CREATE INDEX idx_timestamp ON activity_logs(timestamp)
CREATE INDEX idx_risk_level ON activity_logs(risk_level)
```

**Key Operations:**
- `add_activity_log()` - Insert new record with calculated scores
- `get_all_logs()` - Pagination and filtering
- `get_users_summary()` - Aggregated user statistics
- `get_risk_distribution()` - Risk level counts
- `get_department_stats()` - Department-level analytics

## Frontend Architecture

### Layer 1: Entry Point (index.html)

Single HTML file with:
- Navigation bar with page links
- Page container for dynamic content
- Script imports for modules
- Bootstrap 5 and Chart.js CDN links

### Layer 2: Application Router (app.js)

Handles page navigation and initialization:
```
User clicks nav link
    ↓
Route page to appropriate handler
    ↓
Load page module (e.g., renderDashboard)
    ↓
API calls for data
    ↓
Render HTML and attach listeners
    ↓
Display page to user
```

**Navigation Flow:**
```
Dashboard → Chart rendering
Predict   → Form submission, risk calculation
Logs      → Table display, filtering
Users     → Profile cards, sorting
Settings  → Configuration, API status
```

### Layer 3: Configuration (config.js)

Centralized settings for:
- API base URL
- Color scheme (cybersecurity theme)
- Risk level definitions
- Department and action type enumerations

### Layer 4: API Client (api.js)

Async functions for backend communication:
```javascript
// Prediction
predictThreat(data)          // Submit activity for scoring

// Logs
submitActivityLog(data)      // Store activity
getAllLogs(limit)            // Fetch all logs
getUserLogs(userId)          // User-specific logs
getHighRiskLogs(threshold)   // Filter by risk

// Analytics
getDashboardSummary()        // Dashboard data
getDepartmentStats()         // Dept statistics
getRiskDistribution()        // Risk breakdown
getAllUsers()                // User profiles
```

**Error Handling:**
- Timeout protection (10 seconds)
- Fetch error handling
- User-friendly error messages
- Console logging for debugging

### Layer 5: Page Modules (pages/)

Individual page implementations:

**dashboard.js:**
- Fetch summary data
- Render stat cards
- Create charts (Chart.js)
- Display high-risk users table

**predict.js:**
- Render prediction form
- Handle form submission
- Call prediction API
- Display risk assessment
- Show recommendations

**logs.js:**
- Fetch activity logs
- Display in table format
- Support filtering by risk level
- Pagination support

**users.js:**
- Fetch user summary
- Display user profiles
- Support sorting and filtering
- Show department statistics

**settings.js:**
- Display API configuration
- Show system information
- API endpoint documentation
- Deployment guide

### Layer 6: Styling (styles.css)

Cybersecurity-themed CSS:
- Dark background (#0f0f1e)
- Navy primary color (#1a1a2e)
- Red accent color (#e94560)
- Risk level color coding
- Responsive design with Bootstrap utility classes

**Design System:**
- Risk colors: Green (low), Orange (medium), Red (high), Dark red (critical)
- Typography: Segoe UI sans-serif
- Shadows and borders for depth
- Hover effects for interactivity
- Mobile-first responsive layout

## Data Flow Examples

### Example 1: Threat Prediction

```
User enters activity data in Predict form
    ↓
Form submission event triggered
    ↓
Frontend calls POST /api/predict
    ↓
Backend receives request
    ↓
Pydantic validates input
    ↓
ML model scores anomalies (70%)
    ↓
Rule-based engine scores violations (30%)
    ↓
Hybrid score calculated (0-100)
    ↓
Risk level assigned (Low/Medium/High/Critical)
    ↓
Data saved to database
    ↓
Response sent to frontend
    ↓
Results displayed with visualization
```

### Example 2: Dashboard Load

```
User navigates to Dashboard
    ↓
renderDashboard() called
    ↓
Frontend calls GET /api/dashboard/summary
    ↓
Backend aggregates data:
   - count logs by risk level
   - sum critical threats
   - get top users by risk
   - dept statistics
    ↓
Database queries executed:
   - SELECT COUNT(*) by risk_level
   - SELECT * WHERE risk_level='Critical'
   - GROUP BY and aggregations
    ↓
Data returned to frontend
    ↓
Frontend creates charts:
   - Doughnut chart (risk distribution)
   - Bar chart (dept averages)
   - Users table (top 10 by risk)
    ↓
Dashboard rendered with data
```

## Deployment Architecture

### Development Environment
```
Local Machine:
  Backend: uvicorn main:app --reload --port 8000
  Frontend: python -m http.server 3000
  Database: SQLite (local file)
```

### Production Environment
```
┌──────────────────────────────┐
│     Vercel (Frontend)        │
│  insider-threat.vercel.app   │
│  - Static HTML/JS/CSS        │
│  - CDN distribution          │
│  - Auto-deploy on git push   │
└──────────────────────────────┘
           ↓ HTTPS
┌──────────────────────────────┐
│   Render (Backend)           │
│  insider-threat-api.render   │
│  - FastAPI application       │
│  - Python environment        │
│  - SQLite persistence        │
└──────────────────────────────┘
           ↓ SQL
┌──────────────────────────────┐
│   SQLite Database            │
│  threat_detection.db         │
│  (persisted on Render)       │
└──────────────────────────────┘
```

## Security Architecture

### Input Validation
- Pydantic models validate all API input
- Type checking and constraints
- No direct SQL injection risk (parameterized queries)

### API Security
- CORS enabled with configurable origins
- HTTP-only communication (HTTPS in production)
- No authentication required (for demo)
- Error responses don't leak sensitive data

### Data Security
- SQLite with parameterized queries
- Database operations through abstraction layer
- No hardcoded credentials
- Environment variables for configuration

### Frontend Security
- XSS protection through DOM methods
- No eval() or dynamic code execution
- Content Security Policy headers (in production)
- Input validation before API calls

## Performance Optimizations

### Backend
- Connection pooling for SQLite
- Database indexes on frequently queried columns
- Model caching (pickle files)
- Efficient aggregation queries

### Frontend
- Module imports (no global scope pollution)
- Event delegation for dynamic content
- Chart.js for optimized visualizations
- CSS selectors for performance

### Deployment
- CDN distribution (Vercel)
- Caching headers
- Compression enabled
- Database persistence between restarts

## Scalability Considerations

### Current Limitations
- SQLite: Single-threaded, not suitable for >1000 concurrent users
- In-memory ML model
- Single backend instance

### Future Improvements
1. **Database Scaling**
   - Migrate to PostgreSQL
   - Connection pooling (pgBouncer)
   - Read replicas for analytics

2. **ML Model Scaling**
   - Model serving (MLflow, TensorFlow Serving)
   - Batch prediction pipeline
   - Model versioning

3. **Backend Scaling**
   - Load balancing
   - Auto-scaling with Render
   - Microservices architecture

4. **Frontend Optimization**
   - Webpack bundling
   - Code splitting
   - Service workers for offline support

## File Organization

```
insider-threat-detection/
├── backend/
│   ├── __init__.py              # Package init
│   ├── main.py                  # FastAPI app (354 lines)
│   ├── ml_model.py              # ML engine (247 lines)
│   ├── database.py              # DB layer (225 lines)
│   ├── init_db.py               # Setup script (77 lines)
│   ├── requirements.txt          # Dependencies
│   ├── .env.example              # Config template
│   ├── threat_detection.db      # Database (auto-created)
│   └── models/                   # ML models (auto-created)
│
├── frontend/
│   ├── index.html                # Entry HTML (70 lines)
│   ├── app.js                    # Router (163 lines)
│   ├── config.js                 # Config (72 lines)
│   ├── api.js                    # API client (154 lines)
│   ├── styles.css                # Styling (445 lines)
│   └── pages/
│       ├── dashboard.js          # Dashboard (295 lines)
│       ├── predict.js            # Prediction (440 lines)
│       ├── logs.js               # Activity logs (236 lines)
│       ├── users.js              # User profiles (333 lines)
│       └── settings.js           # Settings (320 lines)
│
├── README.md                      # Full documentation (442 lines)
├── QUICKSTART.md                 # Quick start guide (303 lines)
├── DEPLOYMENT.md                 # Deployment guide (499 lines)
├── ARCHITECTURE.md               # This file
├── vercel.json                   # Vercel config
├── render.yaml                   # Render config
├── .gitignore                    # Git ignore rules
└── package.json                  # Project metadata
```

## Technology Stack

### Backend
- **Framework**: FastAPI 0.104.1
- **Server**: Uvicorn 0.24.0
- **ML Library**: scikit-learn 1.3.2
- **Data Processing**: NumPy 1.26.2
- **Validation**: Pydantic 2.5.0
- **Database**: SQLite3
- **Language**: Python 3.8+

### Frontend
- **Framework**: Vanilla JavaScript (ES6+)
- **UI Library**: Bootstrap 5
- **Charting**: Chart.js 4.4.0
- **Icons**: Font Awesome 6.4.0
- **Styling**: Custom CSS

### Infrastructure
- **Backend Hosting**: Render.com
- **Frontend Hosting**: Vercel
- **Version Control**: GitHub
- **Database**: SQLite (Render persistence)

## Key Design Decisions

1. **Isolation Forest**: Chosen for its efficiency in unsupervised anomaly detection without requiring labeled data
2. **Hybrid Scoring**: Combines ML objectivity with domain expertise from rule-based scoring
3. **Vanilla Frontend**: No framework overhead, lightweight, easy to modify
4. **SQLite**: Simple development, persists data between deployments
5. **Modular Architecture**: Clear separation of concerns, easy to test and maintain

---

**Architecture Version**: 1.0.0  
**Last Updated**: May 2024
