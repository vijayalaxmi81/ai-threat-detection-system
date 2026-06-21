# Quick Reference Card

Handy commands and shortcuts for working with the Insider Threat Detection System.

## Setup Commands

```bash
# Install dependencies
cd backend && pip install -r requirements.txt && cd ..

# Initialize database and ML model (REQUIRED - do this first!)
cd backend && python init_db.py && cd ..

# Start backend server
cd backend && uvicorn main:app --reload --port 8000

# Start frontend server (new terminal)
cd frontend && python -m http.server 3000

# Start with different port
cd frontend && python -m http.server 4000
```

## URLs

```
Development:
- Frontend:     http://localhost:3000
- Backend:      http://localhost:8000
- API Docs:     http://localhost:8000/docs
- ReDoc:        http://localhost:8000/redoc
- Health:       http://localhost:8000/health
```

## API Endpoints

### Predictions
```
POST /api/predict
Body: {
  user_id: "EMP001",
  username: "john_doe",
  department: "Engineering",
  action_type: "LOGIN",
  hours_worked: 8,
  files_accessed: 50,
  data_transferred: 2,
  login_count: 3
}
Response: { risk_score: 25, risk_level: "Low", timestamp: "..." }
```

### Activity Logs
```
POST /api/logs          # Submit new log
GET /api/logs?limit=50  # Get logs
GET /api/logs/user/{id} # User's logs
GET /api/threats/high-risk?threshold=75  # High-risk only
```

### Analytics
```
GET /api/dashboard/summary       # Full dashboard data
GET /api/stats/risk-distribution # Risk breakdown
GET /api/stats/departments       # Department stats
GET /api/users                   # All user profiles
```

## File Locations

```
Backend:
- API:          backend/main.py
- ML Model:     backend/ml_model.py
- Database:     backend/database.py
- Setup:        backend/init_db.py
- Dependencies: backend/requirements.txt
- Database:     backend/threat_detection.db (auto-created)

Frontend:
- Entry:        frontend/index.html
- Router:       frontend/app.js
- Config:       frontend/config.js
- API Client:   frontend/api.js
- Styles:       frontend/styles.css
- Pages:        frontend/pages/*.js

Documentation:
- Full Guide:   README.md
- Quick Start:  QUICKSTART.md
- Deploy:       DEPLOYMENT.md
- Architecture: ARCHITECTURE.md
- Summary:      PROJECT_SUMMARY.md
- This:         REFERENCE.md
```

## Common Tasks

### Test Prediction
```bash
# Using curl
curl -X POST http://localhost:8000/api/predict \
  -H "Content-Type: application/json" \
  -d '{
    "user_id": "EMP001",
    "username": "john_doe",
    "department": "Engineering",
    "action_type": "LOGIN",
    "hours_worked": 8,
    "files_accessed": 50,
    "data_transferred": 2,
    "login_count": 3
  }'
```

### Check API Health
```bash
curl http://localhost:8000/health
```

### Get Dashboard Data
```bash
curl http://localhost:8000/api/dashboard/summary
```

### Reset Database
```bash
cd backend
rm threat_detection.db
rm -rf models/
python init_db.py
uvicorn main:app --reload
```

### View Database
```bash
sqlite3 backend/threat_detection.db
# Inside sqlite3:
.tables                          # Show tables
SELECT COUNT(*) FROM activity_logs;  # Row count
SELECT * FROM activity_logs LIMIT 5;  # View logs
.quit                            # Exit
```

### Change Ports
```bash
# Backend on 8001
cd backend && uvicorn main:app --reload --port 8001

# Frontend on 4000
cd frontend && python -m http.server 4000

# Update config
frontend/config.js → API_CONFIG.BASE_URL = 'http://localhost:8001'
```

## Configuration

### Backend (backend/.env or environment variables)
```
FASTAPI_ENV=production          # development or production
DATABASE_PATH=backend/threat_detection.db  # Database file
CORS_ORIGINS=*                  # Restrict in production
API_HOST=0.0.0.0
API_PORT=8000
```

### Frontend (frontend/config.js)
```javascript
API_CONFIG.BASE_URL = 'http://localhost:8000'  // Local dev
API_CONFIG.BASE_URL = 'https://api.render.com' // Production
```

## Debugging

### Check API is Running
```bash
# In browser or terminal
http://localhost:8000/health

# Should return:
# {"status": "healthy", "service": "...", "timestamp": "..."}
```

### Check Frontend is Running
```bash
# In browser
http://localhost:3000

# Check browser console (F12)
# Look for API connection status
```

### View Backend Logs
```bash
# Terminal running uvicorn shows:
# - Requests received
# - Errors and exceptions
# - Model training progress
```

### View Frontend Console
```bash
# F12 → Console tab
# Check for:
# - API request logs
# - JavaScript errors
# - Network requests
```

## Database Schema

```sql
CREATE TABLE activity_logs (
    id INTEGER PRIMARY KEY,
    user_id TEXT,
    username TEXT,
    department TEXT,
    action_type TEXT,
    timestamp DATETIME,
    hours_worked REAL,
    files_accessed INTEGER,
    data_transferred REAL,
    login_count INTEGER,
    ml_anomaly_score REAL,
    rule_based_score REAL,
    overall_risk_score INTEGER,
    risk_level TEXT
)
```

## ML Model Info

```
Algorithm:      Isolation Forest
Trees:          100
Contamination:  0.08 (8% anomalies)
Features:       6 (hours, files, data, logins, dept, action)
Training Data:  1000 samples (~92% normal, ~8% anomaly)
Training Time:  ~1-2 minutes (first run)
Prediction:     <100ms
Model Files:    backend/models/*.pkl
```

## Risk Scoring Formula

```
ML Score = model.decision_function(features) → normalized 0-100

Rule Score:
  - Hours > 12:         +25
  - Data > 20GB:        +30
  - Logins > 10:        +25
  - Off-hours:          +20
  - Files > 100:        +20
  - Unauthorized admin: +40
  (max: 100)

Final = (ML × 0.70) + (Rules × 0.30)
```

## Quick Templates (Frontend)

In Predict page, click "Quick Templates" to auto-fill forms:

### Normal Activity
```
User: EMP001 / john_doe
Dept: Engineering
Hours: 8, Files: 50, Data: 2GB, Logins: 3
Expected Score: ~15 (Low)
```

### Suspicious Activity
```
User: EMP002 / jane_smith
Dept: Finance
Hours: 12, Files: 150, Data: 15GB, Logins: 8
Expected Score: ~45 (Medium)
```

### Critical Alert
```
User: EMP003 / bob_wilson
Dept: IT
Hours: 18, Files: 500, Data: 50GB, Logins: 25
Expected Score: ~85 (Critical)
```

## Performance Targets

```
API Response:       <500ms
Database Query:     <50ms
ML Prediction:      <100ms
Chart Rendering:    <1s
Page Load:          <2s
Frontend:           <100KB (gzipped)
Backend Startup:    <5s
Model Training:     1-2 minutes (first run)
```

## Deployment Checklist

- [ ] Code pushed to GitHub
- [ ] Backend deployed to Render
- [ ] Frontend deployed to Vercel
- [ ] API URL updated in frontend config
- [ ] CORS configured for production
- [ ] Health check passes
- [ ] Prediction works end-to-end
- [ ] Dashboard displays data
- [ ] Logs show activity
- [ ] Users page shows profiles
- [ ] Settings shows healthy API
- [ ] HTTPS enabled
- [ ] No console errors

## Troubleshooting

| Issue | Solution |
|-------|----------|
| "Connection refused" | Check both servers running |
| "Module not found" | `pip install -r requirements.txt` |
| "Database locked" | Delete `.db` file, run `init_db.py` |
| "Port 8000 in use" | Use `--port 8001` or kill process |
| "Charts not showing" | Clear browser cache, reload |
| "API returns 404" | Check endpoint path, port 8000 |
| "Form submission fails" | Check API is healthy `/health` |
| "Slow model training" | First run only, 1-2 minutes normal |

## Environment Files

### backend/.env.example
```
FASTAPI_ENV=production
DATABASE_PATH=backend/threat_detection.db
API_HOST=0.0.0.0
API_PORT=8000
CORS_ORIGINS=*
```

### frontend/config.js
```javascript
const API_CONFIG = {
  BASE_URL: 'http://localhost:8000',
  TIMEOUT: 10000,
  endpoints: { ... }
};
```

## Dependencies

### Python
```
fastapi==0.104.1
uvicorn==0.24.0
pydantic==2.5.0
scikit-learn==1.3.2
numpy==1.26.2
```

### Frontend (CDN)
```
Bootstrap 5.3.0
Chart.js 4.4.0
Font Awesome 6.4.0
```

## Documentation Structure

```
Getting Started         → QUICKSTART.md
Production Deployment  → DEPLOYMENT.md
Full Documentation     → README.md
System Design          → ARCHITECTURE.md
Project Completion     → PROJECT_SUMMARY.md
Quick Reference        → REFERENCE.md (this file)
```

## Contact & Support

- **API Docs**: http://localhost:8000/docs
- **README**: See README.md
- **Deployment**: See DEPLOYMENT.md
- **Architecture**: See ARCHITECTURE.md

---

**Quick Reference v1.0**  
**Last Updated**: May 2024
