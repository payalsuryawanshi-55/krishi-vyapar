const {
  toPaise,
  toRupees,
  multiplyPaise,
  assertNonNegativePaise,
} = require('../src/utils/money');

describe('Money Utilities (Integer Paise)', () => {
  test('converts rupees to integer paise without floating-point drift', () => {
    expect(toPaise(10.5)).toBe(1050);
    expect(toPaise(0.1 + 0.2)).toBe(30); // 0.30000000000000004 -> 30
    expect(toPaise('2498.75')).toBe(249875);
    expect(toPaise(0)).toBe(0);
  });

  test('rejects invalid rupee inputs', () => {
    expect(() => toPaise(NaN)).toThrow();
    expect(() => toPaise(Infinity)).toThrow();
    expect(() => toPaise('')).toThrow();
    expect(() => toPaise('abc')).toThrow();
  });

  test('converts integer paise back to rupees', () => {
    expect(toRupees(249875)).toBe(2498.75);
    expect(toRupees(0)).toBe(0);
    expect(() => toRupees(10.5)).toThrow();
  });

  test('calculates crop purchase amount accurately with rate deduction', () => {
    // Reference rate: ₹2500/qtl, Deduction: ₹2/qtl -> Final rate: ₹2498/qtl
    const referenceRatePaise = toPaise(2500);
    const rateDeductionPaise = toPaise(2);
    const finalRatePaise = referenceRatePaise - rateDeductionPaise;
    expect(finalRatePaise).toBe(249800);

    // Net weight 12.35 quintals
    const grossAmountPaise = multiplyPaise(finalRatePaise, 12.35);
    expect(grossAmountPaise).toBe(3085030); // ₹30,850.30
    expect(toRupees(grossAmountPaise)).toBe(30850.3);
  });

  test('assertNonNegativePaise validates integer paise', () => {
    expect(assertNonNegativePaise(0)).toBe(0);
    expect(assertNonNegativePaise(500)).toBe(500);
    expect(() => assertNonNegativePaise(-1)).toThrow();
    expect(() => assertNonNegativePaise(12.5)).toThrow();
  });
});
