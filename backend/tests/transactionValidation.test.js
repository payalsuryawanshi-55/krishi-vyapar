const express = require('express');
const request = require('supertest');
const { calculatePurchaseFigures } = require('../src/services/purchaseService');
const { createPayment } = require('../src/services/paymentService');
const ApiError = require('../src/utils/ApiError');
const errorHandler = require('../src/middleware/errorHandler');

const expectApiError = (callback, statusCode = 400) => {
  try {
    callback();
    throw new Error('Expected an ApiError');
  } catch (error) {
    expect(error).toBeInstanceOf(ApiError);
    expect(error.statusCode).toBe(statusCode);
  }
};

describe('Purchase validation edge cases', () => {
  test.each([
    ['missing gross weight', { referenceRate: 2500 }],
    ['missing reference rate', { grossWeight: 10 }],
    ['incorrect gross-weight type', { grossWeight: {}, referenceRate: 2500 }],
    ['incorrect reference-rate type', { grossWeight: 10, referenceRate: true }],
  ])('rejects %s', (_case, payload) => {
    expectApiError(() => calculatePurchaseFigures(payload));
  });

  test.each([
    ['grossWeight', ''],
    ['grossWeight', true],
    ['grossWeight', {}],
    ['grossWeight', []],
    ['grossWeight', NaN],
    ['grossWeight', Infinity],
    ['tareWeight', ''],
    ['quantityDeduction', true],
    ['referenceRate', {}],
    ['rateDeduction', []],
    ['advanceAdjusted', NaN],
    ['amountPaid', Infinity],
  ])('rejects invalid explicitly supplied %s value', (field, value) => {
    const payload = {
      grossWeight: 10,
      referenceRate: 2500,
      [field]: value,
    };

    expectApiError(() => calculatePurchaseFigures(payload));
  });

  test('preserves optional-field defaults when omitted', () => {
    const result = calculatePurchaseFigures({
      grossWeight: 10,
      referenceRate: 2500,
    });

    expect(result.netWeight).toBe(10);
    expect(result.finalPayableQuantity).toBe(10);
    expect(result.referenceRatePaise).toBe(250000);
    expect(result.rateDeductionPaise).toBe(0);
    expect(result.advanceAdjustedPaise).toBe(0);
    expect(result.amountPaidPaise).toBe(0);
    expect(result.remainingPayablePaise).toBe(2500000);
  });

  test('preserves valid numeric-string behaviour', () => {
    const result = calculatePurchaseFigures({
      grossWeight: '10',
      tareWeight: 2,
      quantityDeduction: 1,
      referenceRate: '2500',
      rateDeduction: '2',
      advanceAdjusted: '100',
      amountPaid: '50',
    });

    expect(result.netWeight).toBe(8);
    expect(result.finalPayableQuantity).toBe(7);
    expect(result.grossAmountPaise).toBe(1748600);
    expect(result.advanceAdjustedPaise).toBe(10000);
    expect(result.amountPaidPaise).toBe(5000);
    expect(result.remainingPayablePaise).toBe(1733600);
  });

  test('rejects zero gross weight', () => {
    expect(() =>
      calculatePurchaseFigures({ grossWeight: 0, referenceRate: 2500 })
    ).toThrow('Gross weight must be positive');
  });

  test('accepts zero tare weight and a quantity deduction equal to net weight', () => {
    const result = calculatePurchaseFigures({
      grossWeight: 10,
      tareWeight: 0,
      quantityDeduction: 10,
      referenceRate: 2500,
    });

    expect(result.netWeight).toBe(10);
    expect(result.finalPayableQuantity).toBe(0);
    expect(result.grossAmountPaise).toBe(0);
    expect(result.paymentStatus).toBe('Paid');
  });

  test('rejects quantity deduction greater than net weight', () => {
    expect(() =>
      calculatePurchaseFigures({
        grossWeight: 10,
        tareWeight: 2,
        quantityDeduction: 8.01,
        referenceRate: 2500,
      })
    ).toThrow('Quantity deduction cannot exceed net weight');
  });

  test('accepts a rate deduction equal to the reference rate', () => {
    const result = calculatePurchaseFigures({
      grossWeight: 10,
      referenceRate: 2500,
      rateDeduction: 2500,
    });

    expect(result.finalRatePaise).toBe(0);
    expect(result.grossAmountPaise).toBe(0);
    expect(result.paymentStatus).toBe('Paid');
  });

  test('accepts advance and payment totaling the gross amount', () => {
    const result = calculatePurchaseFigures({
      grossWeight: 10,
      referenceRate: 2500,
      advanceAdjusted: 15000,
      amountPaid: 10000,
    });

    expect(result.remainingPayablePaise).toBe(0);
    expect(result.paymentStatus).toBe('Paid');
  });
});

describe('Purchase validation HTTP error classification', () => {
  const app = express();
  app.use(express.json());
  app.post('/purchase-validation', (req, _res, next) => {
    try {
      calculatePurchaseFigures(req.body);
      next(new Error('Expected purchase validation to fail'));
    } catch (error) {
      next(error);
    }
  });
  app.get('/unexpected-error', (_req, _res, next) => {
    next(new Error('Unexpected server failure'));
  });
  app.use(errorHandler);

  test.each([
    ['missing required field', { referenceRate: 2500 }],
    ['invalid explicit value', { grossWeight: true, referenceRate: 2500 }],
  ])('returns HTTP 400 for %s', async (_case, payload) => {
    const response = await request(app)
      .post('/purchase-validation')
      .send(payload);

    expect(response.statusCode).toBe(400);
    expect(response.body.success).toBe(false);
  });

  test('returns HTTP 500 for unexpected generic errors', async () => {
    const response = await request(app).get('/unexpected-error');

    expect(response.statusCode).toBe(500);
    expect(response.body.success).toBe(false);
  });
});

describe('Payment validation edge cases', () => {
  test.each([
    ['missing amount', undefined],
    ['empty amount', ''],
    ['non-numeric amount', 'abc'],
    ['boolean amount', true],
    ['object amount', {}],
  ])('rejects %s before database access', async (_case, amount) => {
    await expect(createPayment({ amount }, 'user-id')).rejects.toThrow();
  });

  test.each([0, -0.01])('rejects non-positive amount %p', async (amount) => {
    await expect(createPayment({ amount }, 'user-id')).rejects.toThrow(
      'Payment amount must be greater than zero'
    );
  });
});
