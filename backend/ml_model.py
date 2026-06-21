"""
ML Module for Insider Threat Detection
Trains and uses an Isolation Forest model to detect anomalous employee behavior
"""
import numpy as np
import pickle
import os
from sklearn.ensemble import IsolationForest
from sklearn.preprocessing import StandardScaler, LabelEncoder
from datetime import datetime, timedelta
import random
import string

class ThreatDetectionModel:
    """
    ML model for detecting insider threats using Isolation Forest algorithm.
    - Isolation Forest: Anomaly detection (finds unusual patterns)
    - Hybrid Scoring: 70% ML anomaly score + 30% rule-based risk score
    """
    
    def __init__(self):
        self.model = None
        self.scaler = None
        self.le_dept = LabelEncoder()
        self.le_action = LabelEncoder()
        self.model_path = 'backend/models/isolation_forest.pkl'
        self.scaler_path = 'backend/models/scaler.pkl'
        self.encoder_dept_path = 'backend/models/le_dept.pkl'
        self.encoder_action_path = 'backend/models/le_action.pkl'
        
        # Create models directory if it doesn't exist
        os.makedirs('backend/models', exist_ok=True)
        
        # Load existing model if available, otherwise train new one
        if self._model_exists():
            self.load_model()
        else:
            self.train_model()
    
    def _model_exists(self):
        """Check if model files exist"""
        return (os.path.exists(self.model_path) and 
                os.path.exists(self.scaler_path) and
                os.path.exists(self.encoder_dept_path) and
                os.path.exists(self.encoder_action_path))
    
    def train_model(self):
        """
        Train the Isolation Forest model on synthetic employee data.
        Generates 1000+ activity logs with ~8% anomalies embedded.
        """
        print("Training new Isolation Forest model...")
        
        # Generate synthetic training data
        X_train, _ = self._generate_synthetic_data(1000)
        
        # Scale features for better model performance
        self.scaler = StandardScaler()
        X_scaled = self.scaler.fit_transform(X_train)
        
        # Train Isolation Forest
        # contamination=0.08 means we expect ~8% anomalies
        self.model = IsolationForest(contamination=0.08, random_state=42, n_estimators=100)
        self.model.fit(X_scaled)
        
        # Save model and encoders
        self.save_model()
        print("Model training complete and saved!")
    
    def _generate_synthetic_data(self, n_samples):
        """
        Generate synthetic employee activity data for training.
        Features: hours_worked, files_accessed, data_transferred, login_count, dept, action_type
        """
        data = []
        labels = []
        
        departments = ['Engineering', 'Finance', 'HR', 'Sales', 'Operations', 'IT']
        action_types = ['LOGIN', 'FILE_READ', 'FILE_WRITE', 'DATA_DOWNLOAD', 'ADMIN_ACCESS']
        
        # Fit encoders on all possible categories
        self.le_dept.fit(departments)
        self.le_action.fit(action_types)
        
        normal_count = int(n_samples * 0.92)  # 92% normal behavior
        anomaly_count = n_samples - normal_count  # 8% anomalies
        
        # Generate normal samples
        for _ in range(normal_count):
            hours = np.random.normal(8, 1)  # ~8 hours average
            files = np.random.normal(50, 15)  # ~50 files accessed
            data_gb = np.random.normal(2, 1)  # ~2 GB transferred
            logins = np.random.normal(3, 1)  # ~3 logins per day
            dept = np.random.choice(departments)
            action = np.random.choice(action_types)
            
            features = [
                max(hours, 0),
                max(files, 0),
                max(data_gb, 0),
                max(logins, 0),
                self.le_dept.transform([dept])[0],
                self.le_action.transform([action])[0]
            ]
            data.append(features)
            labels.append(0)  # Normal
        
        # Generate anomalies (unusual behavior)
        for _ in range(anomaly_count):
            # Anomalies: extreme values or unusual patterns
            anomaly_type = np.random.choice(['overwork', 'data_theft', 'privilege_escalation'])
            
            if anomaly_type == 'overwork':
                hours = np.random.uniform(14, 24)  # Very long hours
                files = np.random.normal(50, 15)
                data_gb = np.random.normal(2, 1)
                logins = np.random.normal(3, 1)
            elif anomaly_type == 'data_theft':
                hours = np.random.normal(8, 1)
                files = np.random.normal(50, 15)
                data_gb = np.random.uniform(20, 100)  # Unusually large data transfer
                logins = np.random.normal(3, 1)
            else:  # privilege_escalation
                hours = np.random.normal(8, 1)
                files = np.random.normal(50, 15)
                data_gb = np.random.normal(2, 1)
                logins = np.random.uniform(10, 20)  # Many login attempts
            
            dept = np.random.choice(departments)
            action = 'ADMIN_ACCESS' if anomaly_type == 'privilege_escalation' else np.random.choice(action_types)
            
            features = [
                max(hours, 0),
                max(files, 0),
                max(data_gb, 0),
                max(logins, 0),
                self.le_dept.transform([dept])[0],
                self.le_action.transform([action])[0]
            ]
            data.append(features)
            labels.append(1)  # Anomaly
        
        return np.array(data), np.array(labels)
    
    def predict_risk(self, activity_log):
        """
        Predict threat level for an activity log.
        Hybrid scoring: 70% ML anomaly score + 30% rule-based score
        
        Returns: risk_score (0-100), risk_level ('Low', 'Medium', 'High', 'Critical')
        """
        # Prepare features
        features = np.array([[
            activity_log.get('hours_worked', 0),
            activity_log.get('files_accessed', 0),
            activity_log.get('data_transferred', 0),
            activity_log.get('login_count', 0),
            self.le_dept.transform([activity_log.get('department', 'Engineering')])[0],
            self.le_action.transform([activity_log.get('action_type', 'LOGIN')])[0]
        ]])
        
        # ML Anomaly Score (0-100)
        X_scaled = self.scaler.transform(features)
        anomaly_score = self.model.decision_function(X_scaled)[0]
        # Normalize to 0-100 range
        ml_score = max(0, min(100, (anomaly_score + 0.5) * 100))
        
        # Rule-Based Risk Score (0-100)
        rule_score = self._calculate_rule_based_score(activity_log)
        
        # Hybrid Score: 70% ML + 30% Rule-based
        final_score = (ml_score * 0.7) + (rule_score * 0.3)
        
        # Determine risk level
        if final_score < 25:
            risk_level = 'Low'
        elif final_score < 50:
            risk_level = 'Medium'
        elif final_score < 75:
            risk_level = 'High'
        else:
            risk_level = 'Critical'
        
        return round(final_score), risk_level
    
    def _calculate_rule_based_score(self, activity_log):
        """
        Calculate risk based on predefined rules and thresholds.
        """
        score = 0
        
        # Rule 1: Excessive work hours
        if activity_log.get('hours_worked', 0) > 12:
            score += 25
        
        # Rule 2: Excessive data transfer
        if activity_log.get('data_transferred', 0) > 20:
            score += 30
        
        # Rule 3: Suspicious login patterns
        if activity_log.get('login_count', 0) > 10:
            score += 25
        
        # Rule 4: Unusual access times (outside business hours)
        hour = datetime.now().hour
        if hour < 6 or hour > 22:
            score += 20
        
        # Rule 5: File access spikes
        if activity_log.get('files_accessed', 0) > 100:
            score += 20
        
        # Rule 6: Admin access for non-IT
        if (activity_log.get('action_type') == 'ADMIN_ACCESS' and 
            activity_log.get('department') not in ['IT', 'Operations']):
            score += 40
        
        return min(100, score)  # Cap at 100
    
    def save_model(self):
        """Save trained model and encoders to pickle files"""
        with open(self.model_path, 'wb') as f:
            pickle.dump(self.model, f)
        with open(self.scaler_path, 'wb') as f:
            pickle.dump(self.scaler, f)
        with open(self.encoder_dept_path, 'wb') as f:
            pickle.dump(self.le_dept, f)
        with open(self.encoder_action_path, 'wb') as f:
            pickle.dump(self.le_action, f)
        print(f"Model saved to {self.model_path}")
    
    def load_model(self):
        """Load trained model and encoders from pickle files"""
        with open(self.model_path, 'rb') as f:
            self.model = pickle.load(f)
        with open(self.scaler_path, 'rb') as f:
            self.scaler = pickle.load(f)
        with open(self.encoder_dept_path, 'rb') as f:
            self.le_dept = pickle.load(f)
        with open(self.encoder_action_path, 'rb') as f:
            self.le_action = pickle.load(f)
        print("Model loaded from disk")


# Initialize global model instance
threat_model = ThreatDetectionModel()
