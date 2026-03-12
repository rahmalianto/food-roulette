/**
 * manage.js — Restaurant CRUD management
 * Handles listing, adding, editing, deleting restaurants + toast notifications
 */

import {
  getRestaurants,
  addRestaurant,
  updateRestaurant,
  deleteRestaurant,
} from './store.js';

// ── State ──
let currentMode = 'add'; // 'add' or 'edit'
let currentEditId = null;
let currentDeleteId = null;
let formTags = [];

// ── DOM References ──
const restaurantGrid = document.getElementById('restaurant-grid');
const emptyState = document.getElementById('empty-state');
const manageCount = document.getElementById('manage-count');
const btnAdd = document.getElementById('btn-add-restaurant');
const btnAddEmpty = document.getElementById('btn-add-empty');

// Modal
const modalOverlay = document.getElementById('modal-overlay');
const modalTitle = document.getElementById('modal-title');
const modalForm = document.getElementById('modal-form');
const modalClose = document.getElementById('modal-close');
const modalCancel = document.getElementById('modal-cancel');
const formId = document.getElementById('form-id');
const formName = document.getElementById('form-name');
const formLocation = document.getElementById('form-location');
const formCuisine = document.getElementById('form-cuisine');
const formTagsInput = document.getElementById('form-tags');
const tagChipsContainer = document.getElementById('tag-chips');
const errorName = document.getElementById('error-name');
const errorLocation = document.getElementById('error-location');
const errorCuisine = document.getElementById('error-cuisine');

// Delete modal
const deleteOverlay = document.getElementById('delete-overlay');
const deleteName = document.getElementById('delete-name');
const deleteCancel = document.getElementById('delete-cancel');
const deleteConfirm = document.getElementById('delete-confirm');

// Toast
const toastContainer = document.getElementById('toast-container');

/**
 * Initialize the manage view
 */
export function initManage() {
  // Add buttons
  btnAdd.addEventListener('click', () => openModal('add'));
  btnAddEmpty.addEventListener('click', () => openModal('add'));

  // Modal events
  modalClose.addEventListener('click', closeModal);
  modalCancel.addEventListener('click', closeModal);
  modalOverlay.addEventListener('click', (e) => {
    if (e.target === modalOverlay) closeModal();
  });
  modalForm.addEventListener('submit', handleSave);

  // Tag input
  formTagsInput.addEventListener('keydown', handleTagKeydown);

  // Delete modal events
  deleteCancel.addEventListener('click', closeDeleteModal);
  deleteOverlay.addEventListener('click', (e) => {
    if (e.target === deleteOverlay) closeDeleteModal();
  });
  deleteConfirm.addEventListener('click', handleDeleteConfirm);

  // Escape key for modals
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (!modalOverlay.classList.contains('hidden')) closeModal();
      if (!deleteOverlay.classList.contains('hidden')) closeDeleteModal();
    }
  });
}

/**
 * Render the restaurant list (called when switching to manage view)
 */
export function renderRestaurantList() {
  const restaurants = getRestaurants();

  if (restaurants.length === 0) {
    restaurantGrid.classList.add('hidden');
    emptyState.classList.remove('hidden');
    manageCount.textContent = '';
    return;
  }

  emptyState.classList.add('hidden');
  restaurantGrid.classList.remove('hidden');
  manageCount.textContent = `${restaurants.length} restaurant${restaurants.length !== 1 ? 's' : ''}`;

  restaurantGrid.innerHTML = restaurants
    .map(
      (r) => `
    <div class="resto-card" data-id="${r.id}">
      <div class="resto-card-body">
        <h3 class="resto-name">${escapeHtml(r.name)}</h3>
        <div class="resto-cuisine">${escapeHtml(r.cuisine)}</div>
        <div class="resto-location">
          <span class="detail-icon">📍</span>
          <span>${escapeHtml(r.location)}</span>
        </div>
        ${
          r.tags && r.tags.length > 0
            ? `<div class="resto-tags">${r.tags.map((t) => `<span class="tag-chip">${escapeHtml(t)}</span>`).join('')}</div>`
            : ''
        }
      </div>
      <div class="resto-card-actions">
        <button class="btn-icon btn-edit" data-id="${r.id}" aria-label="Edit ${escapeHtml(r.name)}" title="Edit">
          ✏️
        </button>
        <button class="btn-icon btn-delete" data-id="${r.id}" aria-label="Delete ${escapeHtml(r.name)}" title="Delete">
          🗑️
        </button>
      </div>
    </div>
  `
    )
    .join('');

  // Attach event listeners
  restaurantGrid.querySelectorAll('.btn-edit').forEach((btn) => {
    btn.addEventListener('click', () => openModal('edit', btn.dataset.id));
  });

  restaurantGrid.querySelectorAll('.btn-delete').forEach((btn) => {
    btn.addEventListener('click', () => openDeleteModal(btn.dataset.id));
  });
}

// ═══════════════════════════════════════════
// Modal Logic
// ═══════════════════════════════════════════

function openModal(mode, restaurantId = null) {
  currentMode = mode;
  currentEditId = restaurantId;
  formTags = [];

  // Reset form
  modalForm.reset();
  clearErrors();
  renderTagChips();

  if (mode === 'edit' && restaurantId) {
    const restaurants = getRestaurants();
    const restaurant = restaurants.find((r) => r.id === restaurantId);
    if (!restaurant) return;

    modalTitle.textContent = '✏️ Edit Restaurant';
    formId.value = restaurant.id;
    formName.value = restaurant.name;
    formLocation.value = restaurant.location;
    formCuisine.value = restaurant.cuisine;
    formTags = [...(restaurant.tags || [])];
    renderTagChips();
  } else {
    modalTitle.textContent = '➕ Add Restaurant';
    formId.value = '';
  }

  modalOverlay.classList.remove('hidden');
  // Focus first input after animation
  setTimeout(() => formName.focus(), 100);
}

function closeModal() {
  modalOverlay.classList.add('hidden');
  currentMode = 'add';
  currentEditId = null;
  formTags = [];
  clearErrors();
}

function handleSave(e) {
  e.preventDefault();

  const name = formName.value.trim();
  const location = formLocation.value.trim();
  const cuisine = formCuisine.value.trim();

  // Validate
  let valid = true;
  if (!name) {
    errorName.classList.remove('hidden');
    valid = false;
  } else {
    errorName.classList.add('hidden');
  }
  if (!location) {
    errorLocation.classList.remove('hidden');
    valid = false;
  } else {
    errorLocation.classList.add('hidden');
  }
  if (!cuisine) {
    errorCuisine.classList.remove('hidden');
    valid = false;
  } else {
    errorCuisine.classList.add('hidden');
  }

  if (!valid) return;

  const data = { name, location, cuisine, tags: [...formTags] };

  if (currentMode === 'edit' && currentEditId) {
    updateRestaurant(currentEditId, data);
    showToast(`"${name}" updated successfully!`, 'success');
  } else {
    addRestaurant(data);
    showToast(`"${name}" added successfully!`, 'success');
  }

  closeModal();
  renderRestaurantList();
}

function clearErrors() {
  errorName.classList.add('hidden');
  errorLocation.classList.add('hidden');
  errorCuisine.classList.add('hidden');
}

// ═══════════════════════════════════════════
// Tag Chips
// ═══════════════════════════════════════════

function handleTagKeydown(e) {
  if (e.key === 'Enter' || e.key === ',') {
    e.preventDefault();
    const value = formTagsInput.value.trim().replace(/,$/, '');
    if (value && !formTags.includes(value.toLowerCase())) {
      formTags.push(value.toLowerCase());
      renderTagChips();
    }
    formTagsInput.value = '';
  }

  // Backspace removes last tag if input is empty
  if (e.key === 'Backspace' && formTagsInput.value === '' && formTags.length > 0) {
    formTags.pop();
    renderTagChips();
  }
}

function renderTagChips() {
  tagChipsContainer.innerHTML = formTags
    .map(
      (tag, i) => `
    <span class="tag-chip tag-chip-removable" data-index="${i}">
      ${escapeHtml(tag)}
      <button type="button" class="tag-remove" data-index="${i}" aria-label="Remove ${escapeHtml(tag)}">&times;</button>
    </span>
  `
    )
    .join('');

  // Attach remove listeners
  tagChipsContainer.querySelectorAll('.tag-remove').forEach((btn) => {
    btn.addEventListener('click', () => {
      formTags.splice(parseInt(btn.dataset.index), 1);
      renderTagChips();
    });
  });
}

// ═══════════════════════════════════════════
// Delete Confirmation
// ═══════════════════════════════════════════

function openDeleteModal(restaurantId) {
  currentDeleteId = restaurantId;
  const restaurants = getRestaurants();
  const restaurant = restaurants.find((r) => r.id === restaurantId);
  if (!restaurant) return;

  deleteName.textContent = restaurant.name;
  deleteOverlay.classList.remove('hidden');
}

function closeDeleteModal() {
  deleteOverlay.classList.add('hidden');
  currentDeleteId = null;
}

function handleDeleteConfirm() {
  if (!currentDeleteId) return;

  const restaurants = getRestaurants();
  const restaurant = restaurants.find((r) => r.id === currentDeleteId);
  const name = restaurant ? restaurant.name : 'Restaurant';

  deleteRestaurant(currentDeleteId);
  closeDeleteModal();
  renderRestaurantList();
  showToast(`"${name}" deleted`, 'danger');
}

// ═══════════════════════════════════════════
// Toast Notifications
// ═══════════════════════════════════════════

/**
 * Show a toast notification
 * @param {string} message - The message to display
 * @param {'success'|'danger'|'info'} type - Toast type
 */
export function showToast(message, type = 'success') {
  const icons = { success: '✓', danger: '✗', info: 'ℹ' };
  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;
  toast.innerHTML = `
    <span class="toast-icon">${icons[type] || icons.info}</span>
    <span class="toast-message">${escapeHtml(message)}</span>
  `;

  toastContainer.appendChild(toast);

  // Trigger animation
  requestAnimationFrame(() => {
    toast.classList.add('toast-show');
  });

  // Auto-dismiss
  setTimeout(() => {
    toast.classList.remove('toast-show');
    toast.classList.add('toast-hide');
    setTimeout(() => toast.remove(), 300);
  }, 3000);
}

// ═══════════════════════════════════════════
// Utilities
// ═══════════════════════════════════════════

function escapeHtml(str) {
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}
