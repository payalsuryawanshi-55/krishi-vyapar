/**
 * Decimal-safe money utilities using integer paise (1 INR = 100 paise).
 * Prevents IEEE-754 floating-point errors in financial calculations.
 */

const toPaise = (rupees) => {
  if (typeof rupees === 'string') {
    const trimmed = rupees.trim();
    if (trimmed === '') throw new Error('Amount cannot be empty');
    rupees = Number(trimmed);
  }
  if (typeof rupees !== 'number' || !Number.isFinite(rupees)) {
    throw new Error('Invalid monetary amount');
  }
  return Math.round(rupees * 100);
};

const toRupees = (paise) => {
  if (typeof paise !== 'number' || !Number.isInteger(paise)) {
    throw new Error('Paise must be an integer');
  }
  return paise / 100;
};

/**
 * Multiply an integer paise rate/amount by a quantity (e.g. quintals or kg)
 * and round to the nearest integer paise.
 */
const multiplyPaise = (paise, quantity) => {
  if (!Number.isInteger(paise)) {
    throw new Error('Paise must be an integer');
  }
  if (typeof quantity !== 'number' || !Number.isFinite(quantity) || quantity < 0) {
    throw new Error('Quantity must be a non-negative finite number');
  }
  return Math.round(paise * quantity);
};

const assertNonNegativePaise = (paise, label = 'Amount') => {
  if (!Number.isInteger(paise) || paise < 0) {
    throw new Error(`${label} must be a non-negative integer in paise`);
  }
  return paise;
};

module.exports = {
  toPaise,
  toRupees,
  multiplyPaise,
  assertNonNegativePaise,
};
