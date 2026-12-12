const fs = require('fs');
const path = require('path');
const vm = require('vm');

const loadShareBill = () => {
  const filePath = path.resolve(__dirname, '../../frontend/src/utils/shareBill.js');
  const code = fs
    .readFileSync(filePath, 'utf8')
    .replace(/export const /g, 'const ')
    .concat('\nmodule.exports = { formatIndianMobile, buildPurchaseMessage, buildWhatsAppUrl, buildSmsUrl };');
  const mod = { exports: {} };
  vm.runInNewContext(code, { module: mod, exports: mod.exports, encodeURIComponent });
  return mod.exports;
};

describe('shareBill.js (WhatsApp & SMS Utilities)', () => {
  const shareBill = loadShareBill();

  test.each([
    ['6839165085', '+916839165085'],
    ['7839165085', '+917839165085'],
    ['8839165085', '+918839165085'],
    ['9839165085', '+919839165085'],
    [9876543210, '+919876543210'],
    ['+91 88391 65085', '+918839165085'],
    ['919876543210', '+919876543210'],
    ['98765-43210', '+919876543210'],
  ])('formatIndianMobile normalizes %p', (mobile, expected) => {
    expect(shareBill.formatIndianMobile(mobile)).toBe(expected);
  });

  test.each([
    '12345',
    '5123456789',
    '0123456789',
    '987654321',
    '98765432100',
    '129876543210',
    '',
    '   ',
    null,
    undefined,
  ])('formatIndianMobile rejects invalid or missing value %p', (mobile) => {
    expect(shareBill.formatIndianMobile(mobile)).toBeNull();
  });

  test('buildPurchaseMessage generates accurate Hindi and English receipts', () => {
    const purchase = {
      purchaseNumber: 'PUR-0001',
      purchaseDate: '2026-01-15T00:00:00.000Z',
      farmer: { name: 'Ashu', mobile: '8839165085' },
      crop: { name: 'गेहूं' },
      grossWeight: 1000,
      tareWeight: 20,
      netWeight: 980,
      quantityDeduction: 10,
      finalPayableQuantity: 970,
      weightUnit: 'kg',
      referenceRatePaise: 250000,
      rateDeductionPaise: 0,
      finalRatePaise: 250000,
      grossAmountPaise: 2425000,
      advanceAdjustedPaise: 500000,
      amountPaidPaise: 1000000,
      remainingPayablePaise: 925000,
    };

    const hiMsg = shareBill.buildPurchaseMessage(purchase, 'कृषि व्यापार', 'hi');
    expect(hiMsg).toContain('PUR-0001');
    expect(hiMsg).toContain('Ashu (8839165085)');
    expect(hiMsg).toContain('₹24250.00');
    expect(hiMsg).toContain('₹9250.00');

    const enMsg = shareBill.buildPurchaseMessage(purchase, 'Krishi Vyapar', 'en');
    expect(enMsg).toContain('Purchase Receipt: PUR-0001');
    expect(enMsg).toContain('Remaining Payable: ₹9250.00');
  });

  test('buildPurchaseMessage preserves exact financial details and special characters', () => {
    const purchase = {
      purchaseNumber: 'PUR-#123',
      purchaseDate: '2026-01-15T00:00:00.000Z',
      farmer: { name: 'राम & Sons #1 / "A"', mobile: '8839165085' },
      crop: { name: 'गेहूं & मक्का' },
      grossWeight: 1000,
      tareWeight: 20,
      netWeight: 980,
      quantityDeduction: 10,
      finalPayableQuantity: 970,
      weightUnit: 'kg',
      referenceRatePaise: 250000,
      rateDeductionPaise: 200,
      finalRatePaise: 249800,
      grossAmountPaise: 2423060,
      advanceAdjustedPaise: 500000,
      amountPaidPaise: 1000000,
      remainingPayablePaise: 923060,
    };

    const message = shareBill.buildPurchaseMessage(purchase, 'कृषि व्यापार', 'hi');

    expect(message).toContain('किसान: राम & Sons #1 / "A" (8839165085)');
    expect(message).toContain('फसल: गेहूं & मक्का');
    expect(message).toContain('कुल वजन: 1000 | खाली: 20 | शुद्ध: 980 kg');
    expect(message).toContain('मात्रा कटौती: 10 | देय मात्रा: 970 kg');
    expect(message).toContain('भाव: ₹2500.00 (कटौती: ₹2.00) -> अंतिम: ₹2498.00');
    expect(message).toContain('कुल राशि: ₹24230.60');
    expect(message).toContain('अग्रिम समायोजन: ₹5000.00 | भुगतान: ₹10000.00');
    expect(message).toContain('शेष देय: ₹9230.60');
  });

  test('buildPurchaseMessage preserves existing fallbacks for missing optional values', () => {
    const message = shareBill.buildPurchaseMessage(
      {
        purchaseNumber: 'PUR-0002',
        purchaseDate: '2026-01-15T00:00:00.000Z',
        farmer: {},
        crop: {},
      },
      'कृषि व्यापार',
      'hi'
    );

    expect(message).toContain('किसान: - (-)');
    expect(message).toContain('फसल: -');
    expect(message).toContain('भाव: ₹0.00 (कटौती: ₹0.00) -> अंतिम: ₹0.00');
    expect(message).toContain('कुल राशि: ₹0.00');
    expect(message).toContain('अग्रिम समायोजन: ₹0.00 | भुगतान: ₹0.00');
    expect(message).toContain('शेष देय: ₹0.00');
  });

  test('buildWhatsAppUrl and buildSmsUrl encode message and block invalid numbers', () => {
    expect(shareBill.buildWhatsAppUrl('8839165085', 'Hello ₹100')).toBe(
      'https://wa.me/918839165085?text=Hello%20%E2%82%B9100'
    );
    expect(shareBill.buildSmsUrl('8839165085', 'Hello')).toBe(
      'sms:+918839165085?body=Hello'
    );
    expect(shareBill.buildWhatsAppUrl('invalid', 'Hello')).toBeNull();
    expect(shareBill.buildSmsUrl('', 'Hello')).toBeNull();
  });

  test('buildWhatsAppUrl and buildSmsUrl encode Hindi, Unicode, emoji, and special characters', () => {
    const message = 'किसान राम & Sons #1 / 100% ₹ 😀\nSecond line';
    const encoded = encodeURIComponent(message);

    expect(shareBill.buildWhatsAppUrl('8839165085', message)).toBe(
      `https://wa.me/918839165085?text=${encoded}`
    );
    expect(shareBill.buildSmsUrl('+91 88391 65085', message)).toBe(
      `sms:+918839165085?body=${encoded}`
    );
  });

  test('buildWhatsAppUrl and buildSmsUrl preserve empty-message behavior', () => {
    expect(shareBill.buildWhatsAppUrl('8839165085', '')).toBe(
      'https://wa.me/918839165085?text='
    );
    expect(shareBill.buildSmsUrl('8839165085', '')).toBe(
      'sms:+918839165085?body='
    );
  });

  test('p.farmer.mobile is the saved number passed to both URL builders', () => {
    const purchase = {
      farmer: { mobile: '+91 88391 65085' },
    };
    const savedMobile = purchase.farmer.mobile;

    expect(shareBill.buildWhatsAppUrl(savedMobile, 'Bill')).toBe(
      'https://wa.me/918839165085?text=Bill'
    );
    expect(shareBill.buildSmsUrl(savedMobile, 'Bill')).toBe(
      'sms:+918839165085?body=Bill'
    );
  });
});
