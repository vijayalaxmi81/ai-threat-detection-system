#!/usr/bin/env python3
"""
Database Initialization Script
Initializes the SQLite database and trains the ML model
Run this script once before starting the FastAPI server

Usage: python init_db.py
"""

import sys
import os

# Add parent directory to path for imports
sys.path.insert(0, os.path.dirname(__file__))

from database import db
from ml_model import threat_model

def init_database():
    """
    Initialize the database
    Creates tables and indexes if they don't exist
    """
    print("=" * 60)
    print("Insider Threat Detection System - Database Initialization")
    print("=" * 60)
    
    print("\n[1/3] Initializing SQLite Database...")
    # Database initialization happens in database.py __init__
    print("✓ Database initialized successfully")
    
    print("\n[2/3] Training ML Model...")
    print("Training Isolation Forest model on synthetic data...")
    print("This may take a moment...")
    # ML model initialization and training happens in ml_model.py __init__
    print("✓ ML Model trained and saved")
    
    print("\n[3/3] Verifying Database...")
    try:
        # Try to get some data to verify database is working
        all_logs = db.get_all_logs(limit=1)
        user_summary = db.get_users_summary()
        risk_dist = db.get_risk_distribution()
        
        print(f"✓ Database verified")
        print(f"  - Total logs: {len(all_logs)}")
        print(f"  - Total users: {len(user_summary)}")
        print(f"  - Risk distribution: {risk_dist}")
    except Exception as e:
        print(f"✗ Database verification failed: {e}")
        return False
    
    print("\n" + "=" * 60)
    print("Initialization Complete!")
    print("=" * 60)
    print("\nNext Steps:")
    print("1. Ensure the database and models are initialized")
    print("2. Start the FastAPI server:")
    print("   cd backend")
    print("   uvicorn main:app --reload --host 0.0.0.0 --port 8000")
    print("\n3. In a new terminal, serve the frontend:")
    print("   python -m http.server 3000 --directory frontend")
    print("\n4. Open http://localhost:3000 in your browser")
    print("=" * 60)
    
    return True

if __name__ == "__main__":
    try:
        success = init_database()
        sys.exit(0 if success else 1)
    except Exception as e:
        print(f"\n✗ Initialization failed: {e}")
        import traceback
        traceback.print_exc()
        sys.exit(1)
