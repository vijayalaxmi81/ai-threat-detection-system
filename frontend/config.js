/**
 * Configuration for the Insider Threat Detection Frontend
 * Centralized API endpoint and settings management
 */

// API Configuration
const API_CONFIG = {
  // For development: use localhost:8000
  // For production: use your Render.com backend URL
  BASE_URL: process.env.REACT_APP_API_URL || 'http://localhost:8000',
  TIMEOUT: 10000, // 10 seconds
  
  // API Endpoints
  endpoints: {
    health: '/health',
    predict: '/api/predict',
    logs: '/api/logs',
    userLogs: '/api/logs/user',
    highRisk: '/api/threats/high-risk',
    dashboard: '/api/dashboard/summary',
    departments: '/api/stats/departments',
    riskDistribution: '/api/stats/risk-distribution',
    users: '/api/users'
  }
};

// Color Scheme - Cybersecurity Theme
const COLORS = {
  primary: '#1a1a2e',      // Dark navy
  secondary: '#16213e',    // Darker navy
  accent: '#e94560',       // Red accent
  success: '#2ecc71',      // Green for low risk
  warning: '#f39c12',      // Orange for medium risk
  danger: '#e74c3c',       // Red for high risk
  critical: '#c0392b',     // Dark red for critical
  background: '#0f0f1e',   // Very dark background
  surface: '#161625',      // Card surface
  border: '#2a2a3e',       // Border color
  text: '#ecf0f1',         // Light text
  muted: '#95a5a6'         // Muted text
};

// Risk Levels and Thresholds
const RISK_LEVELS = {
  LOW: { name: 'Low', color: COLORS.success, min: 0, max: 25 },
  MEDIUM: { name: 'Medium', color: COLORS.warning, min: 25, max: 50 },
  HIGH: { name: 'High', color: COLORS.danger, min: 50, max: 75 },
  CRITICAL: { name: 'Critical', color: COLORS.critical, min: 75, max: 100 }
};

// Department List
const DEPARTMENTS = [
  'Engineering',
  'Finance',
  'HR',
  'Sales',
  'Operations',
  'IT'
];

// Action Types
const ACTION_TYPES = [
  'LOGIN',
  'FILE_READ',
  'FILE_WRITE',
  'DATA_DOWNLOAD',
  'ADMIN_ACCESS'
];

// Export configuration
export { API_CONFIG, COLORS, RISK_LEVELS, DEPARTMENTS, ACTION_TYPES };
