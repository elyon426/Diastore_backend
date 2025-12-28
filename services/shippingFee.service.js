// services/shippingService.js

let SHIPPING_RATE_PER_KG = 15; // default USD 15 per kg

/**
 * Calculate shipping fee based on total weight.
 * @param {number} weightKg - Total weight in kilograms
 * @returns {number} - Calculated shipping fee
 */
export const calculateShippingFee = (weightKg) => {
  if (!weightKg || weightKg <= 0) return 0;
  return weightKg * SHIPPING_RATE_PER_KG;
};

/**
 * (Optional future endpoint) Update shipping rate per kg.
 * @param {number} newRate
 */
export const setShippingRate = (newRate) => {
  if (typeof newRate !== 'number' || newRate < 0) {
    throw new Error('Invalid shipping rate');
  }
  SHIPPING_RATE_PER_KG = newRate;
};

/**
 * Get current shipping rate per kg.
 */
export const getShippingRate = () => SHIPPING_RATE_PER_KG;
