/**
 * Settings Page
 * API configuration, system information, and app settings
 */

import { checkHealth, API_CONFIG } from '../api.js';

/**
 * Render the settings page
 */
export async function renderSettingsPage() {
  const pageContainer = document.getElementById('pageContainer');

  const settingsHTML = `
    <div class="row mb-4">
      <div class="col-12">
        <h1 class="mb-4">
          <i class="fas fa-cog text-accent me-3"></i>Settings
        </h1>
      </div>
    </div>

    <!-- API Configuration -->
    <div class="row mb-4">
      <div class="col-lg-6">
        <div class="card">
          <div class="card-header">
            <i class="fas fa-plug me-2"></i>API Configuration
          </div>
          <div class="card-body">
            <div class="mb-3">
              <label class="form-label">API Base URL</label>
              <div class="input-group">
                <input type="text" class="form-control" id="apiUrl" readonly value="${API_CONFIG.BASE_URL}">
                <button class="btn btn-outline-secondary" type="button" onclick="copyToClipboard('apiUrl')">
                  <i class="fas fa-copy"></i>
                </button>
              </div>
              <small class="text-muted d-block mt-2">
                The backend API endpoint. Update in frontend/config.js for different environments.
              </small>
            </div>

            <div class="mb-3">
              <label class="form-label">API Status</label>
              <div id="apiStatus">
                <div class="spinner-border spinner-border-sm text-accent me-2" role="status">
                  <span class="visually-hidden">Checking...</span>
                </div>
                <span>Checking API health...</span>
              </div>
            </div>

            <div class="alert alert-info small">
              <strong>Configuration:</strong><br>
              <code>Backend URL:</code> http://localhost:8000 (development)<br>
              <code>Production:</code> https://your-backend.render.com
            </div>
          </div>
        </div>
      </div>

      <!-- System Information -->
      <div class="col-lg-6">
        <div class="card">
          <div class="card-header">
            <i class="fas fa-info-circle me-2"></i>System Information
          </div>
          <div class="card-body">
            <table class="table table-borderless table-sm">
              <tr>
                <td class="text-muted">Application</td>
                <td><strong>Insider Threat Detection System</strong></td>
              </tr>
              <tr>
                <td class="text-muted">Version</td>
                <td><strong>1.0.0</strong></td>
              </tr>
              <tr>
                <td class="text-muted">Frontend Framework</td>
                <td>Vanilla JavaScript + Bootstrap 5</td>
              </tr>
              <tr>
                <td class="text-muted">Backend Framework</td>
                <td>FastAPI + Python</td>
              </tr>
              <tr>
                <td class="text-muted">Database</td>
                <td>SQLite</td>
              </tr>
              <tr>
                <td class="text-muted">ML Model</td>
                <td>Isolation Forest (scikit-learn)</td>
              </tr>
              <tr>
                <td class="text-muted">Charts</td>
                <td>Chart.js</td>
              </tr>
            </table>
          </div>
        </div>
      </div>
    </div>

    <!-- API Endpoints Documentation -->
    <div class="card mb-4">
      <div class="card-header">
        <i class="fas fa-book me-2"></i>API Endpoints Reference
      </div>
      <div class="card-body">
        <ul class="nav nav-tabs" role="tablist">
          <li class="nav-item">
            <a class="nav-link active" data-bs-toggle="tab" href="#predictionAPI">Prediction</a>
          </li>
          <li class="nav-item">
            <a class="nav-link" data-bs-toggle="tab" href="#logsAPI">Logs</a>
          </li>
          <li class="nav-item">
            <a class="nav-link" data-bs-toggle="tab" href="#analysisAPI">Analysis</a>
          </li>
        </ul>

        <div class="tab-content mt-3">
          <!-- Prediction Endpoints -->
          <div class="tab-pane fade show active" id="predictionAPI">
            <h6 class="mb-3">Threat Prediction Endpoints</h6>

            <div class="card bg-surface mb-3">
              <div class="card-body">
                <code>POST /api/predict</code>
                <p class="small text-muted mt-2">
                  Submit activity data and receive risk score. 
                  Returns: risk_score (0-100), risk_level (Low/Medium/High/Critical)
                </p>
              </div>
            </div>

            <div class="card bg-surface">
              <div class="card-body">
                <code>POST /api/logs</code>
                <p class="small text-muted mt-2">
                  Submit and store a new activity log. 
                  Automatically calculates risk scores and saves to database.
                </p>
              </div>
            </div>
          </div>

          <!-- Logs Endpoints -->
          <div class="tab-pane fade" id="logsAPI">
            <h6 class="mb-3">Activity Log Endpoints</h6>

            <div class="card bg-surface mb-3">
              <div class="card-body">
                <code>GET /api/logs?limit=100</code>
                <p class="small text-muted mt-2">
                  Retrieve all activity logs. Optional limit parameter (default: 100).
                </p>
              </div>
            </div>

            <div class="card bg-surface mb-3">
              <div class="card-body">
                <code>GET /api/logs/user/{user_id}?limit=50</code>
                <p class="small text-muted mt-2">
                  Get activity logs for a specific user. Filtered by user_id.
                </p>
              </div>
            </div>

            <div class="card bg-surface">
              <div class="card-body">
                <code>GET /api/threats/high-risk?threshold=75</code>
                <p class="small text-muted mt-2">
                  Retrieve only high-risk logs above specified threshold.
                </p>
              </div>
            </div>
          </div>

          <!-- Analysis Endpoints -->
          <div class="tab-pane fade" id="analysisAPI">
            <h6 class="mb-3">Analysis & Statistics Endpoints</h6>

            <div class="card bg-surface mb-3">
              <div class="card-body">
                <code>GET /api/dashboard/summary</code>
                <p class="small text-muted mt-2">
                  Get comprehensive dashboard summary including users, risk distribution, and department stats.
                </p>
              </div>
            </div>

            <div class="card bg-surface mb-3">
              <div class="card-body">
                <code>GET /api/stats/risk-distribution</code>
                <p class="small text-muted mt-2">
                  Get count of logs by risk level (Low, Medium, High, Critical).
                </p>
              </div>
            </div>

            <div class="card bg-surface">
              <div class="card-body">
                <code>GET /api/users</code>
                <p class="small text-muted mt-2">
                  Get summary of all users with max risk scores and activity counts.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Deployment Information -->
    <div class="card">
      <div class="card-header">
        <i class="fas fa-cloud-upload-alt me-2"></i>Deployment Guide
      </div>
      <div class="card-body">
        <div class="row">
          <div class="col-lg-6">
            <h6 class="mb-3">Backend Deployment (Render)</h6>
            <ol class="small">
              <li>Push code to GitHub repository</li>
              <li>Create new Web Service on Render.com</li>
              <li>Connect GitHub repository</li>
              <li>Set build command: <code>pip install -r backend/requirements.txt</code></li>
              <li>Set start command: <code>cd backend && uvicorn main:app --host 0.0.0.0 --port 8000</code></li>
              <li>Deploy and note the Render URL</li>
              <li>Update CORS_ORIGINS in production settings</li>
            </ol>
          </div>
          <div class="col-lg-6">
            <h6 class="mb-3">Frontend Deployment (Vercel)</h6>
            <ol class="small">
              <li>Push code to GitHub repository</li>
              <li>Import project in Vercel dashboard</li>
              <li>Set root directory: <code>frontend</code></li>
              <li>Add environment variable: <code>REACT_APP_API_URL=https://your-backend.render.com</code></li>
              <li>Deploy to Vercel</li>
              <li>Update API_CONFIG.BASE_URL if needed</li>
              <li>Custom domain optional</li>
            </ol>
          </div>
        </div>

        <div class="alert alert-warning mt-4 mb-0">
          <strong>Important:</strong> Update the API_CONFIG.BASE_URL in frontend/config.js 
          when deploying to production. Use your Render backend URL there.
        </div>
      </div>
    </div>
  `;

  pageContainer.innerHTML = settingsHTML;

  // Check API health
  checkAPIHealth();

  // Add window functions for inline onclick
  window.copyToClipboard = copyToClipboard;
}

/**
 * Check API health and display status
 */
async function checkAPIHealth() {
  const statusDiv = document.getElementById('apiStatus');

  try {
    const health = await checkHealth();

    if (health.status === 'healthy') {
      statusDiv.innerHTML = `
        <span class="badge bg-success me-2">
          <i class="fas fa-check-circle"></i> Healthy
        </span>
        <small class="text-success">API is running and responsive</small>
      `;
    } else {
      statusDiv.innerHTML = `
        <span class="badge bg-warning me-2">
          <i class="fas fa-exclamation-circle"></i> Unhealthy
        </span>
        <small class="text-warning">API responded but status is not healthy</small>
      `;
    }
  } catch (error) {
    statusDiv.innerHTML = `
      <span class="badge bg-danger me-2">
        <i class="fas fa-times-circle"></i> Unavailable
      </span>
      <small class="text-danger">Cannot connect to API</small>
    `;
  }
}

/**
 * Copy text to clipboard
 */
function copyToClipboard(elementId) {
  const element = document.getElementById(elementId);
  const text = element.value;

  navigator.clipboard.writeText(text).then(() => {
    // Show success feedback
    const btn = event.target.closest('button');
    const originalHTML = btn.innerHTML;
    btn.innerHTML = '<i class="fas fa-check"></i>';

    setTimeout(() => {
      btn.innerHTML = originalHTML;
    }, 2000);
  }).catch(err => {
    console.error('Failed to copy:', err);
  });
}
