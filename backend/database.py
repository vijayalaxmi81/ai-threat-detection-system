"""
SQLite Database Module for Insider Threat Detection System
Handles all database operations for activity logs and threat predictions
"""
import sqlite3
import os
from datetime import datetime
from typing import List, Dict, Optional

class Database:
    """SQLite database handler for activity logs"""
    
    def __init__(self, db_path: str = 'backend/threat_detection.db'):
        self.db_path = db_path
        os.makedirs(os.path.dirname(db_path), exist_ok=True)
        self.init_db()
    
    def get_connection(self):
        """Get database connection"""
        conn = sqlite3.connect(self.db_path)
        conn.row_factory = sqlite3.Row  # Return rows as dictionaries
        return conn
    
    def init_db(self):
        """Initialize database with required tables"""
        conn = self.get_connection()
        cursor = conn.cursor()
        
        # Create activity_logs table with 14 columns
        cursor.execute('''
            CREATE TABLE IF NOT EXISTS activity_logs (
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
        ''')
        
        # Create index for faster queries
        cursor.execute('CREATE INDEX IF NOT EXISTS idx_user_id ON activity_logs(user_id)')
        cursor.execute('CREATE INDEX IF NOT EXISTS idx_timestamp ON activity_logs(timestamp)')
        cursor.execute('CREATE INDEX IF NOT EXISTS idx_risk_level ON activity_logs(risk_level)')
        
        conn.commit()
        conn.close()
        print("Database initialized successfully")
    
    def add_activity_log(self, log_data: Dict) -> int:
        """
        Add a new activity log to the database
        Returns the inserted log ID
        """
        conn = self.get_connection()
        cursor = conn.cursor()
        
        cursor.execute('''
            INSERT INTO activity_logs 
            (user_id, username, department, action_type, hours_worked, 
             files_accessed, data_transferred, login_count, 
             ml_anomaly_score, rule_based_score, overall_risk_score, risk_level)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        ''', (
            log_data.get('user_id'),
            log_data.get('username'),
            log_data.get('department'),
            log_data.get('action_type'),
            log_data.get('hours_worked', 0),
            log_data.get('files_accessed', 0),
            log_data.get('data_transferred', 0),
            log_data.get('login_count', 0),
            log_data.get('ml_anomaly_score', 0),
            log_data.get('rule_based_score', 0),
            log_data.get('overall_risk_score', 0),
            log_data.get('risk_level', 'Low')
        ))
        
        log_id = cursor.lastrowid
        conn.commit()
        conn.close()
        return log_id
    
    def get_all_logs(self, limit: int = 100) -> List[Dict]:
        """Get all activity logs (with pagination limit)"""
        conn = self.get_connection()
        cursor = conn.cursor()
        
        cursor.execute('''
            SELECT * FROM activity_logs 
            ORDER BY timestamp DESC 
            LIMIT ?
        ''', (limit,))
        
        logs = [dict(row) for row in cursor.fetchall()]
        conn.close()
        return logs
    
    def get_logs_by_user(self, user_id: str, limit: int = 50) -> List[Dict]:
        """Get activity logs for a specific user"""
        conn = self.get_connection()
        cursor = conn.cursor()
        
        cursor.execute('''
            SELECT * FROM activity_logs 
            WHERE user_id = ? 
            ORDER BY timestamp DESC 
            LIMIT ?
        ''', (user_id, limit))
        
        logs = [dict(row) for row in cursor.fetchall()]
        conn.close()
        return logs
    
    def get_high_risk_logs(self, risk_threshold: int = 75) -> List[Dict]:
        """Get logs with risk score above threshold"""
        conn = self.get_connection()
        cursor = conn.cursor()
        
        cursor.execute('''
            SELECT * FROM activity_logs 
            WHERE overall_risk_score >= ? 
            ORDER BY overall_risk_score DESC
        ''', (risk_threshold,))
        
        logs = [dict(row) for row in cursor.fetchall()]
        conn.close()
        return logs
    
    def get_users_summary(self) -> List[Dict]:
        """Get summary of all users and their max risk scores"""
        conn = self.get_connection()
        cursor = conn.cursor()
        
        cursor.execute('''
            SELECT 
                user_id,
                username,
                department,
                COUNT(*) as activity_count,
                MAX(overall_risk_score) as max_risk_score,
                MAX(timestamp) as last_activity
            FROM activity_logs
            GROUP BY user_id
            ORDER BY max_risk_score DESC
        ''')
        
        users = [dict(row) for row in cursor.fetchall()]
        conn.close()
        return users
    
    def get_risk_distribution(self) -> Dict:
        """Get count of logs by risk level"""
        conn = self.get_connection()
        cursor = conn.cursor()
        
        cursor.execute('''
            SELECT 
                risk_level,
                COUNT(*) as count
            FROM activity_logs
            GROUP BY risk_level
        ''')
        
        distribution = {}
        for row in cursor.fetchall():
            distribution[row['risk_level']] = row['count']
        
        conn.close()
        
        # Ensure all risk levels are present
        return {
            'Low': distribution.get('Low', 0),
            'Medium': distribution.get('Medium', 0),
            'High': distribution.get('High', 0),
            'Critical': distribution.get('Critical', 0)
        }
    
    def get_department_stats(self) -> List[Dict]:
        """Get statistics by department"""
        conn = self.get_connection()
        cursor = conn.cursor()
        
        cursor.execute('''
            SELECT 
                department,
                COUNT(*) as total_activities,
                AVG(overall_risk_score) as avg_risk_score,
                SUM(CASE WHEN overall_risk_score >= 75 THEN 1 ELSE 0 END) as critical_count
            FROM activity_logs
            GROUP BY department
            ORDER BY avg_risk_score DESC
        ''')
        
        stats = [dict(row) for row in cursor.fetchall()]
        conn.close()
        return stats
    
    def clear_old_logs(self, days: int = 30):
        """Delete logs older than specified days"""
        conn = self.get_connection()
        cursor = conn.cursor()
        
        cursor.execute('''
            DELETE FROM activity_logs 
            WHERE timestamp < datetime('now', '-' || ? || ' days')
        ''', (days,))
        
        deleted = cursor.rowcount
        conn.commit()
        conn.close()
        return deleted


# Initialize global database instance
db = Database()
