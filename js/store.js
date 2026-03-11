/**
 * store.js — Data layer for Food Roulette
 * Handles localStorage read/write and seed logic from resto.json
 */

const STORAGE_KEYS = {
  restaurants: "fr_restaurants",
  seeded: "fr_seeded",
  spinHistory: "fr_spin_history",
  theme: "fr_theme",
};

/**
 * Generate a short random hex ID
 */
export const generateId = () => Math.random().toString(16).slice(2, 8);

/**
 * Initialize the store — seed from resto.json if first visit
 */
export async function initStore() {
  const alreadySeeded = localStorage.getItem(STORAGE_KEYS.seeded);

  if (!alreadySeeded) {
    try {
      const response = await fetch("./resto.json");
      const data = await response.json();

      const restaurants = data.map((item) => ({
        id: generateId(),
        name: item.name,
        location: item.location,
        cuisine: item.cuisine,
        tags: item.tags || [],
      }));

      saveRestaurants(restaurants);
      localStorage.setItem(STORAGE_KEYS.seeded, "true");
      console.log(
        `✅ Seeded ${restaurants.length} restaurants from resto.json`,
      );
    } catch (error) {
      console.error("❌ Failed to seed data from resto.json:", error);
    }
  }
}

/**
 * Get all restaurants from localStorage
 * @returns {Array} Array of restaurant objects
 */
export function getRestaurants() {
  const raw = localStorage.getItem(STORAGE_KEYS.restaurants);
  if (!raw) return [];
  try {
    return JSON.parse(raw);
  } catch {
    return [];
  }
}

/**
 * Save the full restaurant list to localStorage
 * @param {Array} list - Array of restaurant objects
 */
export function saveRestaurants(list) {
  localStorage.setItem(STORAGE_KEYS.restaurants, JSON.stringify(list));
}

/**
 * Add a new restaurant
 * @param {Object} data - Restaurant data (without id)
 * @returns {Object} The newly created restaurant with id
 */
export function addRestaurant(data) {
  const restaurants = getRestaurants();
  const newRestaurant = {
    id: generateId(),
    name: data.name,
    location: data.location,
    cuisine: data.cuisine,
    tags: data.tags || [],
  };
  restaurants.push(newRestaurant);
  saveRestaurants(restaurants);
  return newRestaurant;
}

/**
 * Update an existing restaurant by ID
 * @param {string} id - Restaurant ID
 * @param {Object} data - Fields to update
 * @returns {Object|null} The updated restaurant, or null if not found
 */
export function updateRestaurant(id, data) {
  const restaurants = getRestaurants();
  const index = restaurants.findIndex((r) => r.id === id);
  if (index === -1) return null;

  restaurants[index] = { ...restaurants[index], ...data };
  saveRestaurants(restaurants);
  return restaurants[index];
}

/**
 * Delete a restaurant by ID
 * @param {string} id - Restaurant ID
 */
export function deleteRestaurant(id) {
  const restaurants = getRestaurants().filter((r) => r.id !== id);
  saveRestaurants(restaurants);
}

/**
 * Get a random restaurant from the list
 * @param {Array} excludeIds - Optional array of IDs to exclude
 * @returns {Object|null} A random restaurant, or null if none available
 */
export function getRandomRestaurant(excludeIds = []) {
  const restaurants = getRestaurants().filter(
    (r) => !excludeIds.includes(r.id),
  );
  if (restaurants.length === 0) return null;

  const randomIndex = Math.floor(Math.random() * restaurants.length);
  return restaurants[randomIndex];
}
