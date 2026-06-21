/**
 * Activity Logs Page
 * View and filter all activity logs
 * Displays risk scores and threat levels
 */

import { getAllLogs, getHighRiskLogs } from '../api.js';
import { COLORS } from '../config.js';

/**
 * Render the logs page
 */
export async function renderLogsPage() {
  const pageContainer = document.getElementById('pageContainer');

  const logsHTML = `
    <div class="row mb-4">
      <div class="col-12">
        <h1 class="mb-4">
          <i class="fas fa-list text-accent me-3"></i>Activity Logs
        </h1>
      </div>
    </div>

    <!-- Filter Options -->
    <div class="card mb-4">
      <div class="card-header">
        <i class="fas fa-filter me-2"></i>Filter Options
      </div>
      <div class="card-body">
        <div class="row">
          <div class="col-md-4">
            <label for="riskFilter" class="form-label">Filter by Risk Level</label>
            <select class="form-select" id="riskFilter">
              <option value="">All Risk Levels</option>
              <option value="Low">Low</option>
              <option value="Medium">Medium</option>
              <option value="High">High</option>
              <option value="Critical">Critical</option>
            </select>
          </div>
          <div class="col-md-4">
            <label for="limitFilter" class="form-label">Number of Logs</label>
            <select class="form-select" id="limitFilter">
              <option value="50">Last 50</option>
              <option value="100">Last 100</option>
              <option value="200">Last 200</option>
            </select>
          </div>
          <div class="col-md-4">
            <label class="form-label d-block">Actions</label>
            <button class="btn btn-primary me-2" id="loadLogsBtn">
              <i class="fas fa-sync-alt me-2"></i>Load Logs
            </button>
            <button class="btn btn-warning" id="highRiskBtn">
              <i class="fas fa-exclamation-triangle me-2"></i>High Risk Only
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Logs Table -->
    <div class="card">
      <div class="card-header">
        <i class="fas fa-table me-2"></i>Activity Log Records
      </div>
      <div class="card-body">
        <div class="table-responsive" id="logsContainer">
          <div class="spinner-border text-accent" role="status">
            <span class="visually-hidden">Loading...</span>
          </div>
        </div>
      </div>
    </div>
  `;

  pageContainer.innerHTML = logsHTML;

  // Attach event handlers
  document.getElementById('loadLogsBtn').addEventListener('click', loadLogs);
  document.getElementById('highRiskBtn').addEventListener('click', loadHighRiskLogs);

  // Load initial logs
  await loadLogs();
}

/**
 * Load activity logs with current filters
 */
async function loadLogs() {
  try {
    const limit = parseInt(document.getElementById('limitFilter').value) || 100;
    const riskFilter = document.getElementById('riskFilter').value;

    // Fetch all logs
    const data = await getAllLogs(limit);

    if (data.status !== 'success') {
      throw new Error('Failed to load logs');
    }

    let logs = data.logs || [];

    // Apply risk filter
    if (riskFilter) {
      logs = logs.filter(log => log.risk_level === riskFilter);
    }

    // Display logs
    displayLogsTable(logs);

  } catch (error) {
    console.error('Logs loading error:', error);
    document.getElementById('logsContainer').innerHTML = `
      <div class="alert alert-danger" role="alert">
        <i class="fas fa-exclamation-triangle me-2"></i>
        Error loading logs: ${error.message}
      </div>
    `;
  }
}

/**
 * Load only high-risk logs
 */
async function loadHighRiskLogs() {
  try {
    const data = await getHighRiskLogs(50);  // Threshold 50+

    if (data.status !== 'success') {
      throw new Error('Failed to load high-risk logs');
    }

    displayLogsTable(data.threats || []);

  } catch (error) {
    console.error('High-risk logs error:', error);
    document.getElementById('logsContainer').innerHTML = `
      <div class="alert alert-danger" role="alert">
        <i class="fas fa-exclamation-triangle me-2"></i>
        Error loading high-risk logs: ${error.message}
      </div>
    `;
  }
}

/**
 * Display logs in a table format
 */
function displayLogsTable(logs) {
  const logsContainer = document.getElementById('logsContainer');

  if (!logs || logs.length === 0) {
    logsContainer.innerHTML = '<p class="text-muted text-center py-4">No logs found</p>';
    return;
  }

  let tableHTML = `
    <table class="table table-striped table-hover table-sm">
      <thead>
        <tr>
          <th style="width: 80px;">ID</th>
          <th>User</th>
          <th>Department</th>
          <th>Action</th>
          <th style="width: 120px;">Risk Score</th>
          <th>Level</th>
          <th>Timestamp</th>
        </tr>
      </thead>
      <tbody>
  `;

  logs.forEach(log => {
    const badgeClass = `badge-${log.risk_level.toLowerCase()}`;
    const timestamp = formatDateTime(log.timestamp);

    tableHTML += `
      <tr onclick="showLogDetails(${log.id})" style="cursor: pointer;">
        <td><code>${log.id}</code></td>
        <td>${log.username}<br><small class="text-muted">${log.user_id}</small></td>
        <td>${log.department}</td>
        <td><code>${log.action_type}</code></td>
        <td>
          <div class="d-flex align-items-center">
            <span>${log.overall_risk_score}</span>
            <div class="progress ms-2" style="width: 60px; height: 5px;">
              <div class="progress-bar" style="width: ${log.overall_risk_score}%; background-color: ${getRiskColor(log.overall_risk_score)};"></div>
            </div>
          </div>
        </td>
        <td><span class="badge ${badgeClass}">${log.risk_level}</span></td>
        <td><small>${timestamp}</small></td>
      </tr>
    `;
  });

  tableHTML += `
      </tbody>
    </table>
  `;

  logsContainer.innerHTML = tableHTML;

  // Add window function for row clicks
  window.showLogDetails = showLogDetails;
}

/**
 * Show details of a specific log (can be expanded to modal)
 */
function showLogDetails(logId) {
  console.log('Showing details for log:', logId);
  // Placeholder for expanding log details
  // Could open a modal or navigate to detail page
}

/**
 * Format datetime string
 */
function formatDateTime(dateString) {
  const date = new Date(dateString);
  return date.toLocaleString();
}

/**
 * Get risk color from score
 */
function getRiskColor(score) {
  if (score < 25) return '#2ecc71';
  if (score < 50) return '#f39c12';
  if (score < 75) return '#e74c3c';
  return '#c0392b';
}
