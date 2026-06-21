/**
 * Users Page
 * View all employees and their threat profiles
 * Sort by risk level, department, activity count
 */

import { getAllUsers, getDepartmentStats } from '../api.js';
import { COLORS } from '../config.js';

// Store chart reference for cleanup
let deptChart = null;

/**
 * Render the users page
 */
export async function renderUsersPage() {
  const pageContainer = document.getElementById('pageContainer');

  const usersHTML = `
    <div class="row mb-4">
      <div class="col-12">
        <h1 class="mb-4">
          <i class="fas fa-users text-accent me-3"></i>Employee Risk Profiles
        </h1>
      </div>
    </div>

    <!-- Sort Options -->
    <div class="card mb-4">
      <div class="card-header">
        <i class="fas fa-sort me-2"></i>Sort & Filter
      </div>
      <div class="card-body">
        <div class="row">
          <div class="col-md-6">
            <label for="sortBy" class="form-label">Sort By</label>
            <select class="form-select" id="sortBy">
              <option value="risk">Highest Risk Score</option>
              <option value="activity">Most Activity</option>
              <option value="name">Username (A-Z)</option>
            </select>
          </div>
          <div class="col-md-6">
            <label for="departmentFilter" class="form-label">Filter by Department</label>
            <select class="form-select" id="departmentFilter">
              <option value="">All Departments</option>
            </select>
          </div>
        </div>
      </div>
    </div>

    <!-- Two Column Layout -->
    <div class="row">
      <!-- Users List -->
      <div class="col-lg-8">
        <div class="card">
          <div class="card-header">
            <i class="fas fa-list me-2"></i>User Risk Assessment
          </div>
          <div class="card-body">
            <div id="usersContainer">
              <div class="spinner-border text-accent" role="status">
                <span class="visually-hidden">Loading...</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Department Stats -->
      <div class="col-lg-4">
        <div class="card">
          <div class="card-header">
            <i class="fas fa-building me-2"></i>Department Summary
          </div>
          <div class="card-body">
            <div id="deptStatsContainer">
              <div class="spinner-border text-accent" role="status">
                <span class="visually-hidden">Loading...</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `;

  pageContainer.innerHTML = usersHTML;

  // Load data
  await loadUsersData();
  await loadDepartmentStats();

  // Attach event handlers
  document.getElementById('sortBy').addEventListener('change', sortUsers);
  document.getElementById('departmentFilter').addEventListener('change', filterUsers);
}

/**
 * Load users data and populate the list
 */
async function loadUsersData() {
  try {
    const data = await getAllUsers();

    if (data.status !== 'success') {
      throw new Error('Failed to load users');
    }

    const users = data.users || [];

    // Populate department filter
    const departments = [...new Set(users.map(u => u.department))];
    const deptSelect = document.getElementById('departmentFilter');
    departments.forEach(dept => {
      const option = document.createElement('option');
      option.value = dept;
      option.textContent = dept;
      deptSelect.appendChild(option);
    });

    // Display users
    displayUsers(users);

  } catch (error) {
    console.error('Users loading error:', error);
    document.getElementById('usersContainer').innerHTML = `
      <div class="alert alert-danger" role="alert">
        <i class="fas fa-exclamation-triangle me-2"></i>
        Error loading users: ${error.message}
      </div>
    `;
  }
}

/**
 * Load and display department statistics
 */
async function loadDepartmentStats() {
  try {
    const data = await getDepartmentStats();

    if (data.status !== 'success') {
      throw new Error('Failed to load department stats');
    }

    displayDepartmentStats(data.departments || []);

  } catch (error) {
    console.error('Department stats error:', error);
    document.getElementById('deptStatsContainer').innerHTML = `
      <div class="alert alert-danger alert-sm" role="alert">
        Error loading department stats
      </div>
    `;
  }
}

/**
 * Display users in a list format
 */
function displayUsers(users) {
  const usersContainer = document.getElementById('usersContainer');

  if (!users || users.length === 0) {
    usersContainer.innerHTML = '<p class="text-muted text-center py-4">No users found</p>';
    return;
  }

  let html = '';

  users.forEach(user => {
    const riskColor = getRiskColor(user.max_risk_score);
    const riskLevel = getRiskLevel(user.max_risk_score);
    const badgeClass = `badge-${riskLevel.toLowerCase()}`;
    const lastActivity = formatDateTime(user.last_activity);

    html += `
      <div class="card mb-3 bg-surface">
        <div class="card-body">
          <div class="row align-items-center">
            <div class="col-md-6">
              <h5 class="card-title mb-1">${user.username}</h5>
              <p class="card-text mb-1">
                <small class="text-muted">ID: <code>${user.user_id}</code></small>
              </p>
              <p class="card-text">
                <small><i class="fas fa-building text-accent me-1"></i>${user.department}</small>
              </p>
            </div>
            <div class="col-md-6 text-end">
              <div style="font-size: 2rem; font-weight: 700; color: ${riskColor};">
                ${user.max_risk_score}
              </div>
              <span class="badge ${badgeClass} mb-2">${riskLevel}</span>
              <p class="mb-0 small text-muted">
                ${user.activity_count} Activities
              </p>
            </div>
          </div>

          <!-- Risk Meter -->
          <div class="progress mt-3" style="height: 8px;">
            <div class="progress-bar" style="width: ${user.max_risk_score}%; background-color: ${riskColor};"></div>
          </div>

          <div class="d-flex justify-content-between mt-2 small">
            <span class="text-muted">Safe</span>
            <span class="text-muted">Threat</span>
          </div>

          <p class="mb-0 mt-3 small text-muted">
            <i class="fas fa-clock me-1"></i>Last Activity: ${lastActivity}
          </p>
        </div>
      </div>
    `;
  });

  usersContainer.innerHTML = html || '<p class="text-muted">No users to display</p>';

  // Store current users list for sorting/filtering
  usersContainer.dataset.users = JSON.stringify(users);
}

/**
 * Display department statistics
 */
function displayDepartmentStats(departments) {
  const deptStatsContainer = document.getElementById('deptStatsContainer');

  if (!departments || departments.length === 0) {
    deptStatsContainer.innerHTML = '<p class="text-muted small">No department data</p>';
    return;
  }

  let html = '';

  departments.forEach(dept => {
    const avgRisk = Math.round(dept.avg_risk_score || 0);
    const riskColor = getRiskColor(avgRisk);

    html += `
      <div class="mb-3">
        <div class="d-flex justify-content-between mb-2">
          <strong class="small">${dept.department}</strong>
          <span class="badge" style="background-color: ${riskColor};">${avgRisk}</span>
        </div>
        <div class="progress" style="height: 6px;">
          <div class="progress-bar" style="width: ${avgRisk}%; background-color: ${riskColor};"></div>
        </div>
        <small class="text-muted d-block mt-1">
          ${dept.total_activities} activities • ${dept.critical_count} critical
        </small>
      </div>
    `;
  });

  deptStatsContainer.innerHTML = html;
}

/**
 * Sort users by selected criteria
 */
function sortUsers() {
  const sortBy = document.getElementById('sortBy').value;
  const usersContainer = document.getElementById('usersContainer');
  const usersData = JSON.parse(usersContainer.dataset.users || '[]');

  let sorted = [...usersData];

  switch(sortBy) {
    case 'risk':
      sorted.sort((a, b) => (b.max_risk_score || 0) - (a.max_risk_score || 0));
      break;
    case 'activity':
      sorted.sort((a, b) => (b.activity_count || 0) - (a.activity_count || 0));
      break;
    case 'name':
      sorted.sort((a, b) => a.username.localeCompare(b.username));
      break;
  }

  displayUsers(sorted);
}

/**
 * Filter users by department
 */
function filterUsers() {
  const department = document.getElementById('departmentFilter').value;
  const usersContainer = document.getElementById('usersContainer');
  const usersData = JSON.parse(usersContainer.dataset.users || '[]');

  let filtered = usersData;

  if (department) {
    filtered = usersData.filter(u => u.department === department);
  }

  displayUsers(filtered);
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

/**
 * Get risk level from score
 */
function getRiskLevel(score) {
  if (score < 25) return 'Low';
  if (score < 50) return 'Medium';
  if (score < 75) return 'High';
  return 'Critical';
}

/**
 * Format datetime string
 */
function formatDateTime(dateString) {
  if (!dateString) return 'N/A';
  const date = new Date(dateString);
  return date.toLocaleDateString();
}
