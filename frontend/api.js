/**
 * API Service Module
 * Handles all HTTP requests to the FastAPI backend
 * Includes error handling, request/response formatting, and timeouts
 */

import { API_CONFIG } from './config.js';

/**
 * Fetch wrapper with error handling and timeout
 * Handles common API errors and provides user-friendly messages
 */
async function apiRequest(endpoint, options = {}) {
  const url = `${API_CONFIG.BASE_URL}${endpoint}`;
  const defaultOptions = {
    headers: {
      'Content-Type': 'application/json',
    },
    ...options
  };

  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), API_CONFIG.TIMEOUT);

    const response = await fetch(url, {
      ...defaultOptions,
      signal: controller.signal
    });

    clearTimeout(timeoutId);

    // Handle different response statuses
    if (!response.ok) {
      const error = await response.json().catch(() => ({}));
      throw new Error(error.detail || `API Error: ${response.status}`);
    }

    return await response.json();
  } catch (error) {
    // Log errors for debugging
    console.error('[API Error]', endpoint, error.message);
    throw error;
  }
}

/**
 * Get health status of the API
 * Checks if backend is running and responsive
 */
export async function checkHealth() {
  try {
    return await apiRequest(API_CONFIG.endpoints.health);
  } catch (error) {
    console.error('Health check failed:', error);
    return { status: 'unhealthy' };
  }
}

/**
 * Submit a prediction request
 * Takes activity data and returns risk score and level
 */
export async function predictThreat(activityData) {
  return await apiRequest(API_CONFIG.endpoints.predict, {
    method: 'POST',
    body: JSON.stringify(activityData)
  });
}

/**
 * Submit a new activity log
 * Stores activity data in the database with automatic risk calculation
 */
export async function submitActivityLog(logData) {
  return await apiRequest(API_CONFIG.endpoints.logs, {
    method: 'POST',
    body: JSON.stringify(logData)
  });
}

/**
 * Get all activity logs with pagination
 * Returns recent logs sorted by timestamp
 */
export async function getAllLogs(limit = 100) {
  return await apiRequest(`${API_CONFIG.endpoints.logs}?limit=${limit}`);
}

/**
 * Get activity logs for a specific user
 * Filters by user_id and returns their activity history
 */
export async function getUserLogs(userId, limit = 50) {
  return await apiRequest(`${API_CONFIG.endpoints.userLogs}/${userId}?limit=${limit}`);
}

/**
 * Get high-risk activity logs
 * Returns logs with risk score above threshold (default: 75)
 */
export async function getHighRiskLogs(threshold = 75) {
  return await apiRequest(`${API_CONFIG.endpoints.highRisk}?threshold=${threshold}`);
}

/**
 * Get comprehensive dashboard summary
 * Returns users, risk distribution, department stats, and overall metrics
 */
export async function getDashboardSummary() {
  return await apiRequest(API_CONFIG.endpoints.dashboard);
}

/**
 * Get department statistics
 * Returns activity counts and risk metrics per department
 */
export async function getDepartmentStats() {
  return await apiRequest(API_CONFIG.endpoints.departments);
}

/**
 * Get risk distribution
 * Returns count of logs for each risk level
 */
export async function getRiskDistribution() {
  return await apiRequest(API_CONFIG.endpoints.riskDistribution);
}

/**
 * Get all users with their risk profiles
 * Returns summary of each employee with max risk scores
 */
export async function getAllUsers() {
  return await apiRequest(API_CONFIG.endpoints.users);
}

/**
 * Format activity data for API submission
 * Ensures all required fields are present with proper types
 */
export function formatActivityData(data) {
  return {
    user_id: data.user_id || '',
    username: data.username || '',
    department: data.department || '',
    action_type: data.action_type || '',
    hours_worked: parseFloat(data.hours_worked) || 0,
    files_accessed: parseInt(data.files_accessed) || 0,
    data_transferred: parseFloat(data.data_transferred) || 0,
    login_count: parseInt(data.login_count) || 0
  };
}
