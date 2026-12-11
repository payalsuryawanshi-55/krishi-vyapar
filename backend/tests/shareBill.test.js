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

  test('formatIndianMobile validates 10-digit, +91, spaces, and rejects invalid/empty', () => {
    expect(shareBill.formatIndianMobile('8839165085')).toBe('+918839165085');
    expect(shareBill.formatIndianMobile('+91 88391 65085')).toBe('+918839165085');
    expect(shareBill.formatIndianMobile('12345')).toBeNull();
    expect(shareBill.formatIndianMobile('')).toBeNull();
    expect(shareBill.formatIndianMobile(null)).toBeNull();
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
});
