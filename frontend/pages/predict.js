/**
 * Predict Page
 * Manual threat prediction form
 * Users submit activity data and receive risk scores
 */

import { predictThreat, formatActivityData } from '../api.js';
import { COLORS, DEPARTMENTS, ACTION_TYPES, RISK_LEVELS } from '../config.js';

/**
 * Render the prediction page with form
 */
export async function renderPredictPage() {
  const pageContainer = document.getElementById('pageContainer');
  
  const predictHTML = `
    <div class="row mb-4">
      <div class="col-12">
        <h1 class="mb-4">
          <i class="fas fa-crystal-ball text-accent me-3"></i>Threat Prediction
        </h1>
        <p class="text-muted">Submit employee activity data to get a real-time threat assessment</p>
      </div>
    </div>

    <div class="row">
      <!-- Prediction Form -->
      <div class="col-lg-6 mb-4">
        <div class="card">
          <div class="card-header">
            <i class="fas fa-pencil-alt me-2"></i>Activity Data Form
          </div>
          <div class="card-body">
            <form id="predictForm">
              <!-- User Information -->
              <div class="row">
                <div class="col-md-6">
                  <div class="mb-3">
                    <label for="user_id" class="form-label">User ID</label>
                    <input type="text" class="form-control" id="user_id" placeholder="EMP001" required>
                    <small class="text-muted">Employee ID</small>
                  </div>
                </div>
                <div class="col-md-6">
                  <div class="mb-3">
                    <label for="username" class="form-label">Username</label>
                    <input type="text" class="form-control" id="username" placeholder="john_doe" required>
                    <small class="text-muted">Employee name</small>
                  </div>
                </div>
              </div>

              <!-- Department & Action -->
              <div class="row">
                <div class="col-md-6">
                  <div class="mb-3">
                    <label for="department" class="form-label">Department</label>
                    <select class="form-select" id="department" required>
                      <option value="">Select Department</option>
                      ${DEPARTMENTS.map(d => `<option value="${d}">${d}</option>`).join('')}
                    </select>
                  </div>
                </div>
                <div class="col-md-6">
                  <div class="mb-3">
                    <label for="action_type" class="form-label">Action Type</label>
                    <select class="form-select" id="action_type" required>
                      <option value="">Select Action</option>
                      ${ACTION_TYPES.map(a => `<option value="${a}">${a}</option>`).join('')}
                    </select>
                  </div>
                </div>
              </div>

              <!-- Activity Metrics -->
              <div class="card bg-surface mb-3">
                <div class="card-header small">Activity Metrics</div>
                <div class="card-body">
                  <div class="row">
                    <div class="col-md-6">
                      <div class="mb-3">
                        <label for="hours_worked" class="form-label">Hours Worked</label>
                        <div class="input-group">
                          <input type="number" class="form-control" id="hours_worked" placeholder="8" min="0" max="24" step="0.5" required>
                          <span class="input-group-text">hrs</span>
                        </div>
                        <small class="text-muted">0-24 hours</small>
                      </div>
                    </div>
                    <div class="col-md-6">
                      <div class="mb-3">
                        <label for="files_accessed" class="form-label">Files Accessed</label>
                        <div class="input-group">
                          <input type="number" class="form-control" id="files_accessed" placeholder="50" min="0" step="1" required>
                          <span class="input-group-text">files</span>
                        </div>
                        <small class="text-muted">Number of files</small>
                      </div>
                    </div>
                  </div>

                  <div class="row">
                    <div class="col-md-6">
                      <div class="mb-3">
                        <label for="data_transferred" class="form-label">Data Transferred</label>
                        <div class="input-group">
                          <input type="number" class="form-control" id="data_transferred" placeholder="2" min="0" step="0.1" required>
                          <span class="input-group-text">GB</span>
                        </div>
                        <small class="text-muted">Gigabytes</small>
                      </div>
                    </div>
                    <div class="col-md-6">
                      <div class="mb-3">
                        <label for="login_count" class="form-label">Login Attempts</label>
                        <div class="input-group">
                          <input type="number" class="form-control" id="login_count" placeholder="3" min="0" step="1" required>
                          <span class="input-group-text">logins</span>
                        </div>
                        <small class="text-muted">Number of logins</small>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <!-- Form Actions -->
              <div class="d-grid gap-2">
                <button type="submit" class="btn btn-primary btn-lg">
                  <i class="fas fa-search me-2"></i>Analyze Threat
                </button>
                <button type="reset" class="btn btn-secondary">
                  <i class="fas fa-sync-alt me-2"></i>Clear Form
                </button>
              </div>
            </form>
          </div>
        </div>

        <!-- Quick Templates -->
        <div class="card mt-3">
          <div class="card-header small">
            <i class="fas fa-star me-2"></i>Quick Templates
          </div>
          <div class="card-body">
            <button class="btn btn-sm btn-outline-primary w-100 mb-2" onclick="loadTemplate('normal')">
              Normal Activity
            </button>
            <button class="btn btn-sm btn-outline-warning w-100 mb-2" onclick="loadTemplate('suspicious')">
              Suspicious Activity
            </button>
            <button class="btn btn-sm btn-outline-danger w-100" onclick="loadTemplate('critical')">
              Critical Alert
            </button>
          </div>
        </div>
      </div>

      <!-- Results Panel -->
      <div class="col-lg-6">
        <div class="card" id="resultsCard" style="display: none;">
          <div class="card-header">
            <i class="fas fa-chart-pie me-2"></i>Risk Assessment Results
          </div>
          <div class="card-body" id="resultsContent">
            <!-- Results will be inserted here -->
          </div>
        </div>

        <div class="card">
          <div class="card-header">
            <i class="fas fa-info-circle me-2"></i>How It Works
          </div>
          <div class="card-body">
            <p><strong>Hybrid Scoring Model:</strong></p>
            <ul>
              <li><strong>70%</strong> Machine Learning: Isolation Forest detects unusual patterns</li>
              <li><strong>30%</strong> Rule-Based: Predefined threat rules and thresholds</li>
            </ul>

            <p class="mt-3"><strong>Risk Levels:</strong></p>
            <div class="d-grid gap-2">
              <small><span class="badge badge-low">Low</span> 0-25 - Normal activity</small>
              <small><span class="badge badge-medium">Medium</span> 25-50 - Unusual patterns</small>
              <small><span class="badge badge-high">High</span> 50-75 - Suspicious activity</small>
              <small><span class="badge badge-critical">Critical</span> 75-100 - Imminent threat</small>
            </div>

            <p class="mt-3 mb-0"><strong>Factors Considered:</strong></p>
            <small class="text-muted">
              Work hours, file access patterns, data transfers, login frequency, 
              department role, action type, and time of access
            </small>
          </div>
        </div>
      </div>
    </div>
  `;

  pageContainer.innerHTML = predictHTML;

  // Attach event handlers
  document.getElementById('predictForm').addEventListener('submit', handlePredictSubmit);

  // Add window function for quick templates (used in inline onclick)
  window.loadTemplate = loadTemplate;
}

/**
 * Handle form submission for prediction
 */
async function handlePredictSubmit(e) {
  e.preventDefault();

  // Get form data
  const formData = {
    user_id: document.getElementById('user_id').value,
    username: document.getElementById('username').value,
    department: document.getElementById('department').value,
    action_type: document.getElementById('action_type').value,
    hours_worked: parseFloat(document.getElementById('hours_worked').value),
    files_accessed: parseInt(document.getElementById('files_accessed').value),
    data_transferred: parseFloat(document.getElementById('data_transferred').value),
    login_count: parseInt(document.getElementById('login_count').value)
  };

  try {
    // Show loading state
    const resultsCard = document.getElementById('resultsCard');
    const resultsContent = document.getElementById('resultsContent');
    resultsContent.innerHTML = '<div class="spinner-border text-accent" role="status"></div>';
    resultsCard.style.display = 'block';

    // Make prediction request
    const result = await predictThreat(formData);

    // Display results
    displayPredictionResults(result, formData);

  } catch (error) {
    console.error('Prediction error:', error);
    document.getElementById('resultsContent').innerHTML = `
      <div class="alert alert-danger" role="alert">
        <i class="fas fa-exclamation-triangle me-2"></i>
        Error: ${error.message}
      </div>
    `;
  }
}

/**
 * Display prediction results
 */
function displayPredictionResults(result, formData) {
  const resultsContent = document.getElementById('resultsContent');
  const riskColor = getRiskColor(result.risk_score);
  const riskBadgeClass = `badge-${result.risk_level.toLowerCase()}`;

  const resultsHTML = `
    <!-- Risk Score Display -->
    <div class="text-center mb-4">
      <div style="font-size: 3rem; font-weight: 700; color: ${riskColor};">
        ${result.risk_score}
      </div>
      <p class="text-muted mb-2">Risk Score (0-100)</p>
      <span class="badge ${riskBadgeClass}" style="font-size: 1rem; padding: 0.5rem 1rem;">
        ${result.risk_level}
      </span>
    </div>

    <!-- Risk Meter -->
    <div class="mb-4">
      <div class="progress" style="height: 30px; border-radius: 15px;">
        <div class="progress-bar" style="
          width: ${result.risk_score}%;
          background: linear-gradient(90deg, #2ecc71, #f39c12, #e74c3c, #c0392b);
        "></div>
      </div>
      <div class="d-flex justify-content-between text-muted small mt-1">
        <span>Safe</span>
        <span>Threat</span>
      </div>
    </div>

    <!-- Analysis Details -->
    <div class="card bg-surface mb-3">
      <div class="card-header small">Submitted Data</div>
      <div class="card-body small">
        <table class="table table-borderless mb-0">
          <tr>
            <td class="text-muted">User:</td>
            <td>${formData.username} (${formData.user_id})</td>
          </tr>
          <tr>
            <td class="text-muted">Department:</td>
            <td>${formData.department}</td>
          </tr>
          <tr>
            <td class="text-muted">Action:</td>
            <td><code>${formData.action_type}</code></td>
          </tr>
          <tr>
            <td class="text-muted">Hours Worked:</td>
            <td>${formData.hours_worked} hrs</td>
          </tr>
          <tr>
            <td class="text-muted">Files Accessed:</td>
            <td>${formData.files_accessed}</td>
          </tr>
          <tr>
            <td class="text-muted">Data Transferred:</td>
            <td>${formData.data_transferred} GB</td>
          </tr>
          <tr>
            <td class="text-muted">Login Attempts:</td>
            <td>${formData.login_count}</td>
          </tr>
        </table>
      </div>
    </div>

    <!-- Recommendation -->
    <div class="alert ${getAlertClass(result.risk_level)}">
      <strong>${getRiskTitle(result.risk_level)}</strong>
      <p class="mb-0 mt-2">${getRiskRecommendation(result.risk_level)}</p>
    </div>

    <!-- Timestamp -->
    <small class="text-muted d-block text-center mt-3">
      <i class="fas fa-clock me-1"></i>${new Date(result.timestamp).toLocaleString()}
    </small>
  `;

  document.getElementById('resultsContent').innerHTML = resultsHTML;
}

/**
 * Load template data into form
 */
function loadTemplate(templateType) {
  const templates = {
    normal: {
      user_id: 'EMP001',
      username: 'john_doe',
      department: 'Engineering',
      action_type: 'FILE_READ',
      hours_worked: 8,
      files_accessed: 50,
      data_transferred: 2,
      login_count: 3
    },
    suspicious: {
      user_id: 'EMP002',
      username: 'jane_smith',
      department: 'Finance',
      action_type: 'DATA_DOWNLOAD',
      hours_worked: 12,
      files_accessed: 150,
      data_transferred: 15,
      login_count: 8
    },
    critical: {
      user_id: 'EMP003',
      username: 'bob_wilson',
      department: 'IT',
      action_type: 'ADMIN_ACCESS',
      hours_worked: 18,
      files_accessed: 500,
      data_transferred: 50,
      login_count: 25
    }
  };

  const data = templates[templateType];
  if (data) {
    document.getElementById('user_id').value = data.user_id;
    document.getElementById('username').value = data.username;
    document.getElementById('department').value = data.department;
    document.getElementById('action_type').value = data.action_type;
    document.getElementById('hours_worked').value = data.hours_worked;
    document.getElementById('files_accessed').value = data.files_accessed;
    document.getElementById('data_transferred').value = data.data_transferred;
    document.getElementById('login_count').value = data.login_count;
  }
}

/**
 * Get risk color from score
 */
function getRiskColor(score) {
  if (score < 25) return '#2ecc71';  // Green
  if (score < 50) return '#f39c12';  // Orange
  if (score < 75) return '#e74c3c';  // Red
  return '#c0392b';                  // Dark Red
}

/**
 * Get alert class for risk level
 */
function getAlertClass(riskLevel) {
  switch(riskLevel) {
    case 'Low': return 'alert-success';
    case 'Medium': return 'alert-warning';
    case 'High': return 'alert-danger';
    case 'Critical': return 'alert-danger';
    default: return 'alert-info';
  }
}

/**
 * Get title for risk level
 */
function getRiskTitle(riskLevel) {
  switch(riskLevel) {
    case 'Low': return 'Low Risk - Normal Activity';
    case 'Medium': return 'Medium Risk - Monitor';
    case 'High': return 'High Risk - Investigate';
    case 'Critical': return 'Critical Risk - Immediate Action Required';
    default: return 'Unknown';
  }
}

/**
 * Get recommendation for risk level
 */
function getRiskRecommendation(riskLevel) {
  switch(riskLevel) {
    case 'Low':
      return 'Activity appears normal. No action required.';
    case 'Medium':
      return 'Activity shows unusual patterns. Monitor this user for further activity.';
    case 'High':
      return 'High-risk activity detected. Recommend investigation and possible access restriction.';
    case 'Critical':
      return 'Critical threat detected. Immediate action required. Escalate to security team.';
    default:
      return 'Unable to assess risk level.';
  }
}
