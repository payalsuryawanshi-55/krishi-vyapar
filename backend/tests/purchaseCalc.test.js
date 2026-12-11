const { calculatePurchaseFigures } = require('../src/services/purchaseService');

describe('Purchase Financial Calculation Engine', () => {
  test('1. Purchase with no advance and default ₹2 rate deduction', () => {
    const res = calculatePurchaseFigures({
      grossWeight: 15,
      tareWeight: 5,
      quantityDeduction: 0,
      referenceRate: 2500,
      rateDeduction: 2,
      advanceAdjusted: 0,
      amountPaid: 0,
    });

    expect(res.netWeight).toBe(10);
    expect(res.finalPayableQuantity).toBe(10);
    expect(res.finalRatePaise).toBe(249800); // ₹2498.00
    expect(res.grossAmountPaise).toBe(2498000); // ₹24,980.00
    expect(res.remainingPayablePaise).toBe(2498000);
    expect(res.paymentStatus).toBe('Pending');
  });

  test('2. Purchase with previous advance fully adjusted + partial cash payment', () => {
    const res = calculatePurchaseFigures({
      grossWeight: 10,
      tareWeight: 0,
      quantityDeduction: 0,
      referenceRate: 2500,
      rateDeduction: 0,
      advanceAdjusted: 10000,
      amountPaid: 5000,
    });

    expect(res.grossAmountPaise).toBe(2500000); // ₹25,000
    expect(res.remainingPayablePaise).toBe(1000000); // ₹10,000
    expect(res.paymentStatus).toBe('Partial');
  });

  test('3. Purchase with quantity deduction and custom rate deduction', () => {
    const res = calculatePurchaseFigures({
      grossWeight: 22.5,
      tareWeight: 2.5,
      quantityDeduction: 0.5,
      referenceRate: 4200,
      rateDeduction: 15,
      advanceAdjusted: 0,
      amountPaid: 81607.5,
    });

    expect(res.netWeight).toBe(20);
    expect(res.finalPayableQuantity).toBe(19.5);
    expect(res.finalRatePaise).toBe(418500); // ₹4185
    expect(res.grossAmountPaise).toBe(8160750); // ₹81,607.50
    expect(res.remainingPayablePaise).toBe(0);
    expect(res.paymentStatus).toBe('Paid');
  });

  test('4. Rejects tare weight >= gross weight', () => {
    expect(() =>
      calculatePurchaseFigures({
        grossWeight: 10,
        tareWeight: 10,
        referenceRate: 2500,
      })
    ).toThrow();
  });

  test('5. Rejects advance + payment exceeding gross amount', () => {
    expect(() =>
      calculatePurchaseFigures({
        grossWeight: 10,
        tareWeight: 0,
        referenceRate: 2000,
        advanceAdjusted: 15000,
        amountPaid: 6000,
      })
    ).toThrow();
  });

  test('6. Converts kg to quintal accurately (1000 kg gross, 20 kg tare, 10 kg ded @ ₹2500/qtl)', () => {
    const res = calculatePurchaseFigures({
      grossWeight: 1000,
      tareWeight: 20,
      quantityDeduction: 10,
      weightUnit: 'kg',
      referenceRate: 2500,
      rateDeduction: 0,
      advanceAdjusted: 5000,
      amountPaid: 10000,
    });
    expect(res.netWeight).toBe(980);
    expect(res.finalPayableQuantity).toBe(970);
    expect(res.grossAmountPaise).toBe(2425000); // ₹24,250.00
    expect(res.remainingPayablePaise).toBe(925000); // ₹9,250.00
    expect(res.paymentStatus).toBe('Partial');
  });

  test('7. Equivalent quintal input (9.7 qtl) produces the exact same amount as 970 kg', () => {
    const res = calculatePurchaseFigures({
      grossWeight: 10,
      tareWeight: 0.2,
      quantityDeduction: 0.1,
      weightUnit: 'quintal',
      referenceRate: 2500,
      rateDeduction: 0,
      advanceAdjusted: 5000,
      amountPaid: 10000,
    });
    expect(res.finalPayableQuantity).toBe(9.7);
    expect(res.grossAmountPaise).toBe(2425000); // ₹24,250.00
    expect(res.remainingPayablePaise).toBe(925000); // ₹9,250.00
  });

  test('8. Rejects negative quantities and negative rates', () => {
    expect(() =>
      calculatePurchaseFigures({ grossWeight: -10, referenceRate: 2500 })
    ).toThrow();
    expect(() =>
      calculatePurchaseFigures({ grossWeight: 10, referenceRate: -100 })
    ).toThrow();
  });
});
