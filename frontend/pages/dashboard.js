/**
 * Dashboard Page
 * Main overview of threats, users, and system metrics
 * Displays charts and key statistics
 */

import { getDashboardSummary } from '../api.js';
import { COLORS, RISK_LEVELS } from '../config.js';

// Store chart references for cleanup
let charts = {};

/**
 * Render the dashboard page
 * Shows summary statistics, risk distribution, and high-risk users
 */
export async function renderDashboard() {
  const pageContainer = document.getElementById('pageContainer');
  
  try {
    // Fetch dashboard data
    const data = await getDashboardSummary();
    
    if (data.status !== 'success') {
      throw new Error('Failed to load dashboard data');
    }
    
    // Render HTML structure
    const dashboardHTML = `
      <div class="row mb-4">
        <div class="col-12">
          <h1 class="mb-4">
            <i class="fas fa-tachometer-alt text-accent me-3"></i>Dashboard
          </h1>
        </div>
      </div>

      <!-- Key Metrics Row -->
      <div class="row mb-4">
        ${createStatCard('Total Activities', data.summary.total_logs, 'fas fa-chart-line', COLORS.primary)}
        ${createStatCard('Critical Threats', data.summary.critical_threats, 'fas fa-exclamation-circle', COLORS.critical)}
        ${createStatCard('High Risk Activities', data.summary.high_threats, 'fas fa-alert', COLORS.danger)}
        ${createStatCard('Total Users', data.summary.total_users, 'fas fa-users', COLORS.accent)}
      </div>

      <!-- Charts Row -->
      <div class="row mb-4">
        <div class="col-lg-6">
          <div class="card">
            <div class="card-header">
              <i class="fas fa-chart-doughnut me-2"></i>Risk Distribution
            </div>
            <div class="card-body">
              <div class="chart-container">
                <canvas id="riskDistributionChart"></canvas>
              </div>
            </div>
          </div>
        </div>

        <div class="col-lg-6">
          <div class="card">
            <div class="card-header">
              <i class="fas fa-building me-2"></i>Department Risk Levels
            </div>
            <div class="card-body">
              <div class="chart-container">
                <canvas id="departmentChart"></canvas>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- High Risk Users Table -->
      <div class="row">
        <div class="col-12">
          <div class="card">
            <div class="card-header">
              <i class="fas fa-exclamation-triangle me-2"></i>Top Risk Users
            </div>
            <div class="card-body">
              <div class="table-responsive">
                ${createUsersTable(data.users)}
              </div>
            </div>
          </div>
        </div>
      </div>
    `;
    
    pageContainer.innerHTML = dashboardHTML;
    
    // Render charts after HTML is inserted
    renderRiskDistributionChart(data.risk_distribution);
    renderDepartmentChart(data.departments);
    
  } catch (error) {
    console.error('Dashboard error:', error);
    pageContainer.innerHTML = `
      <div class="alert alert-danger" role="alert">
        <i class="fas fa-exclamation-triangle me-2"></i>
        Error loading dashboard: ${error.message}
      </div>
    `;
  }
}

/**
 * Create a statistics card
 */
function createStatCard(title, value, icon, color) {
  return `
    <div class="col-md-6 col-lg-3 mb-3">
      <div class="stat-card" style="border-left-color: ${color};">
        <h6>${title}</h6>
        <div class="stat-value" style="color: ${color};">${value}</div>
        <div class="stat-subtext">
          <i class="${icon} me-1"></i>
        </div>
      </div>
    </div>
  `;
}

/**
 * Create high-risk users table
 */
function createUsersTable(users) {
  if (!users || users.length === 0) {
    return '<p class="text-muted">No users found</p>';
  }

  let tableHTML = `
    <table class="table table-striped table-hover">
      <thead>
        <tr>
          <th>User ID</th>
          <th>Username</th>
          <th>Department</th>
          <th>Activities</th>
          <th>Max Risk Score</th>
          <th>Status</th>
        </tr>
      </thead>
      <tbody>
  `;

  // Limit to top 10 users
  users.slice(0, 10).forEach(user => {
    const riskLevel = getRiskLevel(user.max_risk_score);
    const badgeClass = `badge-${riskLevel.toLowerCase()}`;
    
    tableHTML += `
      <tr>
        <td><code>${user.user_id}</code></td>
        <td>${user.username}</td>
        <td>${user.department}</td>
        <td>${user.activity_count}</td>
        <td>
          <div class="d-flex justify-content-between align-items-center">
            <span>${user.max_risk_score}</span>
            <div class="progress ms-2" style="width: 100px; height: 5px;">
              <div class="progress-bar" style="width: ${user.max_risk_score}%; background-color: ${getRiskColor(user.max_risk_score)};"></div>
            </div>
          </div>
        </td>
        <td><span class="badge ${badgeClass}">${riskLevel}</span></td>
      </tr>
    `;
  });

  tableHTML += `
      </tbody>
    </table>
  `;

  return tableHTML;
}

/**
 * Render risk distribution doughnut chart
 */
function renderRiskDistributionChart(distribution) {
  // Clean up previous chart
  if (charts.riskDistribution) {
    charts.riskDistribution.destroy();
  }

  const ctx = document.getElementById('riskDistributionChart');
  if (!ctx) return;

  charts.riskDistribution = new Chart(ctx, {
    type: 'doughnut',
    data: {
      labels: ['Low', 'Medium', 'High', 'Critical'],
      datasets: [{
        data: [
          distribution.Low || 0,
          distribution.Medium || 0,
          distribution.High || 0,
          distribution.Critical || 0
        ],
        backgroundColor: [
          COLORS.success,
          COLORS.warning,
          COLORS.danger,
          COLORS.critical
        ],
        borderColor: '#161625',
        borderWidth: 2
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          labels: { color: COLORS.text }
        }
      }
    }
  });
}

/**
 * Render department risk levels bar chart
 */
function renderDepartmentChart(departments) {
  // Clean up previous chart
  if (charts.department) {
    charts.department.destroy();
  }

  const ctx = document.getElementById('departmentChart');
  if (!ctx) return;

  const departmentNames = departments.map(d => d.department);
  const avgRiskScores = departments.map(d => Math.round(d.avg_risk_score || 0));

  charts.department = new Chart(ctx, {
    type: 'bar',
    data: {
      labels: departmentNames,
      datasets: [{
        label: 'Avg Risk Score',
        data: avgRiskScores,
        backgroundColor: COLORS.accent,
        borderColor: COLORS.critical,
        borderWidth: 1
      }]
    },
    options: {
      indexAxis: 'y',
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          labels: { color: COLORS.text }
        }
      },
      scales: {
        x: {
          ticks: { color: COLORS.text },
          grid: { color: COLORS.border }
        },
        y: {
          ticks: { color: COLORS.text },
          grid: { color: COLORS.border }
        }
      }
    }
  });
}

/**
 * Get risk level string from score
 */
function getRiskLevel(score) {
  if (score < 25) return 'Low';
  if (score < 50) return 'Medium';
  if (score < 75) return 'High';
  return 'Critical';
}

/**
 * Get risk color from score
 */
function getRiskColor(score) {
  if (score < 25) return COLORS.success;
  if (score < 50) return COLORS.warning;
  if (score < 75) return COLORS.danger;
  return COLORS.critical;
}
