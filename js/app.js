/**
 * app.js — Main application entry point
 * Handles initialization, routing, and view switching
 */

import { initStore } from './store.js';
import { initRoulette } from './roulette.js';
import { initManage, renderRestaurantList } from './manage.js';

// ── DOM References ──
const navLinks = document.querySelectorAll('[data-view]');
const views = document.querySelectorAll('.view');

/**
 * Initialize the application
 */
async function init() {
  // 1. Seed data if first visit
  await initStore();

  // 2. Setup navigation
  setupRouter();

  // 3. Initialize modules
  initRoulette();
  initManage();

  console.log('🎰 Food Roulette initialized!');
}

/**
 * Setup click handlers for view navigation
 */
function setupRouter() {
  navLinks.forEach((link) => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      const viewName = link.getAttribute('data-view');
      switchView(viewName);
    });
  });
}

/**
 * Switch to a specific view
 * @param {string} viewName - 'roulette' or 'manage'
 */
function switchView(viewName) {
  // Update nav active state
  navLinks.forEach((link) => {
    if (link.getAttribute('data-view') === viewName) {
      link.classList.add('active');
    } else {
      link.classList.remove('active');
    }
  });

  // Show the target view, hide others
  views.forEach((view) => {
    if (view.id === `${viewName}-view`) {
      view.classList.add('active');
    } else {
      view.classList.remove('active');
    }
  });

  // Re-render manage view when switching to it
  if (viewName === 'manage') {
    renderRestaurantList();
  }
}

// ── Start the app ──
document.addEventListener('DOMContentLoaded', init);
