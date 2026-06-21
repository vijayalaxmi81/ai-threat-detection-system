"""
FastAPI Backend for Insider Threat Detection System
Provides REST APIs for threat detection, predictions, and data retrieval
"""
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Dict, Optional
from datetime import datetime
import os
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

# Import our modules
from database import db
from ml_model import threat_model

# Initialize FastAPI app
app = FastAPI(
    title="Insider Threat Detection API",
    description="AI-Based system for detecting insider threats",
    version="1.0.0"
)

# Enable CORS for frontend requests
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Allow all origins (configure this in production)
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ============ Pydantic Models ============

class ActivityLog(BaseModel):
    """Model for activity log submission"""
    user_id: str
    username: str
    department: str
    action_type: str
    hours_worked: float = 0
    files_accessed: int = 0
    data_transferred: float = 0
    login_count: int = 0

class PredictionRequest(BaseModel):
    """Model for prediction request"""
    user_id: str
    username: str
    department: str
    action_type: str
    hours_worked: float = 0
    files_accessed: int = 0
    data_transferred: float = 0
    login_count: int = 0

class PredictionResponse(BaseModel):
    """Model for prediction response"""
    user_id: str
    risk_score: int
    risk_level: str
    timestamp: str

# ============ Health Check ============

@app.get("/health")
async def health_check():
    """
    Health check endpoint to verify API is running
    Returns: Status and uptime information
    """
    return {
        "status": "healthy",
        "service": "Insider Threat Detection API",
        "timestamp": datetime.now().isoformat()
    }

# ============ Prediction API ============

@app.post("/api/predict", response_model=PredictionResponse)
async def predict_threat(request: PredictionRequest):
    """
    Predict threat level for an activity
    - Takes employee activity data as input
    - Uses ML model + rule-based scoring (70% ML + 30% rules)
    - Returns risk score (0-100) and risk level (Low/Medium/High/Critical)
    """
    try:
        # Prepare activity data for ML model
        activity_data = request.dict()
        
        # Get ML prediction
        risk_score, risk_level = threat_model.predict_risk(activity_data)
        
        # Save to database
        log_entry = {
            'user_id': request.user_id,
            'username': request.username,
            'department': request.department,
            'action_type': request.action_type,
            'hours_worked': request.hours_worked,
            'files_accessed': request.files_accessed,
            'data_transferred': request.data_transferred,
            'login_count': request.login_count,
            'overall_risk_score': risk_score,
            'risk_level': risk_level
        }
        
        db.add_activity_log(log_entry)
        
        return PredictionResponse(
            user_id=request.user_id,
            risk_score=risk_score,
            risk_level=risk_level,
            timestamp=datetime.now().isoformat()
        )
    
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Prediction error: {str(e)}")

# ============ Activity Log API ============

@app.post("/api/logs")
async def submit_activity_log(log: ActivityLog):
    """
    Submit a new activity log
    - Validates and stores activity data
    - Automatically calculates risk scores
    """
    try:
        # Get ML prediction
        activity_data = log.dict()
        risk_score, risk_level = threat_model.predict_risk(activity_data)
        
        # Prepare log entry
        log_entry = {
            'user_id': log.user_id,
            'username': log.username,
            'department': log.department,
            'action_type': log.action_type,
            'hours_worked': log.hours_worked,
            'files_accessed': log.files_accessed,
            'data_transferred': log.data_transferred,
            'login_count': log.login_count,
            'overall_risk_score': risk_score,
            'risk_level': risk_level
        }
        
        # Save to database
        log_id = db.add_activity_log(log_entry)
        
        return {
            "status": "success",
            "log_id": log_id,
            "risk_score": risk_score,
            "risk_level": risk_level
        }
    
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Log submission error: {str(e)}")

@app.get("/api/logs")
async def get_activity_logs(limit: int = 100):
    """
    Get all activity logs with optional pagination
    - Returns recent logs sorted by timestamp (newest first)
    - Limit: max number of logs to return
    """
    try:
        logs = db.get_all_logs(limit=limit)
        return {
            "status": "success",
            "count": len(logs),
            "logs": logs
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Database error: {str(e)}")

@app.get("/api/logs/user/{user_id}")
async def get_user_logs(user_id: str, limit: int = 50):
    """
    Get activity logs for a specific user
    - Filters logs by user_id
    - Returns up to 'limit' logs sorted by timestamp
    """
    try:
        logs = db.get_logs_by_user(user_id, limit=limit)
        if not logs:
            return {
                "status": "not_found",
                "user_id": user_id,
                "count": 0,
                "logs": []
            }
        
        return {
            "status": "success",
            "user_id": user_id,
            "count": len(logs),
            "logs": logs
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Database error: {str(e)}")

# ============ Threat Analysis API ============

@app.get("/api/threats/high-risk")
async def get_high_risk_threats(threshold: int = 75):
    """
    Get all high-risk activity logs
    - Returns logs with risk score >= threshold
    - Sorted by risk score (highest first)
    """
    try:
        logs = db.get_high_risk_logs(risk_threshold=threshold)
        return {
            "status": "success",
            "threshold": threshold,
            "count": len(logs),
            "threats": logs
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Database error: {str(e)}")

@app.get("/api/dashboard/summary")
async def get_dashboard_summary():
    """
    Get comprehensive dashboard summary
    - Users summary with risk levels
    - Risk distribution (Low/Medium/High/Critical)
    - Department statistics
    - Total statistics
    """
    try:
        users = db.get_users_summary()
        risk_dist = db.get_risk_distribution()
        dept_stats = db.get_department_stats()
        
        # Calculate totals
        total_logs = sum(risk_dist.values())
        critical_count = risk_dist.get('Critical', 0)
        high_count = risk_dist.get('High', 0)
        
        return {
            "status": "success",
            "summary": {
                "total_logs": total_logs,
                "critical_threats": critical_count,
                "high_threats": high_count,
                "total_users": len(users)
            },
            "risk_distribution": risk_dist,
            "users": users[:20],  # Top 20 users by risk
            "departments": dept_stats
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Database error: {str(e)}")

@app.get("/api/stats/departments")
async def get_department_statistics():
    """
    Get detailed department statistics
    - Activity counts per department
    - Average risk scores
    - Critical threat counts
    """
    try:
        stats = db.get_department_stats()
        return {
            "status": "success",
            "departments": stats
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Database error: {str(e)}")

@app.get("/api/stats/risk-distribution")
async def get_risk_distribution():
    """
    Get distribution of threats by risk level
    - Returns counts for each risk level (Low/Medium/High/Critical)
    - Useful for dashboard charts
    """
    try:
        distribution = db.get_risk_distribution()
        return {
            "status": "success",
            "distribution": distribution
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Database error: {str(e)}")

@app.get("/api/users")
async def get_all_users():
    """
    Get summary of all employees with their risk profiles
    - Returns user_id, username, department, activity count, max risk score
    - Sorted by max risk score (highest first)
    """
    try:
        users = db.get_users_summary()
        return {
            "status": "success",
            "count": len(users),
            "users": users
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Database error: {str(e)}")

# ============ Root Endpoint ============

@app.get("/")
async def root():
    """
    Root endpoint - provides API information
    Returns available endpoints and documentation links
    """
    return {
        "title": "Insider Threat Detection API",
        "version": "1.0.0",
        "description": "AI-Based system for detecting insider threats using Isolation Forest ML",
        "endpoints": {
            "health": "/health",
            "predict": "POST /api/predict",
            "submit_log": "POST /api/logs",
            "get_logs": "GET /api/logs",
            "user_logs": "GET /api/logs/user/{user_id}",
            "high_risk": "GET /api/threats/high-risk",
            "dashboard": "GET /api/dashboard/summary",
            "departments": "GET /api/stats/departments",
            "risk_distribution": "GET /api/stats/risk-distribution",
            "users": "GET /api/users"
        },
        "docs": "/docs"  # Swagger UI documentation
    }

# ============ Error Handlers ============

@app.exception_handler(Exception)
async def general_exception_handler(request, exc):
    """Handle general exceptions"""
    return {
        "status": "error",
        "message": str(exc),
        "timestamp": datetime.now().isoformat()
    }

if __name__ == "__main__":
    import uvicorn
    # Run with: uvicorn main:app --reload --host 0.0.0.0 --port 8000
    uvicorn.run(app, host="0.0.0.0", port=8000)
