# AI-Based Insider Threat Detection System

An advanced threat detection system that uses machine learning to identify suspicious employee behavior and potential insider threats. The system combines Isolation Forest anomaly detection with rule-based scoring for comprehensive threat assessment.

## 🎯 Features

- **ML-Based Threat Detection**: Isolation Forest algorithm detects unusual behavior patterns
- **Hybrid Scoring**: 70% ML anomaly detection + 30% rule-based threat scoring
- **Real-Time Predictions**: Submit employee activity data and get immediate risk assessment
- **Comprehensive Dashboard**: Visualize threats, users, and department statistics
- **Activity Logging**: Complete audit trail of all employee activities
- **Department Analytics**: Department-level risk analysis and statistics
- **User Profiles**: View individual employee threat profiles and activity history

## 🏗️ Architecture

### Backend (FastAPI + Python)
```
backend/
├── main.py              # FastAPI application with REST APIs
├── ml_model.py          # Isolation Forest ML model
├── database.py          # SQLite database operations
├── init_db.py           # Database initialization script
├── requirements.txt     # Python dependencies
└── .env.example         # Environment configuration template
```

### Frontend (Vanilla JavaScript + Bootstrap 5)
```
frontend/
├── index.html           # Main HTML structure
├── app.js               # Application router and initialization
├── config.js            # API and theme configuration
├── api.js               # API client functions
├── styles.css           # Cybersecurity theme styling
└── pages/
    ├── dashboard.js     # Dashboard overview page
    ├── predict.js       # Threat prediction page
    ├── logs.js          # Activity logs viewer
    ├── users.js         # Employee profiles
    └── settings.js      # System settings page
```

### Database (SQLite)
```
threat_detection.db
└── activity_logs (14 columns)
    ├── id (primary key)
    ├── user_id, username, department
    ├── action_type, timestamp
    ├── hours_worked, files_accessed, data_transferred, login_count
    ├── ml_anomaly_score, rule_based_score
    ├── overall_risk_score, risk_level
```

## 🚀 Getting Started

### Prerequisites
- Python 3.8+
- Node.js 14+ (for frontend development)
- Git

### Local Development Setup

#### 1. Clone Repository
```bash
git clone <your-repo-url>
cd insider-threat-detection
```

#### 2. Backend Setup

```bash
# Install Python dependencies
cd backend
pip install -r requirements.txt

# Initialize database and train ML model
python init_db.py

# Start FastAPI server
uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

The backend will be available at `http://localhost:8000`
- API documentation: `http://localhost:8000/docs`
- ReDoc: `http://localhost:8000/redoc`

#### 3. Frontend Setup

```bash
# In a new terminal, start a simple HTTP server
cd frontend
python -m http.server 3000

# Or using Node.js http-server
npx http-server -p 3000
```

The frontend will be available at `http://localhost:3000`

#### 4. Test the System

1. Open `http://localhost:3000` in your browser
2. Navigate to the Predict page
3. Submit test data using quick templates (Normal, Suspicious, Critical)
4. View results on the Dashboard

## 📊 Machine Learning Model

### Isolation Forest Algorithm
- **Purpose**: Unsupervised anomaly detection
- **Features**: 
  - Hours worked
  - Files accessed
  - Data transferred
  - Login count
  - Department (encoded)
  - Action type (encoded)
- **Contamination**: 8% (expects ~8% anomalies in training data)
- **Trees**: 100 estimators for robust detection

### Hybrid Scoring
```
Final Risk Score = (ML Score × 0.70) + (Rule Score × 0.30)
```

**Rule-Based Scoring** considers:
- Excessive work hours (>12 hrs)
- Large data transfers (>20 GB)
- Suspicious login patterns (>10 logins)
- Access outside business hours
- File access spikes (>100 files)
- Unauthorized admin access

### Risk Levels
- **Low** (0-25): Normal activity
- **Medium** (25-50): Unusual patterns detected
- **High** (50-75): Suspicious activity
- **Critical** (75-100): Imminent threat

## 🔌 API Endpoints

### Prediction API
```bash
POST /api/predict
# Request: { user_id, username, department, action_type, hours_worked, ... }
# Response: { user_id, risk_score, risk_level, timestamp }
```

### Activity Logs API
```bash
POST /api/logs                          # Submit new activity log
GET /api/logs?limit=100                 # Get all logs
GET /api/logs/user/{user_id}            # Get user's logs
GET /api/threats/high-risk?threshold=75 # Get high-risk logs
```

### Analysis API
```bash
GET /api/dashboard/summary              # Dashboard data
GET /api/users                          # All users with risk profiles
GET /api/stats/risk-distribution        # Risk level distribution
GET /api/stats/departments              # Department statistics
```

## 🎨 Frontend Pages

### 1. Dashboard
- Key metrics (total activities, threats, users)
- Risk distribution chart (doughnut)
- Department risk levels (bar chart)
- Top risk users table

### 2. Predict
- Activity data input form
- Real-time threat prediction
- Quick templates (normal, suspicious, critical)
- Risk assessment visualization
- Detailed recommendations

### 3. Activity Logs
- Filterable activity log table
- Filter by risk level
- Sort by timestamp
- High-risk logs view

### 4. Users
- Employee profiles with risk scores
- Sort by risk, activity, or name
- Department filtering
- Department statistics
- Last activity tracking

### 5. Settings
- API configuration
- System information
- API endpoint reference
- Deployment guide
- Health check status

## 🌈 Design System

### Color Scheme (Cybersecurity Theme)
- **Primary**: #1a1a2e (Dark navy)
- **Secondary**: #16213e (Darker navy)
- **Accent**: #e94560 (Red)
- **Success**: #2ecc71 (Green - Low risk)
- **Warning**: #f39c12 (Orange - Medium risk)
- **Danger**: #e74c3c (Red - High risk)
- **Critical**: #c0392b (Dark red - Critical)
- **Background**: #0f0f1e (Very dark)

### UI Components
- Bootstrap 5 components
- Chart.js for visualizations
- Custom cybersecurity styling
- Responsive design (mobile-first)
- Dark theme throughout

## 🚢 Deployment

### Backend Deployment (Render.com)

1. **Create Render Account**
   - Sign up at https://render.com

2. **Create Web Service**
   - Select "New +" → "Web Service"
   - Connect your GitHub repository
   - Choose Python environment

3. **Configure Build & Start Commands**
   ```bash
   # Build command
   pip install -r backend/requirements.txt

   # Start command
   cd backend && uvicorn main:app --host 0.0.0.0 --port 8000
   ```

4. **Set Environment Variables**
   ```
   FASTAPI_ENV=production
   DATABASE_PATH=backend/threat_detection.db
   ```

5. **Deploy**
   - Note your Render URL (e.g., `https://your-app.render.com`)
   - Backend API available at `https://your-app.render.com`

### Frontend Deployment (Vercel)

1. **Import Project**
   - Sign in to Vercel
   - Click "Add New" → "Project"
   - Select your GitHub repository

2. **Configure**
   - Root directory: `frontend`
   - Build command: (leave empty for static site)
   - Output directory: `frontend`

3. **Environment Variables**
   ```
   REACT_APP_API_URL=https://your-app.render.com
   ```

4. **Deploy**
   - Vercel will automatically deploy on git push
   - Your frontend is live at `https://your-vercel-app.vercel.app`

5. **Update Backend CORS**
   ```python
   # In backend/main.py, update CORS origins
   allow_origins=["https://your-vercel-app.vercel.app"]
   ```

### Database (SQLite on Render)
- SQLite database file (`threat_detection.db`) is automatically persisted
- Database files are stored in `/opt/render/project/src/backend/`
- Note: File-based databases have limitations for concurrent users

## 📈 Usage Scenarios

### Scenario 1: Real-Time Threat Assessment
```javascript
// Submit activity data for immediate prediction
const result = await predictThreat({
  user_id: 'EMP001',
  username: 'john_doe',
  department: 'Finance',
  action_type: 'DATA_DOWNLOAD',
  hours_worked: 18,
  files_accessed: 500,
  data_transferred: 45,
  login_count: 15
});
// Returns: { risk_score: 82, risk_level: 'Critical', ... }
```

### Scenario 2: Activity Monitoring
```javascript
// Log all employee activities automatically
// System calculates risk scores in real-time
const logs = await submitActivityLog({
  user_id: 'EMP002',
  username: 'jane_smith',
  department: 'Engineering',
  action_type: 'FILE_READ',
  hours_worked: 8,
  files_accessed: 50,
  data_transferred: 2,
  login_count: 3
});
```

### Scenario 3: Dashboard Monitoring
```javascript
// Get comprehensive threat overview
const summary = await getDashboardSummary();
// Returns: { 
//   summary: { total_logs, critical_threats, high_threats, total_users },
//   risk_distribution: { Low, Medium, High, Critical },
//   users: [ ... ],
//   departments: [ ... ]
// }
```

## 🔒 Security Considerations

### Current Implementation
- ✓ CORS enabled for development
- ✓ Input validation with Pydantic
- ✓ SQLite with parameterized queries
- ✓ No hardcoded secrets

### Production Recommendations
- [ ] Restrict CORS origins to your domain
- [ ] Implement authentication (JWT, OAuth)
- [ ] Use PostgreSQL instead of SQLite
- [ ] Add rate limiting
- [ ] Implement request validation
- [ ] Use HTTPS only
- [ ] Set secure headers
- [ ] Monitor and log API access
- [ ] Regularly update dependencies

## 📝 Configuration Files

### Backend Configuration
```python
# backend/.env
FASTAPI_ENV=production
DATABASE_PATH=backend/threat_detection.db
API_HOST=0.0.0.0
API_PORT=8000
CORS_ORIGINS=*
```

### Frontend Configuration
```javascript
// frontend/config.js
const API_CONFIG = {
  BASE_URL: process.env.REACT_APP_API_URL || 'http://localhost:8000',
  // ... other settings
};
```

## 🐛 Troubleshooting

### Backend Issues

**Port 8000 already in use**
```bash
# Use different port
uvicorn main:app --port 8001
```

**Module import errors**
```bash
# Reinstall dependencies
pip install -r backend/requirements.txt
```

**Database locked error**
```bash
# Delete database and reinitialize
rm backend/threat_detection.db
python backend/init_db.py
```

### Frontend Issues

**API connection refused**
- Ensure backend is running on correct port
- Check API_CONFIG.BASE_URL in config.js
- Verify CORS is enabled in backend

**Charts not rendering**
- Clear browser cache
- Check Chart.js is loaded (console errors)
- Verify data format from API

## 📚 Documentation Links

- [FastAPI Documentation](https://fastapi.tiangolo.com/)
- [scikit-learn Isolation Forest](https://scikit-learn.org/stable/modules/generated/sklearn.ensemble.IsolationForest.html)
- [Bootstrap 5 Documentation](https://getbootstrap.com/docs/5.0/)
- [Chart.js Documentation](https://www.chartjs.org/)
- [Render.com Deployment Guide](https://render.com/docs)
- [Vercel Deployment Guide](https://vercel.com/docs)

## 🤝 Contributing

This is an educational project. For modifications and improvements:
1. Create a new branch
2. Make your changes
3. Test thoroughly
4. Submit a pull request

## 📄 License

This project is provided as-is for educational and research purposes.

## 🎓 Key Concepts

### Isolation Forest
An ensemble method for anomaly detection that isolates anomalies by randomly selecting features and thresholds. Anomalies are isolated faster than normal points, resulting in shorter path lengths in the forest.

### Hybrid Scoring
Combines machine learning detection (objective anomaly detection) with rule-based assessment (domain expertise and known threats) for more accurate and explainable results.

### Insider Threat Detection
Focuses on identifying employees or contractors who abuse access privileges to harm the organization through data theft, fraud, sabotage, or espionage.

---

**Version**: 1.0.0  
**Last Updated**: May 2024  
**Status**: Production Ready
