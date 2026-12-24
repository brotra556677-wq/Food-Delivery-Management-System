import { BAG_STORAGE_KEY } from '../i18n/translations';

export function toMoney(value) {
  const num = Number(value);
  return Number.isFinite(num) ? num : 0;
}

export function isDrinkItem(category = '', name = '') {
  const text = `${category} ${name}`.toLowerCase();
  return [
    'drink', 'coffee', 'tea', 'latte', 'mocha', 'americano',
    'cappuccino', 'espresso', 'juice', 'matcha', 'milk', 'smoothie',
    'ភេសជ្ជៈ', 'កាហ្វេ', 'តែ',
  ].some((k) => text.includes(k));
}

export function buildBagKey(restaurantId, menuItemId, sugarLevel) {
  return `${restaurantId}::${menuItemId}::${sugarLevel || 'std'}`;
}

export function normalizeList(payload) {
  if (Array.isArray(payload)) return payload;
  if (payload && Array.isArray(payload.data)) return payload.data;
  return [];
}

export function readSavedBag() {
  try {
    const raw = localStorage.getItem(BAG_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}