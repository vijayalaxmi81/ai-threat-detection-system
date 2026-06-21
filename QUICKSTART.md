# Quick Start Guide

Get the Insider Threat Detection System up and running in 5 minutes.

## Local Development (5 minutes)

### 1. Install Dependencies (1 min)

```bash
cd backend
pip install -r requirements.txt
cd ..
```

### 2. Initialize Database & ML Model (2 min)

```bash
cd backend
python init_db.py
cd ..
```

You'll see output like:
```
============================================================
Insider Threat Detection System - Database Initialization
============================================================

[1/3] Initializing SQLite Database...
✓ Database initialized successfully

[2/3] Training ML Model...
Training Isolation Forest model on synthetic data...
This may take a moment...
✓ ML Model trained and saved

[3/3] Verifying Database...
✓ Database verified
```

### 3. Start Backend Server (1 min)

Open a terminal and run:
```bash
cd backend
uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

You'll see:
```
INFO:     Uvicorn running on http://0.0.0.0:8000
INFO:     Application startup complete
```

Visit: **http://localhost:8000/docs** for interactive API documentation

### 4. Start Frontend Server (1 min)

Open another terminal and run:
```bash
cd frontend
python -m http.server 3000
```

Or with Node.js:
```bash
npx http-server -p 3000
```

You'll see:
```
Serving HTTP on 0.0.0.0 port 3000 (http://0.0.0.0:3000/)
```

### 5. Open in Browser

Visit: **http://localhost:3000**

You're all set! The system is running locally.

## Test the System (2 minutes)

### Navigate to Predict Page
1. Click "Predict" in the navigation bar
2. Click "Quick Templates" → "Suspicious Activity"
3. Click "Analyze Threat"
4. See the risk score and assessment

### Check Dashboard
1. Click "Dashboard"
2. View the metrics and charts
3. See the top risk users

### View Logs
1. Click "Activity Logs"
2. See the activity log records
3. Filter by risk level

### Explore Users
1. Click "Users"
2. See employee risk profiles
3. Sort by risk or activity

## File Structure

```
insider-threat-detection/
├── backend/                    # FastAPI backend
│   ├── main.py                 # REST API endpoints
│   ├── ml_model.py             # Isolation Forest ML model
│   ├── database.py             # SQLite operations
│   ├── init_db.py              # Setup script
│   ├── requirements.txt        # Python dependencies
│   ├── threat_detection.db     # SQLite database (auto-created)
│   └── models/                 # ML model files (auto-created)
│
├── frontend/                   # Vanilla JavaScript frontend
│   ├── index.html              # Main page
│   ├── app.js                  # Router & initialization
│   ├── config.js               # Configuration
│   ├── api.js                  # API client
│   ├── styles.css              # Cybersecurity theme
│   └── pages/                  # Page modules
│       ├── dashboard.js
│       ├── predict.js
│       ├── logs.js
│       ├── users.js
│       └── settings.js
│
├── README.md                   # Full documentation
├── DEPLOYMENT.md               # Production deployment guide
└── QUICKSTART.md               # This file
```

## Key Features to Try

### 1. Real-Time Predictions
- Go to **Predict** page
- Use quick templates or enter custom data
- Get instant risk assessment with detailed analysis

### 2. Dashboard Analytics
- Go to **Dashboard**
- View risk distribution
- See department statistics
- Monitor top risk users

### 3. Activity Logs
- Go to **Activity Logs**
- Filter by risk level
- Sort by timestamp
- Export/analyze patterns

### 4. Employee Profiles
- Go to **Users**
- Sort by risk or activity
- Filter by department
- See individual threat profiles

### 5. API Documentation
- Visit **http://localhost:8000/docs**
- Try API endpoints interactively
- Test predictions and queries

## Common Tasks

### Add More Sample Data
```bash
# Submit a prediction (auto-saves to database)
curl -X POST http://localhost:8000/api/predict \
  -H "Content-Type: application/json" \
  -d '{
    "user_id": "EMP001",
    "username": "john_doe",
    "department": "Engineering",
    "action_type": "FILE_READ",
    "hours_worked": 8,
    "files_accessed": 50,
    "data_transferred": 2,
    "login_count": 3
  }'
```

### Reset Database
```bash
# Stop the server (Ctrl+C)
cd backend
rm threat_detection.db
rm -rf models/
python init_db.py
uvicorn main:app --reload
```

### Change API Port
```bash
# Backend on different port
uvicorn main:app --reload --port 8001

# Update frontend/config.js
const API_CONFIG = {
  BASE_URL: 'http://localhost:8001',
  // ...
};
```

### Change Frontend Port
```bash
# Frontend on different port
python -m http.server 4000

# Open http://localhost:4000
```

## Troubleshooting

### "Connection refused" when accessing frontend
- Make sure both servers are running
- Check http://localhost:3000 and http://localhost:8000
- Wait a few seconds for servers to start

### "Module not found" errors
- Reinstall dependencies: `pip install -r backend/requirements.txt`
- Make sure you're in the correct directory
- Check Python version is 3.8+

### Charts not displaying
- Check browser console (F12) for errors
- Ensure backend is running
- Try clearing browser cache

### Database locked error
- Stop the backend server
- Delete threat_detection.db
- Run `python init_db.py` again
- Restart backend

### API returns 404
- Verify backend is running on port 8000
- Check API endpoint path is correct
- Visit http://localhost:8000/docs to see all endpoints

## Next Steps

### Deploy to Production
See [DEPLOYMENT.md](DEPLOYMENT.md) for:
- Deploying backend to Render
- Deploying frontend to Vercel
- Configuring custom domains
- Security hardening

### Learn the Architecture
See [README.md](README.md) for:
- Complete API documentation
- ML model explanation
- Design system details
- Security considerations

### Customize the System
- Modify thresholds in `backend/ml_model.py`
- Add new rules in `_calculate_rule_based_score()`
- Update colors in `frontend/config.js`
- Create additional pages in `frontend/pages/`

## API Quick Reference

### Predict Threat
```javascript
POST /api/predict
Request: { user_id, username, department, action_type, hours_worked, files_accessed, data_transferred, login_count }
Response: { risk_score, risk_level, timestamp }
```

### Get Dashboard
```javascript
GET /api/dashboard/summary
Response: { summary, risk_distribution, users, departments }
```

### Get Logs
```javascript
GET /api/logs?limit=100
Response: { logs }
```

### Get Users
```javascript
GET /api/users
Response: { users }
```

## Support

- **API Docs**: http://localhost:8000/docs
- **Full Guide**: README.md
- **Deployment**: DEPLOYMENT.md
- **GitHub Issues**: Create an issue for bugs/features

---

**Version**: 1.0.0  
**Status**: ✓ Ready to Run  
**Estimated Time**: 5 minutes
