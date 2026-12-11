export const formatIndianMobile = (mobile) => {
  const digits = String(mobile || '').replace(/\D/g, '');
  const tenDigits = digits.length === 12 && digits.startsWith('91') ? digits.slice(2) : digits;
  if (!/^[6-9]\d{9}$/.test(tenDigits)) return null;
  return `+91${tenDigits}`;
};

const inr = (paise = 0) => `₹${(Number(paise) / 100).toFixed(2)}`;

export const buildPurchaseMessage = (p, businessName = 'कृषि व्यापार', lang = 'hi') => {
  const dateStr = new Date(p.purchaseDate).toLocaleDateString('en-IN');
  if (lang === 'en') {
    return [
      `*${businessName}*`,
      `Purchase Receipt: ${p.purchaseNumber}`,
      `Date: ${dateStr}`,
      `Farmer: ${p.farmer?.name || '-'} (${p.farmer?.mobile || '-'})`,
      `Crop: ${p.crop?.name || '-'}`,
      `Gross: ${p.grossWeight} | Tare: ${p.tareWeight} | Net: ${p.netWeight} ${p.weightUnit}`,
      `Qty Ded: ${p.quantityDeduction} | Payable Qty: ${p.finalPayableQuantity} ${p.weightUnit}`,
      `Rate: ${inr(p.referenceRatePaise)} (Ded: ${inr(p.rateDeductionPaise)}) -> Final: ${inr(p.finalRatePaise)}`,
      `Total Amount: ${inr(p.grossAmountPaise)}`,
      `Advance Adjusted: ${inr(p.advanceAdjustedPaise)} | Paid: ${inr(p.amountPaidPaise)}`,
      `Remaining Payable: ${inr(p.remainingPayablePaise)}`,
    ].join('\n');
  }

  return [
    `*${businessName}*`,
    `खरीद रसीद: ${p.purchaseNumber}`,
    `दिनांक: ${dateStr}`,
    `किसान: ${p.farmer?.name || '-'} (${p.farmer?.mobile || '-'})`,
    `फसल: ${p.crop?.name || '-'}`,
    `कुल वजन: ${p.grossWeight} | खाली: ${p.tareWeight} | शुद्ध: ${p.netWeight} ${p.weightUnit}`,
    `मात्रा कटौती: ${p.quantityDeduction} | देय मात्रा: ${p.finalPayableQuantity} ${p.weightUnit}`,
    `भाव: ${inr(p.referenceRatePaise)} (कटौती: ${inr(p.rateDeductionPaise)}) -> अंतिम: ${inr(p.finalRatePaise)}`,
    `कुल राशि: ${inr(p.grossAmountPaise)}`,
    `अग्रिम समायोजन: ${inr(p.advanceAdjustedPaise)} | भुगतान: ${inr(p.amountPaidPaise)}`,
    `शेष देय: ${inr(p.remainingPayablePaise)}`,
  ].join('\n');
};

export const buildWhatsAppUrl = (mobile, message) => {
  const formatted = formatIndianMobile(mobile);
  if (!formatted) return null;
  return `https://wa.me/${formatted.replace('+', '')}?text=${encodeURIComponent(message)}`;
};

export const buildSmsUrl = (mobile, message) => {
  const formatted = formatIndianMobile(mobile);
  if (!formatted) return null;
  return `sms:${formatted}?body=${encodeURIComponent(message)}`;
};
