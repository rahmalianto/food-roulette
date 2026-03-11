/**
 * roulette.js — Roulette view logic
 * Handles spin animation, random selection, and result display
 */

import { getRestaurants, getRandomRestaurant } from './store.js';

// ── DOM References ──
const slotMachine = document.getElementById('slot-machine');
const slotText = document.getElementById('slot-text');
const btnSpin = document.getElementById('btn-spin');
const btnRespin = document.getElementById('btn-respin');
const resultCard = document.getElementById('result-card');
const resultName = document.getElementById('result-name');
const resultCuisineText = document.getElementById('result-cuisine-text');
const resultLocationText = document.getElementById('result-location-text');
const resultTags = document.getElementById('result-tags');

let isSpinning = false;

/**
 * Initialize roulette view event listeners
 */
export function initRoulette() {
  btnSpin.addEventListener('click', handleSpin);
  btnRespin.addEventListener('click', handleRespin);

  // Keyboard support: Space to spin
  document.addEventListener('keydown', (e) => {
    if (e.code === 'Space' && !isSpinning) {
      const rouletteView = document.getElementById('roulette-view');
      if (rouletteView.classList.contains('active')) {
        e.preventDefault();
        handleSpin();
      }
    }
  });
}

/**
 * Handle spin button click
 */
function handleSpin() {
  if (isSpinning) return;

  const restaurants = getRestaurants();
  if (restaurants.length === 0) {
    slotText.textContent = 'No restaurants available!';
    return;
  }

  isSpinning = true;
  btnSpin.disabled = true;

  // Hide result card if showing
  hideResult();

  // Pick the winner first
  const winner = getRandomRestaurant();

  // Run slot machine animation
  runSlotAnimation(restaurants, winner);
}

/**
 * Handle re-spin button click
 */
function handleRespin() {
  handleSpin();
}

/**
 * Run the slot machine animation
 * Cycles through names fast → slow → lands on winner
 */
function runSlotAnimation(restaurants, winner) {
  slotMachine.classList.add('spinning');
  slotText.classList.remove('final');

  const names = restaurants.map((r) => r.name);
  let currentIndex = 0;

  // Animation schedule: [interval in ms, number of ticks]
  const phases = [
    { interval: 70, ticks: 14 },   // Fast: ~1s
    { interval: 140, ticks: 7 },   // Medium: ~1s
    { interval: 280, ticks: 4 },   // Slow: ~1.1s
  ];

  let totalDelay = 0;
  const timeouts = [];

  // Schedule each phase
  phases.forEach((phase) => {
    for (let i = 0; i < phase.ticks; i++) {
      totalDelay += phase.interval;
      const delay = totalDelay;

      timeouts.push(
        setTimeout(() => {
          // Pick a random name that isn't the current one for variety
          let nextIndex;
          do {
            nextIndex = Math.floor(Math.random() * names.length);
          } while (names.length > 1 && nextIndex === currentIndex);
          currentIndex = nextIndex;

          slotText.textContent = names[currentIndex];
          slotText.classList.remove('cycling');
          // Force reflow to restart animation
          void slotText.offsetWidth;
          slotText.classList.add('cycling');
        }, delay)
      );
    }
  });

  // Final reveal: land on winner
  totalDelay += 400;
  setTimeout(() => {
    slotMachine.classList.remove('spinning');
    slotText.classList.remove('cycling');
    slotText.textContent = winner.name;
    slotText.classList.add('final');

    // Show result card after a beat
    setTimeout(() => {
      showResult(winner);
      isSpinning = false;
      btnSpin.disabled = false;
    }, 300);
  }, totalDelay);
}

/**
 * Show the result card with restaurant details
 */
function showResult(restaurant) {
  resultName.textContent = restaurant.name;
  resultCuisineText.textContent = restaurant.cuisine;
  resultLocationText.textContent = restaurant.location;

  // Render tags
  resultTags.innerHTML = '';
  if (restaurant.tags && restaurant.tags.length > 0) {
    restaurant.tags.forEach((tag) => {
      const chip = document.createElement('span');
      chip.className = 'tag-chip';
      chip.textContent = tag;
      resultTags.appendChild(chip);
    });
  }

  // Reveal with animation
  resultCard.classList.remove('hidden');
  resultCard.classList.add('revealing');
}

/**
 * Hide the result card
 */
function hideResult() {
  resultCard.classList.remove('revealing');
  resultCard.classList.add('hidden');
}
