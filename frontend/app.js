/**
 * Main Application JavaScript
 * Handles page routing, navigation, and dynamic content loading
 */

import { checkHealth } from './api.js';
import { renderDashboard } from './pages/dashboard.js';
import { renderPredictPage } from './pages/predict.js';
import { renderLogsPage } from './pages/logs.js';
import { renderUsersPage } from './pages/users.js';
import { renderSettingsPage } from './pages/settings.js';

// ============ App State ============

const app = {
  currentPage: 'dashboard',
  apiHealthy: false
};

// ============ Page Router ============

/**
 * Route to different pages based on data-page attribute
 * Dynamically loads and renders the requested page
 */
async function routePage(pageName) {
  // Update current page
  app.currentPage = pageName;
  
  // Update navbar active link
  updateNavbarActive(pageName);
  
  // Render appropriate page
  const pageContainer = document.getElementById('pageContainer');
  pageContainer.innerHTML = '<div class="spinner-border text-accent" role="status"><span class="visually-hidden">Loading...</span></div>';
  
  try {
    switch(pageName) {
      case 'dashboard':
        await renderDashboard();
        break;
      case 'predict':
        await renderPredictPage();
        break;
      case 'logs':
        await renderLogsPage();
        break;
      case 'users':
        await renderUsersPage();
        break;
      case 'settings':
        await renderSettingsPage();
        break;
      default:
        await renderDashboard();
    }
  } catch (error) {
    console.error('Error rendering page:', error);
    pageContainer.innerHTML = `
      <div class="alert alert-danger" role="alert">
        <i class="fas fa-exclamation-triangle me-2"></i>
        Error loading page: ${error.message}
      </div>
    `;
  }
}

/**
 * Update navbar active link to reflect current page
 */
function updateNavbarActive(pageName) {
  document.querySelectorAll('.nav-link').forEach(link => {
    link.classList.remove('active');
    if (link.dataset.page === pageName) {
      link.classList.add('active');
    }
  });
}

/**
 * Initialize navigation click handlers
 */
function initNavigation() {
  document.querySelectorAll('[data-page]').forEach(element => {
    element.addEventListener('click', (e) => {
      e.preventDefault();
      const pageName = element.dataset.page;
      routePage(pageName);
    });
  });
}

/**
 * Check API health and update UI accordingly
 */
async function checkAPIHealth() {
  try {
    const health = await checkHealth();
    app.apiHealthy = health.status === 'healthy';
    
    if (!app.apiHealthy) {
      console.warn('API is not healthy');
      showAPIWarning();
    }
  } catch (error) {
    console.error('API health check failed:', error);
    app.apiHealthy = false;
    showAPIWarning();
  }
}

/**
 * Show warning if API is not available
 */
function showAPIWarning() {
  const alertHTML = `
    <div class="alert alert-warning alert-dismissible fade show mx-4 mt-2" role="alert">
      <i class="fas fa-exclamation-circle me-2"></i>
      <strong>API Connection Issue:</strong> Unable to connect to the backend API. 
      Please ensure the FastAPI server is running on http://localhost:8000
      <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
    </div>
  `;
  
  // Insert after navbar
  const navbar = document.getElementById('navbar');
  navbar.insertAdjacentHTML('afterend', alertHTML);
}

/**
 * Initialize the application
 * Called when DOM is ready
 */
async function initApp() {
  console.log('Initializing Insider Threat Detection System...');
  
  // Initialize navigation
  initNavigation();
  
  // Check API health
  await checkAPIHealth();
  
  // Load initial page (dashboard)
  await routePage('dashboard');
  
  console.log('Application initialized successfully');
}

// ============ Application Lifecycle ============

// Initialize when DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initApp);
} else {
  initApp();
}

// Optional: Periodically check API health (every 30 seconds)
setInterval(checkAPIHealth, 30000);

// Export app state for use in other modules
export { app };
